# 구현 계획: 공급사 품질·납기 스코어카드

**브랜치**: `proto/supplier-scorecard` | **날짜**: 2026-12-15 | **명세**: [spec.md](spec.md)

**상태**: Q-004 승인 완료 (2026-12-15), 구현 완료.

## 요약

품질 대시보드에서 `/supplier-scorecard`로 이동해 기존 배치 번호 순서로 두 원본 지표를 본다. 전체 배치에서 한 번 정한 두 경계값을 모든 페이지에 적용하고, 해당하는 사유를 모두 표시한다. 각 배치에서 개선 요청을 작성·수정하며 기존 CAPA는 건드리지 않는다.

## 기술 맥락

| 항목 | 계획 |
|---|---|
| 언어·도구 | TypeScript 6.0.3, Next.js 16.5.1, React 19.3.1, `pg` 8.23.1, 기존 Yarn 워크스페이스 |
| 저장 | PostgreSQL 17.12의 `production_batches` 재사용. 별도 `supplier_improvement_requests`에 배치별 최신 내용 저장 |
| 화면 | 기존 `@repo/ui` 디자인과 배치 페이지 이동 방식 재사용, 20행씩 표시, 1280px·390px에서 전체 원본 값과 동작에 접근 |
| 실행 | 기존 Codespace의 `scripts/demo.sh`, Postgres 및 품질 기준 WireMock. 새 서비스·변수·패키지 없음 |
| 규모·확인 | 원본 배치 3,240개. 타입·린트·빌드, DB와 화면 비교, 등록·재열기·수정 및 기존 기능 동작 확인. 새 테스트 모음 없음 |

## 원칙 확인

- 계획 전: Q-003으로 업무 기준이 확정되었다. Q-004 승인 전에는 코드·스키마·실행 스크립트를 수정하지 않는다.
- 설계 후: 기존 대역과 UI를 사용한다. 데이터 적재를 반복하지 않고 같은 DB에 기록을 추가한다. 챗봇의 읽기 범위와 기존 품질 기준·CAPA는 유지한다. 예외 없음.

## 작업 위치

```text
specs/002-supplier-scorecard/
├── spec.md
├── plan.md
├── research.md
├── data-model.md
├── contracts/interfaces.md
├── quickstart.md
└── tasks.md

app/src/
├── app/page.tsx
├── app/supplier-scorecard/
├── app/api/batches/[id]/supplier-improvement-request/route.ts
└── lib/supplier-scorecard.ts, lib/supplier-improvement-requests.ts
db/init/003-supplier-improvement-requests.sql
scripts/demo.sh
```

기존 앱과 DB에 더한다. 작성 창에서 CAPA와 공유할 수 있는 동작은 기존 UX와 API 계약을 유지하며 작은 공통 컴포넌트로 재사용한다. [설계 근거](research.md) · [데이터](data-model.md) · [화면과 저장 약속](contracts/interfaces.md) · [실행 확인](quickstart.md)
