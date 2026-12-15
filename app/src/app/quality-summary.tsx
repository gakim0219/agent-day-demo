import { Badge } from '@repo/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@repo/ui/card';

import { formatNumber, formatRate } from '@/lib/format';
import type { MetricResult } from '@/lib/quality-metrics';

const operationLabels = { average: '배치별 단순 평균', count: '위험 배치 개수', sum: '생산량 합계' };

export function QualitySummary({ metrics }: { metrics: MetricResult[] | null }) {
  return (
    <section aria-labelledby="summary-heading" className="space-y-3">
      <h2 id="summary-heading">품질 현황 요약</h2>
      {metrics === null ? (
        <p role="alert" className="text-sm text-destructive">품질 지표를 계산하지 못했습니다. 다시 시도해 주세요.</p>
      ) : metrics.length === 0 ? (
        <p className="text-sm text-muted-foreground">집계할 배치가 없습니다.</p>
      ) : (
        <div className="grid gap-3 sm:grid-cols-3">
          {metrics.map((metric) => (
            <Card key={metric.id} className={metric.warned ? 'border-destructive' : undefined}>
              <CardHeader className="flex-row flex-wrap items-center justify-between gap-2 pb-3">
                <CardTitle>{metric.name}</CardTitle>
                {metric.warned && <Badge variant="destructive">경고</Badge>}
              </CardHeader>
              <CardContent className="space-y-2">
                <p className="flex flex-wrap items-baseline gap-x-2">
                  <strong className="text-3xl tabular-nums">
                    {metric.operation === 'average' ? formatRate(metric.value) : formatNumber(metric.value)}
                  </strong>
                  <span className="text-sm text-muted-foreground">{metric.unit}</span>
                </p>
                <p className="text-xs text-muted-foreground">
                  {operationLabels[metric.operation]} · {metric.warning
                    ? `${formatNumber(metric.warning.value)} ${metric.unit} 이상에서 경고`
                    : '별도 경고 기준 없음'}
                </p>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </section>
  );
}
