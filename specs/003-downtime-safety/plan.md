# 구현 계획: 설비 다운타임·안전 현황판

**브랜치**: `proto/downtime-safety` | **날짜**: 2026-12-15 | **명세**: [spec.md](spec.md)

**상태**: Q-006 계획 승인 완료 (2026-12-15), 승인 범위 구현 완료.

## 요약

생산 품질 화면에서 새 현황판으로 이동한다. 기존 배치 번호 순서로 다운타임 비율과 안전사고 건수를 보고, 어느 기준에 해당하는지 확인한다. `점검 대상만 보기`로 목록을 좁힐 수 있다. 모든 배치에서 기존 기록과 별개인 설비 점검 티켓 한 건을 작성·수정할 수 있다.

## 기술 맥락

| 항목 | 계획 |
|---|---|
| 언어·도구 | TypeScript 6.0.3, Next.js 16.5.1(App Router), React 19.3.1, `pg` 8.23.1, 기존 Yarn 워크스페이스 |
| 저장 | PostgreSQL 17.12의 `production_batches` 3,240행을 그대로 사용하고, 새 `equipment_inspection_tickets`에 배치별 최신 점검 내용만 저장 |
| 화면 | 기존 `@repo/ui` 표·버튼·강조 표시·작성 창 재사용. 20행씩 표시, 1280px·390px에서 탐색 및 저장 가능 |
| 실행 | 현재 Codespace의 `scripts/demo.sh`, Postgres와 기존 품질 기준 WireMock. 새 서비스·변수·패키지 없음 |
| 확인 | 린트·타입·빌드, DB와 화면 비교, 필터·페이지·티켓 등록 및 수정·이전 기능 확인. 새 테스트 모음 없음 |

## 원칙 확인

- 계획 전: Q-005로 업무 규칙이 확정되었다. Q-006 승인 전에는 앱·DB·실행 스크립트를 수정하지 않는다.
- 설계 후: 기존 디자인 시스템과 대역을 유지하고 운영 시스템에 연결하지 않는다. 기존 DB를 지우거나 다시 적재하지 않는다. 챗봇의 읽기 범위와 기존 기록을 그대로 유지한다. 예외 없음.

## 작업 위치

```text
specs/003-downtime-safety/
├── spec.md, plan.md, research.md, data-model.md
├── contracts/interfaces.md
└── quickstart.md, tasks.md
app/src/
├── app/page.tsx
├── app/downtime-safety/
├── app/api/batches/[id]/equipment-inspection-ticket/route.ts
└── lib/downtime-safety.ts, lib/equipment-inspection-tickets.ts
db/init/004-equipment-inspection-tickets.sql
scripts/demo.sh
```

공급사 스코어카드의 원본 경계 조회 방식과 배치별 작성 창을 재사용하되 기존 서비스의 화면·저장 계약은 바꾸지 않는다. [설계 근거](research.md) · [데이터](data-model.md) · [화면과 저장 약속](contracts/interfaces.md) · [실행 확인](quickstart.md)
