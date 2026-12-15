import { pool } from './db';
import { pageSize } from './production-batches';

const tailPercent = 10;

type DashboardPage = {
  rows: {
    id: number;
    downtimePercentage: string;
    safetyIncidents: number;
    highDowntime: boolean;
    manyIncidents: boolean;
  }[];
  total: number;
  page: number;
  lastPage: number;
  downtimeBoundary: string | null;
  incidentsBoundary: number | null;
};

export async function getDowntimeSafety(inspectionOnly: boolean, requestedPage: number) {
  const { rows: [result] } = await pool.query<DashboardPage>(
    `WITH boundary_rank AS (
       SELECT GREATEST(0, ceil(count(*) * $2::numeric / 100)::int - 1) AS boundary_offset
       FROM production_batches
     ), bounds AS (
       SELECT
         (SELECT downtime_percentage FROM production_batches ORDER BY downtime_percentage DESC
          LIMIT 1 OFFSET (SELECT boundary_offset FROM boundary_rank)) AS downtime_boundary,
         (SELECT safety_incidents FROM production_batches ORDER BY safety_incidents DESC
          LIMIT 1 OFFSET (SELECT boundary_offset FROM boundary_rank)) AS incidents_boundary
     ), classified AS (
       SELECT id, downtime_percentage::text AS "downtimePercentage", safety_incidents AS "safetyIncidents",
              downtime_percentage >= downtime_boundary AS "highDowntime",
              safety_incidents >= incidents_boundary AS "manyIncidents"
       FROM production_batches CROSS JOIN bounds
     ), filtered AS (
       SELECT * FROM classified WHERE NOT $3::boolean OR "highDowntime" OR "manyIncidents"
     ), totals AS (
       SELECT count(*)::int AS total, GREATEST(0, (count(*)::int - 1) / $1::int) AS last_page
       FROM filtered
     ), paging AS (
       SELECT total, last_page, LEAST(last_page, $4::int) AS page FROM totals
     )
     SELECT total, page, last_page AS "lastPage", downtime_boundary::text AS "downtimeBoundary",
            incidents_boundary AS "incidentsBoundary",
            COALESCE((
              SELECT json_agg(batch ORDER BY batch.id)
              FROM (
                SELECT * FROM filtered ORDER BY id LIMIT $1 OFFSET (paging.page * $1)
              ) AS batch
            ), '[]') AS rows
     FROM paging CROSS JOIN bounds`,
    [pageSize, tailPercent, inspectionOnly, requestedPage],
  );
  return { ...result, tailPercent };
}
