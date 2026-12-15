import { z } from 'zod';

import { batchIdParameter } from '@/lib/production-batches';
import { getSupplierImprovementRequest, saveSupplierImprovementRequest } from '@/lib/supplier-improvement-requests';

const bodySchema = z.object({ content: z.string().trim().min(1).refine((content) => !content.includes('\0')) });
const missing = () => Response.json({ error: '해당 배치가 없습니다.' }, { status: 404 });
const invalidId = () => Response.json({ error: '배치 번호가 올바르지 않습니다.' }, { status: 400 });
type Context = { params: Promise<{ id: string }> };

export async function GET(_request: Request, { params }: Context) {
  const id = batchIdParameter.safeParse((await params).id);
  if (!id.success) return invalidId();
  try {
    const record = await getSupplierImprovementRequest(id.data);
    return record ? Response.json(record) : missing();
  } catch (error) {
    console.error('Supplier improvement request read failed', error);
    return Response.json({ error: '공급사 개선 요청을 불러오지 못했습니다.' }, { status: 503 });
  }
}

export async function PUT(request: Request, { params }: Context) {
  const id = batchIdParameter.safeParse((await params).id);
  if (!id.success) return invalidId();
  const body = bodySchema.safeParse(await request.json().catch(() => null));
  if (!body.success) return Response.json({ error: '올바른 요청 내용을 입력해 주세요.' }, { status: 400 });
  try {
    const saved = await saveSupplierImprovementRequest(id.data, body.data.content);
    return saved ? Response.json(saved) : missing();
  } catch (error) {
    console.error('Supplier improvement request save failed', error);
    return Response.json({ error: '공급사 개선 요청을 저장하지 못했습니다. 다시 시도해 주세요.' }, { status: 503 });
  }
}
