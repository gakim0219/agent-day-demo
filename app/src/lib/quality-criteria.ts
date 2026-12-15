import { z } from 'zod';

import { env } from '@/config/env';

const threshold = z.object({ comparison: z.literal('gte'), value: z.number().nonnegative() });

export const metricId = z.enum(['averageDefectRate', 'riskyBatchCount', 'totalProductionVolume']);
const presentation = z.object({
  name: z.string().trim().min(1),
  unit: z.string().trim().min(1),
  warning: threshold.nullable(),
});
const metric = z.discriminatedUnion('id', [
  presentation.extend({ id: z.literal('averageDefectRate'), operation: z.literal('average'), field: z.literal('defectRate') }),
  presentation.extend({ id: z.literal('riskyBatchCount'), operation: z.literal('count'), field: z.literal('riskyBatches') }),
  presentation.extend({ id: z.literal('totalProductionVolume'), operation: z.literal('sum'), field: z.literal('productionVolume') }),
]);
const criteriaSchema = z.object({
  batchRisk: threshold.extend({ field: z.literal('defectRate') }),
  kpis: z.array(metric).min(1).refine((metrics) => new Set(metrics.map(({ id }) => id)).size === metrics.length),
});

export type QualityCriteria = z.infer<typeof criteriaSchema>;

export async function getQualityCriteria() {
  const response = await fetch(new URL('/quality-criteria', env.API_BASE_URL), {
    cache: 'no-store',
    signal: AbortSignal.timeout(5_000),
  });
  if (!response.ok) throw new Error(`Quality criteria API: HTTP ${response.status}`);
  return criteriaSchema.parse(await response.json());
}
