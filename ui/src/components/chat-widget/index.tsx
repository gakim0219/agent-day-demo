'use client';

import { MessageCircle, X } from 'lucide-react';
import { useEffect, useRef, useState, type FormEvent } from 'react';

import { Button } from '../button';
import { Card, CardHeader } from '../card';
import type { ChatAnswer } from '../generative-catalog';
import { GenerativeView } from '../generative-view';
import { Textarea } from '../textarea';

type Turn = { question: string; answer?: ChatAnswer; error?: string };
const suggestions = ['평균 불량률은?', '위험 배치를 보여 줘.'];

export function ChatWidget() {
  const [open, setOpen] = useState(false);
  const [question, setQuestion] = useState('');
  const [turns, setTurns] = useState<Turn[]>([]);
  const [pending, setPending] = useState(false);
  const log = useRef<HTMLDivElement>(null);
  const toggle = useRef<HTMLButtonElement>(null);
  const input = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    if (open) input.current?.focus({ preventScroll: true });
  }, [open]);
  useEffect(() => {
    if (open && log.current) log.current.scrollTop = log.current.scrollHeight;
  }, [turns, open, pending]);

  function close() {
    setOpen(false);
    toggle.current?.focus();
  }

  async function ask(raw: string, event?: FormEvent) {
    event?.preventDefault();
    const text = raw.trim();
    if (!text || pending) return;
    setTurns([...turns, { question: text }]);
    setQuestion('');
    setPending(true);
    let turn: Turn;
    try {
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ question: text, history: turns.filter(({ answer }) => answer).slice(-6).map((prior) => prior.question) }),
      });
      const data = await response.json();
      turn = response.ok
        ? { question: text, answer: data.answer }
        : { question: text, error: data.error };
    } catch {
      turn = { question: text, error: '질문을 처리하지 못했습니다. 다시 시도해 주세요.' };
    }
    setTurns((prior) => [...prior.slice(0, -1), turn]);
    setPending(false);
  }

  return (
    <div className="fixed right-4 bottom-4 z-40 sm:right-6 sm:bottom-6">
      <Button ref={toggle} asChild size="icon" className="size-12 rounded-full shadow-lg">
        <button type="button" aria-label="품질 데이터 챗봇" aria-expanded={open}
          aria-controls={open ? 'quality-chat' : undefined} onClick={() => open ? close() : setOpen(true)}>
          {open ? <X aria-hidden /> : <MessageCircle aria-hidden />}
        </button>
      </Button>
      {open && (
        <Card id="quality-chat" role="region" aria-labelledby="chat-heading"
          className="fixed inset-x-4 bottom-18 flex max-h-[calc(100dvh-6rem)] flex-col overflow-hidden shadow-lg sm:inset-x-auto sm:right-6 sm:bottom-20 sm:w-96"
          onKeyDown={(event) => {
            if (event.key === 'Escape') close();
          }}>
          <CardHeader className="gap-1 border-b p-3">
            <h2 id="chat-heading">품질 데이터에 질문하기</h2>
            <p className="text-xs text-muted-foreground">배치와 품질 지표에 대해 물어보세요. 시정조치는 조회하지 않습니다.</p>
          </CardHeader>
          <div ref={log} role="log" aria-label="챗봇 대화" className="min-h-0 flex-1 space-y-3 overflow-y-auto p-3">
            {!turns.length && <div className="flex flex-wrap gap-2">
              {suggestions.map((text) => <Button key={text} size="sm" variant="outline" onClick={() => void ask(text)}>{text}</Button>)}
            </div>}
            {turns.map((turn, index) => (
              <div key={index} className="space-y-2">
                <p className="ml-auto w-fit max-w-full rounded-lg bg-secondary px-3 py-2 text-sm wrap-break-word">{turn.question}</p>
                {turn.error && <p role="alert" className="text-sm text-destructive">{turn.error}</p>}
                {turn.answer && <GenerativeView answer={turn.answer} />}
              </div>
            ))}
            {pending && <p role="status" className="text-sm text-muted-foreground">품질 데이터를 확인하는 중…</p>}
          </div>
          <form className="flex items-end gap-2 border-t p-3" onSubmit={(event) => void ask(question, event)}>
            <Textarea ref={input} rows={2} maxLength={500} className="min-w-0 resize-none"
              aria-label="질문" placeholder="예: 평균 불량률은?"
              value={question} onChange={(event) => setQuestion(event.target.value)} />
            <Button type="submit" disabled={pending || !question.trim()}>보내기</Button>
          </form>
        </Card>
      )}
    </div>
  );
}
