import { pool } from './db';

export async function getCapa(id: number) {
  const { rows: [row] } = await pool.query<{ action: string | null }>(
    `SELECT capa.action FROM production_batches AS batch
     LEFT JOIN capa ON capa.batch_id = batch.id WHERE batch.id = $1`,
    [id],
  );
  return row;
}

export async function saveCapa(id: number, action: string) {
  const { rows: [row] } = await pool.query<{ action: string }>(
    `INSERT INTO capa (batch_id, action)
     SELECT id, $2 FROM production_batches WHERE id = $1
     ON CONFLICT (batch_id) DO UPDATE SET action = EXCLUDED.action
     RETURNING action`,
    [id, action],
  );
  return row;
}
