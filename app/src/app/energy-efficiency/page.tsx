import { Card } from '@repo/ui/card';
import { Link } from '@repo/ui/link';
import {
  Pagination, PaginationContent, PaginationItem, PaginationLink,
  TableBody, TableCell, TableElement, TableHead, TableHeader, TableRow,
} from '@repo/ui/table';

import { getEnergyEfficiencyReport } from '@/lib/energy-efficiency';
import { formatNumber, formatRate } from '@/lib/format';

import { EnergySavingTaskEditor } from './energy-saving-task-editor';

export const dynamic = 'force-dynamic';
export const metadata = { title: '생산단가 vs 에너지 효율 리포트' };

const formatEfficiency = new Intl.NumberFormat('ko-KR', {
  minimumFractionDigits: 5,
  maximumFractionDigits: 5,
}).format;

function href(page: number) {
  return `/energy-efficiency${page > 0 ? `?page=${page + 1}` : ''}#low-efficiency`;
}

export default async function EnergyEfficiencyPage({ searchParams }: {
  searchParams: Promise<{ page?: string | string[] }>;
}) {
  const { page } = await searchParams;
  const requestedPage = typeof page === 'string' && /^[1-9]\d*$/.test(page)
    ? Math.min(Number(page) - 1, 2_147_483_647)
    : 0;
  const data = await getEnergyEfficiencyReport(requestedPage).catch((error) => {
    console.error('Energy efficiency report query failed', error);
    return null;
  });

  return (
    <main className="space-y-8 pb-24">
      <header className="space-y-2 border-b pb-5">
        <Link href="/">생산 품질 대시보드로 돌아가기</Link>
        <h1 className="text-3xl sm:text-4xl">생산단가 vs 에너지 효율 리포트</h1>
        <p className="text-sm text-muted-foreground">효율이 낮은 배치의 생산단가를 비교하고 에너지 절감 과제를 남기세요.</p>
      </header>
      <section id="low-efficiency" aria-labelledby="low-efficiency-heading" className="space-y-3">
        <h2 id="low-efficiency-heading">에너지 효율이 낮은 배치</h2>
        {data && (
          <div className="space-y-1 text-sm text-muted-foreground">
            <p>전체 배치에서 에너지 효율 하위 {data.tailPercent}%의 경계값을 구해, 경계값과 같거나 낮은 배치만 표시합니다.</p>
            {data.boundary !== null && (
              <p><strong className="text-foreground">현재 경계값 약 {formatEfficiency(Number(data.boundary))}</strong> (반올림 전 값으로 판정)</p>
            )}
            <p>생산단가는 배치 전체 비용을 생산량으로 나눈 값입니다(통화 미확인). 효율은 원본 척도로 표시합니다(단위 미확인).</p>
          </div>
        )}
        <Card className="min-w-0">
          {data === null ? (
            <p role="alert" className="p-4 text-sm text-destructive">리포트를 불러오지 못했습니다. 다시 시도해 주세요.</p>
          ) : data.total === 0 ? (
            <p className="p-4 text-sm text-muted-foreground">에너지 효율이 낮은 배치가 없습니다.</p>
          ) : (
            <>
              <TableElement aria-label="에너지 효율이 낮은 배치 목록" className="table-fixed sm:table-auto">
                <TableHeader>
                  <TableRow className="bg-muted/50">
                    <TableHead scope="col" className="w-14 sm:w-auto">배치 번호</TableHead>
                    <TableHead scope="col">생산단가 (제품 1개당)</TableHead>
                    <TableHead scope="col">에너지 효율</TableHead>
                    <TableHead scope="col" className="w-24 sm:w-auto">과제</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {data.rows.map((batch) => (
                    <TableRow key={batch.id} data-batch-id={batch.id}>
                      <TableCell className="font-medium tabular-nums">{batch.id}</TableCell>
                      <TableCell className="break-all tabular-nums">{batch.unitCost === null ? '계산할 수 없음' : formatRate(Number(batch.unitCost))}</TableCell>
                      <TableCell className="tabular-nums">{formatEfficiency(Number(batch.efficiency))}</TableCell>
                      <TableCell><EnergySavingTaskEditor batch={batch.id} /></TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </TableElement>
              <div className="flex flex-wrap items-center justify-between gap-2 border-t p-3 text-sm">
                <span className="text-muted-foreground">총 {formatNumber(data.total)}배치</span>
                <Pagination aria-label="저효율 배치 목록 페이지" className="mx-0 w-auto">
                  <PaginationContent>
                    {data.page > 0 && <PaginationItem><PaginationLink size="sm" href={href(data.page - 1)}>이전</PaginationLink></PaginationItem>}
                    <PaginationItem><span aria-current="page">{data.page + 1} / {data.lastPage + 1}</span></PaginationItem>
                    {data.page < data.lastPage && <PaginationItem><PaginationLink size="sm" href={href(data.page + 1)}>다음</PaginationLink></PaginationItem>}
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
