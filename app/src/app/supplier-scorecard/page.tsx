import { Badge } from '@repo/ui/badge';
import { Card } from '@repo/ui/card';
import { Link } from '@repo/ui/link';
import {
  Pagination, PaginationContent, PaginationItem, PaginationLink,
  TableBody, TableCell, TableElement, TableHead, TableHeader, TableRow,
} from '@repo/ui/table';

import { formatNumber } from '@/lib/format';
import { getSupplierScorecard } from '@/lib/supplier-scorecard';

import { ImprovementRequestEditor } from './improvement-request-editor';

export const dynamic = 'force-dynamic';
export const metadata = { title: '공급사 품질·납기 스코어카드' };

function href(page: number) {
  return `/supplier-scorecard?page=${page + 1}#scorecard`;
}

export default async function SupplierScorecard({ searchParams }: {
  searchParams: Promise<{ page?: string | string[] }>;
}) {
  const { page } = await searchParams;
  const requestedPage = typeof page === 'string' && /^[1-9]\d*$/.test(page)
    ? Math.min(Number(page) - 1, 2_147_483_647)
    : 0;
  const data = await getSupplierScorecard(requestedPage).catch((error) => {
    console.error('Supplier scorecard query failed', error);
    return null;
  });

  return (
    <main className="space-y-8 pb-24">
      <header className="space-y-2 border-b pb-5">
        <Link href="/">생산 품질 대시보드로 돌아가기</Link>
        <h1 className="text-3xl sm:text-4xl">공급사 품질·납기 스코어카드</h1>
        <p className="text-sm text-muted-foreground">배치별로 공급사 품질과 납기 지연을 확인하고 개선 요청을 남기세요.</p>
      </header>
      <section id="scorecard" aria-labelledby="scorecard-heading" className="space-y-3">
        <h2 id="scorecard-heading">배치별 점검</h2>
        <div className="space-y-1 text-sm text-muted-foreground">
          <p>공급사 품질과 납기 지연은 단위가 확인되지 않아 원본 값 그대로 표시합니다.</p>
          {data && (
            <p>전체 배치에서 품질 하위 {data.tailPercent}%, 납기 지연 상위 {data.tailPercent}%를 강조하며, 경계값과 같은 배치도 모두 포함합니다.</p>
          )}
          {data && data.total > 0 && (
            <p>공급사 품질 <strong className="text-foreground">{data.qualityBoundary} 이하</strong> · 납기 지연 <strong className="text-foreground">{data.delayBoundary} 이상</strong></p>
          )}
        </div>
        <Card className="min-w-0">
          {data === null ? (
            <p role="alert" className="p-4 text-sm text-destructive">스코어카드를 불러오지 못했습니다. 다시 시도해 주세요.</p>
          ) : data.total === 0 ? (
            <p className="p-4 text-sm text-muted-foreground">표시할 배치가 없습니다.</p>
          ) : (
            <>
              <TableElement aria-label="공급사 품질·납기 배치 목록" className="table-fixed sm:table-auto">
                <TableHeader>
                  <TableRow className="bg-muted/50">
                    <TableHead scope="col" className="w-16 sm:w-auto">배치 번호</TableHead>
                    <TableHead scope="col">공급사 품질</TableHead>
                    <TableHead scope="col" className="w-14 sm:w-auto">납기 지연</TableHead>
                    <TableHead scope="col" className="w-32 sm:w-auto">확인 사유 및 요청</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {data.rows.map((batch) => (
                    <TableRow key={batch.id} data-batch-id={batch.id}>
                      <TableCell className="font-medium tabular-nums">{batch.id}</TableCell>
                      <TableCell className="wrap-anywhere tabular-nums">{batch.supplierQuality}</TableCell>
                      <TableCell className="tabular-nums">{batch.deliveryDelay}</TableCell>
                      <TableCell>
                        <div className="flex flex-wrap items-center gap-2">
                          {batch.lowQuality && <Badge variant="destructive">품질 낮음</Badge>}
                          {batch.longDelay && <Badge variant="destructive">납기 지연 큼</Badge>}
                          {!batch.lowQuality && !batch.longDelay && <span className="text-muted-foreground">해당 없음</span>}
                          <ImprovementRequestEditor batch={batch.id} />
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </TableElement>
              <div className="flex flex-wrap items-center justify-between gap-2 border-t p-3 text-sm">
                <span className="text-muted-foreground">총 {formatNumber(data.total)}배치</span>
                <Pagination aria-label="스코어카드 목록 페이지" className="mx-0 w-auto">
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
