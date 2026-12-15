# 용어집

| 용어 | 뜻 | 코드 이름 |
|---|---|---|
| 생산 배치 | 품질을 보는 생산 단위. 시제품에서는 원본 데이터 한 행 | `batch` |
| 불량률 | 생산품 1,000개당 불량 개수. 원본 값을 변환하지 않음 | `DefectRate` (원본), `defect_rate` (DB) |
| 위험 배치 | 불량률이 품질 기준 대역의 기준값 이상인 배치. 초기 기준은 1,000개당 4.5개 | `risky` |
| KPI | 품질 요약에 표시하는 수치 지표 | `kpis` |
| CAPA | 문제가 있는 배치에 남기는 조치 내용. 배치당 한 건이며 별도 상태 없음 | `capa` |
| 공급사 품질 | 배치로 받은 원본 품질 값. 단위 미확인 | `SupplierQuality` (원본), `supplier_quality` (DB) |
| 납기 지연 | 배치로 받은 원본 지연 값. 단위 미확인 | `DeliveryDelay` (원본), `delivery_delay` (DB) |
| 공급사 개선 요청 | 배치에 남기는 수정 가능한 요청 한 건. CAPA와 별개 | `supplier_improvement_requests` |
| 다운타임 비율 | 배치별 설비 정지 비율(%). 시간으로 환산하지 않음 | `DowntimePercentage` (원본), `downtime_percentage` (DB) |
| 안전사고 건수 | 배치에 기록된 안전사고 수(건) | `SafetyIncidents` (원본), `safety_incidents` (DB) |
| 점검 대상 | 다운타임 비율이나 안전사고 건수가 각 지표의 전체 배치 상위 10% 경계값 이상인 배치 | `highDowntime`, `manyIncidents` |
| 설비 점검 티켓 | 배치에 남기는 수정 가능한 점검 내용 한 건. CAPA 및 공급사 개선 요청과 별개 | `equipment_inspection_tickets` |
| 생산단가 | 배치 총비용을 생산량으로 나눈 제품 한 개당 비용. 통화 미확인 | `ProductionCost` / `ProductionVolume` (원본), `production_cost` / `production_volume` (DB) |
| 에너지 효율 | 원본 척도로 보는 배치별 효율 값. 단위 미확인 | `EnergyEfficiency` (원본), `energy_efficiency` (DB) |
| 저효율 배치 | 에너지 효율이 전체 배치 하위 10%의 경계값 이하인 배치. 반올림 전 값으로 판정 | `energy_efficiency` (DB) |
| 에너지 절감 과제 | 저효율 배치에 남기는 수정 가능한 과제 한 건. 기존 기록과 별개 | `energy_saving_tasks` (계획) |
