import { Badge } from '@repo/ui/badge';
import { Button } from '@repo/ui/button';
import { Card } from '@repo/ui/card';
import { Link } from '@repo/ui/link';
import {
  Pagination, PaginationContent, PaginationItem, PaginationLink,
  TableBody, TableCell, TableElement, TableHead, TableHeader, TableRow,
} from '@repo/ui/table';

import { getDowntimeSafety } from '@/lib/downtime-safety';
import { formatNumber, formatRate } from '@/lib/format';

import { InspectionTicketEditor } from './inspection-ticket-editor';

export const dynamic = 'force-dynamic';
export const metadata = { title: '설비 다운타임·안전 현황판' };

function href(inspectionOnly: boolean, page = 0) {
  const query = new URLSearchParams();
  if (inspectionOnly) query.set('inspect', '1');
  if (page > 0) query.set('page', String(page + 1));
  return `/downtime-safety${query.size ? `?${query}` : ''}#inspection`;
}

export default async function DowntimeSafety({ searchParams }: {
  searchParams: Promise<{ inspect?: string | string[]; page?: string | string[] }>;
}) {
  const { inspect, page } = await searchParams;
  const inspectionOnly = inspect === '1';
  const requestedPage = typeof page === 'string' && /^[1-9]\d*$/.test(page)
    ? Math.min(Number(page) - 1, 2_147_483_647)
    : 0;
  const data = await getDowntimeSafety(inspectionOnly, requestedPage).catch((error) => {
    console.error('Downtime and safety dashboard query failed', error);
    return null;
  });

  return (
    <main className="space-y-8 pb-24">
      <header className="space-y-2 border-b pb-5">
        <Link href="/">생산 품질 대시보드로 돌아가기</Link>
        <h1 className="text-3xl sm:text-4xl">설비 다운타임·안전 현황판</h1>
        <p className="text-sm text-muted-foreground">배치별 설비 정지 비율과 안전사고 건수를 확인하고 점검 내용을 남기세요.</p>
      </header>
      <section id="inspection" aria-labelledby="inspection-heading" className="space-y-3">
        <h2 id="inspection-heading">배치별 점검</h2>
        {data && (
          <div className="space-y-1 text-sm text-muted-foreground">
            <p>각 지표에서 전체 배치의 상위 {data.tailPercent}% 경계값 이상이면 점검 대상으로 표시합니다. 경계값과 같은 배치도 포함합니다.</p>
            {data.downtimeBoundary !== null && data.incidentsBoundary !== null && (
              <p>
                <strong className="text-foreground">다운타임 약 {formatRate(Number(data.downtimeBoundary))}% 이상</strong>
                {' · '}
                <strong className="text-foreground">안전사고 {formatNumber(data.incidentsBoundary)}건 이상</strong>
                {' (다운타임은 반올림 전 값으로 판정)'}
              </p>
            )}
          </div>
        )}
        <nav className="flex flex-wrap gap-2" aria-label="배치 점검 필터">
          <Button asChild size="sm" variant={inspectionOnly ? 'outline' : 'default'}>
            <Link className={inspectionOnly ? 'text-foreground' : 'text-primary-foreground hover:text-primary-foreground'}
              href={href(false)} aria-current={!inspectionOnly ? 'true' : undefined}>전체 배치</Link>
          </Button>
          <Button asChild size="sm" variant={inspectionOnly ? 'default' : 'outline'}>
            <Link className={inspectionOnly ? 'text-primary-foreground hover:text-primary-foreground' : 'text-foreground'}
              href={href(true)} aria-current={inspectionOnly ? 'true' : undefined}>점검 대상만 보기</Link>
          </Button>
        </nav>
        <Card className="min-w-0">
          {data === null ? (
            <p role="alert" className="p-4 text-sm text-destructive">현황판을 불러오지 못했습니다. 다시 시도해 주세요.</p>
          ) : data.total === 0 ? (
            <p className="p-4 text-sm text-muted-foreground">{inspectionOnly ? '점검 대상 배치가 없습니다.' : '표시할 배치가 없습니다.'}</p>
          ) : (
            <>
              <TableElement aria-label="설비 다운타임·안전 배치 목록" className="table-fixed sm:table-auto">
                <TableHeader>
                  <TableRow className="bg-muted/50">
                    <TableHead scope="col" className="w-14 sm:w-auto">배치 번호</TableHead>
                    <TableHead scope="col">다운타임 (%)</TableHead>
                    <TableHead scope="col">안전사고 (건)</TableHead>
                    <TableHead scope="col" className="w-32 sm:w-auto">점검 사유 및 티켓</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {data.rows.map((batch) => (
                    <TableRow key={batch.id} data-batch-id={batch.id}>
                      <TableCell className="font-medium tabular-nums">{batch.id}</TableCell>
                      <TableCell className="tabular-nums">{formatRate(Number(batch.downtimePercentage))}</TableCell>
                      <TableCell className="tabular-nums">{formatNumber(batch.safetyIncidents)}</TableCell>
                      <TableCell>
                        <div className="flex flex-wrap items-center gap-2">
                          {batch.highDowntime && <Badge variant="destructive">다운타임 높음</Badge>}
                          {batch.manyIncidents && <Badge variant="destructive">안전사고 많음</Badge>}
                          {!batch.highDowntime && !batch.manyIncidents && <span className="text-muted-foreground">해당 없음</span>}
                          <InspectionTicketEditor batch={batch.id} />
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </TableElement>
              <div className="flex flex-wrap items-center justify-between gap-2 border-t p-3 text-sm">
                <span className="text-muted-foreground">총 {formatNumber(data.total)}배치</span>
                <Pagination aria-label="점검 목록 페이지" className="mx-0 w-auto">
                  <PaginationContent>
                    {data.page > 0 && <PaginationItem><PaginationLink size="sm" href={href(inspectionOnly, data.page - 1)}>이전</PaginationLink></PaginationItem>}
                    <PaginationItem><span aria-current="page">{data.page + 1} / {data.lastPage + 1}</span></PaginationItem>
                    {data.page < data.lastPage && <PaginationItem><PaginationLink size="sm" href={href(inspectionOnly, data.page + 1)}>다음</PaginationLink></PaginationItem>}
                  </PaginationContent>
                </Pagination>
              </div>
            </>
          )}
        </Card>
      </section>
    </main>
  );
}
