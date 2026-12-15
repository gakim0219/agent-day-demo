# 승인 후 시제품 검수

**전제:** 승인된 작업을 구현한 뒤 저장소 Codespace에서 실행한다. Docker Compose, Node.js, Yarn, `psql`, 기존 Codespace Copilot 권한이 필요하다.

1. `yarn build`, `yarn lint`, `yarn check-types`를 실행한다. `bash scripts/demo.sh`로 시작해 `docker compose ps`와 `curl -fsS http://localhost:3000/`으로 실행 상태를 확인한다.
2. `docker compose exec -T db psql -U app -d app -c 'SELECT count(*), avg(defect_rate), count(*) FILTER (WHERE defect_rate >= 4.5), sum(production_volume) FROM production_batches;'`를 실행한다. 원본 CSV 기준 3,240행, 평균 약 2.749116, 위험 376배치, 생산량 1,777,215개이다. 평균 표시가 2.75이고 초기 요약에는 경고가 없어야 한다.
3. 위험만 보기에서 두 페이지 이상을 열고 DB에서 같은 조건의 배치 번호와 비교한다. 별도 검수 데이터나 대역 기준 변경으로 기준과 정확히 같은 값이 포함되는지, 평균 경고도 `이상`인지 확인한 뒤 원래 대역으로 되돌린다. 대역의 정의 오류가 0이나 정상 표시로 가려지지 않는지 확인한다.
4. 문제 배치에서 CAPA를 등록해 다시 열고, 수정해 다시 연다. DB에 같은 배치 한 행과 최신 내용이 있는지, 빈 내용은 거절되고 기존 내용은 남는지 확인한다.
5. 챗봇에 “평균 불량률은?” 및 “위험 배치를 보여 줘.”를 보내 `psql` 값과 비교한다. 반환한 조회 ID로 `/api/rows`의 다음 페이지를 열고 배치 번호와 전체 행 수가 일치하는지 확인한다. CAPA 질문은 거절해야 한다.
6. 읽기 전용 역할로 테이블별 조회 권한과 쓰기 거부를 확인하고, 챗봇의 조회 도구가 CAPA 읽기를 허용하지 않음을 확인한다. 1280px과 390px에서 표 페이지, CAPA 입력, 오른쪽 아래 챗봇을 조작한다.
