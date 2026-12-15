# 가이드 주제 대기열 (주간 자동 작성용)

매주 화요일·금요일 자동 세션이 위에서부터 `[ ]` 한 개를 골라 글을 쓰고 `[x]`로 바꾼다. 사람이 주제를 추가·삭제·순서 변경할 수 있다.
글 작성 규칙은 CLAUDE.md "금액 계산의 핵심 규칙"과 아래 공통 규칙을 따른다.

## 공통 규칙
- 수치는 저장소 스냅샷(`data/snapshot/*.json`)에서 계산하거나 CLAUDE.md에 적힌 확정 규칙만 쓴다. 확인되지 않은 금액·날짜·기관 발표는 적지 않는다. 모르면 "지자체 공고 확인"으로 쓴다.
- 본문 2,000~3,000자, h2 4~6개, 표 1개 이상, FAQ 2~3개, `sources`에 누리집·지침 링크. 기존 가이드 2편 이상으로 내부 링크.
- 수기 작성·전문가 검수·현장 사례 주장을 하지 않는다. 2027 전망·예산 수치를 쓰지 않는다.
- 파일은 `content/guides/weekly.ts`에 추가하고 `index.ts`의 GUIDES에 포함돼 있어야 한다. 기존 글·페이지 구조는 바꾸지 않는다.

## 대기열
- [x] 전기차 완속충전기 설치 지원: 아파트·단독주택별 절차와 확인할 것 (home-ev-charger-installation-support, 2026-10-06 · 자동 실행이 푸시 실패해 수동 재작성)
- [x] 아파트 전기차 충전 환경 확인법: 입주자대표회의 동의, 전력 증설, 공용 충전기 사용 규칙 (apartment-ev-charging-checklist, 2026-10-13)
- [x] 중고 전기차 보조금 승계 실무: 의무운행 8년 승계, 이전등록 때 확인할 서류 (used-ev-subsidy-obligation-transfer, 2026-10-20)
- [x] 법인·개인사업자 전기차 보조금: 사업장 기준 신청, 대수 상한, 세무 처리에서 흔한 오해 (business-ev-subsidy-guide, 2026-10-27)
- [x] 연말에 계약하고 출고가 해를 넘기면: 보조금은 어느 해 공고 기준인지, 계약 전에 확인할 것 (year-end-ev-contract-delivery-next-year, 2026-10-30 · 마감 표시 표는 remain.json 빌드 시 계산)
- [x] 전기차 겨울철 주행거리와 보조금 차종 선택: 히트펌프·배터리 용량이 실사용에 미치는 영향 (winter-ev-range-and-subsidy-choice, 2026-11-03 · 모델별 주행거리 수치는 인증값 확인 불가로 미기재)
- [x] 전기차 보조금 선정 취소 사유 모음: 출고 지연·명의 변경·서류 미비 사례와 대응 (ev-subsidy-selection-cancellation-reasons, 2026-11-06 · 사례 대신 단계별 유형, 시·도별 접수·출고 표는 remain.json 빌드 시 계산)
- [x] 전기차 취득세·개별소비세 감면 신청 흐름: 등록 창구에서 무엇을 확인하는가 (ev-acquisition-tax-excise-reduction-process, 2026-11-10 · 감면액 대신 산출 내역 확인 항목, 법령 링크)
- [x] 전기차 보조금 공고문 읽는 법: 물량 구분·우선순위·접수 방법 항목별 해설 (how-to-read-ev-subsidy-notice, 2026-11-13 · 공고 차수 분포 표는 remain.json 빌드 시 계산)
- [x] 리스·장기렌트 전기차 보조금: 견적서에서 국비·지방비 반영 확인하는 법 (lease-long-term-rent-ev-subsidy-quote-check, 2026-11-17 · 시·도별 지방비 범위·대표 차종 합산 예상 표는 local-price.json 빌드 시 계산, 기준 지역은 "공고 확인")
- [x] 시·도별 전기차 보조금 공고 패턴: 단일 공고 vs 시·군별 공고의 차이와 신청 전략 (ev-subsidy-notice-patterns-by-sido, 2026-11-20 · 공고 방식·현황 표는 빌드 시 계산)
- [x] 전기차 보조금 잔여 물량이 가장 빨리 소진된 지역 유형 분석 (ev-subsidy-sold-out-region-types, 2026-11-24 · 유형별 잔여 0 비율·관측 중 먼저 0이 된 곳은 remain.json·remain-history.json·local-price.json 빌드 시 계산, 비교 방향도 계산값, 원인은 추정 표기)
- [-] 전기차 보조금 신청 서류 반려 사유 TOP: 등본 발급일·명의·주소 표기 문제 (2026-11-27 보류: ev-subsidy-documents-checklist 가 같은 항목을 이미 다루고, 반려 빈도 자료가 없어 'TOP' 순위를 쓸 수 없음. 새 자료가 생기면 기존 글을 갱신)
- [x] 같은 모델인데 국비가 다른 이유: 2WD·AWD·휠 크기·배터리 트림별 국비 비교 (same-model-different-national-subsidy-by-trim, 2026-11-27 · 계열 범위·조건별 비교·트림 표는 cars.json 빌드 시 계산)
- [x] 수입 전기차 국비 한눈에: 브랜드별 국비 분포 (imported-ev-national-subsidy-by-brand, 2026-12-01 · 브랜드별 범위·구간 분포·서울 국비+지방비는 cars.json 빌드 시 계산, 모델명 가격 표기 제거, 차량 가격 미기재)
- [x] 전국 시·군·구 지방비 분포: 금액 구간별 지역 수와 시·도 안 편차 (local-subsidy-distribution-by-district, 2026-12-04 · 구간표·편차·분포 문장은 local-price.json 빌드 시 계산)
- [x] 접수 마감 뒤 다시 열린 지역 찾는 법: 마감·재개 이력 읽기 (ev-subsidy-reopened-regions-history, 2026-12-08 · 재개·재마감·열린 기간·같은 시기 물량 변화·지금 마감 표시 없는 공고는 remain-history.json·remain.json 빌드 시 계산, 이유 해석 없음)
- [x] 보조금 신청 뒤 이사하거나 주소가 바뀌면: 확인할 절차와 문의처 (moving-after-ev-subsidy-application, 2026-12-11 · 공고 방식별 시·도 표는 local-price 빌드 시 계산)
- [x] 보조금은 누가 받나: 제조사·대리점 대리 신청과 차값 차감 구조, 계약서에서 확인할 것 (who-receives-ev-subsidy-dealer-deduction, 2026-12-15 · 금액 미기재, 같은 날 apply.ts·sido-intro.ts 의 "의무운행 2년" 잔존 문장 정정)
- [ ] 소형·경형 전기차 보조금: 국비 구분 기준과 해당 차종 (cars.json 계산, 미확인 차종은 "공고 확인")
- [ ] 공고 대비 출고 비율로 보는 시·도별 진행 상황 (remain.json 계산, 원인은 추정으로 표기)

<!-- 2026-12-11 보충(남은 주제 4개 → 12개). 모두 저장소 스냅샷으로 계산 가능한 주제. 기존 글과 겹치지 않게 각도를 적어 둠 -->
- [ ] 서울 수집값으로 보는 국비와 지방비의 비례 관계: 이 사이트의 차종별 지방비 추정식이 맞는지 확인하는 법 (cars.json 국비·지방비 열 계산, 다른 지역은 "공고 표 재확인")
- [ ] 전환지원 국비가 100만원보다 적은 차종: 국비 500만원 미만 차종 목록과 차등 계산 (cars.json conversionNational, passengerConversion)
- [ ] 최근 4주 출고가 많았던 시·군과 적었던 시·군: 주간 출고 속도 읽는 법 (remain-history.json 계산, 원인 해석 금지)
- [ ] 수집 기간에 공고 대수가 가장 많이 늘어난 지역: 추경 규모 비교 (remain-history.json 공고 증감, 원인 해석 금지)
- [ ] 월별로 본 추경 공고 시점: 공고 차수가 바뀐 날의 분포 (remain-history.json 차수 변화, 다음 해 예측 금지)
- [ ] 시·도별 공고 대비 접수 비율: 접수가 공고를 넘은 지역의 의미와 대기 순번 (remain.json 계산)
- [ ] 서울 기준 차종별 국비+지방비 합산 순위: 수집값 그대로 본 실제 지원액 (cars.json 국비·지방비, 서울 한정 명시, 기존 TOP10 글과 달리 수집값만)
- [ ] 이 사이트 표기 읽는 법: 누리집 수집값·비례 추정·공고 확인·수집 시각의 뜻과 공고문으로 대조하는 순서 (사이트 규칙 설명, 수기 검수 주장 금지)
