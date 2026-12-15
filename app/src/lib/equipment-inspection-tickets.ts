import { pool } from './db';

export async function getEquipmentInspectionTicket(id: number) {
  const { rows: [row] } = await pool.query<{ content: string | null }>(
    `SELECT ticket.content FROM production_batches AS batch
     LEFT JOIN equipment_inspection_tickets AS ticket ON ticket.batch_id = batch.id
     WHERE batch.id = $1`,
    [id],
  );
  return row;
}

export async function saveEquipmentInspectionTicket(id: number, content: string) {
  const { rows: [row] } = await pool.query<{ content: string }>(
    `INSERT INTO equipment_inspection_tickets (batch_id, content)
     SELECT id, $2 FROM production_batches WHERE id = $1
     ON CONFLICT (batch_id) DO UPDATE SET content = EXCLUDED.content
     RETURNING content`,
    [id, content],
  );
  return row;
}
