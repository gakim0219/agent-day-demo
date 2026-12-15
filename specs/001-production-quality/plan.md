# 구현 계획: 생산 품질 대시보드

**브랜치**: `proto/production-quality` | **날짜**: 2026-12-15 | **명세**: [spec.md](spec.md)

## 요약

제공받은 3,240개 배치를 PostgreSQL에 적재한다. 품질 기준 대역에서 정의를 읽어 같은 데이터로 요약과 위험 배치 목록을 보여준다. 담당자는 배치당 한 건의 CAPA를 저장하고 수정한다. 오른쪽 아래 챗봇은 배치와 품질 지표에 대해서만 숫자나 페이지가 있는 표로 답한다.

## 기술 맥락

| 항목 | 계획 |
|---|---|
| 언어·앱 | Node.js 22 이상, TypeScript 6.0.3, Next.js 16.5.1 App Router, React 19.3.1 |
| 화면 | 기존 `ui/` 컴포넌트·토큰. 한 페이지에 요약과 배치 목록, 배치에서 CAPA 열기, 하단 우측 챗봇 |
| 저장소 | PostgreSQL 17.12 및 `pg` 8.23.1. 원본 CSV의 17열 보존. 행 순서로 시제품 배치 번호 부여 |
| 외부 연결 | WireMock 3.13.2가 품질 기준 제공. Copilot SDK와 `@json-render`의 호환 버전을 설치해 고정 |
| 실행·검수 | 현재 Codespace의 Docker Compose, 포트 3000. 기존 빌드·타입·린트와 실제 화면, HTTP, `psql` 검수. 새 테스트 모음 없음 |
| 규모·제약 | 3,240행, 목록/챗봇 표 20행씩. 1280px·390px에서 조작 가능. 운영 SLA나 실서비스 연결 없음 |

## 원칙 준수

- **설계 전·후 통과:** Q-001 답을 기록했으며, 승인 전에는 계획/문서/데이터만 변경한다.
- **설계 전·후 통과:** 실제 사내 기준 API는 호출하지 않는다. 모든 집계는 한 DB에서 수행하며 챗봇은 조회 전용으로 연결한다. 모델에는 질의에 필요한 제한된 결과만 제공한다.
- **설계 전·후 통과:** `ui/`의 컴포넌트와 토큰을 쓰고 누락된 대화·답변 블록은 그 안에 추가한다. 정한 두 화면 너비에서 확인한다.

## 파일과 설계

| 경로 | 역할 |
|---|---|
| `app/src/app/`, `app/src/lib/` | 대시보드와 CAPA, 챗봇·행 조회 경로, 품질 기준 검증과 DB 조회 |
| `ui/src/components/` | 기존 카드·표·양식과 새 챗봇/답변 블록 |
| `db/init/`, `data/` | DB 역할, 테이블 정의, CSV 적재 |
| `mocks/api/` | 품질 기준 HTTP 응답 |
| `compose.yaml`, `app/.env.example`, `scripts/demo.sh` | 기존 실행 틀 확장 |

설계 결정은 [research.md](research.md), 저장 구조는 [data-model.md](data-model.md), 통신 약속은 [contracts/interfaces.md](contracts/interfaces.md), 검수 절차는 [quickstart.md](quickstart.md)에 있다. 구현 순서는 [tasks.md](tasks.md)에 둔다.

## 복잡성

원칙 예외 없음. 별도 웹 서비스, 검색 서버, 작업 큐, 로그인은 추가하지 않는다.
