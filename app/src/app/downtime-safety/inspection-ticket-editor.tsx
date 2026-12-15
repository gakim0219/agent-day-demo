import { BatchNoteEditor } from '../batch-note-editor';

const note = {
  path: 'equipment-inspection-ticket',
  field: 'content',
  title: '설비 점검 티켓',
  label: '점검 내용',
  placeholder: '어떤 점검이 필요한지 적어 주세요.',
  requiredMessage: '점검 내용을 입력해 주세요.',
};

export function InspectionTicketEditor({ batch }: { batch: number }) {
  return <BatchNoteEditor batch={batch} note={note} />;
}
