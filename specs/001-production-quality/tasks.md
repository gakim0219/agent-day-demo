---
description: 생산 품질 대시보드 구현 작업
---

# 작업 목록: 생산 품질 대시보드

**입력:** [명세](spec.md), [계획](plan.md), [설계 결정](research.md), [데이터 구조](data-model.md), [인터페이스](contracts/interfaces.md)

**시작 조건:** Q-002 계획 승인. `[P]`는 선행 조건을 마친 뒤 다른 표시 작업과 파일 충돌 없이 진행할 수 있다. 새 테스트 모음 대신 [실제 검수 절차](quickstart.md)를 사용한다.

## 1. 실행 준비

- [ ] T001 기존 Next.js·`@repo/ui` 작업 공간과 Codespace 실행 포트를 확인하고 챗봇 모델/읽기 전용 DB 설정과 서버·화면 의존성을 `app/src/config/env.ts`, `app/.env.example`, `app/package.json`, `ui/package.json`, `yarn.lock`, `app/next.config.mjs`에 반영한다. 설치 버전을 고정하고 연결 설정 문제는 명시한다.
- [ ] T002 `scripts/demo.sh`, `compose.yaml`에서 DB 및 대역의 준비 상태와 포트 3000 앱 기동을 확인하도록 구성한다.

## 2. 공통 기반

- [ ] T003 [P] `db/init/000-readonly-role.sql`에 `app_readonly`의 연결, 스키마 사용 및 기본 SELECT 권한, 기본 읽기 전용 트랜잭션과 시간 제한을 둔다.
- [ ] T004 [P] `db/init/001-schema.sql`에 [data-model.md](data-model.md)의 `production_batches.id`, `production_batches.production_volume`, `production_batches.delivery_delay`, `production_batches.maintenance_hours`, `production_batches.safety_incidents`, `production_batches.defect_status`, `production_batches.production_cost`, `production_batches.supplier_quality`, `production_batches.defect_rate`, `production_batches.quality_score`, `production_batches.downtime_percentage`, `production_batches.inventory_turnover`, `production_batches.stockout_rate`, `production_batches.worker_productivity`, `production_batches.energy_consumption`, `production_batches.energy_efficiency`, `production_batches.additive_process_time`, `production_batches.additive_material_cost`를 구현한다.
- [ ] T005 [P] `mocks/api/mappings/quality-criteria.json`, `mocks/api/__files/quality-criteria.json`에 계약의 품질 기준 대역을 구성한다.
- [ ] T006 `db/init/002-load.sql`에서 `data/manufacturing_defect_dataset.csv`의 17개 열을 헤더 아래부터 `COPY`하고 파일과 DB의 3,240행을 대조한다.
- [ ] T007 `app/src/lib/quality-criteria.ts`에서 API 응답을 검증하고 배치 위험·지표 경고를 구분한다. 허용 조합 밖의 정의 및 연결 실패를 명시적 오류로 처리한다.

## 3. US1 — 품질 현황 요약 (P1)

**독립 검수:** DB의 평균·위험 배치 수·생산량과 카드의 명칭·단위·경고를 대조한다.

- [ ] T008 [US1] `app/src/lib/quality-metrics.ts`에서 정의된 연산·대상만 허용하고 DB에서 평균·개수·합계를 구한다. 위험 기준과 경고 기준은 표시용 반올림 전 값으로 비교한다.
- [ ] T009 [US1] `app/src/app/page.tsx`, `app/src/app/quality-summary.tsx`에 디자인 시스템 카드를 이용해 요약, 데이터 없음, 기준 조회 실패를 구별해 표시한다.

## 4. US2 — 배치 목록과 위험 전용 보기 (P1)

**독립 검수:** 페이지가 바뀌어도 DB 기준과 같은 배치만 위험 목록에 나온다. 경계값을 포함한다.

- [ ] T010 [P] [US2] `app/src/lib/production-batches.ts`에 공통 기준을 쓰는 배치 쿼리, 안정적인 정렬, 전체 행 수와 20행 페이지를 구현한다.
- [ ] T011 [P] [US2] `app/src/app/batch-list.tsx`에 기존 표·배지·페이지 컴포넌트로 배치 번호, 생산량, 불량률과 위험 표시, 위험만 보기, 빈 결과와 실패 안내를 구현한다.
- [ ] T012 [US2] `app/src/app/page.tsx`에서 배치 목록과 위험 필터를 요약과 함께 연결한다.

## 5. US3 — 시정조치 등록·수정 (P1)

**독립 검수:** 배치에 내용을 등록하고 다시 연 다음 수정한다. 같은 배치에 최신 한 행만 남고 빈 입력은 거절된다.

- [ ] T013 [US3] `db/init/001-schema.sql`에 [data-model.md](data-model.md)의 `capa.batch_id`, `capa.action`을 구현한다.
- [ ] T014 [US3] `app/src/lib/capa.ts`, `app/src/app/api/batches/[id]/capa/route.ts`에서 [data-model.md](data-model.md)의 `capa.batch_id`, `capa.action`에 따라 조회와 저장을 처리한다. 매개변수 바인딩, 원자적 갱신, 오류 응답을 적용한다.
- [ ] T015 [US3] `app/src/app/capa-editor.tsx`, `app/src/app/batch-list.tsx`에 기존 대화상자·입력으로 저장, 다시 열기, 실패 안내를 연결한다.

## 6. US4 — 데이터 챗봇 (P2)

**독립 검수:** 평균 질문과 위험 목록 질문을 DB와 대조하고 표의 다음 페이지를 확인한다. CAPA 질문은 거절한다.

- [ ] T016 [P] [US4] `ui/src/components/generative-catalog/index.ts`, `ui/src/components/generative-view/index.tsx`, `ui/src/components/chat-widget/index.tsx`에 기본 화면 블록, 페이지가 있는 표, 오른쪽 아래 대화 UI를 기존 디자인으로 구현한다.
- [ ] T017 [P] [US4] `app/src/lib/readonly-db.ts`, `app/src/lib/saved-queries.ts`, `app/src/app/api/rows/route.ts`에 읽기 전용 연결, 승인된 조회 식별자와 20행 페이지, 입력 및 만료 오류 응답을 구현한다.
- [ ] T018 [US4] `app/src/lib/ui-notes.ts`, `app/src/lib/generate-ui.ts`, `app/src/app/api/chat/route.ts`에 데이터 의미, 제한된 배치·요약 도구, 기존 Copilot 토큰으로 질문 처리, 화면 블록 검증을 연결한다. CAPA와 임의 SQL을 모델에 허용하지 않는다.
- [ ] T019 [US4] `app/src/app/layout.tsx`에 대화 UI를 연결하고 수치와 목록, 오류, 이전 질문 문맥을 표시한다.

## 7. 통합 및 전달

- [ ] T020 `specs/001-production-quality/quickstart.md`대로 빌드·타입·린트·서비스·행 수·DB 역할·화면 너비와 F-01~F-04를 실제 확인한다.
- [ ] T021 실제 코드와 실행 방법을 `docs/ARCHITECTURE.md`, `docs/FEATURE_MAP.md`에 반영하고 작업 브랜치의 PR 및 `.scratch/handback.md`로 결과를 전달한다.

## 선행 관계와 진행 순서

실행 준비 → 공통 기반 → US1 요약(첫 검수 지점) → US2 목록 → US3 CAPA 연결. US4의 화면과 읽기 전용 조회는 공통 기반 뒤 함께 진행할 수 있고, 지표·목록 계산을 재사용한 뒤 배치 질문을 통합한다. 네 기능이 완료된 후 통합 검수한다.

US1은 집계 쿼리 후 카드, US2는 목록 화면과 DB 조회를 병렬로 작업한 후 연결한다. US3은 DB 제약 → 저장 경로 → 편집 화면 순서이다. US4는 화면 블록과 조회 쪽을 병렬로 작업하고 질문 경로와 화면을 연결한다. 모든 기능을 한 승인 계획 안에서 완성하며, 중간 검수 지점은 범위를 줄이는 배포가 아니다.
