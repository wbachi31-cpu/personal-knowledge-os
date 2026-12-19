# 개인 지식 OS (Personal Knowledge OS) — Phase 3 (고도화)

배달의민족·네이버 스타일의 깔끔한 한국형 에디토리얼 UI로 **수집 → 분석 → 융합·사고 → 표현·언어 → 성장 기록 → 장기 지식 연결 → Obsidian(My_Growth_OS v3.2) 내보내기**까지 하나로 이어지는 정적 웹 앱입니다.

---

## GitHub Pages 업데이트 방법 (중요!)

1. **덮어쓸 파일 (4개):** `index.html`, `styles.css`, `app.js`, `README.md`
2. **그대로 유지할 파일 (절대 덮어쓰지 마세요):** 기존 GitHub 저장소의 **`config.example.js`**
   - 본인의 `APPS_SCRIPT_WEBAPP_URL`이 들어있는 기존 `config.example.js`를 그대로 두면, 이미 검증된 **실시간 Apps Script 연동(`tryRemoteSync`)**이 끊기지 않고 그대로 동작합니다.
3. **(선택 사항) 백엔드 `Code.gs` 업데이트:**
   - Phase 3 시트 탭(`FUSION_LOG`, `THINKING_LOG`, `GROWTH_JOURNAL`, `CONTEXT_SNAPSHOT`)과 **10단계 토론 채팅 실시간 Gemini 코칭(`action=debate`)**을 사용하려면 새 `Code.gs`를 Apps Script 편집기에 붙여넣고 `setupSheets()` 1회 실행 후 **[배포 > 배포 관리 > 새 버전]**으로 업데이트하세요.

---

## 단일 진실 원천 (Single Source of Truth) 배포 파일

| 파일 | 역할 | 보안 원칙 |
|---|---|---|
| `index.html` | 전체 화면 구조, **통합 검색창**, 4그룹 데스크톱 메뉴, 모바일 5버튼 바 | 비밀값 없음 |
| `styles.css` | 배민·네이버 톤 디자인 시스템(`#FFFFFF`/`#F4F6F8`/`#03C75A`/`#2AC1BC`) 및 Phase 3 UI | 비밀값 없음 |
| `app.js` | Phase 1·2·3 전체 기능, 통합 검색, SVG 그래프, `tryRemoteSync` 4단계 연동 | 비밀값 없음 |
| `config.example.js` | 배포 시 사용자 Apps Script 웹 앱 URL 입력 템플릿 (배포본에서는 빈 값 유지) | API 키 금지 |
| `Code.gs` | Google Apps Script 백엔드 (Gmail 수집, 중복제거, 시트 저장, 선택적 Gemini/Notion) | 비밀값은 스크립트 속성에만 저장 |
| `README.md` | 배포·연동·보안 안내 문서 | 비밀값 없음 |

> **보안 원칙:** `GEMINI_API_KEY`, `NOTION_TOKEN`, `NOTION_DATABASE_ID`, `SHEET_ID` 등 모든 비밀값은 공개 GitHub Pages 파일에 절대 넣지 않고 오직 **Google Apps Script [프로젝트 설정 > 스크립트 속성]**에만 보관합니다.

---

## Phase 3 추가 기능

1. **전역 통합 검색창 (`/` 또는 `Ctrl+K`):** 기사, A→B→C 메모, 동향 리포트, OPINION 3선, 역사·맥락, 사자성어·표현 5세트, 융합·전이, 12대 사고법, 언어 학습, 성장 기록을 한 번에 검색하고 클릭 시 해당 탭·항목으로 즉시 이동합니다.
2. **토론 채팅 (PART 17):** 10단계 구조화 사고 워크벤치. 오프라인 자기 토론 모드로 즉시 작동하며, Apps Script 연동 시 선택적으로 Gemini 코칭(`action=debate`)을 호출합니다.
3. **분야 간 융합 & 지식 전이 (PART 9-3, 9-4):** 3개 이상 분야 교차 융합 카드 + 나만의 융합 빌더(`localStorage` 저장).
4. **사고력 훈련실 (PART 10):** 12대 사고 모델(제1원칙·시스템·비판적·역발상·확률적·귀납/연역·역사적·전략적·디자인 씽킹·게임 이론·인과적·메타인지) 블라인드 훈련.
5. **표현력 훈련실 (PART 11):** 동일 기사를 **12세 어린이 / 일반 성인 / 실무자·면접관** 3단계로 바꿔 써 보는 연습 및 구조 체크리스트.
6. **언어 학습실 (PART 12):** 오늘의 기사·표현과 연결된 영어(원어민/12세/직역/의역/뉘앙스)·중국어(병음/예문/문화적 배경)·한·영·중 3개 언어 비교 카드.
7. **인격·신념·인간관계 성장 기록 (PART 16):** 6주 순환 주제의 조용한 성찰 기록(브라우저 `localStorage` 전용 저장).
8. **다중 AI 호환 컨텍스트 생성기 (PART 14-3):** 현재 학습 현황을 Markdown / JSON / TXT로 자동 집계해 Gemini·Claude·ChatGPT에 바로 붙여넣을 수 있도록 복사·다운로드.
9. **장기 지식 연결 그래프 (SVG):** 외부 라이브러리 없이 실제 적재된 카테고리·기사(A)·인사이트(C)·표현·역사 사례를 시각적으로 연결(노드 클릭 시 이동).
