import { Badge } from '@repo/ui/badge';
import { Button } from '@repo/ui/button';
import { Card } from '@repo/ui/card';
import { Link } from '@repo/ui/link';
import { Pagination, PaginationContent, PaginationItem, PaginationLink } from '@repo/ui/table';
import { TableBody, TableCell, TableElement, TableHead, TableHeader, TableRow } from '@repo/ui/table';

import { formatNumber, formatRate } from '@/lib/format';
import type { getBatchPage } from '@/lib/production-batches';

import { CapaEditor } from './capa-editor';

function href(risky: boolean, page = 1) {
  const query = new URLSearchParams();
  if (risky) query.set('risk', '1');
  if (page > 1) query.set('page', String(page));
  return `/${query.size ? `?${query}` : ''}#batches`;
}

export function BatchList({ data, threshold, riskOnly }: {
  data: Awaited<ReturnType<typeof getBatchPage>> | null; threshold: number; riskOnly: boolean;
}) {
  return (
    <section id="batches" aria-labelledby="batches-heading" className="space-y-3">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 id="batches-heading">생산 배치 목록</h2>
          <p className="mt-1 text-sm text-muted-foreground">1,000개당 불량이 {formatNumber(threshold)}개 이상이면 위험 배치입니다.</p>
        </div>
        <nav className="flex gap-2" aria-label="배치 위험 필터">
          <Button asChild size="sm" variant={riskOnly ? 'outline' : 'default'}>
            <Link className={riskOnly ? 'text-foreground' : 'text-primary-foreground hover:text-primary-foreground'}
              href={href(false)} aria-current={!riskOnly ? 'true' : undefined}>전체 배치</Link>
          </Button>
          <Button asChild size="sm" variant={riskOnly ? 'default' : 'outline'}>
            <Link className={riskOnly ? 'text-primary-foreground hover:text-primary-foreground' : 'text-foreground'}
              href={href(true)} aria-current={riskOnly ? 'true' : undefined}>위험만 보기</Link>
          </Button>
        </nav>
      </div>
      <Card className="min-w-0">
        {data === null ? (
          <p role="alert" className="p-4 text-sm text-destructive">배치 목록을 불러오지 못했습니다. 다시 시도해 주세요.</p>
        ) : data.total === 0 ? (
          <p className="p-4 text-sm text-muted-foreground">{riskOnly ? '위험 배치가 없습니다.' : '표시할 배치가 없습니다.'}</p>
        ) : (
          <>
            <TableElement aria-label="생산 배치 목록" className="table-fixed sm:table-auto">
              <TableHeader>
                <TableRow className="bg-muted/50">
                  <TableHead scope="col">배치 번호</TableHead>
                  <TableHead scope="col">생산량 (개)</TableHead>
                  <TableHead scope="col">불량률 <span className="block text-xs sm:inline">(1,000개당)</span></TableHead>
                  <TableHead scope="col">판정</TableHead>
                  <TableHead scope="col" className="w-21 sm:w-auto"><span className="sr-only">시정조치</span></TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {data.rows.map((batch) => (
                  <TableRow key={batch.id} data-batch-id={batch.id}>
                    <TableCell className="font-medium tabular-nums">{batch.id}</TableCell>
                    <TableCell className="tabular-nums">{formatNumber(batch.production_volume)}</TableCell>
                    <TableCell className="tabular-nums">{formatRate(Number(batch.defect_rate))}</TableCell>
                    <TableCell><Badge variant={batch.risky ? 'destructive' : 'secondary'}>{batch.risky ? '위험' : '정상'}</Badge></TableCell>
                    <TableCell><CapaEditor batch={batch.id} /></TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </TableElement>
            <div className="flex flex-wrap items-center justify-between gap-2 border-t p-3 text-sm">
              <span className="text-muted-foreground">총 {formatNumber(data.total)}배치</span>
              <Pagination aria-label="배치 목록 페이지" className="mx-0 w-auto">
                <PaginationContent>
                  {data.page > 0 && <PaginationItem><PaginationLink size="sm" href={href(riskOnly, data.page)}>이전</PaginationLink></PaginationItem>}
                  <PaginationItem><span aria-current="page">{data.page + 1} / {data.lastPage + 1}</span></PaginationItem>
                  {data.page < data.lastPage && <PaginationItem><PaginationLink size="sm" href={href(riskOnly, data.page + 2)}>다음</PaginationLink></PaginationItem>}
                </PaginationContent>
              </Pagination>
            </div>
          </>
        )}
      </Card>
    </section>
  );
}
