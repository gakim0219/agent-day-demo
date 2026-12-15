import { BatchNoteEditor } from './batch-note-editor';

const note = {
  path: 'capa',
  field: 'action',
  title: '시정조치',
  label: '조치 내용',
  placeholder: '어떤 조치를 했는지 적어 주세요.',
  requiredMessage: '조치 내용을 입력해 주세요.',
};

export function CapaEditor({ batch }: { batch: number }) {
  return <BatchNoteEditor batch={batch} note={note} />;
}
