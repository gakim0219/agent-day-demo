'use client';

import { defineRegistry, JSONUIProvider, Renderer } from '@json-render/react';
import { createContext, useContext, useEffect, useState } from 'react';
import type { z } from 'zod';

import { Badge } from '../badge';
import { Button } from '../button';
import { Card, CardContent, CardHeader, CardTitle } from '../card';
import { catalog, rowsResponse, type ChatAnswer, type DisplayMetric } from '../generative-catalog';
import { TableBody, TableCell, TableElement, TableHead, TableHeader, TableRow } from '../table';

const Metrics = createContext<ChatAnswer['metrics']>({});
const number = new Intl.NumberFormat('ko-KR');
const rate = new Intl.NumberFormat('ko-KR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

function MetricView({ metric }: { metric: DisplayMetric }) {
  return (
    <div className="space-y-1 rounded-md border p-3">
      <p className="text-sm font-medium">{metric.label}</p>
      <p className="text-sm"><strong className="text-xl tabular-nums">{metric.value}</strong>{' '}{metric.unit}</p>
      {metric.warned && <Badge variant="destructive">경고</Badge>}
    </div>
  );
}

function QueryTable({ id }: { id: string }) {
  const [page, setPage] = useState(0);
  const [data, setData] = useState<z.infer<typeof rowsResponse>>();
  const [error, setError] = useState('');
  const pending = !error && data?.page !== page;

  useEffect(() => {
    const abort = new AbortController();
    void (async () => {
      try {
        const response = await fetch(`/api/rows?${new URLSearchParams({ id, page: String(page) })}`, { signal: abort.signal });
        if (response.status === 404) throw new Error('표가 만료되었습니다. 질문을 다시 보내 주세요.');
        if (!response.ok) throw new Error('표를 불러오지 못했습니다.');
        const result = rowsResponse.parse(await response.json());
        setData(result);
      } catch (failure) {
        if (!abort.signal.aborted) setError(failure instanceof Error && failure.name === 'Error'
          ? failure.message : '표를 불러오지 못했습니다.');
      }
    })();
    return () => abort.abort();
  }, [id, page]);

  if (error) return <p role="alert" className="text-sm text-destructive">{error}</p>;
  if (!data) return <p role="status" className="text-sm text-muted-foreground">표를 불러오는 중…</p>;
  if (!data.total) return <p className="text-sm text-muted-foreground">조건에 맞는 배치가 없습니다.</p>;

  return (
    <div className="min-w-0 space-y-2" aria-busy={pending}>
      <TableElement aria-label="챗봇의 배치 조회 결과">
        <TableHeader>
          <TableRow>
            <TableHead scope="col">배치</TableHead>
            <TableHead scope="col">생산량 (개)</TableHead>
            <TableHead scope="col">불량률 <span className="block text-xs">(1,000개당)</span></TableHead>
            <TableHead scope="col">판정</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {data.rows.map((row) => (
            <TableRow key={row.id}>
              <TableCell>{row.id}</TableCell>
              <TableCell>{number.format(row.production_volume)}</TableCell>
              <TableCell>{rate.format(Number(row.defect_rate))}</TableCell>
              <TableCell><Badge variant={row.risky ? 'destructive' : 'secondary'}>{row.risky ? '위험' : '정상'}</Badge></TableCell>
            </TableRow>
          ))}
        </TableBody>
      </TableElement>
      <div className="flex flex-wrap items-center justify-between gap-1">
        <p aria-live="polite" className="text-xs text-muted-foreground">
          총 {number.format(data.total)}배치 · {data.page + 1} / {data.lastPage + 1}
        </p>
        <div className="flex gap-1">
          <Button size="sm" variant="outline" disabled={pending || page === 0} onClick={() => setPage(page - 1)}>이전</Button>
          <Button size="sm" variant="outline" disabled={pending || page >= data.lastPage} onClick={() => setPage(page + 1)}>다음</Button>
        </div>
      </div>
    </div>
  );
}

const { registry } = defineRegistry(catalog, {
  components: {
    Stack: ({ children }) => <div className="min-w-0 space-y-2">{children}</div>,
    Card: ({ props, children }) => (
      <Card>
        {props.title && <CardHeader className="p-3"><CardTitle>{props.title}</CardTitle></CardHeader>}
        <CardContent className={props.title ? 'p-3 pt-0' : 'p-3'}>{children}</CardContent>
      </Card>
    ),
    Metric: ({ props }) => {
      const metric = useContext(Metrics)[props.reference];
      return metric ? <MetricView metric={metric} /> : <p role="alert">지표를 표시하지 못했습니다.</p>;
    },
    Badge: ({ props }) => <Badge variant="secondary">{props.label}</Badge>,
    Text: ({ props }) => <p className="text-sm">{props.text}</p>,
    DataTable: ({ props }) => <QueryTable key={props.query} id={props.query} />,
  },
});

export function GenerativeView({ answer }: { answer: ChatAnswer }) {
  return (
    <Metrics.Provider value={answer.metrics}>
      <JSONUIProvider registry={registry} initialState={answer.spec.state ?? {}}>
        <Renderer registry={registry} spec={answer.spec} />
      </JSONUIProvider>
    </Metrics.Provider>
  );
}
