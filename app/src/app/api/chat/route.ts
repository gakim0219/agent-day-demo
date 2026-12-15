import { z } from 'zod';

import { generateUi } from '@/lib/generate-ui';

export const runtime = 'nodejs';
const prompt = z.string().trim().min(1).max(500);
const requestSchema = z.object({ question: prompt, history: z.array(prompt).max(6).default([]) });

export async function POST(request: Request) {
  const body = requestSchema.safeParse(await request.json().catch(() => null));
  if (!body.success) {
    return Response.json({ error: '질문을 500자 이내로 입력해 주세요. 이전 질문은 6개까지 보낼 수 있습니다.' }, { status: 400 });
  }
  try {
    return Response.json(await generateUi(body.data.question, body.data.history));
  } catch (error) {
    console.error('Quality chat failed', error);
    return Response.json({ error: '답변을 생성하지 못했습니다. 다시 시도하거나 예시 질문을 사용해 주세요.' }, { status: 503 });
  }
}
