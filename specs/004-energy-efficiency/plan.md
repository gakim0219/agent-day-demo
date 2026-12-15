# 구현 계획: 생산단가 vs 에너지 효율 리포트

**브랜치**: `proto/energy-efficiency` | **날짜**: 2026-12-15 | **명세**: [spec.md](spec.md)

**상태**: Q-008 승인 완료 (2026-12-15). 리포트와 과제 저장 구현 완료.

## 요약

기존 품질 화면에서 리포트를 열면 에너지 효율이 낮은 배치의 제품 한 개당 생산단가와 효율이 나란히 표시된다. 전체 배치에서 하위 10% 경계를 계산하고 동점을 포함한다. 표시만 반올림한다. 각 줄에서 에너지 절감 과제 한 건을 남기거나 수정할 수 있다.

## 기술 맥락

| 항목 | 계획 |
|---|---|
| 언어·도구 | TypeScript 6.0.3, Next.js 16.5.1(App Router), React 19.3.1, `pg` 8.23.1, 기존 Yarn 워크스페이스 |
| 저장 | PostgreSQL 17.12의 `production_batches` 3,240행을 재사용하고 새 `energy_saving_tasks`에 배치별 과제 한 건을 저장 |
| 조회 | PostgreSQL `numeric`으로 비교·계산. 조회당 같은 스냅숏에서 경계·건수·페이지를 구한다. 기존 배치 번호 순서로 20행씩 표시 |
| 화면 | 기존 `@repo/ui` 표·페이지 이동·버튼과 `BatchNoteEditor` 재사용. 생산단가 소수 둘째 자리, 효율과 경계 근삿값 소수 다섯째 자리까지 표시. 1280px·390px에서 사용 가능 |
| 실행 | 현재 Codespace의 `scripts/demo.sh`, Postgres 및 기존 품질 기준 WireMock. 새 서비스·변수·패키지 없음 |
| 확인 | 린트·타입·빌드, DB와 화면 비교, 경계·페이지·과제 등록 및 수정·이전 기능 확인. 새 테스트 모음 없음 |

## 원칙 확인

- 계획 전: Q-007로 업무 규칙을 확정했다. Q-008 승인 전에는 앱·DB·실행 스크립트를 수정하지 않는다.
- 설계 후: 기존 디자인 시스템과 대역을 유지하고 운영 시스템에 연결하지 않는다. 기존 DB를 지우거나 다시 적재하지 않는다. 챗봇의 읽기 범위와 기존 기록을 그대로 유지한다. 예외 없음.

## 작업 위치

```text
specs/004-energy-efficiency/
├── spec.md, plan.md, research.md, data-model.md
├── contracts/interfaces.md
└── quickstart.md, tasks.md
app/src/
├── app/page.tsx
├── app/energy-efficiency/
├── app/api/batches/[id]/energy-saving-task/route.ts
└── lib/energy-efficiency.ts, lib/energy-saving-tasks.ts
db/init/005-energy-saving-tasks.sql
scripts/demo.sh
```

[설계 근거](research.md) · [데이터](data-model.md) · [화면과 저장 약속](contracts/interfaces.md) · [실행 확인](quickstart.md)
