import { z } from 'zod';

import { getCapa, saveCapa } from '@/lib/capa';
import { batchId } from '@/lib/production-batches';

const idParameter = z.string().regex(/^[1-9]\d*$/).transform(Number).pipe(batchId);
const bodySchema = z.object({ action: z.string().trim().min(1) });
const missing = () => Response.json({ error: '해당 배치가 없습니다.' }, { status: 404 });
const invalidId = () => Response.json({ error: '배치 번호가 올바르지 않습니다.' }, { status: 400 });
type Context = { params: Promise<{ id: string }> };

export async function GET(_request: Request, { params }: Context) {
  const id = idParameter.safeParse((await params).id);
  if (!id.success) return invalidId();
  try {
    const record = await getCapa(id.data);
    return record ? Response.json(record) : missing();
  } catch (error) {
    console.error('CAPA read failed', error);
    return Response.json({ error: '시정조치를 불러오지 못했습니다.' }, { status: 503 });
  }
}

export async function PUT(request: Request, { params }: Context) {
  const id = idParameter.safeParse((await params).id);
  if (!id.success) return invalidId();
  const body = bodySchema.safeParse(await request.json().catch(() => null));
  if (!body.success) return Response.json({ error: '조치 내용을 입력해 주세요.' }, { status: 400 });
  try {
    const saved = await saveCapa(id.data, body.data.action);
    return saved ? Response.json(saved) : missing();
  } catch (error) {
    console.error('CAPA save failed', error);
    return Response.json({ error: '시정조치를 저장하지 못했습니다. 다시 시도해 주세요.' }, { status: 503 });
  }
}
