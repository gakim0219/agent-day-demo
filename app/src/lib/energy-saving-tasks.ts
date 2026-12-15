import { pool } from './db';
import { lowEfficiencyBatchCtes } from './energy-efficiency';

export async function getEnergySavingTask(id: number) {
  const { rows: [row] } = await pool.query<{ content: string | null }>(
    `${lowEfficiencyBatchCtes}
     SELECT task.content FROM low_efficiency_batches AS batch
     LEFT JOIN energy_saving_tasks AS task ON task.batch_id = batch.id
     WHERE batch.id = $1`,
    [id],
  );
  return row;
}

export async function saveEnergySavingTask(id: number, content: string) {
  const { rows: [row] } = await pool.query<{ content: string }>(
    `${lowEfficiencyBatchCtes}
     INSERT INTO energy_saving_tasks (batch_id, content)
     SELECT id, $2 FROM low_efficiency_batches WHERE id = $1
     ON CONFLICT (batch_id) DO UPDATE SET content = EXCLUDED.content
     RETURNING content`,
    [id, content],
  );
  return row;
}
