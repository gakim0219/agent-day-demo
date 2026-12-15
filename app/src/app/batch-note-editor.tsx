'use client';

import { Button } from '@repo/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@repo/ui/dialog';
import { Textarea } from '@repo/ui/textarea';
import { useEffect, useId, useState, type FormEvent } from 'react';

type Note = {
  path: string;
  field: string;
  title: string;
  label: string;
  placeholder: string;
  requiredMessage: string;
};

export function BatchNoteEditor({ batch, note }: { batch: number; note: Note }) {
  const [open, setOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  return (
    <Dialog open={open} onOpenChange={(next) => {
      if (!saving) setOpen(next);
    }}>
      <DialogTrigger asChild>
        <Button size="sm" variant="outline" className="h-auto min-h-9 max-w-full whitespace-normal px-2 py-1 [&>span]:mx-0" aria-label={`${batch}번 배치 ${note.title}`}>
          {saved ? '저장됨' : note.title}
        </Button>
      </DialogTrigger>
      {open && (
        <DialogContent className="max-h-dvh overflow-auto" onEscapeKeyDown={(event) => {
          if (saving) event.preventDefault();
        }}>
          <DialogHeader className="pr-4">
            <DialogTitle>{batch}번 배치 {note.title}</DialogTitle>
            <DialogDescription>배치당 한 건을 남길 수 있습니다. 다시 저장하면 기존 내용을 바꿉니다.</DialogDescription>
          </DialogHeader>
          <NoteForm batch={batch} note={note} saving={saving} setSaving={setSaving} onSaved={() => {
            setSaved(true);
            setOpen(false);
          }} />
        </DialogContent>
      )}
    </Dialog>
  );
}

function NoteForm({ batch, note, saving, setSaving, onSaved }: {
  batch: number; note: Note; saving: boolean; setSaving: (value: boolean) => void; onSaved: () => void;
}) {
  const fieldId = useId();
  const [content, setContent] = useState<string | null>(null);
  const [error, setError] = useState('');
  const endpoint = `/api/batches/${batch}/${note.path}`;
  const { field, title } = note;

  useEffect(() => {
    const abort = new AbortController();
    void (async () => {
      try {
        const response = await fetch(endpoint, { signal: abort.signal, cache: 'no-store' });
        const data = await response.json();
        const value: unknown = data?.[field];
        if (!response.ok || (value !== null && typeof value !== 'string')) {
          throw new Error('Invalid batch note response');
        }
        setContent(value ?? '');
      } catch {
        if (!abort.signal.aborted) setError(`${title} 내용을 불러오지 못했습니다. 창을 다시 열어 주세요.`);
      }
    })();
    return () => abort.abort();
  }, [endpoint, field, title]);

  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!content?.trim()) {
      setError(note.requiredMessage);
      return;
    }
    setSaving(true);
    setError('');
    try {
      const response = await fetch(endpoint, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ [field]: content }),
      });
      const data = await response.json();
      if (!response.ok) {
        if (typeof data?.error === 'string' && data.error) {
          setError(data.error);
          return;
        }
        throw new Error('Invalid batch note error response');
      }
      if (typeof data?.[field] !== 'string' || !data[field].trim()) {
        throw new Error('Invalid saved batch note');
      }
      onSaved();
    } catch {
      setError(`${title} 저장에 실패했습니다. 다시 시도해 주세요.`);
    } finally {
      setSaving(false);
    }
  }

  return (
    <form onSubmit={save} className="space-y-4">
      <div className="space-y-2">
        <label htmlFor={fieldId} className="text-sm font-medium">{note.label} (필수)</label>
        <Textarea id={fieldId} required value={content ?? ''} disabled={content === null || saving}
          placeholder={content === null && !error ? '기록을 불러오는 중…' : note.placeholder}
          aria-describedby={error ? `${fieldId}-error` : undefined}
          onChange={(event) => setContent(event.target.value)} />
      </div>
      {error && <p id={`${fieldId}-error`} role="alert" className="text-sm text-destructive">{error}</p>}
      <div className="flex justify-end">
        <Button type="submit" disabled={content === null || saving} isLoading={saving}>저장</Button>
      </div>
    </form>
  );
}
