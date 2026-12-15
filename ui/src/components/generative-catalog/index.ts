import { defineCatalog, type Spec } from '@json-render/core';
import { schema } from '@json-render/react/schema';
import { z } from 'zod';

export const chatScope = '배치와 품질 지표만 확인할 수 있습니다. 시정조치나 원본에 없는 정보는 조회하지 않습니다.';
export const noData = '조건에 맞는 데이터가 없습니다.';

export const catalog = defineCatalog(schema, {
  components: {
    Stack: { props: z.strictObject({}), description: 'A vertical stack of other blocks.' },
    Card: {
      props: z.strictObject({ title: z.enum(['품질 지표', '생산 배치']).nullable() }),
      description: 'Optional container and heading for answer blocks.',
    },
    Metric: {
      props: z.strictObject({ reference: z.string() }),
      description: 'A number populated by the app. Copy only a metric reference returned by query_database.',
    },
    Badge: {
      props: z.strictObject({ label: z.enum(['전체 배치', '위험 배치']) }),
      description: 'Optional filter label.',
    },
    Text: {
      props: z.strictObject({ text: z.enum([chatScope, noData]) }),
      description: 'Only use these messages to explain unsupported questions or empty results.',
    },
    DataTable: {
      props: z.strictObject({ query: z.string() }),
      description: 'A paginated list. Copy only a table reference returned by query_database; never write SQL.',
    },
  },
  actions: {},
});

export const rowsResponse = z.object({
  rows: z.array(z.object({
    id: z.number(),
    production_volume: z.number(),
    defect_rate: z.string(),
    risky: z.boolean(),
  })),
  total: z.number().int().nonnegative(),
  page: z.number().int().nonnegative(),
  lastPage: z.number().int().nonnegative(),
});

export type DisplayMetric = { label: string; value: string; unit: string; warned: boolean };
export type ChatAnswer = { spec: Spec; metrics: Record<string, DisplayMetric> };
