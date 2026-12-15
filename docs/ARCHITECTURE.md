# 구성

생산 품질 대시보드는 Codespace 안에서 실행한다. 실제 사내 시스템과 연결하지 않는다.

## 스택
- Next.js 16.5.1(App Router), React 19.3.1, TypeScript 6.0.3, `pg` 8.23.1. 화면은 기존 `ui/` 디자인 라이브러리(`@repo/ui`).
- yarn workspaces: `app/`, `ui/`
- 챗봇은 `@github/copilot-sdk` 1.0.34와 `@json-render/core`, `@json-render/react` 0.24.0을 사용한다.

## 폴더
| 폴더 | 내용 |
|---|---|
| `app/` | Next.js 앱 |
| `ui/` | 디자인 라이브러리: 컴포넌트, 테마, 토큰 |
| `data/` | 원본 CSV (새 DB를 처음 만들 때 적재) |
| `db/init/` | DB 테이블 정의·적재 SQL |
| `mocks/api/` | WireMock 매핑(외부 API mock) |
| `scripts/demo.sh` | mock과 앱 실행 |

## 서비스 (`compose.yaml`)
| 서비스 | 이미지 | 포트 | 지금 | 나중에 |
|---|---|---|---|---|
| db | postgres:17.12 | 5432 | 시제품 저장소: 제공된 배치 3,240개, CAPA, 공급사 개선 요청, 설비 점검 티켓 | 운영 DB 연결은 범위 밖 |
| api | wiremock/wiremock:3.13.2 | 8080 | 사내 품질 기준 API의 대역 | 사내 API 계약 확인 후 교체 |

## 환경변수 (`app/.env.example`)
| 이름 | mock 값 | 뜻 |
|---|---|---|
| DATABASE_URL | postgres://app:app@localhost:5432/app | 배치 조회, CAPA·공급사 개선 요청·설비 점검 티켓 저장용 연습 DB 접속 |
| API_BASE_URL | http://localhost:8080 | 품질 기준 대역 접속 |
| READONLY_DATABASE_URL | postgres://app_readonly:app_readonly@localhost:5432/app | 챗봇의 읽기 전용 연습 DB 접속 |
| GENERATIVE_UI_MODEL | `claude-haiku-5.5` | 챗봇이 질문을 해석하고 답변 화면을 구성하는 모델 |
| COPILOT_GITHUB_TOKEN / GITHUB_TOKEN | 값은 기록하지 않음 | Codespace의 Copilot 연결 권한. 기존 토큰 사용 |

대역의 품질 기준은 `mocks/api/__files/quality-criteria.json`에 둔다. 앱은 응답을 검증하고 배치 위험과 요약 지표를 같은 정의로 해석한다. 챗봇은 현재 질문과 최근 질문 최대 6개를 Copilot에 보내며, 모델 도구에는 결과 참조만 전달한다. 모델은 임의 SQL을 실행하거나 CAPA를 조회할 수 없다. 숫자와 표는 앱이 DB에서 직접 가져와 화면에 넣는다. 표는 20행씩 표시하며 표 주소가 만료되거나 앱을 다시 시작하면 같은 질문을 다시 해야 한다.

## 실행
`bash scripts/demo.sh` → Codespace에서 비공개로 전달된 포트 3000을 연다. DB와 기준 대역에 내부 접속 포트 5432, 8080을 사용한다. 앱 기동 로그는 `.scratch/app.log`에 남는다.

## 공급사 품질·납기 스코어카드

기존 앱과 Postgres를 사용한다. 강조 경계는 품질 기준 대역이 아니라 전체 배치의 두 원본 값으로 계산한다. `scripts/demo.sh`는 서비스가 준비되면 개선 요청 테이블 정의를 적용한다. 이미 실행한 DB에서도 배치, CAPA 및 저장된 요청을 지우지 않는다. 챗봇의 읽기 역할에는 새 테이블 권한을 주지 않는다. [계획](../specs/002-supplier-scorecard/plan.md)

## 설비 다운타임·안전 현황판

같은 Postgres의 전체 배치로 두 지표의 상위 10% 경계를 구한다. 원본 값으로 판정한 뒤 `점검 대상만 보기`를 적용하며, 한 페이지에 20배치를 표시한다. `scripts/demo.sh`는 새 DB와 기존 DB에 `equipment_inspection_tickets` 테이블을 적용한다. 점검 내용은 배치당 한 건만 저장하며 기존 기록은 보존하고 챗봇의 읽기 범위는 늘리지 않는다. 기존 `DATABASE_URL`, 대역, 포트를 그대로 사용한다. [계획](../specs/003-downtime-safety/plan.md)

## 생산단가 vs 에너지 효율 리포트 (계획)

같은 Postgres의 원본 효율로 하위 10% 경계를 구하고, 그 값 이하인 배치의 생산단가와 효율을 한 페이지에 20개씩 표시한다. `scripts/demo.sh`로 새 DB와 기존 DB에 `energy_saving_tasks` 테이블을 적용할 예정이다. 과제는 배치당 한 건이며 기존 기록, 챗봇 권한, `DATABASE_URL`, 대역, 포트는 그대로 둔다. [계획](../specs/004-energy-efficiency/plan.md)
