import { Pool, type PoolClient } from 'pg';

import { env } from '@/config/env';

const globalForDb: typeof globalThis & { qualityReadonlyPool?: Pool } = globalThis;
const readonlyPool = globalForDb.qualityReadonlyPool ?? new Pool({
  connectionString: env.READONLY_DATABASE_URL,
  connectionTimeoutMillis: 5_000,
});
if (process.env.NODE_ENV !== 'production') globalForDb.qualityReadonlyPool = readonlyPool;

export async function readOnly<T>(query: (client: PoolClient) => Promise<T>): Promise<T> {
  const client = await readonlyPool.connect();
  try {
    await client.query('BEGIN ISOLATION LEVEL REPEATABLE READ READ ONLY');
    const result = await query(client);
    await client.query('COMMIT');
    return result;
  } catch (error) {
    await client.query('ROLLBACK').catch((rollbackError) => console.error('Read-only rollback failed', rollbackError));
    throw error;
  } finally {
    client.release();
  }
}
