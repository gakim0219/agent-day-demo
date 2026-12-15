import { pool } from './db';
import { pageSize } from './production-batches';

const tailPercent = 10;

type ScorecardRow = {
  id: number;
  supplierQuality: string;
  deliveryDelay: number;
  lowQuality: boolean;
  longDelay: boolean;
};

type ScorecardPage = {
  rows: ScorecardRow[];
  total: number;
  page: number;
  lastPage: number;
  qualityBoundary: string | null;
  delayBoundary: number | null;
};

export async function getSupplierScorecard(requestedPage: number) {
  const { rows: [result] } = await pool.query<ScorecardPage>(
    `WITH totals AS (
       SELECT count(*)::int AS total FROM production_batches
     ), limits AS (
       SELECT total, GREATEST(0, (total - 1) / $1::int) AS last_page,
              GREATEST(0, ceil(total * $2::numeric / 100)::int - 1) AS boundary_offset
       FROM totals
     ), bounds AS (
       SELECT total, last_page, LEAST(last_page, $3::int) AS page,
              (SELECT supplier_quality FROM production_batches ORDER BY supplier_quality
               LIMIT 1 OFFSET (SELECT boundary_offset FROM limits)) AS quality_boundary,
              (SELECT delivery_delay FROM production_batches ORDER BY delivery_delay DESC
               LIMIT 1 OFFSET (SELECT boundary_offset FROM limits)) AS delay_boundary
       FROM limits
     )
     SELECT total, page, last_page AS "lastPage", quality_boundary::text AS "qualityBoundary",
            delay_boundary AS "delayBoundary",
            COALESCE((
              SELECT json_agg(batch ORDER BY batch.id)
              FROM (
                SELECT id, supplier_quality::text AS "supplierQuality", delivery_delay AS "deliveryDelay",
                       supplier_quality <= quality_boundary AS "lowQuality",
                       delivery_delay >= delay_boundary AS "longDelay"
                FROM production_batches ORDER BY id LIMIT $1 OFFSET (bounds.page * $1)
              ) AS batch
            ), '[]') AS rows
     FROM bounds`,
    [pageSize, tailPercent, requestedPage],
  );
  return { ...result, tailPercent };
}
