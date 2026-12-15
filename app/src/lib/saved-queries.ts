import { createHash, randomBytes } from 'node:crypto';

import type { BatchFilter } from './production-batches';

const ttl = 15 * 60 * 1000;
const capacity = 200;
type Query = { threshold: number; filter: BatchFilter };
type QueryCache = { salt: Buffer; entries: Map<string, { query: Query; expires: number }> };
const globals: typeof globalThis & { qualityQueryCache?: QueryCache } = globalThis;
const cache = globals.qualityQueryCache ??= { salt: randomBytes(32), entries: new Map() };

export function saveQuery(query: Query) {
  const now = Date.now();
  for (const [id, entry] of cache.entries) if (entry.expires <= now) cache.entries.delete(id);
  const id = createHash('sha256').update(cache.salt).update(JSON.stringify(query)).digest('hex').slice(0, 24);
  cache.entries.delete(id);
  if (cache.entries.size >= capacity) {
    const oldest = cache.entries.keys().next();
    if (!oldest.done) cache.entries.delete(oldest.value);
  }
  cache.entries.set(id, { query, expires: now + ttl });
  return id;
}

export function findQuery(id: string) {
  const entry = cache.entries.get(id);
  if (!entry || entry.expires <= Date.now()) {
    cache.entries.delete(id);
    return null;
  }
  return entry.query;
}
