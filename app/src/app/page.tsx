import { Badge } from '@repo/ui/badge';
import { Card, CardContent } from '@repo/ui/card';
import { Link } from '@repo/ui/link';

import { pool } from '@/lib/db';
import { getBatchPage } from '@/lib/production-batches';
import { getQualityCriteria } from '@/lib/quality-criteria';
import { getMetrics } from '@/lib/quality-metrics';

import { BatchList } from './batch-list';
import { QualitySummary } from './quality-summary';

export const dynamic = 'force-dynamic';

export default async function HomePage({ searchParams }: {
  searchParams: Promise<{ risk?: string | string[]; page?: string | string[] }>;
}) {
  const params = await searchParams;
  const riskOnly = params.risk === '1';
  const requested = typeof params.page === 'string' && /^[1-9]\d*$/.test(params.page) ? Number(params.page) : 1;
  const page = Number.isSafeInteger(requested) ? requested - 1 : 0;
  const criteria = await getQualityCriteria().catch((error) => {
    console.error('Quality criteria failed', error);
    return null;
  });
  const [metrics, batches] = criteria ? await Promise.all([
    getMetrics(pool, criteria).catch((error) => {
      console.error('Quality metrics failed', error);
      return null;
    }),
    getBatchPage(pool, criteria.batchRisk.value, { riskOnly, id: null }, page, true).catch((error) => {
      console.error('Production batch list failed', error);
      return null;
    }),
  ]) : [null, null];
  return (
    <main className="space-y-8 pb-24">
      <header className="space-y-2 border-b pb-5">
        <Badge variant="outline">제조 품질 · 시제품</Badge>
        <h1 className="text-3xl sm:text-4xl">생산 품질 대시보드</h1>
        <p className="text-sm text-muted-foreground">품질 현황을 확인하고, 문제가 있는 배치에 시정조치(CAPA)를 남기세요.</p>
        <nav aria-label="관련 현황판" className="flex flex-wrap gap-x-4 gap-y-2">
          <Link href="/supplier-scorecard">공급사 품질·납기 스코어카드</Link>
          <Link href="/downtime-safety">설비 다운타임·안전 현황판</Link>
          <Link href="/energy-efficiency">생산단가 vs 에너지 효율 리포트</Link>
        </nav>
      </header>
      {criteria ? (
        <>
          <QualitySummary metrics={metrics} />
          <BatchList data={batches} threshold={criteria.batchRisk.value} riskOnly={riskOnly} />
        </>
      ) : (
        <Card><CardContent className="pt-6">
          <p role="alert" className="text-sm text-destructive">품질 기준을 불러오지 못해 지표와 배치 판정을 표시할 수 없습니다. 잠시 후 다시 열어 주세요.</p>
        </CardContent></Card>
      )}
    </main>
  );
}
