# Personal Knowledge OS — Phase 4.29 (1차 배치: `i18n/` 청크 로더 & `keepOriginal` 스키마)

## Phase 4.29 변경 요약
- **`i18n/` 청크 지연 로더 도입 (`app.js`):** `I18N_CHUNK_LOADER_429`가 언어 전환 시 `i18n/pack-*.json` 청크를 `fetch()`로 지연 로드하고 메모리 캐시합니다. Canvas 단일 HTML에서는 인라인 `window.__PKOS_I18N_CHUNKS_429__`로 오프라인 즉시 동작하며, `KO` 복귀 시 원본 텍스트를 100% 복원합니다.
- **`Code.gs` `keepOriginal: boolean` 스키마 강화:** `generateI18nBundleForArticle_` 및 `attachI18nToRollupRecord_`에 `keepOriginal: boolean`과 `literaryKept: [...]` 필드를 정식 반영했습니다. *(백엔드 변경이 포함되어 있으므로 Google Apps Script 재배포가 필요합니다.)*
- **1차 배치 4개 언어(`en`/`zh`/`ja`/`es`) 완전 문장 매핑 (`i18n/`):**
  - `i18n/pack-core-ui-429.json`: `index.html` 가시 텍스트·속성 40건 + 지역/날씨 UI 233건 + `keepOriginal: true` 명시 예외 182건(고유)
  - `i18n/pack-curation-2026-12-15-16.json`: `2026-12-15`·`2026-12-16` 큐레이션 카드 24장 핵심 본문 233건
  - `i18n/pack-articles-2026-12-15-16.json`: `2026-12-15`·`2026-12-16` 통합 기사 35개 레코드(`13+11` 병합 기준 24건 포함) 462건
- **남은 작업 (2~5차 배치):** `2026-12-17~2026-12-21` 기사·큐레이션 및 기타 미번역 문자열 순차 확장 예정.

# Personal Knowledge OS · Phase 4.28 업데이트 요약

- **1단계 — 최신 일자(Latest Date) 자동 로드 & 원격 기사 병합 (`config.example.js`, `app.js`):**
  - `config.example.js`: `DEFAULT_DATE: 'auto'`로 전환 (API 키·시트 ID 미기재 보안 원칙 유지).
  - `app.js`: `resolveLatestAvailableDate(articles)` 헬퍼를 추가해 유효한 `YYYY-MM-DD` 날짜 중 최신 일자를 자동 선택합니다. 부팅/새로고침 시 `localStorage`에 과거 날짜가 남아 있어도 최신 일자로 자동 보정하며, 현재 세션 내 수동 날짜 선택은 자유롭게 가능합니다.
  - `tryRemoteSync()`: 원격 Apps Script 응답의 `remote.articles`를 실제로 중복 제거 후 `data.articles`에 병합(`i18n`/`i18nJson` 포함)하고 새 최신 날짜 유입 시 날짜 목록과 화면을 즉시 갱신합니다.
- **2단계 — `Code.gs` 시간 윈도우·전 메시지 순회·`i18nJson` 영구 파이프라인 (95:5 원칙):**
  - `collectGmailBriefings_`: 공식 아침 브리핑 시간 윈도우 **`D-1 12:00:01 KST ~ D 07:59:59 KST`** 필터 연결(`Asia/Seoul`) 및 스레드 내 **모든 메시지(`msgs`) 순회**로 누락 방지.
  - `parseBriefingLines_`: 기존 `[CODE-YYMMDD-ID]` 파서를 유지하고, 코드 ID가 없는 일반 헤드라인/리스트 포맷 보조 파싱 추가.
  - `ARTICLES` 시트에 **`i18nJson` 컬럼** 추가 (기존 행 빈 값 호환, 무손실 확장) 및 `ensureColumnHeaders_` 자동 마이그레이션 헬퍼 추가.
  - `generateI18nBundleForArticle_`: Gemini API로 `en`, `zh`, `ja`, `es` 다국어 JSON 번들을 자동 생성·저장합니다. 어휘력이 뛰어난 **10세 원어민 눈높이**로 **약 95% 번역**, 문학적 감수성·고전 운율·어원이 핵심인 **상위 약 5% 이내 문학적 표현만 한국어 원문 유지(`literaryKept`)**하는 95:5 원칙을 주석·프롬프트에 명시했습니다. `GEMINI_API_KEY` 미설정 시 에러 없이 안전 폴백됩니다.
  - `syncCumulativeRollups()` / `attachI18nToRollupRecord_`: Daily · Weekly · Monthly · Quarterly · Yearly 전 기간 파이프라인에 동일 훅 연결.
- **3단계 — `app.js` `item.i18n[lang]` 우선 바인딩 & 캡처 4구역 `I18N_FULL_PACK_428` 보강:**
  - `ko`는 `WeakMap` 원본 100% 복원, `en/zh/ja/es`는 `item.i18n?.[lang]` 필드를 최우선 직접 바인딩 후 `I18N_FULL_PACK_428` 완전 문장/엄격 앵커 패턴으로 폴백합니다.
  - 문화/시/명언/영화/만화, 5W1H·STAR 분석, 일일 오피니언, 일일 역사 맥락 라벨·구조 문구 보강 및 `#leftStudyCoachRail` Phase 4.28 동기화.
- **중요 배포 안내 (`Code.gs` 재배포 필요):**
  - 이번 Phase 4.28에서는 `Code.gs`가 실제로 업그레이드되었습니다. Apps Script 편집기에 새 `Code.gs`를 붙여넣고 **`배포 → 배포 관리 → 연필(수정) → 버전: 새 버전 → 배포`**를 진행하세요.
  - 프런트엔드 배포 파일(`index.html`, `styles.css`, `app.js`, `README.md`)을 교체할 때는 본인 웹 앱 URL이 들어있는 기존 `config.example.js`를 덮어쓰지 않도록 주의하세요.

---

# Personal Knowledge OS · Phase 4.00 업데이트 요약

- **오늘의 브리핑 공식 기준 시간창 엔진 (`[D-1일 12:00:01 KST, D일 08:00:00 KST)`):**
  - `app.js`: `getBriefingWindowKst392(dateStr)` 및 `matchesBriefingWindowKst392(article, dateStr)`를 추가해 `오늘의 브리핑` 상단에 기준 시간창 배지(`기준 시간창: 12/20 12:00:01 ~ 12/21 07:59:59 KST` 등), 당일 건수·상위 카테고리·핵심 키워드 5선을 동적으로 표시합니다.
  - `12/20`과 `12/21` 브리핑이 유사해 보이던 원인(큐레이션 `DAILY_CURATION_BY_DATE['2026-12-21']` 누락으로 `12/20`으로 fallback되던 현상, 기준 시간창 배지·동적 요약 부재, `dueSrs` `'2026-12-19'` 고정)을 모두 수정했습니다.
  - `Code.gs`: `getBriefingWindowKst_(dateStr)`, `isInBriefingWindowKst_(article, targetDateStr)`, `filterArticlesByBriefingWindowKst_(articles, targetDateStr)` 헬퍼를 추가했습니다.
- **버전 & 배포:** `?v=3.96` 적용, `config.example.js` 내 `APPS_SCRIPT_WEBAPP_URL: ''` 유지. GitHub Pages 4파일(`index.html`, `styles.css`, `app.js`, `README.md`) 교체 및 `Code.gs` 새 버전 재배포(`배포 → 배포 관리 → 연필(수정) → 버전: 새 버전 → 배포`)를 진행하세요.

---

# Personal Knowledge OS · Phase 3.91 업데이트 요약

- **상단 고정 팟캐스트 미니 플레이어:** 기존 하단 플로팅 바를 상단 슬림 고정 바로 이동하고, 진행 시크 재생바(`input[type=range]` + 현재/총 시간), 재생/일시정지, `-15s`/`+15s`, 배속(`1.0x / 1.25x / 1.5x / 2.0x`), 쇼 선택(`No Stupid Questions` / `The Rich Roll Podcast`), 에피소드 목록 드로어를 한눈에 배치했습니다. 우하단 `#scrollTopBtn`은 겹침 없이 완전히 자유롭습니다.
- **`독서·서평` 독립 대분류 탭 & 사용자 카테고리 설정:** `지식 지도` 아코디언에 있던 27권 독서·서평 트래커를 독립 `독서·서평` 탭으로 분리했습니다. 기본 5개 군집 외에 사용자 정의 카테고리 추가/삭제, 책별 카테고리 변경, 카테고리 칩 필터·실시간 검색을 지원하며 `bookCategories391` 역시 `localStorage` + JSON 백업 + Google Sheets(`USER_STATE`)에 자동 동기화됩니다.
- **인스타 작업실 (`청석공 @chengseokgong`) 보조영문·중복 전면 개선 + 장문 단일 문구:** 모든 날짜(`12/15~12/20`)×트랙(A/B)×6장 슬라이드의 `mainKo` / `en` / `signoff` 중복을 **0건**으로 정리하고, 각 한국어 문장의 의미를 쉽고 품위 있는 일상 영어로 재작성했습니다. 단일 문구 모드 중 **8편(33%)**은 150자 이상의 담백한 장문 문구와 고유 보조영문으로 다양화했습니다(6장 카드뉴스 슬라이드는 가독성 유지).
- **버전 & 배포:** `?v=3.91` 적용, `config.example.js` 내 `APPS_SCRIPT_WEBAPP_URL: ''` 유지. `Code.gs`에 `bookCategories391` 시트 동기화를 추가했으므로 Apps Script 재배포(`배포 → 배포 관리 → 연필(수정) → 버전: 새 버전 → 배포`)를 권장합니다.

---

# Personal Knowledge OS · Phase 3.90 업데이트 요약

## 핵심 변경 사항
1. **메모 · 27권 독서·서평 트래커 Google Sheets (`Code.gs`) 양방향 자동 동기화**
   - `Code.gs`에 `BOOK_TRACKER` 및 `USER_STATE` 전용 시트 탭(`safeCell_` 보호 + 64KB chunked cache) 추가
   - `GET ?action=getUserState` / `POST { action: 'saveUserState' }` 추가 (기존 `ALLOWED_ORIGIN`·보안 구조 유지)
   - 프론트엔드(`app.js`): `APPS_SCRIPT_WEBAPP_URL` 설정 시 자동 불러오기 + 1.2초 디바운스 자동 저장 + 상단/트래커 동기화 배지(`로컬 저장됨` / `시트 동기화 완료` / `오프라인·재시도`)
   - 정적 모드(`config.example.js`의 `APPS_SCRIPT_WEBAPP_URL: ''`)에서는 네트워크 호출 없이 기존 `localStorage` + JSON 백업 정상 동작
2. **팟캐스트 미니 오디오 플레이어 (`No Stupid Questions` & `The Rich Roll Podcast`)**
   - `#appMain` 바깥에 접기/펼치기 가능한 슬림 플로팅 미니 플레이어(`#pkosPodcastPlayer390`) 배치 → 26개 전 탭 이동 시 재생 유지
   - 다음 에피소드 자동 이어듣기(Auto-next), `-15s`/`+15s`, 배속(`1.0x / 1.25x / 1.5x / 2.0x`), 볼륨/음소거, 쇼·에피소드 선택 제공
   - `Code.gs` `GET ?action=podcasts` RSS 파싱 엔드포인트 추가:
     - No Stupid Questions: `https://feeds.simplecast.com/dfh_verV`
     - The Rich Roll Podcast: `https://feeds.megaphone.fm/the-rich-roll-podcast`
   - 정적/CORS 환경에서는 허위 MP3 URL 없이 검증된 최신 에피소드 메타데이터와 공식 페이지 링크 fallback 제공
3. **2026-12-21 아침 브리핑 (`1a2954b4dff755eb`, 50건) 아카이브 편입**
   - 기존 268건과 중복 제거 후 편입, `DOCK_DATES` 및 `archiveDays`에 `2026-12-21(월)` 추가 (뉴스레터 기본값 `전체 기간` 유지)
   - `starBasis` 정직 표기(`preview_only` 26건 / `headline_only` 24건), 16:9 텍스트 없는 썸네일 적용
4. **`Code.gs` 재배포 안내**
   - Apps Script 편집기에서 `Code.gs` 교체 후 **`배포 → 배포 관리 → 연필(수정) → 버전: 새 버전 → 배포`**를 실행해야 신규 탭 및 액션(`getUserState`, `saveUserState`, `podcasts`)이 활성화됩니다.


# Personal Knowledge OS · Phase 3.86

- **일자별 전면 비중복화 (`12/15~12/20`)**: 사자성어 6 + 속담 6 + 명언 6 = **18개 고유 인용구(중복 `0건`)** + 날짜별 고유 6장 카드뉴스.
- **트랙 A ↔ 트랙 B 완전 분리**: 메인 문구, 6장 슬라이드 전체(`1~6장`), 캡션 A/B 모두 트랙 간 중복 `0건`.
- **트랙 B 투명한 근거 블록**: 실제 확인된 유튜브 영상(채널·제목·URL) 12건(일 2건) + `텍스트 선정 이유` + 정직한 수집 범위 안내(`Code.gs` YouTube Data API v3 확장 가능).
- **GitHub Pages 배포**: 최상위 루트에 `index.html`, `styles.css`, `app.js`, `README.md` 4개 파일 덮어쓰기 (`config.example.js` 유지) + `Ctrl+Shift+R`.

---

# Personal Knowledge OS · Phase 3.82

- **물까치 동작 자동 고정**: 12개 수동 동작 칩을 제거하고, 문구 감정·의미에 가장 적합한 동작·소품 1개를 자동 고정 표시(`위치 6종`·`배경색 16종`은 수동 조정 유지).
- **6장 통일 컬러 카드뉴스**: `1장~6장` 전 슬라이드 배경색 100% 동일 통일, 인스타 고성과 흐름(`표지 훅 → 일상 공감 → 시선 전환 → 핵심 통찰 → 오늘의 한 걸음 → 여운·청석공 마무리`), 이미지 내 기업명·수치 직접 노출 방지.
- **캡션 2버전 분리**: `버전 A(감성·일상, 175~225자)` / `버전 B(기사 맥락 연결, 190~260자)`.
- **언어학습실 일일 고유 필사**: `12/15~12/20` 6일간 한·영·중·일·스페인어 30문장 중복 `0건`.
- **GitHub Pages 배포**: 최상위 루트에 `index.html`, `styles.css`, `app.js`, `README.md` 4개 파일 덮어쓰기 (`config.example.js` 유지) + `Ctrl+Shift+R`.

---

# Personal Knowledge OS · Phase 3.81

- **청석공(@chengseokgong) 인스타 작업실 고도화**:
  - `사자성어` ↔ `속담` ↔ `명언` 클릭 시 7개 항목(메인 문구·보조 영문·기원/유래·배경색·물까치 동작/위치·5줄 프롬프트·~200자 캡션) 즉시 제자리 동기화(스크롤 점프 `0px`)
  - 기준 날짜(`12/15~12/20`) 변경 시 실제 연관 기사(비AI 균형)·고유 문구·고유 캡션·물까치 설정 전면 동기화
  - 배경색 **16종(4개 전용 그룹 × 4종)** + 여백 **`70~75% 이상` (물까치 `14~18%`)**
  - 검증된 **기원 · 유래 · 원전** 박스 신설(전래 속담은 구비 전승으로 정직 표기)
  - 5장 카드뉴스 담백한 리라이트 + 슬라이드 5 `청석공(@chengseokgong)` 은은한 마무리·전용 물까치 사인오프 프롬프트
- **GitHub Pages 배포**: 최상위 루트에 `index.html`, `styles.css`, `app.js`, `README.md` 4개 파일 덮어쓰기 (`config.example.js` 유지) + 브라우저 `Ctrl+Shift+R`.

---

## Phase 3.80 변경 사항 (트랙 B 크래시/미리보기 잘림 수정 · 동작/위치/배경색 커스텀 · 1장/5장 모드)
- **버그 1 수정:** 트랙 B 전환 시 `pay.selectedArt.id` 참조로 발생하던 `Cannot read properties of undefined (reading 'id')` 크래시 수정 (`activeControlsHtml` 지연 평가 + 옵셔널 가드).
- **버그 2 수정:** 상단 배지 및 우측 `4:5 Figma 여백 미리보기` 텍스트 잘림 해결 (`box-sizing: border-box`, `min-width: 0`, `minmax(0, 1.15fr) minmax(0, 0.85fr)`, `word-break: keep-all`, `overflow-wrap: break-word`).
- **물까치 개별 컨트롤:** 동작 **12종** × 위치 **6종** × 배경색 **8종** 클릭 시 **스크롤 점프 0px 제자리 업데이트**로 5줄 동적 프롬프트와 4:5 미리보기 즉시 동기화.
- **2모드 출력 & 비AI 균형 기사:** `단일 문구(1장)` ↔ `카드뉴스(5장)` 전환, 일자별(`12/15~12/20`) 연계 기사 **3건 이상** 다양화(유통·호텔·식품·패션·금융·에너지 등, `원문 보기 ↗` 링크 제공).
- **GitHub Pages 배포 안내:** 최상위 루트에 `index.html`, `styles.css`, `app.js`, `README.md` 4개 파일 덮어쓰기 (`config.example.js` 유지) + `Ctrl+Shift+R`.

## Phase 3.79 변경 사항 (청석공 `@chengseokgong` 인스타 작업실 전면 개편)
- **2트랙 전환 스튜디오 UI**
  - **트랙 A · 기사·산업 → 사자성어·속담·명언:** 267건 기사 검색/선택 또는 10대 산업 대분류 선택 → `사자성어` / `속담` / `명언` 3종 탭 자동 매칭 및 출처·날짜 표기.
  - **트랙 B · 유튜브 댓글 → 성장 조언 × 최근 기사:** 일자별(12/15~12/20) 큐레이션 예시 시드(`큐레이션 예시` 배지) + 직접 댓글 붙여넣기 테마 추출 + 연관 뉴스 기사 2건 자동 매칭 + `Code.gs` 연동 가이드.
- **원클릭 복사 3단 패키지**
  - ① Figma에 올릴 텍스트(국문·영문·출처·`@chengseokgong`·추천 배경색/여백)
  - ② 물까치 배경 이미지 프롬프트 5줄 템플릿 (6종 무드·포즈 프리셋 자동 추천 + 수동 전환)
  - ③ 인스타그램 캡션(~200자, 실시간 글자 수 카운터 `175~225자` + `#청석공` 해시태그)
- **4:5 Figma 여백 미리보기 시뮬레이터**
  - 선택 프리셋 배경색(`#242A33`, `#F3EEE4`, `#EBF1F6`, `#E1E9F0`, `#EAE7E0`, `#E4E9ED`), 65%+ 여백 가이드선 토글, 물까치 배치 영역 안내 박스, `@chengseokgong` 워터마크 위치 실시간 미리보기.
- **우측 공부 코치(`#leftStudyCoachRail`) 동기화**
  - `insta-draft`, `insta-evidence` 가이드를 청석공 2트랙 워크플로우 기준으로 업데이트.
- **GitHub Pages 배포 안내**
  - 최상위 루트에 `index.html`, `styles.css`, `app.js`, `README.md` 4개 파일 덮어쓰기 (`config.example.js` 유지) 후 `Ctrl+Shift+R`.

## Phase 3.78 변경 사항 (교차 분석 UX 버그 수정 & 고대비 가독성 강화)
- **14개 산업 렌즈 버튼 클릭 시 스크롤 점프 & 접힘 완전 해결**
  - 기존: `[data-art-ind-btn]` 클릭 시 `render()` 전체 재렌더링이 발생해 `<details class="deep-conn-details-376">` 열림 상태가 초기화되고 화면이 위로 튀는 문제 발생.
  - 개선: `updateArticleIndustryLensInPlace378()`를 통해 클릭된 기사 카드 내부의 렌즈 칩 `.active`/`aria-pressed` 상태와 6단계 분석 패널 HTML만 제자리에서 즉시 교체(`render()` 미호출, `window.scrollTo` 미호출, `scrollY` 변동 `0px`, 포커스 유지).
  - 상태 보존: 기사별 `<details open>` 상태를 `state.openCrossLensCodes`에 저장하고 `withPreservedScroll(fn, anchorHint)`가 클릭 버튼의 `getBoundingClientRect().top` 상대 위치까지 보정.
  - 기존 동작 유지: 뉴스 페이지네이션(`1쪽`, `2쪽`) 클릭 시 목록 상단 스크롤 및 우측 `↑ 최상단` 버튼은 기존처럼 정상 동작.
- **3개 테마 글씨 선명도·WCAG 명암비 대폭 강화**
  - `웜 브라운` / `클래식 그린` / `에스프레소 다크` 전체에서 본문 명암비 `>= 14.6:1`, 보조 라벨·요약·각주·카드 제목·선택 칩 명암비 `>= 8.5:1` 달성.
  - `-webkit-font-smoothing: antialiased; -moz-osx-font-smoothing: grayscale; text-rendering: optimizeLegibility;` 전역 적용 및 본문 `font-weight: 500`, `line-height: 1.62`, 제목 `font-weight: 700` 보강.
- **우측 공부 코치(`#leftStudyCoachRail`) 동기화**
  - `news-filters` / `news-list` 가이드에 제자리 산업 비교 팁 및 고대비 가독성 개선 내용 반영.
- **GitHub Pages 배포 안내**
  - 최상위 루트에 `index.html`, `styles.css`, `app.js`, `README.md` 4개 파일 덮어쓰기 (`config.example.js` 유지) 후 `Ctrl+Shift+R`.

# Personal Knowledge OS · Phase 3.77

## Phase 3.77 변경 사항
1. **이종 산업 비교(`crossIndustry`) 기반 근거 기사 전수 연결:** 모든 비교 카드 하단에 `기반 근거 기사` 블록(기사 제목 · 매체 출처 · 날짜 · URL 유형 배지 · `원문 보기 ↗` · `내부 상세 →`)을 추가했습니다.
2. **지역·인구(`regions`) 16개 시·도 전수 확장:** 모든 시·도 카드에 실제 연관 기업·점포/거점, 아카이브 실제 연관 기사 3건(`원문 보기 ↗` · `내부 상세 →`), 인구·산업·기업·기사 연결 이유 해설(공백 포함 175~230자)을 추가했습니다.
3. **사고력 훈련(`thinking`) 일자별 기사 중복 완전 제거:** `art-1`/`art-2` 고정 참조 원인을 제거하고 `12/15~12/20` 훈련 일자 선택 바 및 당일 기사 전용 매칭(`archiveDate === thinkDate`)으로 날짜 간 중복 `0건`을 구현했습니다.
4. **우측 공부 코치(`#leftStudyCoachRail`) 동기화:** `home`, `news`, `companies`, `crossIndustry`, `regions`, `thinking` 가이드를 Phase 3.70~3.77 최신 기능 기준으로 전면 업데이트했습니다.


# Personal Knowledge OS · Phase 3.76

## Phase 3.76 핵심 변경 사항
1. **`심화연결고리` 전수 재설계 (기사 고유 내용 기반 1:1 정밀 연결)**
   - 기존 14개 고정 산업 프로파일 템플릿만 띄우던 방식에서 벗어나, 각 기사 카드마다 **실제 등장 기업(`기업별 모아보기` 직행)** · **내용 기반 내부 연결(`상세·A→B→C`, `동향 리포트`, `역사·맥락`, `문학적 시선` — 구체적 연결 이유 1줄)** · **공유 기업/키워드 2개+ 관련 기사(267건 아카이브 실매칭)**를 바로 표시합니다.
2. **글씨 없는 순수 시각 `16:9` 썸네일 전면 개편**
   - 썸네일 위 제목·카테고리·요약 텍스트 오버레이를 **완전 제거**하고 선명한 full-bleed `16:9` 사진(`object-fit: cover`, `#pkosLightboxModal` 확대)과 하단 최소 `Source:` 표기만 유지했습니다.
   - `pngtree`/`istockphoto`/`img.magnific` 등 저신뢰·워터마크·과다 중복 이미지를 검증된 **Wikimedia Commons / Unsplash / Pexels / Pixabay** 사진으로 전수 교체했습니다.
   - Tier 4 불가피한 로드 실패 폴백도 **텍스트 0자 순수 기하학 미니멀 SVG** 그래픽으로 전면 교체했습니다.

# Personal Knowledge OS · Phase 3.75

## Phase 3.75 핵심 변경 사항
1. **뉴스레터 전체 아카이브 무누락 표시 (`viewNews()` 원인 진단 및 수정)**
   - 기존에는 `viewNews()`가 `getScopedArticles()`의 엄격 일일 필터(`selectedDate = 2026-12-19`)에 묶여 일부 기사만 표시되던 문제를 해결했습니다.
   - `뉴스레터` 탭 기본 기간을 `전체 기간`으로 전환해 전체 267건(기본 259건 + 스포츠/추가 8건)이 누락 없이 100% 접근 가능합니다.
2. **20건 단위 페이지네이션 (`이전` / `1` `2` ... / `다음`)**
   - 상단·하단 페이지네이션과 상태 배지(`전체 N건 중 A~B건 (P/T쪽)`), 검색/카테고리/기업/기간/링크유형 변경 시 자동 1쪽 리셋 및 상단 부드러운 스크롤을 구현했습니다.
3. **전 기사 16:9 썸네일 & 라이트박스 확대 + 고유 `.dc-media-fallback`**
   - 모든 기사 카드에 `16:9` 썸네일(`loading="lazy"`, `referrerpolicy="no-referrer"`, `Source:` 표기, `#pkosLightboxModal` 확대)과 이미지 로드 실패 시 고유 에디토리얼 폴백 카드를 제공합니다.
4. **직접 URL / 동일 이슈 대체 기사 확장 & 본문 전문 기반 STAR 보강**
   - 신규 직접 언론사/공식 뉴스룸 URL 및 동일 이슈 대체 기사 21건 연결(마지막 `search` URL 1건 포함 완전 해소).
   - 실제 본문 전문 열람 기사 12건의 STAR(450자+)·핵심 요약(~150자)을 재작성하고, `원문 직접 연결` / `동일 이슈 대체 기사` / `Gmail RSS 링크` 및 `starBasis` 배지로 투명하게 구분합니다.

## Phase 3.74 변경 사항 (2026-12-20)
- **뉴스레터 원문 URL 전수 복구 (Gmail 21개 브리핑 스레드 + 웹 검색 보완):**
  - 기존 `SEED_DATA.articles`의 `search` URL **67건** 전량을 Gmail 원문(2026-12-15 ~ 2026-12-20, 21개 브리핑 스레드)에서 추출한 실제 기사 링크로 1:1 교체 (`LK-261219-8FD25A` IPDaily 직접 URL 1건 + Google News RSS 원문 리다이렉트 66건).
  - `DEC20_MORNING_ARTICLES`의 `E-261220-D8F015` (`search.naver.com` 링크)를 웹 검색으로 확인된 실제 원문 URL(`https://www.ppss.kr/news/articleView.html?idxno=327594`)로 교체.
  - `TREND_DAILY_ITEMS` 내 `search` URL **24건**을 복구된 259건 기사 매핑 테이블과 1:1 동기화.
  - 전 259개 기사의 `urlKind` 메타데이터를 실제 URL 유형(`direct` / `google_news`)에 맞춰 정규화.
  - 검색 URL(`news.google.com/search?`, `search.naver.com`) 잔여 **0건**, 언론사 메인 홈페이지 URL 잔여 **0건**.
- **Phase 3.72 핵심 기능 100% 유지:** STAR 기법(총 450자 이상), 150자 핵심 요약본, `[FACT]/[INTERPRETATION]/[INFERENCE]` 0건, `Code.gs` 프롬프트 동기화, 101개사 3단계 산업 분류(`호텔신라 · 조선호텔앤리조트 · 마리나 베이 샌즈` 동일 그룹·인접 배치).


## Phase 3.74 업데이트 요약
- **파트 A (뉴스레터 분석 전면 개편):**
  - 기존 `[FACT]` / `[INTERPRETATION]` / `[INFERENCE]` 라벨을 **STAR 기법 (`S 상황 · T 과제 · A 행동 · R 결과`, 총 450자 이상)**으로 전면 전환 (대표 기사 259건 + 일간 트렌드 등 전체 아카이브).
  - 기사별 **핵심 요약본 (약 150자, 135~165자)** 상단 별도 노출.
  - 모든 뉴스레터·브리핑·상세·트렌드 **기사 제목 클릭 시 원문 본문 URL 새 탭(`target="_blank" rel="noopener noreferrer"`) 바로 이동**.
  - `Code.gs` Gemini 요약 프롬프트(`buildDeepNarrativePrompt_`, `buildTrendReportPrompt_`)를 STAR 450자+ / 핵심 요약 150자 / 원문 URL 보존 기준으로 동기화.
- **파트 B (기업별 산업 카테고리 전수 재감사·재구조화):**
  - `호텔신라` · `조선호텔앤리조트` · `마리나 베이 샌즈`를 **`호텔·리조트·관광·항공` · `호텔·리조트·숙박·면세`** 동일 산업·동일 세부 업종으로 통합 인접 배치.
  - 한영/중복 엔티티(`아마존`/`Amazon`, `NAVER`/`네이버`, `현대자동차`/`현대차`, `스타벅스코리아`/`SCK컴퍼니`, `UNIQLO`/`패스트 리테일링`, `Gucci`/`케어링`, `엔비디아`/`NVIDIA`, `브로드컴`/`Broadcom`) 동일 대분류·세부 업종으로 일치.
  - 비기업·기관 노이즈(`미국 연준`, `미국 상무부`, `KAIST`, `글로벌 기업`, `중소기업`)를 **`정책·기관·연구`**로 분리.

## Phase 3.72 업데이트 요약 (`기업별 모아보기` `sixAxes` 크래시 수정 + 전 탭 런타임 검증)
- **버그 수정:** `EXTRA_MENTIONED_COMPANIES_367`(신규 14개사) 및 `syncMentionedCompaniesFromArticles367()`(실시간 자동 포착) 내 속성명 오타 `sixAxis` → **`sixAxes: normalizeSixAxes(...)`** 로 수정하고, `viewCompanies()` · 비교 모달 · 9개 키 JSON 생성부 전체에 안전한 방어 코드(`c.sixAxes && c.sixAxes[k] || '[미확인]'`, `c.swot && c.swot.S`)를 추가했습니다.
- **런타임 전수 검증:** `node --check`뿐 아니라 Node VM + Mock DOM 환경에서 실제 `viewCompanies()`(62개사 + 가상 신규 기업 `가상테스트로보틱스`), 비교 모달/JSON, **전체 26개 탭 렌더링** `TypeError 0건` 통과를 확인했습니다.

## Phase 3.72 업데이트 요약 (`기업별 모아보기` 48 → 62개사 + 실시간 자동 포착)
- **실데이터 기반 정식 확장 (`+14개사`):** 기사 277건 전수 스캔으로 반복·핵심 언급된 14개사(CJ프레시웨이, 오리온, 롯데이노베이트, CJ올리브영, 무신사, 홈플러스, 롯데마트, 알디(Aldi), 앤트로픽(Anthropic), OpenAI, Microsoft, Meta, 세포라(Sephora), 디즈니(Disney))를 기존 48개사와 동일 구조(규모×산업 분류, 로고, `16:9` 썸네일, DART/증권 링크, 연계 기사 자동 매칭, 확인 불가 항목 `[미확인]`)로 추가했습니다.
- **실시간 자동 포착 엔진 (`syncMentionedCompaniesFromArticles367`):** 향후 Google Apps Script 동기화로 새 기사가 유입되면 기존 기업의 `mentionCount`·`lastMentionedDate`를 즉시 갱신하고, 미등록 기업은 **`신규 포착`** 배지와 함께 동적 카드로 자동 생성합니다.
- **UI 필터 추가:** `기업별 모아보기` 상단에 전체 수 요약 바, **`신규 포착·확장만 보기`**, **`최신 언급순 정렬`** 토글을 추가했습니다.
- **`Code.gs` 경량 헬퍼:** `extractCompanyMentions_()` 함수를 추가했습니다 (기존 `putChunkedCache_`, `safeCell_`, `askGemini`, `IMAGE_SOURCING_WATERFALL_366` 100% 유지).

## Phase 3.72 업데이트 요약 (정확도 우선 4단계 이미지 탐색 워터폴)
- **설계 원칙 (`IMAGE_SOURCING_WATERFALL_366`):** `Wikimedia Commons` 비중을 인위적으로 줄이지 않고 **주제 정확도 최우선** 4단계 워터폴을 코드·문서·`Code.gs`에 명시했습니다.
  1. **`tier1` (최우선 원본·정확 매칭):** 원문 기사 `og:image`, 기업·기관 공식 뉴스룸, NASA/박물관 공식 아카이브, **Wikimedia Commons · Wikipedia · Wikidata** (고유 인물·유물·사건 최우선)
  2. **`tier2` (오픈·무료 라이브러리 확장):** Pixabay, Unsplash, Pexels, Library of Congress (`loc.gov/free-to-use/`), Openverse, Smithsonian Open Access (`si.edu/openaccess`), Europeana, Burst, Freepik, Urbanbrush
  3. **`tier3` (공개 웹 확장):** 검증된 Google Images · Pinterest 공개 결과
  4. **`tier4` (안전 폴백):** 카드 전용 고유 2차 URL → 고대비 `.dc-media-fallback` 타이포/SVG 카드
- **3.64 ↔ 3.65 재정렬:** 고유 명작·인물·유물·사건(예: 렘브란트 《야경》, 첨성대, 독립문, 아인슈타인/오웰/아렌트 초상, 광화문광장 등)은 Phase 3.64 원본으로 복원하고, 일반 어원·분위기·현대 배경(`dh-1215~1220`, `op-d-1215/1217/1218/1220`, `dc-15/16/17/18/20-kor`)은 Phase 3.65의 오픈 라이브러리를 유지했습니다.
- **배포 안내:** GitHub Pages에는 `index.html`, `styles.css`, `app.js`, `README.md` 4개 파일만 덮어쓰고 `config.example.js`는 유지하세요. (`Code.gs`에 `pickBestImageCandidate_()` 헬퍼를 추가했으므로 필요 시 Apps Script를 재배포하세요.)

## Phase 3.72 업데이트 요약 (`Wikimedia Commons` 편중 해소 · 7개 오픈 소스 다양화)
- **출처 다양화:** 기존 `Wikimedia Commons` 편중 이미지를 실제 검색·확인된 **Pixabay, Unsplash, Pexels, Library of Congress, Openverse, Smithsonian Open Access, Europeana(메타/연계)** 등 오픈·무료 소스로 적극 분산 교체.
- **전 영역 무결성 유지:** 빈 `imageUrl` `0건`, 취약 `/thumb/.../NNNpx-` 경로 `0건`, `HERO_ARTICLE_IMG_MAP_363` + `BANNED_FOOD_RE_363`(Microsoft Azure AI·NASA 아폴로 17호), `.dc-media-fallback` 3개 테마 고대비, 금지 작가명 `0건`, `Code.gs` 분할 캐시 및 `APPS_SCRIPT_WEBAPP_URL: ''` 보안 유지.
- **GitHub Pages 배포:** `index.html`, `styles.css`, `app.js`, `README.md` 4개 파일 교체 (`config.example.js`, `Code.gs` 기존 유지).

## Phase 3.72 업데이트 요약 (`2026-12-20` 저녁 브리핑 실데이터 병합)
- **실제 Gmail 원본 병합:** `SHINSEGAE · COMPETITOR & GLOBAL NIGHT BRIEF` (`thread-f:1885086175717689180`, 2026-12-20 18:17 KST 수신, **40건**) 실제 제목·요약·출처·URL 전수 반영 (`DEC20_NIGHT_ARTICLES`, 중복 자동 제외).
- **통합 날짜·기간 바 재계산:** `2026-12-20(일)` 회차를 `아침 · 일요일 · 점심 · 저녁`(4개 회차, 원문 기준 `166건`)으로 확장하고, 주간/월간/Q4 누적 건수를 실시간 `data.articles` 기준으로 자동 재계산.
- **기존 기능 100% 유지:** `역사맥락`·`Opinion 10선` `21:9` 히어로 배너, 플래시카드 뒷면 이미지 + 라이트박스, `문학적 시선으로 읽기` 금지 작가명 `0건`, 지역 16개 시·도 단계구분도 SVG + 썸네일, 48개사 로고 + `16:9` 썸네일, 고전 19권, `A→B→C` 인라인 SVG, 큐레이션 12종 라이선스 배지, 날씨 저채도 그라데이션 + SVG 아이콘, `취업 준비`/`재직자 전환` 활성 표시, 검색창 `AI 모드`.
- **GitHub Pages 배포:** `index.html`, `styles.css`, `app.js`, `README.md` 4개 파일 교체 (`config.example.js`, `Code.gs` 기존 유지).

## Phase 3.60 업데이트 요약 (대형 히어로 배너 · 플래시카드 뒷면 이미지 · 문학적 시선 개편)
- **공통 이미지 탐색·출처 표기·폴백 강화:** 모든 이미지 카드에 `referrerpolicy="no-referrer"`, `onerror` 타이포/SVG 폴백, 라이트박스 확대(`pkosLightboxModal`), 하단 `Source:` 출처 표기를 일관되게 반영.
- **`역사맥락`(`history`) & `Opinion 10선`(`opinions`) 대형 히어로 배너:** 일일(`12/15~12/20`)·주간·월간 콘텐츠 상단에 `21:9` 와이드 히어로 배너(고화질 이미지 + 다크 그라데이션 스크림 + 제목·날짜·핵심 한 줄 요약 + 라이트박스 확대 + `onerror` 고대비 폴백) 배치.
- **플래시카드 학습덱(`review` · 일일 150장 / 주간 250장):** 앞면은 이미지 없이 집중 유지, **뒷면(정답 뒤집기)에만 주제별 직관적 관련 이미지** 노출. 이미지 클릭 시 카드가 다시 뒤집히지 않도록 `stopPropagation()` 적용 + 라이트박스 확대 연결.
- **`문학적 시선으로 읽기` 개편 & 작가명 `0건`:** 현대 기업인(의사결정자)의 시선으로 서사적 깊이·치밀한 구조 통찰·절제된 해학이 어우러지도록 전면 재작성. UI/본문/프롬프트/주석 전체에서 특정 작가명(특정 작가명 국·영문 표기 일체) 정규식 스캔 **`0건`** 달성.
- **GitHub Pages 배포:** `index.html`, `styles.css`, `app.js`, `README.md` 4개 파일 교체 (`config.example.js`, `Code.gs` 기존 유지).

## Phase 3.59 업데이트 요약 (저작권 프리 DB · SVG 도식 · 중복 0건)
- **지역·인구 16개 시·도 (`regions` 탭):** 인라인 **단계구분도 SVG 지도**(hover/click 시 인구·세대·고령화·대표 거점 산업 표시, 행안부/KOSIS·SGIS 연동 구조) + **16/16 고유 실사 썸네일**(Wikimedia Commons / 포토코리아 공공누리 1유형 구조 호환, 라이트박스 확대, 실패 시 전용 타이포/SVG 폴백).
- **기업별 모아보기 48개사 (`companies` 탭):** 기존 48개사 로고 유지 + Simple Icons / Wikidata / DART Open API 구조 보강 + **`16:9` 고유 실사 썸네일 48장**(중복 0건, 라이트박스 확대, `onerror` 폴백).
- **지식 지도 고전 19권 (`map` 탭 접힌 `<details>`):** **19/19 고유 저자 초상화/이미지** + Open Library / Standard Ebooks / Project Gutenberg 공식 링크 구조 + 출처·라이선스 표기.
- **상세(`detail`) & 이종 산업 비교(`crossIndustry`):** **3단계 인과 흐름 인라인 SVG 도식(`A 원인·기사 → B 산업·전이 → C 기업·실행`)** 자동 시각화 (3개 테마 WCAG AA `>= 4.5:1`).
- **일일큐레이션 12개 장르(72장):** The Met Collection API / Art Institute of Chicago API / Smithsonian Open Access / NASA Image & Video Library / Europeana(CC0) / 국립중앙박물관 e뮤지엄(공공누리 1유형) / 국립국어원 표준국어대사전 DB 메타·링크 연결 + **모든 카드 하단 출처·라이선스 배지**.
- **날씨(`weather` 탭):** 과도한 사진 배경 제거 → **저채도 테마 그라데이션** + **Meteocons 스타일 인라인 SVG 아이콘** + Open-Meteo 실시간 / 기상청 공공데이터포털 참고 구조.
- **사자성어·표현(`expr`), 도구·저장(`vault`/`export`):** 타이포 중심 원칙 유지, Hero Patterns 스타일 초저채도 SVG 패턴 및 국립국어원 표준국어대사전 Open API 연동 메모.
- **GitHub Pages 배포:** `index.html`, `styles.css`, `app.js`, `README.md` 4개 파일 교체 (`config.example.js` 및 `Code.gs` 기존 유지).

## Phase 3.58 업데이트 요약
- **3개 테마 양방향 대비 WCAG AA(`>= 4.5:1`) 전수 고정**: `웜 브라운` (`#FAF3E8` / `#261C15`), `클래식 그린` (`#F2F7F3` / `#14281D`), `에스프레소 다크` (`#261E1A` / `#F5ECE2`) 기준으로 산업 렌즈 패널, 카드, 용어 각주, 상단 키워드 칩, 선택/비선택 산업 버튼, 밸류체인 배지, DB 바로가기 버튼 전체 대비 고정.
- **인라인 `<strong>` 강제 줄바꿈 깨짐 `0건`**: `.ind-lens-card-355 strong { display: inline !important; }` 적용 및 카드 타이틀 `div.ind-card-title-358` 분리.
- **14개 산업 권위 공공·통계·공시·협회 DB 전수 연결**: `INDUSTRY_RESEARCH_PROFILES_358` 신설(`INDUSTRY_RESEARCH_PROFILES_357` 호환 alias 유지). DART, KIET, ISTANS, 비즈패스파인더, KOSIS, 한국은행 ECOS, KRX KIND, KDI, KOTRA, KSIA, KOLSA, KCIA, KOFOTI, KSPO/JOBSPOIS, aT FIS, 식품안전나라, 관광지식정보시스템, 한국호텔업협회, 금융투자협회 전자공시, KAMA, KOSA, KPBMA, KOCCA/웰콘, 고용노동부 통계, 한국부동산원 R-ONE 등 검증된 실제 URL만 연결.
- **GitHub Pages 배포 안내**: `index.html`, `styles.css`, `app.js`, `README.md` **4개 파일만 덮어쓰고** 기존 `config.example.js`는 그대로 유지하세요 (`APPS_SCRIPT_WEBAPP_URL: ''` 유지).

## Phase 3.58 주요 업데이트
- 기온·날씨별 13단계 옷차림 추천 이미지 중복 `0건` (13/13 고유 URL)
- 홈 `핵심 기사 5선` 자동 슬라이드 배너: 전 6일(`12/15~12/20`) + `주간`/`월간`/`Q4` 각 5개 슬라이드 이미지 중복 `0건`
- 기업별 모아보기(48개사) 전수 로고 연결 (`24px × 24px`, 밝은 미세 배경 패드, `onerror` 이니셜 폴백)
- 오피니언 주간 10선 고유 이미지 10장 + 일일 오피니언 6건(`12/15~12/20`, 국내 주요 언론) 신설 (총 16/16 중복 `0건`)
- 역사 맥락 일일 6건(`12/15~12/20`) 신설 (검증된 역사 사실 기반, 주간/월간과 중복 `0건`)
- 날씨 탭 최상단 대한민국 전국 날씨 전반 대형 히어로 배너 + 실사진·다크 그라데이션 오버레이(WCAG AA)
- Gmail `12/15~12/20` 뉴스레터 재조회 누락 핵심 기사 적재 + `스포츠 산업` 신설 + 기사 하단 14개 산업 클릭 4단계 심화 연결고리 패널

# Personal Knowledge OS · Phase 3.58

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


## Phase 3.58 업데이트
- `2026-12-15(화)` ~ `2026-12-20(일)` **6일 전수 매일 정확히 `150/150장`** 정량 충전 (`기사 핵심 20 / 영어 40 / 중국어 40 / 한국어 20 / 스페인어·일본어 20 / 개념·기업·인구 10`)
- 하루 내 ID·앞면 중복 **0건**, 날짜 간 영어·중국어·한국어·일본어·스페인어·개념 카드 **완전 상호 배타 슬라이스(중복 0건)**
- 중국어 **모든 한자 `<ruby>` 성조 병음**, 일본어 **모든 한자 `<ruby>` 후리가나** 100% 적용
- Phase 3.46의 `12/20` 점심 브리핑(총 219건), 우측 공부 코치 63개 섹션, 플래시카드 본문 클릭 뒤집기, `12종` 큐레이션, `도구·저장` 6개 탭 동적 연동, `APPS_SCRIPT_WEBAPP_URL: ''` 보안 원칙 100% 유지
- **GitHub Pages 배포 안내:** `index.html`, `styles.css`, `app.js`, `README.md` 4개 파일만 덮어쓰고, 기존 `config.example.js`는 그대로 유지하세요.


## Phase 3.58 업데이트
- **에스프레소 다크(`data-theme="espresso-dark"`) 고대비 전면 수정 (WCAG AA >= 4.5:1)**:
  - 기존 Phase 3.45/3.46의 선택자 불일치(`[data-theme="espresso"]` → `[data-theme="espresso-dark"]`, `[data-theme="green"]` → `[data-theme="classic-green"]`)와 미정의 변수(`--surface`/`--surface-alt`/`--card`/`--ink`) 폴백으로 흰색 배경이 노출되던 문제를 근본 해결했습니다.
  - `.period-context-banner`, `global-period-bar`, `#floatingPeriodDock`, `#leftStudyCoachRail`(오늘 바로 적용하기·체크리스트·템플릿·칩·버튼), 활성 날짜 카드(`#5CE08C` 배경 + `#0E2417` 진한 텍스트), 플래시카드, 하드코딩 인라인 밝은 배경 4곳을 모두 다크 팔레트(`#1B1512`/`#261E1A`/`#312621`/`#FFF8F0`/`#F5ECE2`/`#D6C6B6`/`#5CE08C`/`#E2B483`)로 통일했습니다.
- **상단 글씨 크기 3단계 개편 (`작게 / 크게 / 더 크게`)**:
  - `작게`(14px, `--fs-scale: 1`) / `크게`(17px, `--fs-scale: 1.21`) / `더 크게`(21px, `--fs-scale: 1.5`) — 하드코딩 `px` 주요 UI 요소까지 `--fs-scale` 연동, `localStorage` 저장·복원(기존 `normal`/`large` 호환), 전환 시 스크롤 위치 유지(`withPreservedScroll`).
- **Phase 3.47 기능·데이터·보안 100% 유지**: `12/15~12/20` 플래시카드 `900/900` 고유(`150/150` 매일), `12/20(일)` 94건(전체 219건), 우측 63개 세부 코치, `12종` 큐레이션, `도구·저장` 6개 탭 동적 연동, `APPS_SCRIPT_WEBAPP_URL: ''`.
- **GitHub Pages 배포 안내**: `index.html`, `styles.css`, `app.js`, `README.md` 4개 파일만 덮어쓰고, 기존 `config.example.js`는 그대로 유지하세요.

## Phase 3.58 업데이트
- **에스프레소 다크(Espresso Dark) 전수 감사 및 WCAG AA 대비 보정 완료**: 누락된 `38개` CSS 밝은 배경 규칙(`.check-item`, `.check-chip`, `.ep-*`, `.cadence-*`, `.badge-purple`, `.table th`, `.date-pill.pending`, `.step-pill`, `.model-tile`, `.lang-card`, `.graph-canvas-wrap`, `.footnote-box`, `.section-memo-card`, `.company-tile`, `.diff-ok`, `.diff-miss`, `.cross-col`, `.narrative-box`, `.quick-chip`, `.read-progress-wrap`, `.scroll-top-btn`, `.ind-group-card`, `.mob-menu-btn`, `.global-search-kbd`, `mark.search-hl`, 썸네일/히어로 폴백 등)과 `.status-banner`, `app.js` 필사 오차 인라인 색상(`.tx-ok`/`.tx-miss`)을 전량 수정했습니다 (`38건 → 0건`).
- Phase 3.48의 3단계 글씨 크기(`작게 / 크게 / 더 크게`, `14px / 17px / 21px`), Phase 3.47의 900장 플래시카드(`150/일 × 6일`), 219건 기사, 우측 상·하 무충돌 스택, 63개 공부 코치, `12종` 큐레이션, `APPS_SCRIPT_WEBAPP_URL: ''` 보안 원칙을 100% 유지합니다.
- **GitHub Pages 배포 안내:** `index.html`, `styles.css`, `app.js`, `README.md` 4개 파일만 덮어쓰고, 기존 `config.example.js`는 그대로 유지하세요.


## Phase 3.58 업데이트
- **홈 `핵심 기사 5선` 배너 썸네일 100% 보강**: 전 날짜(`12/15~12/20`) 및 기간(`주간/월간/4분기`) 배너 슬라이드에 원본 `og:image` 또는 주제 매칭 검증 Wikimedia Commons 사진 100% 적용(`loading="lazy" decoding="async" referrerpolicy="no-referrer"` + `2차 폴백 URL → 에디토리얼 타이포 폴백`).
- **일일 문화·인문 큐레이션 12종 (`6일 × 12 = 72장`) 빈 이미지 0건**: 누락되었던 20장 전수(영화 6종 공식 포스터, 만화 6종 공식 단행본 표지, 과학사·우주 2종 실제 사진/도면, 국어·어원 6종 상징 이미지)에 검증된 실제 이미지와 2차 폴백 URL 적용.
- Phase 3.49 에스프레소 다크 고대비, Phase 3.48 3단계 글씨 크기(`작게/크게/더 크게`), Phase 3.47 플래시카드 `900/900` 고유(`150/일`), 기사 `219건`, 우측 공부 코치 `63개` 섹션, `APPS_SCRIPT_WEBAPP_URL: ''` 유지.
- **GitHub Pages 배포 안내:** `index.html`, `styles.css`, `app.js`, `README.md` 4개 파일만 덮어쓰고, 기존 `config.example.js`는 그대로 유지하세요.


## Phase 3.58 배포 안내 (GitHub Pages + Apps Script)
1. GitHub Pages 저장소에서 다음 4개 파일을 덮어쓰기 업로드합니다: `index.html`, `styles.css`, `app.js`, `README.md`
2. 기존 `config.example.js`는 유지합니다 (`APPS_SCRIPT_WEBAPP_URL` 기본값 `''`).
3. **AI 모드(Gemini 연동)를 활성화하려면 `Code.gs` 재배포가 필요합니다:**
   - Google Apps Script 편집기에서 `Code.gs`를 최신 파일로 교체 저장합니다.
   - `프로젝트 설정 → 스크립트 속성`에 `GEMINI_API_KEY`가 등록되어 있는지 확인합니다(프런트엔드에 키 하드코딩 금지).
   - `배포 → 배포 관리 → 새 버전`으로 웹 앱을 재배포합니다.


## Phase 3.74 업데이트 요약
- 우측 하단 상시 노출 최상단 이동 버튼(`#scrollTopBtn`, `↑ 최상단`) 추가 — 3개 테마 WCAG AA 5.3:1~16.5:1 명암비 확보 및 `#floatingPeriodDock`·모바일 하단 탭 비충돌 배치
- `DEC20_MORNING_ARTICLES` Google News RSS 10건 중 9건(+ `NKR-261219-B1B194` 중복 동기화) 직접 언론사 원문 URL로 교체
- 실제 전문 열람 기사 14건(중복 ID 포함 15건) STAR(450자+) 및 150자 핵심 요약 전면 재작성
- 전체 259건에 `starBasis`(`full_body` / `gmail_and_web` / `paywall_partial` / `gmail_rss_summary`) 근거 범위 배지 표기


## Phase 3.84 변경 사항 (2026-12-20)
- **청석공 인스타 작업실 ↔ 우측 `기준 날짜·기간` 플로팅 도크(`#floatingPeriodDock`) 양방향 즉시 동기화**
  - 원인: `getInstaActivePayload381()`이 `state.selectedDate` 대신 별도 변수 `state.instaBDate`를 읽고 있었으며, `applyGlobalPeriodMode()`가 `state.instaBDate` 및 임시 오버라이드(`instaCaptionDraft`, `instaBgColorId`, `instaPositionId`, `instaActionId`, `instaArticleId`, `instaCustomTheme`)를 갱신·리셋하지 않았습니다.
  - 수정: `state.selectedDate`를 단일 진실 공급원으로 통합하고, 우측 도크 또는 인스타 작업실 내부 날짜 버튼 클릭 시 `selectDate()`를 통해 양방향 즉시 동기화 + 임시 오버라이드 자동 리셋 처리.
- **보너스 동기화:** `사고력 훈련`(`state.thinkingDate`) 및 `언어학습실` 필사·따라쓰기(`data-tr-date`)도 `selectDate()`로 우측 도크와 양방향 즉시 동기화.
- **공부 코치(`#leftStudyCoachRail`) 동기화:** `insta-draft` 가이드에 우측 기준 날짜 도크 연동 안내 반영.

## Phase 3.85 변경 사항 (2026-12-21)
- **백코치 뉴스레터 326화 (`AI와 핵심인재`, 2026-12-20 19:04 KST 수신) 원문 전문 기반 편입**
  - 아카이브 총 건수: **267건 → 268건** (14쪽 페이지네이션: 1~13쪽 20건, 14쪽 8건)
  - 카테고리: `교육·HR·노동·정책`, `starBasis: "full_body"` (원문 전문 기반)
  - STAR 기법(450자+), 핵심 요약(~150자), LinkedIn 원문 URL, `16:9` 글씨 없는 썸네일(`Unsplash`), `취업 준비` / `재직자 전환` 체크포인트 반영
  - 공부 코치(`#leftStudyCoachRail`) `home-brief` / `news-list` 가이드 동기화

## Phase 3.86 변경 사항 (2026-12-21)
- **관점 렌즈 라이브러리 대폭 확장 (`PERSPECTIVE_LENS_LIBRARY_386`, 20권 × 3각도 = 60프레임)**
  - 군집: 집중·우선순위·실행(4권) / 의사결정·사고·심리(4권) / 전략·기업·시스템(4권) / 인문·철학·성찰(8권), 금지 작가명 0건
- **전 날짜(`12/15~12/20`) × 전 탭(26개 전 탭) 동적 순환** + **수동 순환(`↻ 다른 책 돌리기`, `↻ 같은 책·다른 각도`, `전체 초기화`, 책 드롭다운 · 스크롤 점프 0px)**
- **공부 코치(`#leftStudyCoachRail`) 동기화:** `home-brief`, `news-filters`, `thinking-prompts` 가이드 반영

## Phase 3.87 업데이트 요약
- **관점 렌즈 라이브러리 확장 (`20권 → 27권`, 총 `81개` 고유 각도):**
  - 신규 7권 추가: 《정사 삼국지》(진수), 《수호지》(시내암), 《토지》(박경리), 《열하일기》(박지원), 《사기》(사마천), 《자기관리론》(데일 카네기), 《성공대화론》(데일 카네기)
  - 기존 《인간관계론》과 함께 **데일 카네기 컬렉션 3종** 완비 (`이문열` 0건 유지)
- **상단 관점 렌즈 바 초간결화 (`일일 자동 3권`):**
  - 복잡한 27권 수동 드롭다운(`#lensBookSelect386`) 제거
  - `12/15~12/20` 6일간 매일 다른 **3권(총 18권, 중복 0건)** 자동 배정 및 제자리(`scrollY 0px`) 전환
- **`지식 지도` 탭 접이식 전체 목록 신설:**
  - `시스템 적용 관점 렌즈 도서 전체 보기 (27권 · 81개 각도)` 아코디언(`#allLensBooksDetails387`, 기본 접힘)
- **우측 공부 코치(`#leftStudyCoachRail`) 동기화:** `home-brief`, `news-filters`, `thinking-prompts`, `map-books` 반영

## Phase 3.88 업데이트 요약
- **27권 개인 독서·보유·서평(카카오 브런치/네이버 블로그) 트래커 신설:**
  - `지식 지도` 탭의 `시스템 적용 관점 렌즈 도서 전체 보기 (27권 · 81개 각도)` 내부에 각 도서별 **보유 여부(`미보유`/`보유 중`/`전자책·도서관`)**, **독서 상태(`읽기 전`/`읽는 중`/`완독`)**, **서평 상태(`미작성`/`초안 작성 중`/`발행 완료`)**, **카카오 브런치 / 네이버 블로그 체크 & URL(`글 열기 ↗`)**, **나의 읽기 메모** 추가
  - 초기값은 정직하게 `미보유 / 읽기 전 / 미작성`으로 설정되며, 모든 변경 사항은 `localStorage` 및 JSON 내보내기/불러오기에 자동 연동됨
- **실시간 KPI 바 & 빠른 필터 칩:**
  - `전체 27권 · 보유 N권 · 읽는 중 N권 · 완독 N권 · 서평 발행 N권` 실시간 집계 및 7종 필터 칩
- **책별 `📖 읽기·서평 가이드` (제자리 펼침, 스크롤 점프 0px):**
  - 5개 군집별 맞춤 3단계 독법 + 해당 책의 3각도 연결
  - **카카오 브런치용**(에세이·사유형) / **네이버 블로그용**(검색·정리형) 초안 틀 + 원클릭 복사
- **우측 공부 코치(`#leftStudyCoachRail`) 동기화:** `map-books` 가이드 반영

## Phase 3.89 업데이트 요약
- **카테고리 맞춤 관점 렌즈 질문 엔진(`TAB_CATEGORY_META_389` + `buildContextualLensQuestion389`):**
  - 26개 전 탭을 8개 도메인(`종합 브리핑·뉴스·사고력`, `경제·금융`, `기업·산업`, `기술·AI`, `커리어·일`, `글로벌·외교·역사`, `지역·인구`, `문화·인문·표현`)에 매핑해, 같은 책·같은 각도라도 현재 보고 있는 카테고리에 맞는 구체적 렌즈 질문과 `카테고리 맞춤` 배지를 표시
- **27권 개별 맞춤 독법 가이드(`BOOK_READING_GUIDES_389`):**
  - 기존 5개 군집 공통 복붙 문장을 넘어 27권 각각의 고유 주제·적합 카테고리(`bestCats`)에 맞춘 **읽기 전 질문 · 읽는 중 표시 포인트 · 읽은 뒤 적용 1가지** 완비
- **Phase 3.88 기능 100% 유지:** 27권 보유·독서·서평 트래커(`bookTracker388`), KPI 바, 7종 필터 칩, 브런치/블로그 URL + `글 열기 ↗`, 초안 복사 템플릿, 일일 자동 3권
- **우측 공부 코치(`#leftStudyCoachRail`) 동기화:** `home-brief`, `news-filters`, `thinking-prompts`, `map-books` 반영

---

## Phase 4.35 최종 마감 변경 내역

### 1. 월(Month) → 일(Day) 계층형 날짜 내비게이션
- 홈/아카이브 상단 통합 날짜 바(`renderGlobalPeriodSyncBar`), 우측 고정 `Date & Period` 리모컨(`#floatingPeriodDock`), 사고력 훈련실(`thinking-date-bar-377`), 날씨 탭(`weather-day-strip`)을 **2단계 계층 구조**로 개편했습니다.
  - **1단계 (`YYYY-MM`):** 보유 데이터(`archiveDays`, `articles`)에서 실제 존재하는 연·월 목록을 자동 추출·정렬 (`2026-12` → 향후 `2027-01`, `2027-02` 자동 생성).
  - **2단계 (`YYYY-MM-DD`):** 선택한 `YYYY-MM`에 속한 날짜만 필터링해 표시.
- **최신 월·최신 일자 자동 선택:** 첫 진입 및 새로고침 시 `resolveLatestAvailableDate` 결과와 `selectedMonth`가 자동 동기화됩니다.
- **6개 언어 연·월 포맷터 (`formatYearMonthByLang435`):** `ko` (`2026년 12월`), `en` (`Dec 2026`), `zh` (`2026年12月`), `zh-pinyin` (`<ruby>2026年12月<rt>èr líng èr liù nián shí èr yuè</rt></ruby>`), `ja` (`2026年12月`), `es` (`dic 2026`).

### 2. 덮어쓰기(Upsert) 자동 번역 & 범용 확장 규칙 체크리스트
- **`Code.gs`:** `ARTICLES` 시트에 `sourceHash`(SHA-256 앞 16자) 및 `updatedAt` 컬럼을 무손실 자동 확장(`ensureColumnHeaders_`). 기존 기사라도 `sourceHash` 변경 또는 `updatedAt`이 더 최신이면 무조건 건너뛰지 않고 `generateI18nBundleForArticle_`로 **6개 언어(`ko`·`en`·`zh`·`zhPinyin`·`ja`·`es`) + `keepOriginal` + `literaryKept`**를 재계산·덮어쓰기(Upsert).
- **`app.js` (`tryRemoteSync`):** 원격 병합 시 `id`/`codeId`/정규화 제목이 같아도 `sourceHash` 또는 `updatedAt`이 다르면 기존 레코드와 `i18n` 필드를 덮어쓰기 갱신(동일 해시면 멱등 skip).

#### 신규 탭·DB·콘텐츠 추가 시 범용 확장 체크리스트
1. **6개 언어 완결:** `ko`, `en`, `zh`, `zh-pinyin`, `ja`, `es` 전부 작성 (부분 치환 `PHRASE_DICT` 및 한국어 fallback 완료 처리 금지).
2. **번역 톤 & 병음:** 어휘력과 표현력이 뛰어난 10세 원어민 톤 + 모든 `zh` 한자 위에 성조 병음 `<ruby>한자<rt>pīnyīn</rt></ruby>` 100% 정렬.
3. **`keepOriginal` 5% 이내 원칙:** 시·옛말·고전 운율·사자성어 원형 등 핵심만 `keepOriginal: true`로 분리 태깅하고 뜻풀이는 별도 번역.
4. **온디맨드 지연 로딩:** 신규 정적 JSON 팩은 `i18n/pack-*.json`에 저장한 뒤 `i18n/manifest.json`에 1줄 등록.
5. **ISO 날짜 준수:** `archiveDate`/`date`를 `YYYY-MM-DD`로 기록하면 월→일 탭이 자동 생성됨.

### 3. `Code.gs` 6분(360초) 타임아웃 방어 & 체크포인트
- **`PKOS_MAX_EXEC_MS = 270000` (4분 30초):** 벽시계 실행 예산 가드(안전 마진 90초).
- **`PKOS_I18N_CURSOR_V435`:** `PropertiesService` 기반 미완료 작업 커서 저장.
- **자동 이어받기 트리거 (`resumeI18nSync_`):** 기존 중복 트리거를 먼저 자동 정리한 뒤 1분 후(`after(60 * 1000)`) 1회 실행 트리거를 예약.

### 4. 장기 자동화 유지 한계 (솔직 구분)
- **완전 자동화 영역:** Gmail 브리핑 수집, URL/제목 중복 제거, `sourceHash` 변경 감지 덮어쓰기(Upsert), 6개 언어 `i18n` 번들 재생성, 월→일 탭 자동 생성, 4분 30초 초과 시 체크포인트 저장 및 1분 후 자동 이어받기.
- **사용자 수동 관리 포인트:**
  - `GEMINI_API_KEY` 등록·갱신 및 무료 티어 일일 할당량(429) 모니터링.
  - 신규 정적 번역 팩(`i18n/pack-*.json`)을 추가할 경우 `i18n/manifest.json`에 1줄 등록.
  - `Code.gs` 코드 변경 시 Google Apps Script 편집기에서 **배포 → 배포 관리 → 새 버전 배포** 수동 실행.

### 5. Phase 4.35 배포 절차
1. **GitHub Pages 업로드 (총 28개 파일):**
   - 루트 6파일: `index.html`, `styles.css`, `app.js`, `Code.gs`, `config.example.js`(기존 URL 유지 권장), `README.md`
   - `i18n/manifest.json` + `i18n/` 청크 21종 전체
2. **Google Apps Script `Code.gs` 새 버전 재배포:**
   - Apps Script 편집기 → `Code.gs` 전체 교체 및 저장
   - **배포 → 배포 관리 → 수정(연필) → 버전: 새 버전 → 배포** 클릭
   - (선택) `setupSheets()` 1회 실행해 `ARTICLES` 시트에 `sourceHash` 헤더가 즉시 추가되었는지 확인



## Phase 5.22 배포 체크리스트 (Unified Language Supply Engine)
1. `Code.gs` 새 버전 배포 (`phase: '5.22'`)
2. 최초 실행 시 Google Drive(`DriveApp`) 권한 **1회 승인** (무인 `DROP_FOLDER_ID` 감시용)
3. Apps Script 편집기에서 `setupSheets()` → `bootstrapFullAutoSystem()` **1회 실행** (`RssSources` 12종 자동 시드)
4. (선택) Script Properties에 `DROP_FOLDER_ID` 설정 — 미설정 시 조용히 스킵(`skipped: 'NO_DROP_FOLDER_ID'`)
5. GitHub Pages 파일 업로드 후 브라우저 `Ctrl+Shift+R` 강력 새로고침
