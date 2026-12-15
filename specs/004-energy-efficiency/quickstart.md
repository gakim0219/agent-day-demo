# 실행 확인

Q-008 승인 및 구현 후 같은 Codespace에서 진행한다.

1. `bash scripts/demo.sh`로 시작한다. `docker compose ps`에서 DB와 기준 대역 상태를 확인한다. `docker compose exec -T db psql -U app -d app -c 'SELECT count(*) FROM production_batches;'`는 3,240을 반환한다.
2. 전달된 포트 3000의 `/`에서 리포트를 연다. 기준은 약 0.13744이며 목록은 324개, 17페이지다. `?page=17`에 4개가 보이고 1280px·390px에서 표, 페이지 이동, 편집 창을 사용할 수 있다.
3. 같은 `psql` 접속으로 `SELECT id, energy_efficiency, production_cost / production_volume AS unit_cost FROM production_batches WHERE id IN (2911,603,1157);`를 실행한다. 리포트에 경계 미만인 2911번과 경계값과 같은 603번은 있고, 경계를 초과한 1157번은 없다. 처음 두 배치의 표시값은 조회 결과를 표시 자릿수까지 반올림한 값과 맞아야 한다.
4. 기존 과제가 없는 두 대상 배치에서 다른 내용을 남긴 뒤 다시 열어 확인한다. 한 배치만 수정하고 최신 내용 한 건만 남으며 다른 배치는 바뀌지 않는지 확인한다. 빈 입력, 조회·저장 오류 처리와 대상이 아닌 배치 요청은 [화면과 저장 약속](contracts/interfaces.md)과 대조한다. 공용 DB라면 검증에 만든 행만 정리하고 기존 기록을 덮어쓰지 않는다.
5. 린트·타입·빌드 및 [기능 지도](../../docs/FEATURE_MAP.md)의 기존 화면과 기록 흐름을 확인한다. 챗봇은 기존 범위 그대로 응답하고 읽기 역할로 과제 표에는 접근할 수 없어야 한다.
