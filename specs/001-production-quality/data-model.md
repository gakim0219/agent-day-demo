# 데이터 구조

| 대상 | 필드와 제약 |
|---|---|
| `production_batches` | `id` 기본 키: 첫 CSV 데이터 행부터 순서대로 생성. 정수형: `production_volume`, `delivery_delay`, `maintenance_hours`, `safety_incidents`, `defect_status`. 나머지 숫자 열: `production_cost`, `supplier_quality`, `defect_rate`, `quality_score`, `downtime_percentage`, `inventory_turnover`, `stockout_rate`, `worker_productivity`, `energy_consumption`, `energy_efficiency`, `additive_process_time`, `additive_material_cost`. 원본 17열은 모두 필수. |
| `capa` | `batch_id`가 기본 키이자 `production_batches.id` 참조. `action`은 공백만으로 저장할 수 없는 필수 텍스트. 기존 배치에만 저장한다. 최초 입력 시 생성, 다시 저장 시 같은 행 갱신. 상태 필드 없음. |
| 품질 기준 | DB가 아닌 [품질 기준 응답](contracts/interfaces.md)에 둔다. 위험 판정은 저장 상태가 아닌 `defect_rate >= 기준값`으로 계산한다. 원본 `defect_status`는 이 판정과 무관하다. |
| 챗봇 표 조회 | 서버가 승인한 조회 조건에 ID를 붙인다. 사용자에게 SQL을 주거나 받지 않는다. 조회가 만료되면 다시 질문하도록 안내한다. 저장된 CAPA는 답변 대상이 아니다. |

첫 적재 때 CSV의 헤더 아래 3,240개 행을 `COPY`한다. `defect_rate`의 단위는 생산품 1,000개당 불량 개수이며 값은 변환하지 않는다. 데이터는 [원본 CSV](../../data/manufacturing_defect_dataset.csv)와 비교한다.
