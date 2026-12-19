# 개인 지식 OS (Personal Knowledge OS) — Phase 2

비개발자도 그대로 따라 할 수 있도록 정리한 **Phase 2 (자동화 및 지식 축적)** 사용·배포 안내서입니다.  
첨부해 주신 Obsidian 보관함 **`My_Growth_OS_v3.2.zip`**의 실제 폴더 구조·YAML Frontmatter·`[[위키링크]]` 규칙을 그대로 따릅니다.

## 1. GitHub Pages 배포용 6개 파일 (단일 진실 원천)

아래 **정확히 6개 파일**을 GitHub 저장소 맨 위(루트)에 올리면, Canvas 미리보기와 **똑같은 코드와 데이터**로 동작합니다.

| 파일 | 하는 일 | 공개 업로드 가능 여부 |
| --- | --- | --- |
| `index.html` | 전체 화면 틀 (Phase 1·2 실제 동작 메뉴 + 별도 Phase 3 로드맵 Drawer) | ✅ 가능 |
| `styles.css` | Baemin·Naver 스타일 반응형 디자인 (`#FFFFFF` / `#F4F6F8` / `#03C75A` / `#2AC1BC`) | ✅ 가능 |
| `app.js` | 모든 Phase 1·2 기능, 12/15~19 Gmail 16통 데이터, `My_Growth_OS v3.2` 맞춤 내보내기 | ✅ 가능 |
| `Code.gs` | Google Apps Script 백엔드 (Gmail 수집, 중복 제거, 하이브리드 분석, 선택적 Notion 연동) | ✅ 가능 (비밀값 없음) |
| `config.example.js` | 공개용 설정 파일 (API 키·토큰 없음) | ✅ 가능 |
| `README.md` | 설치·보안·배포·점검표 안내서 | ✅ 가능 |

> ⚠️ **보안 주의**: GitHub Pages는 **누구나 볼 수 있는 공개 웹사이트**입니다.  
> `GEMINI_API_KEY`, `NOTION_TOKEN`, `SHEET_ID` 같은 비밀값은 **절대 코드에 적지 말고** Apps Script의 **[프로젝트 설정 > 스크립트 속성]** 에만 넣으세요.

## 2. `My_Growth_OS_v3.2.zip` 실제 구조 및 내보내기 매핑

| 웹앱에서 내보내는 노트 | 넣을 보관함 폴더 | 적용한 실제 템플릿 & Frontmatter |
| --- | --- | --- |
| 기사 브리핑 노트 | `04_Insights/` | `TPL_05_기사브리핑.md` (`date`, `tags: [뉴스, 인사이트]`, `article_id`, `source`) |
| A→B→C 지식 연결 노트 | `04_Insights/` | `TPL_06_인사이트_이종병렬.md` (`date`, `tags: [인사이트, 다빈치, 정신모형]`) |
| 오늘의 일일 노트 | `05_Daily/YYYY-MM-DD.md` | `TPL_01_일일체크리스트.md` (`date`, `tags: [daily, 루틴]`, `mode: 기본`, `pages_total: 0`) |
| 주간 동향 리뷰 | `04_Insights/` | `TPL_02_주간리뷰.md` (`date`, `tags: [weekly, 리뷰, 충돌세션]`) |
| 영어 속담·숙어 | `03_English/단어장_영어_능동어휘.md` | `title: 영어 능동 어휘 수집장`, `tags: [영어, 단어장, 능동어휘]` |
| 한국어 사자성어 | `04_Insights/단어장_한국어_능동어휘.md` | `title: 한국어 능동 어휘 수집장`, `tags: [독서, 단어장, 능동어휘]` |

## 3. 비개발자용 쉬운 설치·배포 순서 (3단계)

### 1단계: GitHub Pages에 웹앱 먼저 올리기 (무료, 5분)
1. GitHub에 로그인하고 새 저장소(Repository)를 만듭니다 (예: `personal-knowledge-os`, Public).
2. 압축을 푼 **6개 파일**을 그대로 업로드하고 `Commit changes`를 누릅니다.
3. 저장소 상단 **[Settings] → 왼쪽 [Pages]** 에서 `Deploy from a branch` → `main` / `/ (root)`를 선택하고 **Save**합니다.
4. 1~2분 뒤 상단에 나타나는 주소(`https://내아이디.github.io/personal-knowledge-os/`)를 열면 바로 사용할 수 있습니다! (API 키가 없어도 내장 스냅샷 + 브라우저 자동 저장으로 안전하게 동작합니다.)

### 2단계: 매일 자동 수집 붙이기 (Google Sheets + Apps Script, 선택)
1. Google Drive에서 새 스프레드시트를 만들고 주소창에서 `d/`와 `/edit` 사이의 영문·숫자(`SHEET_ID`)를 복사합니다.
2. [script.google.com](https://script.google.com) → **새 프로젝트**에 `Code.gs` 내용을 복사해 붙여넣습니다.
3. 왼쪽 톱니바퀴 **[프로젝트 설정] → [스크립트 속성]** 에 아래 항목을 추가합니다.
   - `GEMINI_API_KEY`: Google AI Studio 무료 키
   - `SHEET_ID`: 방금 복사한 시트 ID
   - *(선택)* `NOTION_TOKEN`, `NOTION_DATABASE_ID`: Notion까지 자동 저장하고 싶을 때만 추가
4. 편집기에서 `setupSheets` → `installDailyTriggers`를 각각 1회 실행해 권한을 승인합니다.
5. **[배포] → [새 배포] → [웹 앱]**으로 배포한 주소를 `config.example.js`의 `APPS_SCRIPT_WEBAPP_URL`에 넣고 `ENABLE_REMOTE_SYNC: true`로 바꾸면 자동 연동됩니다.

### 3단계: 내 Obsidian에 결과물 넣기
1. 웹앱의 **`Obsidian·내보내기`** 탭에서 원하는 `.md` 버튼을 눌러 다운로드합니다.
2. 위 2번 표에 안내된 `My_Growth_OS` 안의 폴더(`04_Insights/`, `05_Daily/`, `03_English/` 등)에 파일만 끌어다 놓으면 기존 MOC·템플릿과 바로 이어집니다.

## 4. Phase 2 QA 점검표 (실제 테스트 결과)

| 점검 항목 | 상태 | 검증 내용 |
| --- | --- | --- |
| `My_Growth_OS_v3.2.zip` 구조 분석 및 매핑 | **완료** | 실제 압축 해제 후 `00_Inbox/`~`99_Templates/` 구조 및 `TPL_01/02/05/06`, 단어장 Frontmatter 확인 반영 |
| Gmail 16통(12/15~19) + 일요일 슬롯 | **완료** | 원문 표기 744건, 대표 적재 121건, `SUNDAY_NEWS_DATA` 예정 슬롯 유지 |
| 일간·주간·월간 동향 리포트 | **완료** | 적재 데이터 기반 자동 집계 및 `[FACT]`/`[INTERPRETATION]`/`[INFERENCE]`/`[UNCERTAIN]` 표기 |
| OPINION 3선 (2026-12-19 검증) | **완료** | David Autor / Varsha Bansal / Economist·YouGov 3건 + 쉬운 영어·한국어 의역 포함 |
| 역사적 맥락(나비효과) DB | **완료** | 4개 역사 사례(백화점·형식검증·기술과 일자리·암호/보안) 인과·추론 분리 수록 |
| 분야별 지식 지도 (LEVEL 1~7) | **완료** | 읽음≠숙달 원칙 적용 (15자 이상 자가 설명 입력 후에만 레벨 상승, `localStorage` 저장) |
| 간격 반복 복습(1·3·7·14·30·60·90일) & 퀴즈 | **완료** | 문제 선노출 → 정답 확인 → 난이도 평가 기반 다음 복습일 자동 계산 |
| Notion 연동 코드 & 스크립트 속성 분리 | **부분 완료** | `Code.gs`에 선택적 Notion 전송 및 시트 탭 생성 구현 완료. 실제 연동은 사용자가 `NOTION_TOKEN`·`NOTION_DATABASE_ID` 입력 후 1회 승인 필요 |
| 문법·보안·정적 배포 점검 | **완료** | `node --check` (`config.example.js`, `app.js`, `Code.gs`) 모두 exit 0, 하드코딩 시크릿 0건 |
