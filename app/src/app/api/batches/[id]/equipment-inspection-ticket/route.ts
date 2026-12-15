import { z } from 'zod';

import { getEquipmentInspectionTicket, saveEquipmentInspectionTicket } from '@/lib/equipment-inspection-tickets';
import { batchIdParameter } from '@/lib/production-batches';

const bodySchema = z.object({ content: z.string().trim().min(1).refine((content) => !content.includes('\0')) });
const missing = () => Response.json({ error: '해당 배치가 없습니다.' }, { status: 404 });
const invalidId = () => Response.json({ error: '배치 번호가 올바르지 않습니다.' }, { status: 400 });
type Context = { params: Promise<{ id: string }> };

export async function GET(_request: Request, { params }: Context) {
  const id = batchIdParameter.safeParse((await params).id);
  if (!id.success) return invalidId();
  try {
    const record = await getEquipmentInspectionTicket(id.data);
    return record ? Response.json(record) : missing();
  } catch (error) {
    console.error('Equipment inspection ticket read failed', error);
    return Response.json({ error: '설비 점검 티켓을 불러오지 못했습니다.' }, { status: 503 });
  }
}

export async function PUT(request: Request, { params }: Context) {
  const id = batchIdParameter.safeParse((await params).id);
  if (!id.success) return invalidId();
  const body = bodySchema.safeParse(await request.json().catch(() => null));
  if (!body.success) return Response.json({ error: '올바른 점검 내용을 입력해 주세요.' }, { status: 400 });
  try {
    const saved = await saveEquipmentInspectionTicket(id.data, body.data.content);
    return saved ? Response.json(saved) : missing();
  } catch (error) {
    console.error('Equipment inspection ticket save failed', error);
    return Response.json({ error: '설비 점검 티켓을 저장하지 못했습니다. 다시 시도해 주세요.' }, { status: 503 });
  }
}
