# 인터페이스 약속

## 품질 기준 대역

`GET /quality-criteria`는 `batchRisk`(대상 `defectRate`, 비교 `gte`, 값 `4.5`)와 `kpis` 배열을 제공한다. 각 지표는 `id`, `name`, `operation`, `field`, `unit`, `warning`을 갖는다. `warning`은 `gte`와 값 또는 `null`이다.

| ID | 표시 이름 | 연산과 대상 | 단위 | 경고 |
|---|---|---|---|---|
| `averageDefectRate` | 평균 불량률 | `average` / `defectRate` | 1,000개당 개 | `gte: 4.5` |
| `riskyBatchCount` | 위험 배치 수 | `count` / 배치, `batchRisk` 조건 충족분 | 배치 | 없음 |
| `totalProductionVolume` | 총 생산량 | `sum` / `productionVolume` | 개 | 없음 |

연산과 대상은 각각 허용 목록 및 조합으로 검증한다. 응답이 없거나 지원하지 않는 정의면 오류를 표시하고 임의의 숫자 또는 기준으로 대신하지 않는다.

## 대시보드와 시정조치

`GET /`에 요약과 배치 목록을 표시한다. `risk=1`은 위험만 보기, `page`는 1부터 시작한다. 배치에서 저장한 CAPA를 열 수 있고, `PUT /api/batches/:id/capa`에 `{ "action": "조치 내용" }`을 보내면 해당 배치의 기록 하나를 만들거나 갱신한다. 필수 내용이 없거나 없는 배치이면 각각 `400`, `404`로 알린다. 저장에 실패하면 성공으로 표시하지 않는다.

## 챗봇

`POST /api/chat`은 `{ question, history }`(직전 질문 최대 6개)를 받아 검증한 화면 블록을 반환한다. 값은 같은 DB 및 기준에서만 가져온다. 지원하지 않는 질문은 한국어로 범위를 알려 준다. `GET /api/rows?id=…&page=…`는 서버가 발급한 ID에 해당하는 표의 한 페이지(0부터 시작, 최대 20행)와 전체 행 수를 반환한다. 잘못된 페이지는 `400`, 없는 ID나 만료된 조회는 `404`로 알린다.
