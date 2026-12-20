## Phase 3.54 주요 업데이트
- 기온·날씨별 13단계 옷차림 추천 이미지 중복 `0건` (13/13 고유 URL)
- 홈 `핵심 기사 5선` 자동 슬라이드 배너: 전 6일(`12/15~12/20`) + `주간`/`월간`/`Q4` 각 5개 슬라이드 이미지 중복 `0건`
- 기업별 모아보기(48개사) 전수 로고 연결 (`24px × 24px`, 밝은 미세 배경 패드, `onerror` 이니셜 폴백)
- 오피니언 주간 10선 고유 이미지 10장 + 일일 오피니언 6건(`12/15~12/20`, 국내 주요 언론) 신설 (총 16/16 중복 `0건`)
- 역사 맥락 일일 6건(`12/15~12/20`) 신설 (검증된 역사 사실 기반, 주간/월간과 중복 `0건`)
- 날씨 탭 최상단 대한민국 전국 날씨 전반 대형 히어로 배너 + 실사진·다크 그라데이션 오버레이(WCAG AA)
- Gmail `12/15~12/20` 뉴스레터 재조회 누락 핵심 기사 적재 + `스포츠 산업` 신설 + 기사 하단 14개 산업 클릭 4단계 심화 연결고리 패널

# Personal Knowledge OS · Phase 3.54

- 기반: `personal-knowledge-os-phase3.45.zip` (우측 세로 스택 무충돌 배치, 플래시카드 클릭 뒤집기, `12종` 큐레이션·Wikimedia 실제 이미지 12장, `도구·저장` 6탭 동적 연동·근거 블록 100% 유지)
- 신규 업그레이드:
  1. **`2026-12-20(일)` 12:28 KST 점심 브리핑 (`SHINSEGAE · LUNCH EXPLORE 2.0`, 45건) 실제 반영:** Gmail 스레드 `thread-f:1885064178941649677` 원문 그대로 병합(중복 0건, `12/20` 총 94건 / 원문 표기 126건, 주간·월간·Q4 누적 **219건**)
  2. **우측 공부 코치(`#leftStudyCoachRail`) 63개 세부 섹션 대폭 확장 + 동적 `오늘 바로 적용하기`:** 26개 탭 내부 세부 섹션 실시간 스크롤 전환, 진행 배지(`N / M`), 이전/다음 빠른 점프 버튼, 현재 선택 날짜·기간의 실제 기사를 끼워 넣은 동적 실습 미션 제공
- GitHub Pages 배포 안내: **`index.html`, `styles.css`, `app.js`, `README.md` 4개 파일만 덮어쓰고 기존 `config.example.js`는 그대로 유지하세요.** (`APPS_SCRIPT_WEBAPP_URL: ''` 유지)

---

# Personal Knowledge OS · Phase 3.45

- 기반: `personal-knowledge-os-phase3.44.zip` (플래시카드 클릭 뒤집기, `My_Growth_OS_v3.2` 29개 공부 가이드, `12종` 큐레이션·Wikimedia 실제 이미지 12장, `도구·저장` 6개 탭 동적 연동·근거 블록 100% 유지)
- 변경 사항:
  - **데스크톱(`>= 1280px`):** 공부 가이드 패널을 **우측(`right: 16px; left: auto;`)**으로 이동하고 본문 좌측 여백을 복원했습니다. 상단 `#floatingPeriodDock`(기준 날짜·기간 리모컨) 바로 아래에 동적 오프셋(`syncRightStackPositions()`)으로 `#leftStudyCoachRail`(공부 가이드)을 세로 스택 배치해 겹침 0건을 보장합니다(각각 접기/펼치기 지원).
  - **모바일·중간(`<= 1279px`):** `📖 공부법` 버튼도 우측 하단(`right: 16px; bottom: 68px;`)으로 이동해 `📅 날짜/기간` 버튼(`right: 16px; bottom: 18px;`) 바로 위에 깔끔한 간격으로 분리 배치했습니다.
  - **테마 대비 보강:** 에스프레소 다크(`[data-theme="espresso"]`) 및 클래식 그린(`[data-theme="green"]`) WCAG AA 대비 규칙 추가.
- GitHub Pages 배포 안내: **`index.html`, `styles.css`, `app.js`, `README.md` 4개 파일만 덮어쓰고 기존 `config.example.js`는 그대로 유지하세요.** (`APPS_SCRIPT_WEBAPP_URL: ''` 유지)

---

# Personal Knowledge OS · Phase 3.44

- 기반: `personal-knowledge-os-phase3.43.zip` (12종 큐레이션·Wikimedia Commons 실제 이미지 12장·도구·저장 6탭 동적 연동 100% 유지)
- 신규 기능:
  1. **플래시카드 클릭 뒤집기:** `예습·복습` 탭 1장 집중 모드에서 카드 본문 아무 곳이나 클릭/`Enter`/`Space`로 즉시 뒤집기 (`button/a/input/textarea/select` 클릭 예외 처리, `카드를 클릭해도 뒤집혀요` 안내)
  2. **좌측 스크롤 연동 공부 가이드 레일 (`#leftStudyCoachRail`):** 첨부 `My_Growth_OS_v3.2.zip` 전수 분석 기반(37개 `.md` + 15개 `TPL_*` + 176개 실제 유튜브 링크 교차 검증) — 26개 탭 전수 + `home` 4개 주요 섹션 맞춤형 학습 체크리스트, 저장 경로·템플릿, 실제 참고 노트·유튜브 링크, 최소 1분 팁 제공
- GitHub Pages 배포 안내: **`index.html`, `styles.css`, `app.js`, `README.md` 4개 파일만 덮어쓰고 기존 `config.example.js`는 그대로 유지하세요.** (`APPS_SCRIPT_WEBAPP_URL: ''` 유지)

---

# Personal Knowledge OS · Phase 3.43

- 기반: 첨부 원본 `personal-knowledge-os-phase3.41.zip` 그대로 (타 버전 혼합 없음)
- 변경 요약:
  - 일일·기간별 문화·인문 큐레이션 **10종 → 12종 (2열 6행, 모바일 1열 스택)**
  - `9번(신규)` **한국사·전통** (`오늘의 한국사·전통 한 장면`) — 실제 검증된 Wikimedia Commons `upload.wikimedia.org` 이미지 6장 + 라이선스 + 육하원칙 + 속담/글귀 + 선정 이유
  - `10번(신규)` **음식·문화사** (`오늘의 밥상·음식 문화사`) — 실제 검증된 Wikimedia Commons `upload.wikimedia.org` 이미지 6장 + 라이선스 + 유래(`유래 여러 설`)·전파 + 시대별 변화 + 한식 연결 + 오늘 기사 연결
  - `11번` 국어·어원(기존 9번 이동), `12번` 세계사(기존 10번 이동) 원본 그대로 유지
  - Phase 3.41 `도구·저장` 6개 탭 동적 연동 및 `선정 근거 & 관련 기사 출처` 블록 100% 유지
- GitHub Pages 배포 안내: **`index.html`, `styles.css`, `app.js`, `README.md` 4개 파일만 덮어쓰고 기존 `config.example.js`는 그대로 유지하세요.** (`APPS_SCRIPT_WEBAPP_URL: ''` 보안 원칙 유지)

---

# Personal Knowledge OS — Phase 3.41 (2026-12-20)

## GitHub Pages 배포 안내
- **덮어쓰기할 파일 4개:** `index.html`, `styles.css`, `app.js`, `README.md`
- **그대로 유지할 파일:** 기존 `config.example.js` (`APPS_SCRIPT_WEBAPP_URL: ''` 보안 원칙 유지)

## Phase 3.41 확장: 일일 문화·인문 큐레이션 10종 (2열 5행, 총 60개 고유 카드)
1. 그림작품 (`art`)
2. 사진작품 (`photo`)
3. 시 (`poem`)
4. **과학사·우주 (`science_space`)** — 날짜별 On This Day 우선 선정 + 라이선스 표기 + `used_science_key` 중복 방지
5. 역사·명언 ① (`quote1` — 기존 위치에서 한 칸 뒤로 이동, 삭제 없음)
6. 역사·명언 ② (`quote2`)
7. 영화 명대사 (`movie`)
8. 만화 명대사 (`manga`)
9. **국어·어원 (`archaic_korean`)** — 1800~1900년대 시·신문 운문 옛말/어원 + 용례 + 현대 동의어 3개(뉘앙스 포함)
10. **세계사 (`data_stat`)** — 당일 실제 수집 기사 속 핵심 숫자 SVG 막대 그래프 + 중요성/비교 기준/주의점

---

# Personal Knowledge OS — Phase 3.36 (2026-12-20)

## GitHub Pages 배포 안내
- **덮어쓰기할 파일 4개:** `index.html`, `styles.css`, `app.js`, `README.md`
- **그대로 유지할 파일:** 기존 `config.example.js` (`APPS_SCRIPT_WEBAPP_URL: ''` 보안 원칙 유지, 본인 웹 앱 URL이 들어있는 경우 덮어쓰지 마세요.)

## Phase 3.36 신규 개선
- **일일 문화·인문 큐레이션 7종 시스템 (`12/15 화 ~ 12/20 일` 총 42개 고유 카드)**
  - 매일 날짜(`selectedDate`) 변경 시 **그림 1점 · 사진 1장 · 시(퍼블릭 도메인) 1편 · 실제 연설/명언 2편 · 영화 명대사 1편 · 만화 명대사 1편** 전체 7개 카드가 교체됩니다.
  - `주간`: 이번 주 베스트 7종 / `월간`: 12월 종합 베스트 7종 / `Q4`: 4분기 대표 7종 / `Q1~Q3`: `renderQuarterEmptyPanel()` 0건 대기.
  - 왼쪽 원본 이미지(실패 시 깔끔한 에디토리얼 폴백) + 오른쪽 구절·선정 이유·원문 출처·관련 기사 버튼 나란히 배치(모바일 세로 스택, 3개 테마 WCAG AA 대비 유지).
- **주간 베스트 채팅 알림 스케줄**: 매주 일요일 저녁 8시경(한국 시간) 주간 흐름 맞춤형 7종 베스트 세트를 채팅으로 자동 발송(이메일 미발송).
- **`Code.gs` 스키마 헬퍼**: `DAILY_CURATION` 시트 연동용 `getDailyCurationSheetSchema()` 추가.

---

# Personal Knowledge OS — Phase 3.35 (2026-12-20)

## GitHub Pages 배포 안내
- **덮어쓰기할 파일 4개:** `index.html`, `styles.css`, `app.js`, `README.md`
- **그대로 유지할 파일:** 기존 `config.example.js` (`APPS_SCRIPT_WEBAPP_URL: ''` 보안 원칙 유지, 본인 웹 앱 URL이 들어있는 경우 덮어쓰지 마세요.)

## Phase 3.35 필수 개선 5가지
1. **오늘의 옷차림 추천 12단계+ 세분화 + 그래프·옷차림 나란히 표시(`#weatherCityDetailSplit`)**
   - `-5°C 이하` ~ `28°C 이상` **12단계 기온 구간 + 비·눈 1종(총 13종)**으로 세분화해 아우터·상의·하의·신발·소품·체감 팁을 구체화했습니다. (기존 실제 Unsplash 사진 URL 유지)
   - 17개 대표 도시 중 아무 도시나 클릭하면 왼쪽 `12/15~12/20` 일별 기온·강수 SVG 그래프, 오른쪽 해당 도시·날짜의 오늘의 옷차림 추천이 자동으로 나란히 표시됩니다(PC 2열, 모바일 세로 스택).
2. **날짜 클릭 시 시간대별(00시~23시) 기온 표시**
   - 날짜(`12/15 화`~`12/20 일`)를 클릭하면 무료 Open-Meteo API(`hourly=temperature_2m,precipitation_probability,weather_code&past_days=7&timezone=Asia%2FSeoul`)로 실측·예보를 조회·캐시해 00시~23시 SVG 라인 그래프와 가로 스크롤 칩을 표시합니다. 오프라인/차단 시 가짜 시간대 기온을 절대 생성하지 않습니다.
3. **나에게 추천하는 행사 강조 색상 차별화**
   - 사용자의 명시적 관심사(호텔/조선호텔·관광, 패션/럭셔리·사진/미술 전시, 채용/기업 분석)에 부합하는 행사를 `★ 추천` 배지와 `.ev-card.is-recommended` 색상/테두리로 구분하며(3개 테마 모두 선명), `추천 행사만 보기` 토글을 제공합니다.
4. **에스프레소 다크(`espresso-dark`) 테마 명도·대비 전면 수정**
   - 페이지 `#1B1512`, 카드 `#261E1A`, 보조/입력/칩 `#312621`, 본문 `#F5ECE2`, 제목 `#FFF8F0`, 보조/메타 `#D6C6B6`, placeholder `#B9A694`, 세이지 `#5CE08C`, 골드/브론즈 `#E2B483` 기준으로 전 컴포넌트 WCAG AA 대비율(`>= 4.5:1` 본문, `>= 3:1` 대형/보조)을 확보했습니다.
5. **표현력 훈련(`expressLab`) 일일·주간·월간·분기별(Q1~Q4) 콘텐츠 전면 연동**
   - 선택 기간에 따라 프롬프트·모델 예문·요약 과제·핵심 키워드·연계 기사가 모두 전환되며(`12/18 ≠ 12/19 ≠ 12/20`, `일일 ≠ 주간 ≠ 월간 ≠ Q4`), `Q1~Q3`는 `renderQuarterEmptyPanel()`로 정직한 `0건 · 수집 누적 대기 중`을 표시합니다.

---

# Personal Knowledge OS — Phase 3.34

기준일: **2026년 12월 20일 일요일** (KST) · 이번 주간: `2026-12-14(월) ~ 2026-12-20(일)` · 기준월: `2026년 12월` (행정안전부 주민등록 인구통계 원데이터 기준월: `2026년 11월` 분리 표기)

## GitHub Pages 배포 안내 (중요)
기존 `config.example.js`(`APPS_SCRIPT_WEBAPP_URL: ''`)는 **그대로 유지**하고, ZIP 안의 아래 **4개 파일만** 덮어쓰세요:
- `index.html`
- `styles.css`
- `app.js`
- `README.md`

## Phase 3.34 주요 업데이트
- **2026-12-20(일) 11:02 KST 일요일 심층 브리핑 31건 실제 데이터 병합 완료** (`SUNDAY_NEWS_DATA` 대기 슬롯 → `수신 완료 31건`).
- 기존 12/20(일) 아침 브리핑 `18건`과 중복 점검(`0건` 중복) 후 병합 → **`12/20(일)` 총 `49건`** (원문 표기 `81건`).
- **누적 재계산:** Gmail 수신 `17통` · 원문 표기 `775건` · 대표 적재 **`174건`** (`주간 12/14~12/20` = `174건`, `월간 2026년 12월` = `174건`, `4분기 Q4` = `174건`, `Q1~Q3` = `0건 · 수집 누적 대기 중`).
- `home` 핵심 기사 5선 자동 슬라이드 배너(5초 단일 타이머), 기업·패션 인텔리전스(`Inditex`, `LVMH`, `Kering`, `Gucci`, `Fast Retailing`, `HD현대`, `애니플러스` 등), 플래시카드 및 전 연동 탭 자동 파급.

---

# Personal Knowledge OS — Phase 3.28

기준일: **2026년 12월 20일 일요일** (KST) · 이번 주간: `2026-12-14(월) ~ 2026-12-20(일)` · 기준월: `2026년 12월` (행정안전부 주민등록 인구통계 원데이터 기준월: `2026년 11월` 분리 표기)

## GitHub Pages 배포 안내 (중요)
기존 `config.example.js`(`APPS_SCRIPT_WEBAPP_URL: ''`)는 **그대로 유지**하고, ZIP 안의 아래 **4개 파일만** 덮어쓰세요:
- `index.html`
- `styles.css`
- `app.js`
- `README.md`

## Phase 3.28 주요 신규·개선 사항
1. **핵심 기사 5선 자동 슬라이드 배너 (`home` 전면)**: 선택 기간 상위 5건, `5000ms` 단일 타이머(`clearInterval` 누수 방지), 호버/터치 일시정지, 이전/다음·도트·`⏸/▶` 토글, 0건 분기 `수집 누적 대기 중` 표시.
2. **가로 스크롤·스냅(`scroll-snap-type: x mandatory`)**: 기간 pill 스트립, 메인 탭 바, 관점 렌즈 칩, 날씨 비교·옷차림 썸네일, 홈 하이라이트 스트립, 기업 서브 필터, 플래시카드 카테고리 바 적용.
3. **1분기~4분기 누적 기간 (앱 + `Code.gs`)**: `Q1~Q3` 정직한 `0건 · 누적 대기 중`, `Q4` 누적 `143건`, `Code.gs`에 `getQuarterKey_`, `getQuarterLabel_`, `Quarterly_Rollup` 추가.
4. **첫 페이지(`home`) 이번 주 흐름 맞춤형 미술작품 1점 + 사진작품 1장 대형 큐레이션**: 검증된 Wikimedia Commons / NARA 공개 도메인 작품 썸네일, 작가·작품명·선정 이유·원문 출처·관련 기사 ID 연결.
5. **주간 채용·기업·식품·과학·IT·예술/전시 안내**: 5개 권역 필터(`전체`/`서울`/`대구`/`부산`/`제주`/`강원`), 3개 분야 배지, 검증된 공식 플랫폼 12곳 연결.

---

# Personal Knowledge OS · Phase 3.25

## Phase 3.25 주요 업데이트 (한국 시간 기준: 2026년 12월 20일 일요일)
1. **공통 날짜·기간 선택 축 동기화 (`global-period-bar`):**
   - `12/15(화)` ~ `12/20(일)` 날짜 pill 클릭 시 플래시카드, 브리핑, 언어·표현, 날씨, 융합·전이, 이종 산업 비교가 동시에 해당 날짜 기준으로 전환됩니다.
   - `주간 · 12/14(월)~12/20(일)` · `월간 · 2026년 12월` (`지역·인구` 통계 기준 `2026년 11월` 분리 표기).
   - `12/20(일)` 미도착 데이터(`SUNDAY_NEWS_DATA`)는 가짜 데이터 없이 정직한 대기 슬롯으로 표시합니다.
2. **플래시카드 학습 덱 일일 150장 목표 구조 (`20/40/40/20/20/10 = 150`):**
   - 날짜별 카드 ID 집합이 실제로 다르게 회전·필터링되며, 실데이터 보유량과 목표치를 배지(`실수량/목표`)로 투명하게 표시합니다.
   - 중국어·일본어 `<ruby>` 성조 병음·후리가나 표기, `일일 / 주간(복습 집중) / 월간(마스터)` 모드, **`1장 집중` ↔ `목록 미리보기`** 전환 지원.
3. **날씨 실시간 + 날짜별(`12/15~12/20`) + 16개 권역 대표 도시 + 구미시 기본(총 17개 도시):**
   - 강원특별자치도(춘천) 및 모든 특별시·광역시·특별자치시·특별자치도·도 누락 없이 포함 + 16개 권역 한눈에 비교 카드 뷰 + 7단계 실제 사진 옷차림 썸네일 연동.
4. **Phase 3.24 품질·수정 100% 유지:** 기업 필터 48곳 상호 배타성(`17/10/6/15`), `map` 탭 `NaN` 0건, 관점 렌즈 기본 OFF, 3테마, 26개 탭, `config.example.js` 빈 값 유지.
- **GitHub Pages 덮어쓰기 안내 (4개 파일):** `index.html`, `styles.css`, `app.js`, `README.md` (기존 `config.example.js`는 유지).

---

# Personal Knowledge OS · Phase 3.24

## Phase 3.24 핵심 버그 수정 & UX 리팩토링 요약
1. **기업 인텔리전스(`기업`) 필터 버그 원인 규명 및 완벽 분리:**
   - **원인:** `getCompanyTierLabel()`가 `info.isListed`만 확인했으나 `COMPANY_INTEL_EXTRA`(23개사)는 `info.status === 'listed'`를 사용해, **신세계·삼성전자·SK하이닉스·현대차·NAVER 등 국내 KRX 상장 대기업 17개사가 모두 `비상장·글로벌`로 오분류**되고 `대기업`이 0건으로 비는 치명적 버그가 있었습니다.
   - **수정:** `isListed === true || status === 'listed'` + `KRX/KOSPI/KOSDAQ` 기준으로 정확히 재분류하고, 모든 필터 버튼에 실시간 개수 배지(`전체 (48)`, `대기업 (17)`, `중견기업 (10)`, `비상장·글로벌 (6)`, `패션 15개사 (15)`)와 현재 필터 안내 배너(`필터 초기화` 포함)를 표시하도록 수정했습니다.
2. **플래시카드 학습 덱 빈 화면·오분류 수정 (`60장` 100% 복구):**
   - **원인:** `buildFlashcardDeck()`가 실제 스키마(`title`, `kind`, `reading`, `meaning`, `example`, `exampleKo`) 대신 없는 필드(`term`, `lang`)를 읽어 `영어`/`중국어` 덱이 **0장**이 되었고, 빈 덱에서 `return ''`로 학습 공간 전체가 사라지는 버그가 있었습니다.
   - **수정:** 실제 필드로 전면 매핑하여 `기사 핵심`/`영어`/`중국어`/`한국어·사자성어`/`스페인어·일본어` 전 덱을 복구하고, 네이버형 개수 배지·진도 바 + 카카오톡형 인출 말풍선·즉시 행동 버튼 + `정답 뒤집기`/자동 메모 저장/SRS 평가(`다시 1일·어려움 3일·좋음 7일·쉬움 14일`)를 구현했습니다.
3. **`지식 지도` (`map`) 탭 `Lv.NaN/7` 7건 수정:**
   - `state.domainLevels[k]`가 객체일 때 `Number(obj)`가 `NaN`이 되던 문제를 안전 추출 로직으로 해결(`NaN` 노출 **0건**).
4. **기존 Phase 3.23 장점 & 보안 규칙 100% 유지:** 3테마, 관점 렌즈 클릭 시에만 적용, 주간(`12/14(월)~12/20(일)`)·월간(`2026년 12월` / 인구통계 `2026년 11월`), 26개 탭, 16개 지역 행, 7개 날씨 옷차림 사진 썸네일, `config.example.js` 빈 값 유지.
- **GitHub Pages 덮어쓰기 안내 (4개 파일):** `index.html`, `styles.css`, `app.js`, `README.md` (기존 `config.example.js`는 그대로 유지).

---

# Personal Knowledge OS · Phase 3.23

## Phase 3.23 업데이트 요약 (패션업계 15개사 & 패션·뷰티 동향 대폭 보강)
- **신규 패션업계 15개사 추가 (`기업` 탭 내 서브 필터 지원):**
  - 글로벌 럭셔리(3): **LVMH (`EPA:MC`)**, **케어링 (`EPA:KER`)**, **에르메스 (`EPA:RMS`)**
  - 글로벌 SPA(3): **인디텍스/Zara (`BME:ITX`)**, **패스트 리테일링/Uniqlo (`TYO:9983`)**, **H&M 그룹 (`STO:HM-B`)**
  - 글로벌 스포츠·애슬레저(3): **나이키 (`NYSE:NKE`)**, **아디다스 (`ETR:ADS`)**, **룰루레몬 (`NASDAQ:LULU`)**
  - 국내 패션(6): **이랜드월드 (비상장 · DART 00207108)**, **삼성물산 패션부문 (`028260`)**, **미스토홀딩스(구 휠라홀딩스, 2025.04.01 사명 변경 · `081660`)**, **한섬 (`020000`)**, **LF (`093050`)**, **코오롱인더스트리 FnC부문 (`120110`)**
  - 전 기업 공통: 공식 출처 URL, `최종 업데이트: 2026-12-20`, 브랜드 포트폴리오, 방향 요약(>=280자), SWOT, 6대 공식 축(인재상·비전·ESG·사업보고서/실적·신년사·인사/조직개편, 미확인 항목 `[UNCERTAIN]`), 4대 증권/시장 링크(이랜드월드는 비상장 표기 + DART 공시 링크).
- **패션·뷰티 산업 동향 & 아카이브 기사 연계:** 럭셔리 양극화, SPA 초고속 공급망, 스포츠·러닝/애슬레저 경쟁, K-패션·AI·플랫폼 4대 축과 실제 로드 기사 8건 직접 연결.
- **Phase 3.22 기능 100% 유지:** 관점 렌즈 클릭 시에만 적용, 주간(`12/14(월)~12/20(일)`)·월간(`2026년 12월` / 인구통계 `2026년 11월`), 3테마, 26개 탭, 16개 지역 행, 7개 날씨 옷차림 사진 썸네일, 60장 플래시카드.
- **GitHub Pages 덮어쓰기 안내 (4개 파일):** `index.html`, `styles.css`, `app.js`, `README.md` (기존 `config.example.js`는 그대로 유지).

---

# Personal Knowledge OS · Phase 3.22

## Phase 3.22 UX 개선 요약 (기준일: 2026년 12월 20일 일요일)
- **관점 렌즈(19권 고전·기본서) 클릭 시에만 적용:**
  - 초기 로드·기본 카드 상태에서는 관점 렌즈가 미적용(`activeLensBookNum: null`)으로 유지되며 본문에 미리 펼쳐지지 않습니다.
  - 상단 렌즈 칩 또는 19권 라이브러리 카드의 `이 렌즈 적용` 버튼을 클릭했을 때만 해당 저서의 질문·한계·반론 패널이 표시됩니다.
  - 동일 칩 재클릭 또는 `✕ 렌즈 해제` 버튼으로 즉시 기본 화면으로 복귀합니다.
- **모든 주간/월간 표기에 구체적인 날짜 범위(요일 포함) 및 기준월 추가:**
  - **주간:** `주간 · 12/14(월)~12/20(일)` (`동향 리포트`, `역사·맥락`, `OPINION 10선`, `지역·인구`, `융합·전이`, `이종 산업 비교`, `cadenceBadge` 전체 통일).
  - **월간:** `월간 · 2026년 12월` (단, `지역·인구` 행정안전부 주민등록 인구통계 기준월 **`2026년 11월`**은 기사 연계 기준월과 혼동 없이 분리 표기).
  - `app.js` 및 `Code.gs`에 `getWeekBoundsMonSun` / `formatWeeklyRangeLabel` / `formatMonthlyLabel` 공용 유틸리티 추가.
- **GitHub Pages 덮어쓰기 안내 (4개 파일):** `index.html`, `styles.css`, `app.js`, `README.md` (기존 `config.example.js`는 그대로 유지).

---

# Personal Knowledge OS · Phase 3.21

## Phase 3.21 업데이트 요약
- **신규 `날씨` 탭 (총 26개 탭):**
  - 5대 날씨 서비스(기상청 날씨알리미·네이버 날씨·날씨돌·윈디·아큐웨더) 검증 URL 및 `[FACT]`/`[INTERPRETATION]`/`[UNCERTAIN]` 기반 정확도 비교(공개 정량 비교 자료 없는 **날씨돌**은 정직하게 `UNCERTAIN` 표기).
  - 도시 선택(구미시 기본 / 서울 / 부산 / 대구 / 인천 / 광주 / 대전 / 제주) + 안전한 선택형 실시간 `api.open-meteo.com` 연동(`past_days=7`, `try/catch` 오프라인 폴백, 콘솔 에러 0) + 인라인 SVG 7일 기온 추이 꺾은선 그래프.
  - **기온·날씨별 오늘의 옷차림 추천(7개 구간)** — 실시간 기온 자동 매칭 및 수동 클릭 지원, 워터마크 없는 공개 실사 사진 썸네일(`loading="lazy"`, `referrerpolicy="no-referrer"`, `onerror` 에디토리얼 폴백), 소재·신발·일교차 팁 포함.
- **`지역·인구` 탭 업그레이드 (`주간` vs `월간 (심층)` 분리):**
  - **주간:** 2026년 11월 행정안전부 주민등록 인구 통계(`51,064,455명`, 16개 행)와 실제 12/15~12/20 보도 기사 8건을 직접 연결(`연결 기사` 버튼 + 출처 + `[FACT]`/`[INTERPRETATION]`/`[INFERENCE]`).
  - **월간 (심층):** 수도권 초집중 vs 비수도권 산업 거점, 고령화·1인가구, 체류형 지방 관광·F&B, 청년 인구 이동·채용 분포 4대 구조 심층 분석 + `다르게 해석해 보기`.
- **GitHub Pages 덮어쓰기 안내 (4개 파일):** `index.html`, `styles.css`, `app.js`, `README.md` (기존 `config.example.js`는 그대로 유지하세요).

---

# 개인 지식 OS (Personal Knowledge OS) — Phase 3.16

**원문 링크 전수 점검 · 매일 자동 링크 헬스체크(`Code.gs` `auditArticleLinksDaily()` → `LINK_HEALTH_LOG`) · 원문 `og:image` 실제 사진 썸네일 최우선 적용(실패·없을 때만 귀여운 동그라미 캐릭터 폴백)**을 추가한 정적 웹 앱입니다.

---

## GitHub Pages 안전 업데이트 방법

1. **덮어쓸 파일 4개:** `index.html`, `styles.css`, `app.js`, `README.md`
2. **그대로 유지할 파일 (덮어쓰지 마세요):** 기존 GitHub 저장소의 **`config.example.js`**
   - 본인의 `APPS_SCRIPT_WEBAPP_URL`이 들어 있는 기존 `config.example.js`를 그대로 두면 실시간 연동(`tryRemoteSync` 4단계 상태 배너)이 그대로 유지됩니다.
3. **(권장) Apps Script `Code.gs` 업데이트 & 트리거 설치:**
   - `Code.gs`에 추가된 `auditArticleLinksDaily()`, `extractOgImageFromHtml_()`, `installDailyLinkCheckTrigger()`를 반영하고, Apps Script 편집기에서 **`installDailyLinkCheckTrigger()`를 1회 실행**하면 매일 자동으로:
     - 저장된 기사 URL을 `UrlFetchApp.fetch(..., { muteHttpExceptions: true, followRedirects: true })`로 점검
     - **`LINK_HEALTH_LOG`** 시트에 `url`, `http_status`, `link_status`, `og_image`, `checked_at` 기록
     - 추출된 실제 원문 사진(`og:image` / `twitter:image`) URL을 시트에 자동 저장해 앱 썸네일로 최우선 표시

---

## Phase 3.16 핵심 업그레이드

1. **원문 링크 전수 점검 & 상태 배지:**
   - 전체 143건 기사 URL 구문 검사 완료(빈 링크 0 · 깨진 URL 0).
   - 단순 홈페이지로 연결되던 `m20-10` (`https://www.ppss.kr/`)을 정확한 **`출처 검색 대체`(`search_fallback`)** 링크로 교정했습니다.
   - 모든 기사 카드에 정직한 링크 상태 배지(`유료·제한 가능` / `Google News 경유` / `출처 검색 대체` / `점검 대기` + `lastChecked`)를 표시합니다.
2. **실제 원문 사진(`og:image`) 최우선 썸네일 + 캐릭터 폴백:**
   - `<img class="article-thumb-img" src="..." loading="lazy" referrerpolicy="no-referrer" alt="..." onerror="...">` 구조로 실제 원문 사진을 최우선 표시하고, 사진이 없거나 로드 실패(`onerror`)할 때만 귀여운 동그라미 SVG 캐릭터로 자동 전환합니다.
   - 허구 이미지 URL은 넣지 않았습니다(앱스 스크립트 `auditArticleLinksDaily()` 실행 시 자동 수집·반영).
3. **보안·기능 보존:** API 키·하드코딩된 URL/이메일 0건, 금지 라벨 0건, Phase 3.15 모든 기능(`2026-12-20` 아침 브리핑, `SUNDAY_NEWS_DATA` 대기 슬롯, 23개 기업 SWOT·9개 조직도·4종 증권/KRX, `<ruby>` 병음, 어휘 각주, `문학적 시선`, `융합·전이`·`이종 산업 비교` 일·주·월 탭, 3종 테마, `tryRemoteSync()`, `My_Growth_OS v3.2` 내보내기) 완전 보존.

## Phase 3.17 수정 및 개선 내역
- **런타임 오류(`Couldn't run your code`) 전면 수정:**
  - `viewDetail()`에서 정의되지 않은 변수 `art` 참조로 전 기사(143건) 상세 화면이 크래시되던 치명적 `ReferenceError`를 `a`로 수정했습니다.
  - `abcForm` 입력 요소(`abcInputB`, `abcInputC`, `abcInputTags`) null 안전 접근 처리.
  - `URL.createObjectURL`, `window.scrollTo`, 초기 부트스트랩(`render()`, `tryRemoteSync()`)에 예외 방어 로직을 추가해 샌드박스 iframe·Canvas 환경에서도 중단 없이 실행됩니다.
- **원문 기사 사진(`<img>`) 우선 + 미니멀 에디토리얼 폴백:**
  - 검증된 원문 관련 이미지 URL(Anthropic Claude Conjectures `art-2`/`a18-l1`, Broadcom `m20-13`)을 `imageUrl`로 반영했습니다.
  - 사진이 없거나 로드에 실패하면 과한 동그라미 캐릭터 대신 **출처·분야 기반 미니멀 에디토리얼 썸네일**을 기본으로 표시합니다(둥근 캐릭터는 `state.useRoundAvatars = true`일 때만 선택 적용).
  - Apps Script에서 `installDailyLinkCheckTrigger()`를 한 번 실행하면 `auditArticleLinksDaily()`가 매일 원문 URL 상태와 `og:image`를 `LINK_HEALTH_LOG` 시트에 자동 수집합니다.

## Phase 3.18 업데이트 내역
- **`역사·맥락` 주간 / 월간(심층) 분리 + 국내외 역사 명저 출처·링크:**
  - `주간` 탭: 12/15~12/20 주요 기사와 연결된 사건 중심 역사 평행 사례 + 국내외 역사 명저 출처.
  - `월간 (심층)` 탭: 시장·제도 순환, 과학혁명과 검증 인프라, 분업·지리·전력 병목, 서사·공간·인간 협력 등 4대 거시 문명·제도 심층 종합.
  - 모든 카드에 검증된 국내외 역사 저서(폴라니, 애쓰모글루·로빈슨, 토머스 쿤, 스미스, 다이아몬드, 하라리, 허수열, 유홍준)와 Wikipedia/교보문고 출처 링크 연결.
- **`OPINION 3선` → `OPINION 10선` 확대 + 주간 / 월간(심층) 분리:**
  - `주간 10선`: 기존 3선 유지 + AI·노동·거버넌스·지정학·미디어·바이오·과학·유통 7편 추가(전부 검증된 URL + 12세 수준 쉬운 영어 + 한국어 의역).
  - `월간 10선 (심층)`: MIT, Stanford HAI, IMF, IEA, WEF, Pew Research, BioPharmaTrend, LSDN, UNESCO, Drug Target Review 등 10대 장문 보고서·핵심 논문.

## Phase 3.19 업데이트 내역
- **한·영·중·일·스페인어 필사(따라쓰기) 시스템:** 실시간 글자 비교·일치율(`%`), 2단계 블라인드 필사, 손글씨 체크, 내 식대로 바꾼 1문장(`localStorage`).
- **제2외국어 확장 (`스페인어 · 일본어`):** 일본어 `<ruby>` 후리가나·스페인어 강세 표기 문장, YouGlish·자막 YouTube 청크, TTS(`ja-JP`, `es-ES`), 5개국어 나란히 비교 카드(토글).
- **Input → Output 플래시카드 덱 (SRS):** 기사 핵심·영어·중국어·한국어/사자성어·스페인어/일본어 통합 덱(`1·3·7·14·30·60·90일`), 셔플, 진행률 바, 내 말로 한 줄 정리.
- **중견기업 10개사 추가 (`기업 인텔리전스`):** 검증된 KRX 종목코드 기반 삼양식품(`003230`), 오뚜기(`007310`), 더존비즈온(`012510`), 리노공업(`058470`), 파크시스템스(`140860`), 하나마이크론(`067310`), 클래시스(`214150`), 주성엔지니어링(`036930`), 알테오젠(`196170`), 대상(`001680`) + `전체 / 대기업 / 중견기업 / 비상장·글로벌` 필터.
- **국내 지역별 인구·협력·발전 대시보드 (`지역·인구` 탭):** 2026년 11월 행정안전부 주민등록 인구통계(전국 `51,064,455명`, `전남광주통합특별시 3,151,534명` 반영) + 권역 필터 + 8개 공식 공공데이터 포털 바로가기.

## Phase 3.20 업데이트 내역
- **패션 잡지 에디토리얼 색감 & 타이포그래피:** 눈부심을 낮춘 린넨 아이보리(`#F6F2EC`)·에스프레소 잉크(`#231A15`) 기반의 4대 차분한 카테고리 컬러 패밀리(브론즈·슬레이트·포레스트 그린·버건디) 적용.
- **의존성 없는 인라인 SVG 그래프 4종:**
  1. `지역·인구`: 2026년 11월 행정안전부 공식 시도별 주민등록 인구 분포
  2. `동향 리포트` / `관심사 대시보드`: 12/15~12/20 13개 산업별 기사 분포
  3. `예습·복습 센터`: 예습/학습중/복습필요/숙달 & 플래시카드 진도율
  4. `지식 지도`: 13개 분야 숙련도(LEVEL 1~7)
- **고전·명저 19권 `[관점 렌즈]` 통합:**
  - 각 탭 상단 맥락형 `관점 렌즈` 배지 + `지식 지도` 내 19권 필터형 라이브러리.
  - *최고의 조직은 어떻게 만들어지는가* → 찰스 핸디(노혜숙 역) 확인 반영, *화성에서 온 남자 금성에서 온 여자* → 현대 성별 본질주의 비평 병기, *토지* → 원문 무인용 원칙 준수.

## Phase 3.26 업데이트 (전 26개 탭 날짜·기간 반응성 완성 & 누적 롤업)
- 공통 기간 선택 바를 일일 6일(`12/15(화)`~`12/20(일)`) + **클릭 가능한 `주간 · 12/14(월)~12/20(일)` / `월간 · 2026년 12월` 버튼**으로 통합해 26개 전 탭이 현재 기간 컨텍스트(`renderPeriodContextBanner`)와 동기화됩니다.
- `getScopedArticles()` / `buildPeriodInsightsSummary()`를 통해 실수집 기사 수, 날짜별 유입 건수, 상위 산업, 상위 키워드, 실제 언급 기업이 일일/주간/월간 전환 시 동적으로 재계산됩니다(`12/20(일)` 미도착 슬롯은 정직하게 대기 표시).
- `Code.gs`에 날짜별(`YYYY-MM-DD`)·주간별(`YYYY-Wxx`)·월간별(`YYYY-MM`) 누적 보존 및 자동 롤업 함수(`rollupPeriodStats_`, `syncCumulativeRollups`)를 추가했습니다.
- **GitHub Pages 배포 안내:** 기존 `config.example.js`는 그대로 두고 `index.html`, `styles.css`, `app.js`, `README.md` 4개 파일만 덮어쓰세요.

## Phase 3.27 업데이트 (중복 날짜 UI 단일 통합 & 엄격 기간 필터 누수 버그 수정)
- `Gmail 날짜별 브리핑 아카이브`(`renderDateSwitcher`), 보조 `renderDatePillBar`, `weather` 내부 중복 날짜 pill을 모두 제거하고, 수신 16통·원문 표기 744건·날짜별 회차 요약(아침/점심/밤)·`12/20(일) 11:00 SUNDAY_NEWS_DATA 대기 슬롯` 정보를 **단일 통합 `기준 날짜·기간` 바**로 이식했습니다.
- `viewNews()`에서 `data.articles` 전체(143건)를 그대로 필터링하던 날짜·기간 누수 버그를 수정해 `getScopedArticles().arts` 기준으로만 `filtered`, `cats`, `comps`, `domCnt`, `glbCnt`를 계산합니다.
- **GitHub Pages 배포 안내:** 기존 `config.example.js`는 그대로 두고 `index.html`, `styles.css`, `app.js`, `README.md` 4개 파일만 덮어쓰세요.


## Phase 3.54 업데이트
- `2026-12-15(화)` ~ `2026-12-20(일)` **6일 전수 매일 정확히 `150/150장`** 정량 충전 (`기사 핵심 20 / 영어 40 / 중국어 40 / 한국어 20 / 스페인어·일본어 20 / 개념·기업·인구 10`)
- 하루 내 ID·앞면 중복 **0건**, 날짜 간 영어·중국어·한국어·일본어·스페인어·개념 카드 **완전 상호 배타 슬라이스(중복 0건)**
- 중국어 **모든 한자 `<ruby>` 성조 병음**, 일본어 **모든 한자 `<ruby>` 후리가나** 100% 적용
- Phase 3.46의 `12/20` 점심 브리핑(총 219건), 우측 공부 코치 63개 섹션, 플래시카드 본문 클릭 뒤집기, `12종` 큐레이션, `도구·저장` 6개 탭 동적 연동, `APPS_SCRIPT_WEBAPP_URL: ''` 보안 원칙 100% 유지
- **GitHub Pages 배포 안내:** `index.html`, `styles.css`, `app.js`, `README.md` 4개 파일만 덮어쓰고, 기존 `config.example.js`는 그대로 유지하세요.


## Phase 3.54 업데이트
- **에스프레소 다크(`data-theme="espresso-dark"`) 고대비 전면 수정 (WCAG AA >= 4.5:1)**:
  - 기존 Phase 3.45/3.46의 선택자 불일치(`[data-theme="espresso"]` → `[data-theme="espresso-dark"]`, `[data-theme="green"]` → `[data-theme="classic-green"]`)와 미정의 변수(`--surface`/`--surface-alt`/`--card`/`--ink`) 폴백으로 흰색 배경이 노출되던 문제를 근본 해결했습니다.
  - `.period-context-banner`, `global-period-bar`, `#floatingPeriodDock`, `#leftStudyCoachRail`(오늘 바로 적용하기·체크리스트·템플릿·칩·버튼), 활성 날짜 카드(`#5CE08C` 배경 + `#0E2417` 진한 텍스트), 플래시카드, 하드코딩 인라인 밝은 배경 4곳을 모두 다크 팔레트(`#1B1512`/`#261E1A`/`#312621`/`#FFF8F0`/`#F5ECE2`/`#D6C6B6`/`#5CE08C`/`#E2B483`)로 통일했습니다.
- **상단 글씨 크기 3단계 개편 (`작게 / 크게 / 더 크게`)**:
  - `작게`(14px, `--fs-scale: 1`) / `크게`(17px, `--fs-scale: 1.21`) / `더 크게`(21px, `--fs-scale: 1.5`) — 하드코딩 `px` 주요 UI 요소까지 `--fs-scale` 연동, `localStorage` 저장·복원(기존 `normal`/`large` 호환), 전환 시 스크롤 위치 유지(`withPreservedScroll`).
- **Phase 3.47 기능·데이터·보안 100% 유지**: `12/15~12/20` 플래시카드 `900/900` 고유(`150/150` 매일), `12/20(일)` 94건(전체 219건), 우측 63개 세부 코치, `12종` 큐레이션, `도구·저장` 6개 탭 동적 연동, `APPS_SCRIPT_WEBAPP_URL: ''`.
- **GitHub Pages 배포 안내**: `index.html`, `styles.css`, `app.js`, `README.md` 4개 파일만 덮어쓰고, 기존 `config.example.js`는 그대로 유지하세요.

## Phase 3.54 업데이트
- **에스프레소 다크(Espresso Dark) 전수 감사 및 WCAG AA 대비 보정 완료**: 누락된 `38개` CSS 밝은 배경 규칙(`.check-item`, `.check-chip`, `.ep-*`, `.cadence-*`, `.badge-purple`, `.table th`, `.date-pill.pending`, `.step-pill`, `.model-tile`, `.lang-card`, `.graph-canvas-wrap`, `.footnote-box`, `.section-memo-card`, `.company-tile`, `.diff-ok`, `.diff-miss`, `.cross-col`, `.narrative-box`, `.quick-chip`, `.read-progress-wrap`, `.scroll-top-btn`, `.ind-group-card`, `.mob-menu-btn`, `.global-search-kbd`, `mark.search-hl`, 썸네일/히어로 폴백 등)과 `.status-banner`, `app.js` 필사 오차 인라인 색상(`.tx-ok`/`.tx-miss`)을 전량 수정했습니다 (`38건 → 0건`).
- Phase 3.48의 3단계 글씨 크기(`작게 / 크게 / 더 크게`, `14px / 17px / 21px`), Phase 3.47의 900장 플래시카드(`150/일 × 6일`), 219건 기사, 우측 상·하 무충돌 스택, 63개 공부 코치, `12종` 큐레이션, `APPS_SCRIPT_WEBAPP_URL: ''` 보안 원칙을 100% 유지합니다.
- **GitHub Pages 배포 안내:** `index.html`, `styles.css`, `app.js`, `README.md` 4개 파일만 덮어쓰고, 기존 `config.example.js`는 그대로 유지하세요.


## Phase 3.54 업데이트
- **홈 `핵심 기사 5선` 배너 썸네일 100% 보강**: 전 날짜(`12/15~12/20`) 및 기간(`주간/월간/4분기`) 배너 슬라이드에 원본 `og:image` 또는 주제 매칭 검증 Wikimedia Commons 사진 100% 적용(`loading="lazy" decoding="async" referrerpolicy="no-referrer"` + `2차 폴백 URL → 에디토리얼 타이포 폴백`).
- **일일 문화·인문 큐레이션 12종 (`6일 × 12 = 72장`) 빈 이미지 0건**: 누락되었던 20장 전수(영화 6종 공식 포스터, 만화 6종 공식 단행본 표지, 과학사·우주 2종 실제 사진/도면, 국어·어원 6종 상징 이미지)에 검증된 실제 이미지와 2차 폴백 URL 적용.
- Phase 3.49 에스프레소 다크 고대비, Phase 3.48 3단계 글씨 크기(`작게/크게/더 크게`), Phase 3.47 플래시카드 `900/900` 고유(`150/일`), 기사 `219건`, 우측 공부 코치 `63개` 섹션, `APPS_SCRIPT_WEBAPP_URL: ''` 유지.
- **GitHub Pages 배포 안내:** `index.html`, `styles.css`, `app.js`, `README.md` 4개 파일만 덮어쓰고, 기존 `config.example.js`는 그대로 유지하세요.


## Phase 3.54 배포 안내 (GitHub Pages + Apps Script)
1. GitHub Pages 저장소에서 다음 4개 파일을 덮어쓰기 업로드합니다: `index.html`, `styles.css`, `app.js`, `README.md`
2. 기존 `config.example.js`는 유지합니다 (`APPS_SCRIPT_WEBAPP_URL` 기본값 `''`).
3. **AI 모드(Gemini 연동)를 활성화하려면 `Code.gs` 재배포가 필요합니다:**
   - Google Apps Script 편집기에서 `Code.gs`를 최신 파일로 교체 저장합니다.
   - `프로젝트 설정 → 스크립트 속성`에 `GEMINI_API_KEY`가 등록되어 있는지 확인합니다(프런트엔드에 키 하드코딩 금지).
   - `배포 → 배포 관리 → 새 버전`으로 웹 앱을 재배포합니다.
