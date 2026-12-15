# 작업 목록: 생산단가 vs 에너지 효율 리포트

**입력**: [명세](spec.md), [계획](plan.md), [설계 근거](research.md), [데이터 모델](data-model.md), [화면과 저장 약속](contracts/interfaces.md), [실행 확인](quickstart.md)

## 1단계: 준비

- [ ] T001 `docs/OPEN_QUESTIONS.md`에서 Q-008 승인 기록을 확인하고 `compose.yaml`과 `ui/`의 기존 대역과 디자인을 유지한다.

## 2단계: 공통 기반

- [ ] T002 `app/src/lib/energy-efficiency.ts`에 [데이터 모델](data-model.md)의 `production_batches.energy_efficiency`를 사용해 낮은 효율 경계와 대상 배치를 구하는 SQL을 정의하고 보고서와 저장에서 공유한다.

## 3단계: 사용자 이야기 1 — 저효율 배치에서 단가 비교 (P1)

**독립 확인:** 현재 324개 배치, 경계 미만·일치·초과 배치, 두 배치의 원본 대비 단가와 효율, 마지막 페이지를 확인한다.

- [ ] T003 [P] [US1] `app/src/lib/energy-efficiency.ts`에서 [데이터 모델](data-model.md)의 `production_batches.id`, `production_batches.production_cost`, `production_batches.production_volume`, `production_batches.energy_efficiency`로 표시할 단가와 효율, 전체 건수, 경계와 페이지를 조회한다.
- [ ] T004 [P] [US1] `app/src/app/page.tsx`에 기존 디자인 시스템으로 리포트 링크를 추가한다.
- [ ] T005 [US1] `app/src/app/energy-efficiency/page.tsx`에 [화면 계약](contracts/interfaces.md)대로 표, 단위 안내, 페이지 이동, 빈 상태 및 조회 실패를 표시한다.

## 4단계: 사용자 이야기 2 — 에너지 절감 과제 기록 (P2)

**독립 확인:** 두 대상 배치에 각각 저장해 다시 열고 한 배치를 수정한다. 두 배치에 한 건씩만 남고 다른 기록은 바뀌지 않는다.

- [ ] T006 [P] [US2] `db/init/005-energy-saving-tasks.sql`에 [데이터 모델](data-model.md)의 `energy_saving_tasks.batch_id`와 `energy_saving_tasks.content` 제약을 구현하고 챗봇 역할에 권한을 주지 않는다.
- [ ] T007 [P] [US2] `app/src/app/energy-efficiency/energy-saving-task-editor.tsx`에서 `app/src/app/batch-note-editor.tsx`를 재사용해 조회·등록·수정 창을 열고 공백과 오류를 처리한다.
- [ ] T008 [US2] `scripts/demo.sh`에서 서비스 기동 후 T006의 SQL을 기존 DB에도 적용한다. 오류 시 중단하고 기존 배치와 기록을 보존한다.
- [ ] T009 [US2] `app/src/lib/energy-saving-tasks.ts`에서 [데이터 모델](data-model.md)의 `energy_saving_tasks.batch_id`와 `energy_saving_tasks.content`를 조회하고 공유한 대상 판정을 적용해 해당 배치에만 삽입 또는 교체한다.
- [ ] T010 [US2] `app/src/app/api/batches/[id]/energy-saving-task/route.ts`에 [저장 계약](contracts/interfaces.md)대로 조회·저장 및 오류 응답을 구현한다.
- [ ] T011 [US2] `app/src/app/energy-efficiency/page.tsx`의 각 줄에서 해당 배치의 과제 작성 창을 열 수 있게 한다.

## 5단계: 확인 및 전달

- [ ] T012 `specs/004-energy-efficiency/quickstart.md`에 따라 Codespace에서 린트·타입·빌드, 서비스와 행 수, 화면, 저장, 기존 기능을 확인한다.
- [ ] T013 `docs/FEATURE_MAP.md`, `docs/ARCHITECTURE.md`, `docs/GLOSSARY.md`, `specs/004-energy-efficiency/plan.md`를 실제 동작과 일치시킨다. 브랜치에 커밋하고 푸시한 다음 PR을 열고 `.scratch/handback.md`에 결과를 남긴다.

## 의존성과 구현 순서

T001 → T002 뒤 US1의 T003과 T004를 병행하고 T005에서 합친다. US2의 T006과 T007은 서로 다른 파일에서 병행할 수 있다. T008은 T006 뒤, T009는 T002와 T006 뒤, T010은 T009 뒤 진행한다. T011에서 T005·T007·T010을 연결하고, T008과 T011이 끝나면 T012 → T013을 진행한다. 먼저 US1만으로 원본 판정과 조회를 확인하고 US2를 연결해 하나의 시제품으로 전달한다.
