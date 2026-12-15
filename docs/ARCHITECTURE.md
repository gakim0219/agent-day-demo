# 구성

아래는 기존 실행 틀과 승인 후 적용할 계획이다. 품질 화면과 데이터 적재는 아직 구현하지 않았다.

## 스택
- Next.js 16.5.1(App Router), React 19.3.1, TypeScript 6.0.3, `pg` 8.23.1. 화면은 기존 `ui/` 디자인 라이브러리(`@repo/ui`).
- yarn workspaces: `app/`, `ui/`
- 챗봇은 Copilot SDK와 화면 블록 라이브러리(`@json-render`) 사용 예정. 설치할 버전은 잠금 파일에 고정한다.

## 폴더
| 폴더 | 내용 |
|---|---|
| `app/` | Next.js 앱 |
| `ui/` | 디자인 라이브러리: 컴포넌트, 테마, 토큰 |
| `data/` | 원본 CSV (새 DB를 처음 만들 때 적재 예정) |
| `db/init/` | DB 테이블 정의·적재 SQL |
| `mocks/api/` | WireMock 매핑(외부 API mock) |
| `scripts/demo.sh` | mock과 앱 실행 |

## 서비스 (`compose.yaml`)
| 서비스 | 이미지 | 포트 | 지금 | 나중에 |
|---|---|---|---|---|
| db | postgres:17.12 | 5432 | 시제품 저장소: 제공된 배치 3,240개와 CAPA | 운영 DB 연결은 범위 밖 |
| api | wiremock/wiremock:3.13.2 | 8080 | 사내 품질 기준 API의 대역 (연결 예정) | 사내 API 계약 확인 후 교체 |

## 환경변수 (`app/.env.example`)
| 이름 | mock 값 | 뜻 |
|---|---|---|
| DATABASE_URL | postgres://app:app@localhost:5432/app | 배치 조회와 CAPA 저장용 연습 DB 접속 |
| API_BASE_URL | http://localhost:8080 | 품질 기준 대역 접속 |
| READONLY_DATABASE_URL | postgres://app_readonly:app_readonly@localhost:5432/app | 챗봇의 읽기 전용 연습 DB 접속 (예정) |
| GENERATIVE_UI_MODEL | `claude-haiku-5.5` 후보 | 챗봇 모델 (예정, 구현 시 연결 권한 확인) |
| COPILOT_GITHUB_TOKEN / GITHUB_TOKEN | 값은 기록하지 않음 | Codespace의 Copilot 연결 권한. 기존 토큰 사용 |

대역의 품질 기준은 `mocks/api/`에 둔다. 앱은 응답을 검증하고 배치 위험과 요약 지표를 같은 정의로 해석한다. 챗봇에는 CAPA를 제공하지 않는다.

## 실행
`bash scripts/demo.sh` → 포트 3000
