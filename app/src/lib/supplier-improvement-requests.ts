import { pool } from './db';

export async function getSupplierImprovementRequest(id: number) {
  const { rows: [row] } = await pool.query<{ content: string | null }>(
    `SELECT request.content FROM production_batches AS batch
     LEFT JOIN supplier_improvement_requests AS request ON request.batch_id = batch.id
     WHERE batch.id = $1`,
    [id],
  );
  return row;
}

export async function saveSupplierImprovementRequest(id: number, content: string) {
  const { rows: [row] } = await pool.query<{ content: string }>(
    `INSERT INTO supplier_improvement_requests (batch_id, content)
     SELECT id, $2 FROM production_batches WHERE id = $1
     ON CONFLICT (batch_id) DO UPDATE SET content = EXCLUDED.content
     RETURNING content`,
    [id, content],
  );
  return row;
}
