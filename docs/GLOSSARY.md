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
| 공급사 개선 요청 | 배치에 남기는 수정 가능한 요청 한 건. CAPA와 별개 | `supplier_improvement_requests` (예정) |
