import { BatchNoteEditor } from '../batch-note-editor';

const note = {
  path: 'supplier-improvement-request',
  field: 'content',
  title: '공급사 개선 요청',
  label: '요청 내용',
  placeholder: '공급사에 어떤 개선을 요청할지 적어 주세요.',
  requiredMessage: '요청 내용을 입력해 주세요.',
};

export function ImprovementRequestEditor({ batch }: { batch: number }) {
  return <BatchNoteEditor batch={batch} note={note} />;
}
