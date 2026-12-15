import { BatchNoteEditor } from '../batch-note-editor';

const note = {
  path: 'energy-saving-task',
  field: 'content',
  title: '에너지 절감 과제',
  label: '과제 내용',
  placeholder: '에너지를 절감하기 위해 무엇을 바꿀지 적어 주세요.',
  requiredMessage: '과제 내용을 입력해 주세요.',
};

export function EnergySavingTaskEditor({ batch }: { batch: number }) {
  return <BatchNoteEditor batch={batch} note={note} />;
}
