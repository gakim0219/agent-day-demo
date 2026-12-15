import { pool } from './db';
import { pageSize } from './production-batches';

const tailPercent = 10;

export const lowEfficiencyBatchCtes = `WITH bounds AS (
  SELECT (
    SELECT energy_efficiency FROM production_batches ORDER BY energy_efficiency
    LIMIT 1 OFFSET (
      SELECT GREATEST(0, ceil(count(*) * ${tailPercent}::numeric / 100)::bigint - 1)
      FROM production_batches
    )
  ) AS boundary
), low_efficiency_batches AS (
  SELECT batch.id, batch.production_cost, batch.production_volume, batch.energy_efficiency
  FROM production_batches AS batch CROSS JOIN bounds
  WHERE batch.energy_efficiency <= bounds.boundary
)`;

type ReportPage = {
  rows: { id: number; unitCost: string | null; efficiency: string }[];
  total: number;
  page: number;
  lastPage: number;
  boundary: string | null;
};

export async function getEnergyEfficiencyReport(requestedPage: number) {
  const { rows: [result] } = await pool.query<ReportPage>(
    `${lowEfficiencyBatchCtes}, totals AS (
       SELECT count(*)::int AS total, GREATEST(0, (count(*)::int - 1) / $1::int) AS last_page
       FROM low_efficiency_batches
     ), paging AS (
       SELECT total, last_page, LEAST(last_page, $2::int) AS page FROM totals
     )
     SELECT total, page, last_page AS "lastPage", boundary::text,
            COALESCE((
              SELECT json_agg(batch ORDER BY batch.id)
              FROM (
                SELECT id, energy_efficiency::text AS efficiency,
                       CASE WHEN production_volume > 0
                            THEN (production_cost / production_volume)::text END AS "unitCost"
                FROM low_efficiency_batches
                ORDER BY id LIMIT $1 OFFSET (paging.page * $1)
              ) AS batch
            ), '[]') AS rows
     FROM paging CROSS JOIN bounds`,
    [pageSize, requestedPage],
  );
  return { ...result, tailPercent };
}
