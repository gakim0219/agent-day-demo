import { z } from 'zod';

import { getBatchPage } from '@/lib/production-batches';
import { readOnly } from '@/lib/readonly-db';
import { findQuery } from '@/lib/saved-queries';

export const runtime = 'nodejs';
const validPage = z.string().regex(/^(0|[1-9]\d*)$/).transform(Number).pipe(z.number().int().max(107_374_182));

export async function GET(request: Request) {
  const params = new URL(request.url).searchParams;
  const page = validPage.safeParse(params.get('page') ?? '0');
  if (!page.success) return Response.json({ error: '페이지 번호가 올바르지 않습니다.' }, { status: 400 });
  const query = findQuery(params.get('id') ?? '');
  if (!query) return Response.json({ error: '표가 만료되었습니다. 질문을 다시 보내 주세요.' }, { status: 404 });

  try {
    const result = await readOnly((db) => getBatchPage(db, query.threshold, query.filter, page.data));
    if (result.page > result.lastPage) {
      return Response.json({ error: '존재하지 않는 페이지입니다.' }, { status: 400 });
    }
    return Response.json(result, { headers: { 'Cache-Control': 'no-store' } });
  } catch (error) {
    console.error('Chat batch page failed', error);
    return Response.json({ error: '표를 불러오지 못했습니다.' }, { status: 503 });
  }
}
