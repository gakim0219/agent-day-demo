# 실행 및 확인

계획 승인 및 구현 후 현재 Codespace에서 확인한다.

1. `yarn lint`, `yarn check-types`, `yarn build`를 실행한다. `bash scripts/demo.sh`로 시작하고 `docker compose ps`로 DB와 기준 대역을 확인한다. `docker compose exec -T db psql -U app -d app -c 'SELECT count(*) FROM production_batches;'`는 `3240`을 반환해야 한다.
2. 전달된 포트 3000의 `/`에서 새 현황판을 연다. 두 지표 원본 정밀도의 판정과 각 사유를 [확인값](research.md)과 비교한다. 배치 `1863`은 다운타임 경계에 포함되고, 같은 두 자리 표시값으로 반올림되는 `746`은 제외된다. `점검 대상만 보기`는 657개를 보여 주고, 다음 페이지에도 필터가 유지된다. 전체 목록으로 돌아오면 3,240개다.
3. 1280px 및 390px에서 목록 이동과 작성 창을 확인한다. 대상 배치와 해당 없는 배치에 각각 저장하고 다시 열어 내용을 대조한다. 한 배치를 수정해 배치별 한 건만 남는지 DB에서 확인한다. 공백은 거절하고, 저장 실패 시 입력을 유지한다. 기존 기록이 있는 배치를 확인에 쓰면 내용을 먼저 보관하고 나중에 복원한다.
4. [기존 품질·CAPA·챗봇](../001-production-quality/quickstart.md)과 [공급사 화면](../002-supplier-scorecard/quickstart.md)도 확인한다. 재실행해도 배치와 각 기록이 그대로이며 챗봇 역할은 새 티켓에 접근할 수 없어야 한다.
