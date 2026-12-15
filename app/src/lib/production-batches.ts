import type { Pool, PoolClient } from 'pg';
import { z } from 'zod';

export const pageSize = 20;
export const batchId = z.number().int().positive().max(2_147_483_647);
export const batchIdParameter = z.string().regex(/^[1-9]\d*$/).transform(Number).pipe(batchId);
export const batchFilter = z.object({
  riskOnly: z.boolean(),
  id: batchId.nullable(),
});
export type BatchFilter = z.infer<typeof batchFilter>;
export type Batch = {
  id: number;
  production_volume: number;
  defect_rate: string;
  risky: boolean;
};

const filterSql = `FROM production_batches
  WHERE (NOT $2::boolean OR defect_rate >= $1::numeric)
    AND ($3::integer IS NULL OR id = $3)`;

export async function getBatchPage(
  db: Pool | PoolClient,
  threshold: number,
  filter: BatchFilter,
  requestedPage: number,
  clamp = false,
) {
  const params = [threshold, filter.riskOnly, filter.id];
  const { rows: [count] } = await db.query<{ total: string }>(
    `SELECT count(*) AS total ${filterSql}`,
    params,
  );
  const total = Number(count.total);
  const lastPage = Math.max(0, Math.ceil(total / pageSize) - 1);
  const page = clamp ? Math.min(lastPage, requestedPage) : requestedPage;
  const { rows } = await db.query<Batch>(
    `SELECT id, production_volume, defect_rate, defect_rate >= $1::numeric AS risky
     ${filterSql} ORDER BY id LIMIT $4 OFFSET $5`,
    [...params, pageSize, page * pageSize],
  );
  return { rows, total, page, lastPage, pageSize };
}
