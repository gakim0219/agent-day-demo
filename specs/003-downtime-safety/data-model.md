# 데이터 모델

| 대상 | 필드 | 규칙 |
|---|---|---|
| 기존 `production_batches` | `id` (`integer`), `downtime_percentage` (`numeric`), `safety_incidents` (`integer`) | 기존 배치 번호와 같은 `%` 및 건수 원본 값. 읽기 전용으로 재사용. |
| 새 `equipment_inspection_tickets` | `batch_id` (`integer`), `content` (`text`) | `batch_id`는 기본 키이며 `production_batches.id` 참조. `content`는 필수이고 공백만 허용하지 않는다. |

미등록 배치는 티켓 행이 없다. 처음 저장하면 한 행을 만들고, 다시 저장하면 해당 배치의 내용을 교체한다. 이력·담당자·별도 상태는 없다. CAPA 및 공급사 개선 요청은 변경하지 않는다. 챗봇 역할은 티켓에 접근할 수 없다.

강조 사유는 저장하지 않는다. 전체 배치에서 지표별 경계를 구하고 각 원본 값과 비교한다. 두 사유는 독립이며 필터에선 둘 중 하나라도 해당하는 배치를 한 줄만 포함한다.
