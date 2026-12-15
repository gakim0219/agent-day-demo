# 작업 목록: 설비 다운타임·안전 현황판

**입력**: [명세](spec.md), [계획](plan.md), [설계 근거](research.md), [데이터 모델](data-model.md), [화면과 저장 약속](contracts/interfaces.md), [실행 확인](quickstart.md)

## 1단계: 준비

- [ ] T001 `docs/OPEN_QUESTIONS.md`에서 Q-006 승인 기록을 확인하고 `compose.yaml` 및 `ui/`의 기존 대역과 디자인을 유지한다.

## 2단계: 공통 기반

- [ ] T002 `db/init/004-equipment-inspection-tickets.sql`에 [데이터 모델](data-model.md)의 `equipment_inspection_tickets.batch_id`와 `equipment_inspection_tickets.content` 제약을 구현하고 챗봇 역할에 권한을 주지 않는다.
- [ ] T003 `scripts/demo.sh`에서 서비스 기동 후 T002의 SQL을 기존 DB에도 적용한다. 오류 시 중단하고 기존 배치와 기록을 보존한다.

## 3단계: 사용자 이야기 1 — 점검할 배치 찾기 (P1)

**독립 확인:** 네 가지 사유 조합, 경계값 동점, 전체·대상 전환과 같은 필터에서 페이지 이동을 확인한다.

- [ ] T004 [P] [US1] `app/src/lib/downtime-safety.ts`에서 [데이터 모델](data-model.md)의 `production_batches.id`, `production_batches.downtime_percentage`, `production_batches.safety_incidents`를 사용해 전체 자료의 원본 경계·사유와 필터가 적용된 페이지를 조회한다.
- [ ] T005 [P] [US1] `app/src/app/page.tsx`에 기존 디자인 시스템으로 현황판 링크를 추가한다.
- [ ] T006 [US1] `app/src/app/downtime-safety/page.tsx`에 [화면 계약](contracts/interfaces.md)에 따라 돌아가기, 지표와 사유, 필터, 페이지 이동, 조회 실패와 빈 상태를 표시한다.

## 4단계: 사용자 이야기 2 — 배치별 설비 점검 티켓 남기기 (P2)

**독립 확인:** 두 배치에 각각 저장해 다시 열고 한 배치를 수정한다. 두 배치에 한 건씩만 남으며 기존 기록은 바뀌지 않는다.

- [ ] T007 [P] [US2] `app/src/lib/equipment-inspection-tickets.ts`에서 [데이터 모델](data-model.md)의 `equipment_inspection_tickets.batch_id`와 `equipment_inspection_tickets.content`를 조회하고 기존 배치에만 삽입 또는 교체한다.
- [ ] T008 [P] [US2] `app/src/app/downtime-safety/inspection-ticket-editor.tsx`에서 `app/src/app/batch-note-editor.tsx`를 재사용해 조회·등록·수정 창을 열고 공백과 저장 실패를 처리한다.
- [ ] T009 [US2] `app/src/app/api/batches/[id]/equipment-inspection-ticket/route.ts`에 [저장 계약](contracts/interfaces.md)대로 조회·저장 및 오류 응답을 구현한다.
- [ ] T010 [US2] `app/src/app/downtime-safety/page.tsx`의 모든 행에서 해당 배치의 티켓 작성 창을 열 수 있게 한다.

## 5단계: 확인 및 전달

- [ ] T011 `docs/FEATURE_MAP.md`, `docs/ARCHITECTURE.md`, `docs/GLOSSARY.md`, `specs/003-downtime-safety/plan.md`를 실제 동작과 일치시킨다.
- [ ] T012 `specs/003-downtime-safety/quickstart.md`에 따라 Codespace에서 린트·타입·빌드, 서비스와 행 수, 화면, 저장, 기존 기능을 확인한다. 브랜치에 커밋하고 푸시한 다음 PR을 열고 `.scratch/handback.md`에 결과를 남긴다.

## 의존성과 구현 순서

T001 → T002 → T003 이후 T004와 T005를 병행하고 T006에서 합친다. T007과 T008은 저장 계약을 기준으로 병행할 수 있다. T009는 T007 이후, T010은 T006·T008·T009 이후 진행한다. 두 이야기가 끝난 뒤 T011 → T012를 진행한다. 먼저 이야기 1만으로 원본 판정과 조회를 확인하고, 이야기 2를 연결해 하나의 시제품으로 전달한다.
