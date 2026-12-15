import type { Pool, PoolClient } from 'pg';

import type { BatchFilter } from './production-batches';
import type { QualityCriteria } from './quality-criteria';

type Metric = QualityCriteria['kpis'][number];

const aggregates = {
  average: 'avg(defect_rate)',
  count: 'count(*) FILTER (WHERE defect_rate >= $1::numeric)',
  sum: 'sum(production_volume)',
} satisfies Record<Metric['operation'], string>;

export async function getMetrics(
  db: Pool | PoolClient,
  criteria: QualityCriteria,
  filter: BatchFilter = { id: null, riskOnly: false },
) {
  const { rows: [result] } = await db.query<Record<string, string | boolean | null>>(
    `SELECT ${criteria.kpis.map(({ operation }, index) => {
      const aggregate = aggregates[operation];
      return `${aggregate} AS value${index}, ${aggregate} >= $${index + 4}::numeric AS warning${index}`;
    }).join(', ')}
     FROM production_batches
     WHERE (NOT $2::boolean OR defect_rate >= $1::numeric)
       AND ($3::integer IS NULL OR id = $3)
     HAVING count(*) > 0`,
    [criteria.batchRisk.value, filter.riskOnly, filter.id, ...criteria.kpis.map(({ warning }) => warning?.value ?? null)],
  );

  if (!result) return [];
  return criteria.kpis.map((definition, index) => ({
    ...definition,
    value: Number(result[`value${index}`]),
    warned: result[`warning${index}`] === true,
  }));
}

export type MetricResult = Awaited<ReturnType<typeof getMetrics>>[number];
