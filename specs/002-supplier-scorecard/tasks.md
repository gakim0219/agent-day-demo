# 작업 목록: 공급사 품질·납기 스코어카드

**입력**: [명세](spec.md), [계획](plan.md), [설계 근거](research.md), [데이터 모델](data-model.md), [화면과 저장 약속](contracts/interfaces.md), [실행 확인](quickstart.md)

## 1단계: 준비

- [ ] T001 `docs/OPEN_QUESTIONS.md`의 Q-004 승인 기록을 확인하고, 기존 앱·UI와 `compose.yaml`의 대역을 유지한다.

## 2단계: 공통 기반

- [ ] T002 `db/init/003-supplier-improvement-requests.sql`에 [데이터 모델](data-model.md)의 `supplier_improvement_requests.batch_id`와 `supplier_improvement_requests.content` 제약을 구현하고 새 테이블을 챗봇의 읽기 역할에서 제외한다.
- [ ] T003 `scripts/demo.sh`에서 서비스 기동 후 T002의 SQL을 기존 DB에도 적용하고 오류 시 중단한다. 기존 적재 및 CAPA를 보존한다.

## 3단계: 사용자 이야기 1 — 확인이 필요한 배치 찾기 (P1)

**독립 확인:** 품질만, 납기만, 둘 다, 해당 없음의 네 가지 사유 표시를 비교하고 경계 동점과 페이지 이동을 확인한다.

- [ ] T004 [P] [US1] `app/src/lib/supplier-scorecard.ts`에서 [데이터 모델](data-model.md)의 `production_batches.id`, `production_batches.supplier_quality`, `production_batches.delivery_delay`를 사용해 전체 경계·사유와 배치 번호 순서의 페이지를 조회한다. 원본 정밀도를 유지한다.
- [ ] T005 [P] [US1] `app/src/app/page.tsx`에 기존 디자인 시스템으로 스코어카드 링크를 추가한다.
- [ ] T006 [US1] `app/src/app/supplier-scorecard/page.tsx`에 돌아가기, 원본 값, 단위 미확인 안내, 조건별 사유, 페이지 이동과 조회 실패·빈 상태를 표시한다.

## 4단계: 사용자 이야기 2 — 배치별 개선 요청 남기기 (P2)

**독립 확인:** 두 배치에 각각 저장하고 다시 열어 구분한다. 한 배치를 수정하면 그 배치에만 최신 내용 한 건이 남고 CAPA는 그대로인지 확인한다.

- [ ] T007 [P] [US2] `app/src/lib/supplier-improvement-requests.ts`에서 [데이터 모델](data-model.md)의 `supplier_improvement_requests.batch_id`와 `supplier_improvement_requests.content`를 조회하고, 기존 배치에만 삽입 또는 교체한다.
- [ ] T008 [US2] `app/src/app/api/batches/[id]/supplier-improvement-request/route.ts`에 [계약](contracts/interfaces.md)대로 조회·저장 및 오류 응답을 구현한다.
- [ ] T009 [P] [US2] `app/src/app/supplier-scorecard/improvement-request-editor.tsx`에 기존 CAPA 흐름과 디자인 시스템을 이용해 조회, 저장, 재편집 창을 구현한다. 공백 입력을 거절하고 저장 실패 시 입력을 유지한다.
- [ ] T010 [US2] `app/src/app/supplier-scorecard/page.tsx`의 모든 행에서 해당 배치의 요청 창을 열 수 있게 한다.

## 5단계: 실행 및 전달

- [ ] T011 `docs/FEATURE_MAP.md`, `docs/ARCHITECTURE.md`, `docs/GLOSSARY.md`를 실제 동작과 일치시키고 계획 상태를 업데이트한다.
- [ ] T012 `specs/002-supplier-scorecard/quickstart.md`에 따라 빌드·타입·린트와 서비스·행 수·화면·DB 저장·기존 기능을 확인한다. 브랜치에 커밋하고 푸시한 다음 PR을 열고 `.scratch/handback.md`에 결과를 남긴다.

## 의존성과 구현 순서

T001 → T002 → T003. 이후 US1은 T004와 T005를 병행하고 T006에서 합친다. US2의 T007과 T009는 서로 다른 파일에서 [계약](contracts/interfaces.md)을 기준으로 병행할 수 있다. T008은 T007 뒤에, T010은 T006·T008·T009 뒤에 진행한다. 두 이야기가 끝난 뒤 T011 → T012를 진행한다.

먼저 US1만으로 원본 값과 강조 기준을 확인한다. 그 화면에 US2를 붙여 저장 흐름을 확인한 후 하나의 시제품으로 전달한다.
