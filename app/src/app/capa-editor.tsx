'use client';

import { Button } from '@repo/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@repo/ui/dialog';
import { Textarea } from '@repo/ui/textarea';
import { useEffect, useId, useState, type FormEvent } from 'react';

export function CapaEditor({ batch }: { batch: number }) {
  const [open, setOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  return (
    <Dialog open={open} onOpenChange={(next) => {
      if (!saving) setOpen(next);
    }}>
      <DialogTrigger asChild>
        <Button size="sm" variant="outline" className="px-2 [&>span]:mx-0" aria-label={`${batch}번 배치 시정조치`}>
          {saved ? '저장됨' : '시정조치'}
        </Button>
      </DialogTrigger>
      {open && (
        <DialogContent className="max-h-dvh overflow-auto" onEscapeKeyDown={(event) => {
          if (saving) event.preventDefault();
        }}>
          <DialogHeader>
            <DialogTitle>{batch}번 배치 시정조치</DialogTitle>
            <DialogDescription>배치당 한 건을 남길 수 있습니다. 다시 저장하면 기존 내용을 바꿉니다.</DialogDescription>
          </DialogHeader>
          <CapaForm batch={batch} saving={saving} setSaving={setSaving} onSaved={() => {
            setSaved(true);
            setOpen(false);
          }} />
        </DialogContent>
      )}
    </Dialog>
  );
}

function CapaForm({ batch, saving, setSaving, onSaved }: {
  batch: number; saving: boolean; setSaving: (value: boolean) => void; onSaved: () => void;
}) {
  const fieldId = useId();
  const [action, setAction] = useState<string | null>(null);
  const [error, setError] = useState('');
  const endpoint = `/api/batches/${batch}/capa`;

  useEffect(() => {
    const abort = new AbortController();
    void (async () => {
      try {
        const response = await fetch(endpoint, { signal: abort.signal, cache: 'no-store' });
        const data = await response.json();
        if (!response.ok || (data.action !== null && typeof data.action !== 'string')) {
          throw new Error('Invalid CAPA response');
        }
        setAction(data.action ?? '');
      } catch {
        if (!abort.signal.aborted) setError('시정조치를 불러오지 못했습니다. 창을 다시 열어 주세요.');
      }
    })();
    return () => abort.abort();
  }, [endpoint]);

  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!action?.trim()) {
      setError('조치 내용을 입력해 주세요.');
      return;
    }
    setSaving(true);
    setError('');
    try {
      const response = await fetch(endpoint, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action }),
      });
      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.error);
      }
      onSaved();
    } catch (failure) {
      setError(failure instanceof Error && failure.name === 'Error'
        ? failure.message
        : '시정조치를 저장하지 못했습니다. 다시 시도해 주세요.');
    } finally {
      setSaving(false);
    }
  }

  return (
    <form onSubmit={save} className="space-y-4">
      <div className="space-y-2">
        <label htmlFor={fieldId} className="text-sm font-medium">조치 내용 (필수)</label>
        <Textarea id={fieldId} required value={action ?? ''} disabled={action === null || saving}
          placeholder={action === null && !error ? '기록을 불러오는 중…' : '어떤 조치를 했는지 적어 주세요.'}
          aria-describedby={error ? `${fieldId}-error` : undefined}
          onChange={(event) => setAction(event.target.value)} />
      </div>
      {error && <p id={`${fieldId}-error`} role="alert" className="text-sm text-destructive">{error}</p>}
      <div className="flex justify-end">
        <Button type="submit" disabled={action === null || saving} isLoading={saving}>저장</Button>
      </div>
    </form>
  );
}
