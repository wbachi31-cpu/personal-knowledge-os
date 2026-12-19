
(function () {
  'use strict';

  const STORAGE_KEY = 'pkos_phase2_state_v1';
  const CACHE_KEY = 'pkos_phase2_remote_cache_v1';
  const CFG = window.PKOS_CONFIG || {};
  const SRS_DAYS = CFG.SRS_INTERVALS_DAYS || [1, 3, 7, 14, 30, 60, 90];

  const SEED_DATA = {"meta": {"version": "2.0.0-phase2", "updatedAt": "2026-12-19T14:28:00+09:00", "vaultName": "My_Growth_OS", "vaultVersion": "v3.2", "singleSourceFiles": ["index.html", "styles.css", "app.js", "Code.gs", "config.example.js", "README.md"]}, "archiveDays": [{"date": "2026-12-19", "weekday": "토", "totalReported": 131, "slots": [{"key": "morning", "label": "아침", "fullLabel": "SHINSEGAE GLOBAL KNOWLEDGE BRIEF", "count": 50, "collected": 326, "threadId": "1a28afcb67f1a4f8", "status": "received", "subject": "☀️ [12/19] SHINSEGAE · GLOBAL KNOWLEDGE BRIEF (50건)"}, {"key": "lunch", "label": "점심", "fullLabel": "LUNCH EXPLORE 2.0", "count": 45, "threadId": "1a28c575eec88490", "status": "received", "subject": "SHINSEGAE · LUNCH EXPLORE 2.0 (45건)"}, {"key": "night", "label": "밤", "fullLabel": "COMPETITOR & GLOBAL NIGHT BRIEF 2.0", "count": 0, "threadId": "", "status": "waiting", "subject": "저녁 브리핑 수신 대기"}, {"key": "sat", "label": "토", "fullLabel": "SATURDAY · INDUSTRY, TECH & GLOBAL EDU BRIEF", "count": 36, "threadId": "1a28c080949dbbc3", "status": "received", "subject": "SATURDAY · INDUSTRY, TECH & GLOBAL EDU BRIEF (36건)"}, {"key": "sun", "label": "일", "fullLabel": "SUNDAY_NEWS_DATA", "count": 0, "threadId": "", "status": "ready", "subject": "일요일 브리핑 예정 슬롯 (자동 연동 대기)"}]}, {"date": "2026-12-18", "weekday": "금", "totalReported": 145, "slots": [{"key": "morning", "label": "아침", "fullLabel": "SHINSEGAE GLOBAL KNOWLEDGE BRIEF", "count": 50, "collected": 333, "threadId": "1a285d67bc924dab", "status": "received", "subject": "☀️ [12/18] SHINSEGAE · GLOBAL KNOWLEDGE BRIEF (50건)"}, {"key": "lunch", "label": "점심", "fullLabel": "LUNCH EXPLORE 2.0", "count": 45, "threadId": "1a28730b74d7afc4", "status": "received", "subject": "SHINSEGAE · LUNCH EXPLORE 2.0 (45건)"}, {"key": "night", "label": "밤", "fullLabel": "COMPETITOR & GLOBAL NIGHT BRIEF 2.0", "count": 50, "threadId": "1a2887155668e450", "status": "received", "subject": "[12/18] SHINSEGAE · COMPETITOR & GLOBAL NIGHT BRIEF (50건)"}]}, {"date": "2026-12-17", "weekday": "목", "totalReported": 143, "slots": [{"key": "morning", "label": "아침", "fullLabel": "SHINSEGAE GLOBAL KNOWLEDGE BRIEF", "count": 50, "collected": 339, "threadId": "1a280b0e310d6639", "status": "received", "subject": "☀️ [12/17] SHINSEGAE · GLOBAL KNOWLEDGE BRIEF (50건)"}, {"key": "lunch", "label": "점심", "fullLabel": "LUNCH EXPLORE 2.0", "count": 45, "threadId": "1a2820abd646b145", "status": "received", "subject": "SHINSEGAE · LUNCH EXPLORE 2.0 (45건)"}, {"key": "night", "label": "밤", "fullLabel": "COMPETITOR & GLOBAL NIGHT BRIEF 2.0", "count": 48, "threadId": "1a2834b4fcfeb29d", "status": "received", "subject": "[12/17] SHINSEGAE · COMPETITOR & GLOBAL NIGHT BRIEF (48건)"}]}, {"date": "2026-12-16", "weekday": "수", "totalReported": 142, "slots": [{"key": "morning", "label": "아침", "fullLabel": "SHINSEGAE GLOBAL KNOWLEDGE BRIEF", "count": 50, "collected": 372, "threadId": "1a27b8db7d119648", "status": "received", "subject": "☀️ [12/16] SHINSEGAE · GLOBAL KNOWLEDGE BRIEF (50건)"}, {"key": "lunch", "label": "점심", "fullLabel": "LUNCH EXPLORE 2.0", "count": 45, "threadId": "1a27ce415e4fc5cc", "status": "received", "subject": "SHINSEGAE · LUNCH EXPLORE 2.0 (45건)"}, {"key": "night", "label": "밤", "fullLabel": "COMPETITOR & GLOBAL NIGHT BRIEF 2.0", "count": 47, "threadId": "1a27e24a30d88ced", "status": "received", "subject": "[12/16] SHINSEGAE · COMPETITOR & GLOBAL NIGHT BRIEF (47건)"}]}, {"date": "2026-12-15", "weekday": "화", "totalReported": 183, "slots": [{"key": "morning", "label": "아침", "fullLabel": "SHINSEGAE GLOBAL KNOWLEDGE BRIEF", "count": 50, "collected": 357, "threadId": "1a277a147a080709", "status": "received", "subject": "☀️ [12/15] SHINSEGAE · GLOBAL KNOWLEDGE BRIEF (50건)"}, {"key": "lunch", "label": "점심", "fullLabel": "LUNCH EXPLORE 2.0", "count": 45, "threadId": "1a277a6ded10d758", "status": "received", "subject": "SHINSEGAE · LUNCH EXPLORE 2.0 (45건)"}, {"key": "night", "label": "밤", "fullLabel": "COMPETITOR & GLOBAL NIGHT BRIEF 2.0", "count": 47, "threadId": "1a278fe1f14253ea", "status": "received", "subject": "[12/15] SHINSEGAE · COMPETITOR & GLOBAL NIGHT BRIEF (47건)"}, {"key": "night", "label": "밤초기", "fullLabel": "COMPETITOR & GLOBAL NIGHT BRIEF (초기)", "count": 41, "threadId": "1a277a619e7cbe62", "status": "received", "subject": "[12/15] SHINSEGAE · COMPETITOR & GLOBAL NIGHT BRIEF (41건)"}]}], "articles": [{"id": "art-2", "archiveDate": "2026-12-19", "codeId": "LG-261218-00D732", "briefingKey": "lunch", "briefingLabel": "점심 · LUNCH EXPLORE 2.0", "date": "2026-12-18", "category": "AI·과학", "isCore": true, "isCompact": false, "title": "Anthropic, AI 생물학 가설 카탈로그 \"Claude Conjectures\" 공개", "subtitle": "공공 유전체 데이터 기반 가설 270건 + 최대 1억 달러 실험 검증 보조금 지원", "tags": ["Anthropic", "AI 바이오", "가설 검증", "오픈사이언스"], "factBadges": [{"label": "FACT", "text": "Anthropic이 공공 유전체 데이터에서 AI로 도출·선별한 생물학 가설 270건의 카탈로그 \"Claude Conjectures\"를 공개했습니다."}, {"label": "FACT", "text": "실제 실험실 검증을 위해 최대 1억 달러 규모의 보조금을 지원하며, 프로젝트당 현금 12만 달러와 Claude 크레딧 10만 달러를 제공합니다."}, {"label": "INTERPRETATION", "text": "AI의 역할을 \"답변 생성기\"에서 \"검증 가능한 가설 제안기\"로 전환하고, 병목인 습식 실험(Wet-lab) 비용을 직접 해소하려는 전략입니다."}, {"label": "UNCERTAIN", "text": "270개 가설 중 실제 생물학적 발견과 신약·치료제로 이어지는 비율은 향후 실험 검증 결과가 나와야 확인됩니다."}], "summary3": ["Anthropic이 공공 유전체 데이터를 분석해 선별한 270건의 AI 생물학 가설을 공개했습니다.", "가설 생성에 그치지 않고 최대 1억 달러(과제당 현금 12만 달러 + 크레딧 10만 달러)의 실험 검증 자금을 함께 내놓았습니다.", "AI 연구 경쟁의 무게추가 \"그럴듯한 가설 생산\"에서 \"물리적·실험적 검증 역량 확보\"로 이동하고 있음을 보여줍니다."], "w5h1": {"who": "Anthropic 및 선정된 생물학 연구실", "when": "2026년 12월 17~18일", "where": "글로벌 (온라인 카탈로그 공개 + 연구실 검증 보조금)", "what": "Claude Conjectures(가설 270건) 및 최대 $100M 검증 그랜트 출시", "why": "AI가 제시한 가설의 실제 과학적 타당성을 입증하고 연구 병목을 줄이기 위해", "how": "공공 유전체 데이터 분석 → 270개 가설 큐레이션 → 과제당 현금 $120K + 크레딧 $100K 지원"}, "star": {"applicable": true, "S": "AI 모델이 과학 가설을 빠르게 만들어내지만 실제 실험실 검증 없이는 신뢰하기 어려운 상황", "T": "AI 기반 생물학 가설이 실제 연구 성과로 이어지도록 검증 생태계 조성", "A": "270개의 선별 가설을 카탈로그로 공개하고 총 최대 1억 달러 규모 실험 보조금(현금+크레딧) 투입", "R": "글로벌 연구진이 AI 가설을 실제 실험으로 교차 검증할 수 있는 대규모 실행 프로그램 출범 (최종 성공률은 진행 중)"}, "counterargument": "AI가 생성한 다량의 가설을 검증하는 과정에서 연구 인력과 자금이 특정 벤더의 방향성에 쏠릴 수 있으며, 초기 양성·음성 검증 결과가 공개되기 전까지 과대평가 위험이 있다는 시각이 있습니다.", "takeawayPrep": "AI 활용 역량을 어필할 때 \"AI가 낸 초안을 그대로 믿지 않고, 검증 비용과 절차를 직접 설계할 줄 안다\"는 태도와 연결해 설명하기 좋은 사례입니다.", "takeawayWork": "실무에서 AI로 아이디어 100개를 뽑는 것은 저렴해졌습니다. 진짜 경쟁력은 \"어떤 기준으로 추려내고, 어떤 작은 실험(PoC)으로 검증할지\"에 있습니다.", "sources": [{"title": "Anthropic — Claude Conjectures (2026-12-18)", "url": "https://www.anthropic.com/conjectures"}, {"title": "Endpoints News (2026-12-17)", "url": "https://endpoints.news/anthropic-launches-claude-conjectures-ai-made-catalog-of-research-ideas/"}], "linkedExprIds": ["set-2"], "tier": "deep", "score": 97, "priority": "HIGH", "author": "확인 불가 (기사 원문/매체 기준)", "url": "https://www.anthropic.com/conjectures", "sourceDisplay": "Anthropic — Claude Conjectures (2026-12-18)", "receivedDate": "2026-12-19", "categoryTag": "PART19 · AI·과학", "summary4": ["Anthropic이 공공 유전체 데이터를 분석해 선별한 270건의 AI 생물학 가설을 공개했습니다.", "가설 생성에 그치지 않고 최대 1억 달러(과제당 현금 12만 달러 + 크레딧 10만 달러)의 실험 검증 자금을 함께 내놓았습니다.", "AI 연구 경쟁의 무게추가 \"그럴듯한 가설 생산\"에서 \"물리적·실험적 검증 역량 확보\"로 이동하고 있음을 보여줍니다.", "원문 수신일(2026-12-19) 기준 검증 대기·후속 추적 권장."], "summary2to3": ["Anthropic이 공공 유전체 데이터를 분석해 선별한 270건의 AI 생물학 가설을 공개했습니다.", "가설 생성에 그치지 않고 최대 1억 달러(과제당 현금 12만 달러 + 크레딧 10만 달러)의 실험 검증 자금을 함께 내놓았습니다.", "AI 연구 경쟁의 무게추가 \"그럴듯한 가설 생산\"에서 \"물리적·실험적 검증 역량 확보\"로 이동하고 있음을 보여줍니다."], "stakeholders": ["해당 산업 기업", "소비자·이용자", "규제 당국·연구계"], "coreClaim": "AI 경쟁의 병목이 가설 생성에서 실험실 검증(Wet-lab) 비용과 속도로 이동하고 있다.", "keyMetrics": ["생물학 가설 270건", "최대 $100M 보조금", "과제당 현금 $120K", "Claude 크레딧 $100K"], "followUpChecks": ["원문 링크에서 최신 정정 여부 확인", "타 매체 공식 수치 교차 대조"], "sourceLogs": [{"briefingKey": "lunch", "briefingLabel": "점심 · LUNCH EXPLORE 2.0", "codeId": "LG-261218-00D732", "receivedDate": "2026-12-19"}]}, {"id": "art-3", "archiveDate": "2026-12-19", "codeId": "LG-261218-B9E3E6", "briefingKey": "lunch", "briefingLabel": "점심 · LUNCH EXPLORE 2.0", "date": "2026-12-18", "category": "AI·과학", "isCore": true, "isCompact": false, "title": "Science지, 2026년 올해의 과학 돌파구로 \"AI의 수학 혁명\" 선정", "subtitle": "복잡한 증명·1,700만 줄 Lean 형식 검증 성과… 동시에 검증 부담과 논문 철회 이슈도 부각", "tags": ["Science", "AI 수학", "Lean", "형식 검증"], "factBadges": [{"label": "FACT", "text": "국제 학술지 Science가 2026년 올해의 돌파구(Breakthrough of the Year)로 AI가 수학 분야에서 이룬 혁신을 선정했습니다."}, {"label": "FACT", "text": "AI 보조 증명과 1,700만 줄 규모의 Lean 형식 검증 사례가 조명된 한편, 인간 검증 부담 증가와 일부 원고 철회 문제도 함께 언급됐습니다."}, {"label": "INTERPRETATION", "text": "수학처럼 정답 기준이 명확한 영역에서도 AI 산출물을 기계적·형식적 도구(Lean)로 재검증하는 체계가 필수 인프라로 자리 잡고 있습니다."}, {"label": "OPINION", "text": "인간 수학자의 역할이 직접 계산·증명 작성에서 문제 정의와 최종 검증 기준으로 이동하는 전환점으로 볼 수 있습니다."}], "summary3": ["Science가 2026년 올해의 과학 돌파구로 AI가 촉발한 수학 연구의 패러다임 전환을 선정했습니다.", "1,700만 줄에 이르는 Lean 형식 검증 등 가시적 성과와 함께, 검증 난이도 상승 및 논문 철회라는 그림자도 동시에 다뤘습니다.", "강력한 생성 능력일수록 이를 객관적으로 걸러내는 검증 규범이 함께 성장해야 지속 가능하다는 교훈을 남깁니다."], "w5h1": {"who": "Science 편집부, AI 연구진, 수학계(Lean 형식 검증 커뮤니티)", "when": "2026년 12월 18일 보도", "where": "글로벌 수학·AI 연구계", "what": "2026 Breakthrough of the Year로 \"AI의 수학 혁명\" 선정", "why": "AI가 난제 증명과 대규모 형식 검증(1,700만 줄 Lean)에서 실질적 진전을 만들었기 때문", "how": "성과 조명과 더불어 검증 부담·원고 철회 이슈를 함께 기록"}, "star": {"applicable": false, "note": "해당 없음 — 단일 조직의 실행 사례라기보다 학계 전반의 연간 성과 선정 및 구조적 동향 보도입니다."}, "counterargument": "형식 검증 도구가 정교해지더라도 애초에 인간이 설정한 문제 정의나 공리(전제)가 현실 문제를 제대로 반영하는지까지 AI가 보증해 주지는 못한다는 한계가 존재합니다.", "takeawayPrep": "자기소개서·면접에서 \"생성 속도\"보다 \"검증 기준과 오류 수정 경험\"을 강조하면, AI 시대에 차별화된 신뢰감을 줄 수 있습니다.", "takeawayWork": "반복 작업 자동화 이후 남는 핵심 업무는 \"틀린 산출물을 빠르게 잡아내는 검증 체크리스트(QA)\" 구축입니다.", "sources": [{"title": "China Daily Asia (2026-12-18)", "url": "https://www.chinadailyasia.com/article/644465"}], "linkedExprIds": ["set-3"], "tier": "deep", "score": 97, "priority": "HIGH", "author": "확인 불가 (기사 원문/매체 기준)", "url": "https://www.chinadailyasia.com/article/644465", "sourceDisplay": "China Daily Asia (2026-12-18)", "receivedDate": "2026-12-19", "categoryTag": "PART19 · AI·과학", "summary4": ["Science가 2026년 올해의 과학 돌파구로 AI가 촉발한 수학 연구의 패러다임 전환을 선정했습니다.", "1,700만 줄에 이르는 Lean 형식 검증 등 가시적 성과와 함께, 검증 난이도 상승 및 논문 철회라는 그림자도 동시에 다뤘습니다.", "강력한 생성 능력일수록 이를 객관적으로 걸러내는 검증 규범이 함께 성장해야 지속 가능하다는 교훈을 남깁니다.", "원문 수신일(2026-12-19) 기준 검증 대기·후속 추적 권장."], "summary2to3": ["Science가 2026년 올해의 과학 돌파구로 AI가 촉발한 수학 연구의 패러다임 전환을 선정했습니다.", "1,700만 줄에 이르는 Lean 형식 검증 등 가시적 성과와 함께, 검증 난이도 상승 및 논문 철회라는 그림자도 동시에 다뤘습니다.", "강력한 생성 능력일수록 이를 객관적으로 걸러내는 검증 규범이 함께 성장해야 지속 가능하다는 교훈을 남깁니다."], "stakeholders": ["해당 산업 기업", "소비자·이용자", "규제 당국·연구계"], "coreClaim": "AI의 수학적 진보가 가속화될수록 기계적·형식적 검증 체계가 필수 인프라가 된다.", "keyMetrics": ["2026 올해의 돌파구", "1,700만 줄 Lean 형식 검증", "원고 철회 이슈 병존"], "followUpChecks": ["원문 링크에서 최신 정정 여부 확인", "타 매체 공식 수치 교차 대조"], "sourceLogs": [{"briefingKey": "lunch", "briefingLabel": "점심 · LUNCH EXPLORE 2.0", "codeId": "LG-261218-B9E3E6", "receivedDate": "2026-12-19"}]}, {"id": "a19-m4", "archiveDate": "2026-12-19", "codeId": "GLOBAL-261219-2517EC", "briefingKey": "morning", "briefingLabel": "아침 · SHINSEGAE BRIEF", "date": "2026-12-19", "category": "AI·과학", "isCore": true, "isCompact": true, "title": "Whistleblower Alleges New FAA AI Tool Jeopardizes Flight Safety", "subtitle": "Bloomberg · GLOBAL-261219-2517EC", "tags": ["AI 안전", "항공규제"], "factBadges": [{"label": "FACT", "text": "Gmail 브리핑(아침 · SHINSEGAE BRIEF, 2026-12-19)에 수록된 실제 기사입니다. 출처: Bloomberg (2026-12-19), 식별자: GLOBAL-261219-2517EC."}, {"label": "UNCERTAIN", "text": "상세 본문 분석(5W1H·STAR·반론)은 원문 확인 또는 Phase 2 자동 요약 연동 후 확장됩니다."}], "summary3": ["[Bloomberg] Whistleblower Alleges New FAA AI Tool Jeopardizes Flight Safety", "수집 일자: 2026-12-19 (아침 · SHINSEGAE BRIEF) · 원문 코드 GLOBAL-261219-2517EC", "카드를 북마크해 두고 핵심 기사 분석 대상으로 승격할 수 있습니다."], "w5h1": {"who": "보도 매체: Bloomberg", "when": "2026-12-19", "where": "Gmail 브리핑 아카이브", "what": "Whistleblower Alleges New FAA AI Tool Jeopardizes Flight Safety", "why": "AI·과학 영역의 주요 동향으로 브리핑에 선정됨", "how": "메일 원문 식별자 GLOBAL-261219-2517EC 기준 수록"}, "star": {"applicable": false, "note": "해당 없음 — 원문 헤드라인 기반 아카이브 항목입니다. 원문 열람 후 STAR 사례로 확장하세요."}, "counterargument": "아카이브 요약 항목이므로 원문 보도 시각과 이해관계자별 반론을 함께 대조하는 것을 권장합니다.", "takeawayPrep": "지원 직무와 연결되는 AI·과학 최신 동향 키워드(\"AI 안전\")로 면접 답변 소재를 메모해 두세요.", "takeawayWork": "AI·과학 영역의 변화 신호로 기록하고, 팀의 의사결정·리스크 점검 체크리스트와 연결해 보세요.", "sources": [{"title": "Bloomberg (2026-12-19) · 메일 아카이브 GLOBAL-261219-2517EC", "url": ""}], "linkedExprIds": [], "tier": "deep", "score": 92, "priority": "HIGH", "author": "확인 불가 (기사 원문/매체 기준)", "url": "", "sourceDisplay": "Bloomberg (2026-12-19) · 메일 아카이브 GLOBAL-261219-2517EC", "receivedDate": "2026-12-19", "categoryTag": "PART19 · AI·과학", "summary4": ["[Bloomberg] Whistleblower Alleges New FAA AI Tool Jeopardizes Flight Safety", "수집 일자: 2026-12-19 (아침 · SHINSEGAE BRIEF) · 원문 코드 GLOBAL-261219-2517EC", "카드를 북마크해 두고 핵심 기사 분석 대상으로 승격할 수 있습니다.", "원문 수신일(2026-12-19) 기준 검증 대기·후속 추적 권장."], "summary2to3": ["[Bloomberg] Whistleblower Alleges New FAA AI Tool Jeopardizes Flight Safety", "수집 일자: 2026-12-19 (아침 · SHINSEGAE BRIEF) · 원문 코드 GLOBAL-261219-2517EC", "카드를 북마크해 두고 핵심 기사 분석 대상으로 승격할 수 있습니다."], "stakeholders": ["해당 산업 기업", "소비자·이용자", "규제 당국·연구계"], "coreClaim": "[Bloomberg] Whistleblower Alleges New FAA AI Tool Jeopardizes Flight Safety", "keyMetrics": ["AI 안전", "항공규제"], "followUpChecks": ["원문 링크에서 최신 정정 여부 확인", "타 매체 공식 수치 교차 대조"], "sourceLogs": [{"briefingKey": "morning", "briefingLabel": "아침 · SHINSEGAE BRIEF", "codeId": "GLOBAL-261219-2517EC", "receivedDate": "2026-12-19"}]}, {"id": "a19-m5", "archiveDate": "2026-12-19", "codeId": "GLOBAL-261219-3DC175", "briefingKey": "morning", "briefingLabel": "아침 · SHINSEGAE BRIEF", "date": "2026-12-19", "category": "AI·과학", "isCore": false, "isCompact": true, "title": "Robinhood users trading with Grok AI can opt out of human controls", "subtitle": "FT · GLOBAL-261219-3DC175", "tags": ["핀테크", "AI 트레이딩"], "factBadges": [{"label": "FACT", "text": "Gmail 브리핑(아침 · SHINSEGAE BRIEF, 2026-12-19)에 수록된 실제 기사입니다. 출처: FT (2026-12-19), 식별자: GLOBAL-261219-3DC175."}, {"label": "UNCERTAIN", "text": "상세 본문 분석(5W1H·STAR·반론)은 원문 확인 또는 Phase 2 자동 요약 연동 후 확장됩니다."}], "summary3": ["[FT] Robinhood users trading with Grok AI can opt out of human controls", "수집 일자: 2026-12-19 (아침 · SHINSEGAE BRIEF) · 원문 코드 GLOBAL-261219-3DC175", "카드를 북마크해 두고 핵심 기사 분석 대상으로 승격할 수 있습니다."], "w5h1": {"who": "보도 매체: FT", "when": "2026-12-19", "where": "Gmail 브리핑 아카이브", "what": "Robinhood users trading with Grok AI can opt out of human controls", "why": "AI·과학 영역의 주요 동향으로 브리핑에 선정됨", "how": "메일 원문 식별자 GLOBAL-261219-3DC175 기준 수록"}, "star": {"applicable": false, "note": "해당 없음 — 원문 헤드라인 기반 아카이브 항목입니다. 원문 열람 후 STAR 사례로 확장하세요."}, "counterargument": "아카이브 요약 항목이므로 원문 보도 시각과 이해관계자별 반론을 함께 대조하는 것을 권장합니다.", "takeawayPrep": "지원 직무와 연결되는 AI·과학 최신 동향 키워드(\"핀테크\")로 면접 답변 소재를 메모해 두세요.", "takeawayWork": "AI·과학 영역의 변화 신호로 기록하고, 팀의 의사결정·리스크 점검 체크리스트와 연결해 보세요.", "sources": [{"title": "FT (2026-12-19) · 메일 아카이브 GLOBAL-261219-3DC175", "url": ""}], "linkedExprIds": [], "tier": "compressed", "score": 87, "priority": "HIGH", "author": "확인 불가 (기사 원문/매체 기준)", "url": "", "sourceDisplay": "FT (2026-12-19) · 메일 아카이브 GLOBAL-261219-3DC175", "receivedDate": "2026-12-19", "categoryTag": "PART19 · AI·과학", "summary4": ["[FT] Robinhood users trading with Grok AI can opt out of human controls", "수집 일자: 2026-12-19 (아침 · SHINSEGAE BRIEF) · 원문 코드 GLOBAL-261219-3DC175", "카드를 북마크해 두고 핵심 기사 분석 대상으로 승격할 수 있습니다.", "원문 수신일(2026-12-19) 기준 검증 대기·후속 추적 권장."], "summary2to3": ["[FT] Robinhood users trading with Grok AI can opt out of human controls", "수집 일자: 2026-12-19 (아침 · SHINSEGAE BRIEF) · 원문 코드 GLOBAL-261219-3DC175", "카드를 북마크해 두고 핵심 기사 분석 대상으로 승격할 수 있습니다."], "stakeholders": ["해당 산업 기업", "소비자·이용자", "규제 당국·연구계"], "coreClaim": "[FT] Robinhood users trading with Grok AI can opt out of human controls", "keyMetrics": ["핀테크", "AI 트레이딩"], "followUpChecks": ["원문 링크에서 최신 정정 여부 확인", "타 매체 공식 수치 교차 대조"], "sourceLogs": [{"briefingKey": "morning", "briefingLabel": "아침 · SHINSEGAE BRIEF", "codeId": "GLOBAL-261219-3DC175", "receivedDate": "2026-12-19"}]}, {"id": "a19-l3", "archiveDate": "2026-12-19", "codeId": "LG-261219-F79180", "briefingKey": "lunch", "briefingLabel": "점심 · LUNCH EXPLORE 2.0", "date": "2026-12-19", "category": "AI·과학", "isCore": false, "isCompact": true, "title": "Five AI discoveries from the world’s biggest machine-learning conference", "subtitle": "Nature · LG-261219-F79180", "tags": ["머신러닝", "Nature"], "factBadges": [{"label": "FACT", "text": "Gmail 브리핑(점심 · LUNCH EXPLORE 2.0, 2026-12-19)에 수록된 실제 기사입니다. 출처: Nature (2026-12-19), 식별자: LG-261219-F79180."}, {"label": "UNCERTAIN", "text": "상세 본문 분석(5W1H·STAR·반론)은 원문 확인 또는 Phase 2 자동 요약 연동 후 확장됩니다."}], "summary3": ["[Nature] Five AI discoveries from the world’s biggest machine-learning conference", "수집 일자: 2026-12-19 (점심 · LUNCH EXPLORE 2.0) · 원문 코드 LG-261219-F79180", "카드를 북마크해 두고 핵심 기사 분석 대상으로 승격할 수 있습니다."], "w5h1": {"who": "보도 매체: Nature", "when": "2026-12-19", "where": "Gmail 브리핑 아카이브", "what": "Five AI discoveries from the world’s biggest machine-learning conference", "why": "AI·과학 영역의 주요 동향으로 브리핑에 선정됨", "how": "메일 원문 식별자 LG-261219-F79180 기준 수록"}, "star": {"applicable": false, "note": "해당 없음 — 원문 헤드라인 기반 아카이브 항목입니다. 원문 열람 후 STAR 사례로 확장하세요."}, "counterargument": "아카이브 요약 항목이므로 원문 보도 시각과 이해관계자별 반론을 함께 대조하는 것을 권장합니다.", "takeawayPrep": "지원 직무와 연결되는 AI·과학 최신 동향 키워드(\"머신러닝\")로 면접 답변 소재를 메모해 두세요.", "takeawayWork": "AI·과학 영역의 변화 신호로 기록하고, 팀의 의사결정·리스크 점검 체크리스트와 연결해 보세요.", "sources": [{"title": "Nature (2026-12-19) · 메일 아카이브 LG-261219-F79180", "url": ""}], "linkedExprIds": [], "tier": "compressed", "score": 87, "priority": "HIGH", "author": "확인 불가 (기사 원문/매체 기준)", "url": "", "sourceDisplay": "Nature (2026-12-19) · 메일 아카이브 LG-261219-F79180", "receivedDate": "2026-12-19", "categoryTag": "PART19 · AI·과학", "summary4": ["[Nature] Five AI discoveries from the world’s biggest machine-learning conference", "수집 일자: 2026-12-19 (점심 · LUNCH EXPLORE 2.0) · 원문 코드 LG-261219-F79180", "카드를 북마크해 두고 핵심 기사 분석 대상으로 승격할 수 있습니다.", "원문 수신일(2026-12-19) 기준 검증 대기·후속 추적 권장."], "summary2to3": ["[Nature] Five AI discoveries from the world’s biggest machine-learning conference", "수집 일자: 2026-12-19 (점심 · LUNCH EXPLORE 2.0) · 원문 코드 LG-261219-F79180", "카드를 북마크해 두고 핵심 기사 분석 대상으로 승격할 수 있습니다."], "stakeholders": ["해당 산업 기업", "소비자·이용자", "규제 당국·연구계"], "coreClaim": "[Nature] Five AI discoveries from the world’s biggest machine-learning conference", "keyMetrics": ["머신러닝", "Nature"], "followUpChecks": ["원문 링크에서 최신 정정 여부 확인", "타 매체 공식 수치 교차 대조"], "sourceLogs": [{"briefingKey": "lunch", "briefingLabel": "점심 · LUNCH EXPLORE 2.0", "codeId": "LG-261219-F79180", "receivedDate": "2026-12-19"}]}, {"id": "a19-l6", "archiveDate": "2026-12-19", "codeId": "LK-261219-435C0A", "briefingKey": "lunch", "briefingLabel": "점심 · LUNCH EXPLORE 2.0", "date": "2026-12-19", "category": "AI·과학", "isCore": false, "isCompact": true, "title": "Anthropic, 차기 Claude Opus의 LLM 사전 학습 연구 차단 기능 도입 계획", "subtitle": "Unite.AI · LK-261219-435C0A", "tags": ["Anthropic", "AI 안전"], "factBadges": [{"label": "FACT", "text": "Gmail 브리핑(점심 · LUNCH EXPLORE 2.0, 2026-12-19)에 수록된 실제 기사입니다. 출처: Unite.AI (2026-12-19), 식별자: LK-261219-435C0A."}, {"label": "UNCERTAIN", "text": "상세 본문 분석(5W1H·STAR·반론)은 원문 확인 또는 Phase 2 자동 요약 연동 후 확장됩니다."}], "summary3": ["[Unite.AI] Anthropic, 차기 Claude Opus의 LLM 사전 학습 연구 차단 기능 도입 계획", "수집 일자: 2026-12-19 (점심 · LUNCH EXPLORE 2.0) · 원문 코드 LK-261219-435C0A", "카드를 북마크해 두고 핵심 기사 분석 대상으로 승격할 수 있습니다."], "w5h1": {"who": "보도 매체: Unite.AI", "when": "2026-12-19", "where": "Gmail 브리핑 아카이브", "what": "Anthropic, 차기 Claude Opus의 LLM 사전 학습 연구 차단 기능 도입 계획", "why": "AI·과학 영역의 주요 동향으로 브리핑에 선정됨", "how": "메일 원문 식별자 LK-261219-435C0A 기준 수록"}, "star": {"applicable": false, "note": "해당 없음 — 원문 헤드라인 기반 아카이브 항목입니다. 원문 열람 후 STAR 사례로 확장하세요."}, "counterargument": "아카이브 요약 항목이므로 원문 보도 시각과 이해관계자별 반론을 함께 대조하는 것을 권장합니다.", "takeawayPrep": "지원 직무와 연결되는 AI·과학 최신 동향 키워드(\"Anthropic\")로 면접 답변 소재를 메모해 두세요.", "takeawayWork": "AI·과학 영역의 변화 신호로 기록하고, 팀의 의사결정·리스크 점검 체크리스트와 연결해 보세요.", "sources": [{"title": "Unite.AI (2026-12-19) · 메일 아카이브 LK-261219-435C0A", "url": ""}], "linkedExprIds": [], "tier": "compressed", "score": 87, "priority": "HIGH", "author": "확인 불가 (기사 원문/매체 기준)", "url": "", "sourceDisplay": "Unite.AI (2026-12-19) · 메일 아카이브 LK-261219-435C0A", "receivedDate": "2026-12-19", "categoryTag": "PART19 · AI·과학", "summary4": ["[Unite.AI] Anthropic, 차기 Claude Opus의 LLM 사전 학습 연구 차단 기능 도입 계획", "수집 일자: 2026-12-19 (점심 · LUNCH EXPLORE 2.0) · 원문 코드 LK-261219-435C0A", "카드를 북마크해 두고 핵심 기사 분석 대상으로 승격할 수 있습니다.", "원문 수신일(2026-12-19) 기준 검증 대기·후속 추적 권장."], "summary2to3": ["[Unite.AI] Anthropic, 차기 Claude Opus의 LLM 사전 학습 연구 차단 기능 도입 계획", "수집 일자: 2026-12-19 (점심 · LUNCH EXPLORE 2.0) · 원문 코드 LK-261219-435C0A", "카드를 북마크해 두고 핵심 기사 분석 대상으로 승격할 수 있습니다."], "stakeholders": ["해당 산업 기업", "소비자·이용자", "규제 당국·연구계"], "coreClaim": "[Unite.AI] Anthropic, 차기 Claude Opus의 LLM 사전 학습 연구 차단 기능 도입 계획", "keyMetrics": ["Anthropic", "AI 안전"], "followUpChecks": ["원문 링크에서 최신 정정 여부 확인", "타 매체 공식 수치 교차 대조"], "sourceLogs": [{"briefingKey": "lunch", "briefingLabel": "점심 · LUNCH EXPLORE 2.0", "codeId": "LK-261219-435C0A", "receivedDate": "2026-12-19"}]}, {"id": "a19-l8", "archiveDate": "2026-12-19", "codeId": "LK-261219-E6AAE9", "briefingKey": "lunch", "briefingLabel": "점심 · LUNCH EXPLORE 2.0", "date": "2026-12-19", "category": "AI·과학", "isCore": false, "isCompact": true, "title": "하루 100만 개가 넘는 샌드박스를 실행하는 Microsoft AI 에이전트 플랫폼의 내부 구조", "subtitle": "GeekNews · LK-261219-E6AAE9", "tags": ["Microsoft", "샌드박스"], "factBadges": [{"label": "FACT", "text": "Gmail 브리핑(점심 · LUNCH EXPLORE 2.0, 2026-12-19)에 수록된 실제 기사입니다. 출처: GeekNews (2026-12-19), 식별자: LK-261219-E6AAE9."}, {"label": "UNCERTAIN", "text": "상세 본문 분석(5W1H·STAR·반론)은 원문 확인 또는 Phase 2 자동 요약 연동 후 확장됩니다."}], "summary3": ["[GeekNews] 하루 100만 개가 넘는 샌드박스를 실행하는 Microsoft AI 에이전트 플랫폼의 내부 구조", "수집 일자: 2026-12-19 (점심 · LUNCH EXPLORE 2.0) · 원문 코드 LK-261219-E6AAE9", "카드를 북마크해 두고 핵심 기사 분석 대상으로 승격할 수 있습니다."], "w5h1": {"who": "보도 매체: GeekNews", "when": "2026-12-19", "where": "Gmail 브리핑 아카이브", "what": "하루 100만 개가 넘는 샌드박스를 실행하는 Microsoft AI 에이전트 플랫폼의 내부 구조", "why": "AI·과학 영역의 주요 동향으로 브리핑에 선정됨", "how": "메일 원문 식별자 LK-261219-E6AAE9 기준 수록"}, "star": {"applicable": false, "note": "해당 없음 — 원문 헤드라인 기반 아카이브 항목입니다. 원문 열람 후 STAR 사례로 확장하세요."}, "counterargument": "아카이브 요약 항목이므로 원문 보도 시각과 이해관계자별 반론을 함께 대조하는 것을 권장합니다.", "takeawayPrep": "지원 직무와 연결되는 AI·과학 최신 동향 키워드(\"Microsoft\")로 면접 답변 소재를 메모해 두세요.", "takeawayWork": "AI·과학 영역의 변화 신호로 기록하고, 팀의 의사결정·리스크 점검 체크리스트와 연결해 보세요.", "sources": [{"title": "GeekNews (2026-12-19) · 메일 아카이브 LK-261219-E6AAE9", "url": ""}], "linkedExprIds": [], "tier": "compressed", "score": 87, "priority": "HIGH", "author": "확인 불가 (기사 원문/매체 기준)", "url": "", "sourceDisplay": "GeekNews (2026-12-19) · 메일 아카이브 LK-261219-E6AAE9", "receivedDate": "2026-12-19", "categoryTag": "PART19 · AI·과학", "summary4": ["[GeekNews] 하루 100만 개가 넘는 샌드박스를 실행하는 Microsoft AI 에이전트 플랫폼의 내부 구조", "수집 일자: 2026-12-19 (점심 · LUNCH EXPLORE 2.0) · 원문 코드 LK-261219-E6AAE9", "카드를 북마크해 두고 핵심 기사 분석 대상으로 승격할 수 있습니다.", "원문 수신일(2026-12-19) 기준 검증 대기·후속 추적 권장."], "summary2to3": ["[GeekNews] 하루 100만 개가 넘는 샌드박스를 실행하는 Microsoft AI 에이전트 플랫폼의 내부 구조", "수집 일자: 2026-12-19 (점심 · LUNCH EXPLORE 2.0) · 원문 코드 LK-261219-E6AAE9", "카드를 북마크해 두고 핵심 기사 분석 대상으로 승격할 수 있습니다."], "stakeholders": ["해당 산업 기업", "소비자·이용자", "규제 당국·연구계"], "coreClaim": "[GeekNews] 하루 100만 개가 넘는 샌드박스를 실행하는 Microsoft AI 에이전트 플랫폼의 내부 구조", "keyMetrics": ["Microsoft", "샌드박스"], "followUpChecks": ["원문 링크에서 최신 정정 여부 확인", "타 매체 공식 수치 교차 대조"], "sourceLogs": [{"briefingKey": "lunch", "briefingLabel": "점심 · LUNCH EXPLORE 2.0", "codeId": "LK-261219-E6AAE9", "receivedDate": "2026-12-19"}]}, {"id": "art-1", "archiveDate": "2026-12-19", "codeId": "F-261219-6D28CF", "briefingKey": "morning", "briefingLabel": "아침 · SHINSEGAE BRIEF", "date": "2026-12-17", "category": "리테일·비즈니스", "isCore": true, "isCompact": false, "title": "신세계백화점 강남점, 국내 단일 점포 최초 연매출 4조 원 돌파", "subtitle": "VIP 52%·비서울 고객 50.1%·팝업 신규 20%+ 성장… 이세탄 신주쿠·해러즈와 어깨 나란히", "tags": ["신세계 강남점", "VIP 전략", "팝업스토어", "리테일"], "factBadges": [{"label": "FACT", "text": "국내 단일 백화점 점포 최초로 연매출 4조 원을 돌파했습니다. 1~11월 누적 기준 매출의 52%가 VIP 고객에서 발생했고, 전체 고객의 50.1%가 비서울권 방문객이었습니다."}, {"label": "FACT", "text": "팝업스토어 운영을 통해 신규 고객 유입이 전년 동기 대비 20% 이상 증가했습니다."}, {"label": "INTERPRETATION", "text": "일본 이세탄 신주쿠, 영국 해러즈 등 글로벌 플래그십 백화점과 직접 경쟁할 수 있는 초격차 단일 점포 모델로 안착한 신호로 읽힙니다."}, {"label": "UNCERTAIN", "text": "2027년 이후 내수 소비 둔화·환율 변동 국면에서도 비서울권 방문 및 VIP 객단가가 동일 속도로 유지될지는 추가 추적이 필요합니다."}], "summary3": ["신세계백화점 강남점이 국내 단일 점포 사상 처음으로 연매출 4조 원 고지를 넘어서며 국내 리테일 기록을 새로 썼습니다.", "1~11월 기준 VIP 매출 비중 52%, 비서울권 고객 50.1%, 팝업 기반 신규 고객 20%+ 성장으로 충성도와 확장성을 동시에 입증했습니다.", "이세탄 신주쿠·해러즈 같은 글로벌 랜드마크형 백화점과 경쟁하는 목적지(Destination)형 리테일 전략이 유효했음을 보여줍니다."], "w5h1": {"who": "신세계백화점 강남점 (VIP·비서울 고객·팝업 신규 고객)", "when": "2026년 12월 17일 보도 (데이터 기준: 2026년 1~11월 누적)", "where": "대한민국 서울 서초구 강남점", "what": "국내 단일 점포 최초 연매출 4조 원 달성", "why": "초고액 VIP 락인(52%) + 비서울권 유입(50.1%) + 팝업을 통한 신규 고객 확보(20%+)", "how": "핵심 럭셔리 경쟁력과 화제성 있는 팝업 콘텐츠를 결합한 목적지형 매장 운영"}, "star": {"applicable": true, "S": "오프라인 유통 성장 정체와 온라인 전환 가속화로 단일 점포의 확장 한계가 거론되는 상황", "T": "국내 최초 연매출 4조 원 돌파 및 글로벌 대표 백화점(이세탄·해러즈) 수준의 위상 확보", "A": "VIP 고객 경험 강화로 매출 기반(52%)을 다지고, 팝업스토어와 비서울권 타깃팅으로 신규 유입(20%+)을 확대", "R": "국내 단일 점포 최초 연매출 4조 원 달성, 비서울권 고객 비중 50.1% 확보"}, "counterargument": "단일 초대형 점포에 매출과 투자가 과도하게 집중될 경우, 경기 하강이나 VIP 소비 위축 시 실적 변동성이 커질 수 있으며 중소·지역 점포와의 양극화가 심화될 수 있다는 지적이 가능합니다.", "takeawayPrep": "유통·기획·마케팅 직무 자소서/면접에서 \"기존 핵심 고객(VIP 52%)을 지키는 동시에 신규 유입(팝업 20%+)을 만든 양손잡이 전략\" 사례로 활용하기 좋습니다. 숫자를 정확히 짚으면 설득력이 올라갑니다.", "takeawayWork": "성숙 시장에서도 \"핵심 고객의 LTV 방어\"와 \"저비용 유입 실험(팝업)\"을 동시에 설계하면 성장 상한을 깰 수 있습니다. 내 프로젝트의 50% 이상을 지탱하는 핵심 집단과 신규 유입 채널을 분리해 점검해 보세요.", "sources": [{"title": "Korea JoongAng Daily (2026-12-17)", "url": "https://www.koreajoongangdaily.com/business/shinsegae-gangnam-becomes-first-korean-department-store-to-top-4-trillion-won-in-annual-sales/13028271"}, {"title": "The Korea Times (2026-12-17)", "url": "https://www.koreatimes.co.kr/business/companies/20261217/shinsegae-gangnam-tops-w4-tril-sales-rewrites-korean-department-store-history"}], "linkedExprIds": ["set-1"], "tier": "deep", "score": 85, "priority": "HIGH", "author": "확인 불가 (기사 원문/매체 기준)", "url": "https://www.koreajoongangdaily.com/business/shinsegae-gangnam-becomes-first-korean-department-store-to-top-4-trillion-won-in-annual-sales/13028271", "sourceDisplay": "Korea JoongAng Daily (2026-12-17)", "receivedDate": "2026-12-19", "categoryTag": "PART19 · 리테일·비즈니스", "summary4": ["신세계백화점 강남점이 국내 단일 점포 사상 처음으로 연매출 4조 원 고지를 넘어서며 국내 리테일 기록을 새로 썼습니다.", "1~11월 기준 VIP 매출 비중 52%, 비서울권 고객 50.1%, 팝업 기반 신규 고객 20%+ 성장으로 충성도와 확장성을 동시에 입증했습니다.", "이세탄 신주쿠·해러즈 같은 글로벌 랜드마크형 백화점과 경쟁하는 목적지(Destination)형 리테일 전략이 유효했음을 보여줍니다.", "원문 수신일(2026-12-19) 기준 검증 대기·후속 추적 권장."], "summary2to3": ["신세계백화점 강남점이 국내 단일 점포 사상 처음으로 연매출 4조 원 고지를 넘어서며 국내 리테일 기록을 새로 썼습니다.", "1~11월 기준 VIP 매출 비중 52%, 비서울권 고객 50.1%, 팝업 기반 신규 고객 20%+ 성장으로 충성도와 확장성을 동시에 입증했습니다.", "이세탄 신주쿠·해러즈 같은 글로벌 랜드마크형 백화점과 경쟁하는 목적지(Destination)형 리테일 전략이 유효했음을 보여줍니다."], "stakeholders": ["해당 산업 기업", "소비자·이용자", "규제 당국·연구계"], "coreClaim": "핵심 VIP 기반(52%) 방어와 팝업·비서울권 유입 확장을 병행해 단일 점포 4조 원 한계를 돌파했다.", "keyMetrics": ["연매출 4조 원 (국내 단일 점포 최초)", "VIP 52% (1~11월)", "비서울 고객 50.1%", "팝업 신규 20%+"], "followUpChecks": ["원문 링크에서 최신 정정 여부 확인", "타 매체 공식 수치 교차 대조"], "sourceLogs": [{"briefingKey": "morning", "briefingLabel": "아침 · SHINSEGAE BRIEF", "codeId": "F-261219-6D28CF", "receivedDate": "2026-12-19"}]}, {"id": "a19-s10", "archiveDate": "2026-12-19", "codeId": "SAT-261219-1D2572", "briefingKey": "sat", "briefingLabel": "토요일 · INDUSTRY, TECH & EDU", "date": "2026-12-18", "category": "AI·과학", "isCore": false, "isCompact": true, "title": "Kong CEO Augie Marietti says enterprises run at 0.1% of Anthropic's agent adoption as gateway traffic surges", "subtitle": "BigGo Finance · SAT-261219-1D2572", "tags": ["AI 에이전트", "엔터프라이즈"], "factBadges": [{"label": "FACT", "text": "Gmail 브리핑(토요일 · INDUSTRY, TECH & EDU, 2026-12-19)에 수록된 실제 기사입니다. 출처: BigGo Finance (2026-12-18), 식별자: SAT-261219-1D2572."}, {"label": "UNCERTAIN", "text": "상세 본문 분석(5W1H·STAR·반론)은 원문 확인 또는 Phase 2 자동 요약 연동 후 확장됩니다."}], "summary3": ["[BigGo Finance] Kong CEO Augie Marietti says enterprises run at 0.1% of Anthropic's agent adoption as gateway traffic surges", "수집 일자: 2026-12-19 (토요일 · INDUSTRY, TECH & EDU) · 원문 코드 SAT-261219-1D2572", "카드를 북마크해 두고 핵심 기사 분석 대상으로 승격할 수 있습니다."], "w5h1": {"who": "보도 매체: BigGo Finance", "when": "2026-12-18", "where": "Gmail 브리핑 아카이브", "what": "Kong CEO Augie Marietti says enterprises run at 0.1% of Anthropic's agent adoption as gateway traffic surges", "why": "AI·과학 영역의 주요 동향으로 브리핑에 선정됨", "how": "메일 원문 식별자 SAT-261219-1D2572 기준 수록"}, "star": {"applicable": false, "note": "해당 없음 — 원문 헤드라인 기반 아카이브 항목입니다. 원문 열람 후 STAR 사례로 확장하세요."}, "counterargument": "아카이브 요약 항목이므로 원문 보도 시각과 이해관계자별 반론을 함께 대조하는 것을 권장합니다.", "takeawayPrep": "지원 직무와 연결되는 AI·과학 최신 동향 키워드(\"AI 에이전트\")로 면접 답변 소재를 메모해 두세요.", "takeawayWork": "AI·과학 영역의 변화 신호로 기록하고, 팀의 의사결정·리스크 점검 체크리스트와 연결해 보세요.", "sources": [{"title": "BigGo Finance (2026-12-18) · 메일 아카이브 SAT-261219-1D2572", "url": ""}], "linkedExprIds": [], "tier": "compressed", "score": 84, "priority": "HIGH", "author": "확인 불가 (기사 원문/매체 기준)", "url": "", "sourceDisplay": "BigGo Finance (2026-12-18) · 메일 아카이브 SAT-261219-1D2572", "receivedDate": "2026-12-19", "categoryTag": "PART19 · AI·과학", "summary4": ["[BigGo Finance] Kong CEO Augie Marietti says enterprises run at 0.1% of Anthropic's agent adoption as gateway traffic surges", "수집 일자: 2026-12-19 (토요일 · INDUSTRY, TECH & EDU) · 원문 코드 SAT-261219-1D2572", "카드를 북마크해 두고 핵심 기사 분석 대상으로 승격할 수 있습니다.", "원문 수신일(2026-12-19) 기준 검증 대기·후속 추적 권장."], "summary2to3": ["[BigGo Finance] Kong CEO Augie Marietti says enterprises run at 0.1% of Anthropic's agent adoption as gateway traffic surges", "수집 일자: 2026-12-19 (토요일 · INDUSTRY, TECH & EDU) · 원문 코드 SAT-261219-1D2572", "카드를 북마크해 두고 핵심 기사 분석 대상으로 승격할 수 있습니다."], "stakeholders": ["해당 산업 기업", "소비자·이용자", "규제 당국·연구계"], "coreClaim": "[BigGo Finance] Kong CEO Augie Marietti says enterprises run at 0.1% of Anthropic's agent adoption as gateway traffic surges", "keyMetrics": ["AI 에이전트", "엔터프라이즈"], "followUpChecks": ["원문 링크에서 최신 정정 여부 확인", "타 매체 공식 수치 교차 대조"], "sourceLogs": [{"briefingKey": "sat", "briefingLabel": "토요일 · INDUSTRY, TECH & EDU", "codeId": "SAT-261219-1D2572", "receivedDate": "2026-12-19"}]}, {"id": "a19-m6", "archiveDate": "2026-12-19", "codeId": "GLOBAL-261219-097705", "briefingKey": "morning", "briefingLabel": "아침 · SHINSEGAE BRIEF", "date": "2026-12-17", "category": "보안·신뢰", "isCore": false, "isCompact": true, "title": "AI Is Rewriting the Economics of Fraud", "subtitle": "HBR · GLOBAL-261219-097705", "tags": ["AI 사기", "보안"], "factBadges": [{"label": "FACT", "text": "Gmail 브리핑(아침 · SHINSEGAE BRIEF, 2026-12-19)에 수록된 실제 기사입니다. 출처: HBR (2026-12-17), 식별자: GLOBAL-261219-097705."}, {"label": "UNCERTAIN", "text": "상세 본문 분석(5W1H·STAR·반론)은 원문 확인 또는 Phase 2 자동 요약 연동 후 확장됩니다."}], "summary3": ["[HBR] AI Is Rewriting the Economics of Fraud", "수집 일자: 2026-12-19 (아침 · SHINSEGAE BRIEF) · 원문 코드 GLOBAL-261219-097705", "카드를 북마크해 두고 핵심 기사 분석 대상으로 승격할 수 있습니다."], "w5h1": {"who": "보도 매체: HBR", "when": "2026-12-17", "where": "Gmail 브리핑 아카이브", "what": "AI Is Rewriting the Economics of Fraud", "why": "보안·신뢰 영역의 주요 동향으로 브리핑에 선정됨", "how": "메일 원문 식별자 GLOBAL-261219-097705 기준 수록"}, "star": {"applicable": false, "note": "해당 없음 — 원문 헤드라인 기반 아카이브 항목입니다. 원문 열람 후 STAR 사례로 확장하세요."}, "counterargument": "아카이브 요약 항목이므로 원문 보도 시각과 이해관계자별 반론을 함께 대조하는 것을 권장합니다.", "takeawayPrep": "지원 직무와 연결되는 보안·신뢰 최신 동향 키워드(\"AI 사기\")로 면접 답변 소재를 메모해 두세요.", "takeawayWork": "보안·신뢰 영역의 변화 신호로 기록하고, 팀의 의사결정·리스크 점검 체크리스트와 연결해 보세요.", "sources": [{"title": "HBR (2026-12-17) · 메일 아카이브 GLOBAL-261219-097705", "url": ""}], "linkedExprIds": [], "tier": "compressed", "score": 83, "priority": "HIGH", "author": "확인 불가 (기사 원문/매체 기준)", "url": "", "sourceDisplay": "HBR (2026-12-17) · 메일 아카이브 GLOBAL-261219-097705", "receivedDate": "2026-12-19", "categoryTag": "PART19 · 보안·신뢰", "summary4": ["[HBR] AI Is Rewriting the Economics of Fraud", "수집 일자: 2026-12-19 (아침 · SHINSEGAE BRIEF) · 원문 코드 GLOBAL-261219-097705", "카드를 북마크해 두고 핵심 기사 분석 대상으로 승격할 수 있습니다.", "원문 수신일(2026-12-19) 기준 검증 대기·후속 추적 권장."], "summary2to3": ["[HBR] AI Is Rewriting the Economics of Fraud", "수집 일자: 2026-12-19 (아침 · SHINSEGAE BRIEF) · 원문 코드 GLOBAL-261219-097705", "카드를 북마크해 두고 핵심 기사 분석 대상으로 승격할 수 있습니다."], "stakeholders": ["해당 산업 기업", "소비자·이용자", "규제 당국·연구계"], "coreClaim": "[HBR] AI Is Rewriting the Economics of Fraud", "keyMetrics": ["AI 사기", "보안"], "followUpChecks": ["원문 링크에서 최신 정정 여부 확인", "타 매체 공식 수치 교차 대조"], "sourceLogs": [{"briefingKey": "morning", "briefingLabel": "아침 · SHINSEGAE BRIEF", "codeId": "GLOBAL-261219-097705", "receivedDate": "2026-12-19"}]}, {"id": "a19-l7", "archiveDate": "2026-12-19", "codeId": "LK-261219-6AF92D", "briefingKey": "lunch", "briefingLabel": "점심 · LUNCH EXPLORE 2.0", "date": "2026-12-19", "category": "AI·과학", "isCore": false, "isCompact": true, "title": "피클 대표 \"국민들, AI 에이전트 빨리 써봐야…생산성 10배 격차 만들것\"", "subtitle": "머니투데이 · LK-261219-6AF92D", "tags": ["AI 에이전트", "생산성"], "factBadges": [{"label": "FACT", "text": "Gmail 브리핑(점심 · LUNCH EXPLORE 2.0, 2026-12-19)에 수록된 실제 기사입니다. 출처: 머니투데이 (2026-12-19), 식별자: LK-261219-6AF92D."}, {"label": "UNCERTAIN", "text": "상세 본문 분석(5W1H·STAR·반론)은 원문 확인 또는 Phase 2 자동 요약 연동 후 확장됩니다."}], "summary3": ["[머니투데이] 피클 대표 \"국민들, AI 에이전트 빨리 써봐야…생산성 10배 격차 만들것\"", "수집 일자: 2026-12-19 (점심 · LUNCH EXPLORE 2.0) · 원문 코드 LK-261219-6AF92D", "카드를 북마크해 두고 핵심 기사 분석 대상으로 승격할 수 있습니다."], "w5h1": {"who": "보도 매체: 머니투데이", "when": "2026-12-19", "where": "Gmail 브리핑 아카이브", "what": "피클 대표 \"국민들, AI 에이전트 빨리 써봐야…생산성 10배 격차 만들것\"", "why": "AI·과학 영역의 주요 동향으로 브리핑에 선정됨", "how": "메일 원문 식별자 LK-261219-6AF92D 기준 수록"}, "star": {"applicable": false, "note": "해당 없음 — 원문 헤드라인 기반 아카이브 항목입니다. 원문 열람 후 STAR 사례로 확장하세요."}, "counterargument": "아카이브 요약 항목이므로 원문 보도 시각과 이해관계자별 반론을 함께 대조하는 것을 권장합니다.", "takeawayPrep": "지원 직무와 연결되는 AI·과학 최신 동향 키워드(\"AI 에이전트\")로 면접 답변 소재를 메모해 두세요.", "takeawayWork": "AI·과학 영역의 변화 신호로 기록하고, 팀의 의사결정·리스크 점검 체크리스트와 연결해 보세요.", "sources": [{"title": "머니투데이 (2026-12-19)", "url": "https://www.mt.co.kr/tech/2026/12/18/2026121814143497718"}], "linkedExprIds": [], "tier": "deep", "score": 82, "priority": "HIGH", "author": "확인 불가 (기사 원문/매체 기준)", "url": "https://www.mt.co.kr/tech/2026/12/18/2026121814143497718", "sourceDisplay": "머니투데이 (2026-12-19)", "receivedDate": "2026-12-19", "categoryTag": "PART19 · AI·과학", "summary4": ["[머니투데이] 피클 대표 \"국민들, AI 에이전트 빨리 써봐야…생산성 10배 격차 만들것\"", "수집 일자: 2026-12-19 (점심 · LUNCH EXPLORE 2.0) · 원문 코드 LK-261219-6AF92D", "카드를 북마크해 두고 핵심 기사 분석 대상으로 승격할 수 있습니다.", "원문 수신일(2026-12-19) 기준 검증 대기·후속 추적 권장."], "summary2to3": ["[머니투데이] 피클 대표 \"국민들, AI 에이전트 빨리 써봐야…생산성 10배 격차 만들것\"", "수집 일자: 2026-12-19 (점심 · LUNCH EXPLORE 2.0) · 원문 코드 LK-261219-6AF92D", "카드를 북마크해 두고 핵심 기사 분석 대상으로 승격할 수 있습니다."], "stakeholders": ["해당 산업 기업", "소비자·이용자", "규제 당국·연구계"], "coreClaim": "[머니투데이] 피클 대표 \"국민들, AI 에이전트 빨리 써봐야…생산성 10배 격차 만들것\"", "keyMetrics": ["AI 에이전트", "생산성"], "followUpChecks": ["원문 링크에서 최신 정정 여부 확인", "타 매체 공식 수치 교차 대조"], "sourceLogs": [{"briefingKey": "lunch", "briefingLabel": "점심 · LUNCH EXPLORE 2.0", "codeId": "LK-261219-6AF92D", "receivedDate": "2026-12-19"}]}, {"id": "a19-s6", "archiveDate": "2026-12-19", "codeId": "SAT-261219-FCAB58", "briefingKey": "sat", "briefingLabel": "토요일 · INDUSTRY, TECH & EDU", "date": "2026-12-18", "category": "AI·과학", "isCore": false, "isCompact": true, "title": "네이버 '버드', 그림은 오픈AI에 맡겼다…소버린 AI보다 급했던 안방 수성", "subtitle": "알파경제 · SAT-261219-FCAB58", "tags": ["네이버", "소버린AI"], "factBadges": [{"label": "FACT", "text": "Gmail 브리핑(토요일 · INDUSTRY, TECH & EDU, 2026-12-19)에 수록된 실제 기사입니다. 출처: 알파경제 (2026-12-18), 식별자: SAT-261219-FCAB58."}, {"label": "UNCERTAIN", "text": "상세 본문 분석(5W1H·STAR·반론)은 원문 확인 또는 Phase 2 자동 요약 연동 후 확장됩니다."}], "summary3": ["[알파경제] 네이버 '버드', 그림은 오픈AI에 맡겼다…소버린 AI보다 급했던 안방 수성", "수집 일자: 2026-12-19 (토요일 · INDUSTRY, TECH & EDU) · 원문 코드 SAT-261219-FCAB58", "카드를 북마크해 두고 핵심 기사 분석 대상으로 승격할 수 있습니다."], "w5h1": {"who": "보도 매체: 알파경제", "when": "2026-12-18", "where": "Gmail 브리핑 아카이브", "what": "네이버 '버드', 그림은 오픈AI에 맡겼다…소버린 AI보다 급했던 안방 수성", "why": "AI·과학 영역의 주요 동향으로 브리핑에 선정됨", "how": "메일 원문 식별자 SAT-261219-FCAB58 기준 수록"}, "star": {"applicable": false, "note": "해당 없음 — 원문 헤드라인 기반 아카이브 항목입니다. 원문 열람 후 STAR 사례로 확장하세요."}, "counterargument": "아카이브 요약 항목이므로 원문 보도 시각과 이해관계자별 반론을 함께 대조하는 것을 권장합니다.", "takeawayPrep": "지원 직무와 연결되는 AI·과학 최신 동향 키워드(\"네이버\")로 면접 답변 소재를 메모해 두세요.", "takeawayWork": "AI·과학 영역의 변화 신호로 기록하고, 팀의 의사결정·리스크 점검 체크리스트와 연결해 보세요.", "sources": [{"title": "알파경제 (2026-12-18) · 메일 아카이브 SAT-261219-FCAB58", "url": ""}], "linkedExprIds": [], "tier": "compressed", "score": 82, "priority": "HIGH", "author": "확인 불가 (기사 원문/매체 기준)", "url": "", "sourceDisplay": "알파경제 (2026-12-18) · 메일 아카이브 SAT-261219-FCAB58", "receivedDate": "2026-12-19", "categoryTag": "PART19 · AI·과학", "summary4": ["[알파경제] 네이버 '버드', 그림은 오픈AI에 맡겼다…소버린 AI보다 급했던 안방 수성", "수집 일자: 2026-12-19 (토요일 · INDUSTRY, TECH & EDU) · 원문 코드 SAT-261219-FCAB58", "카드를 북마크해 두고 핵심 기사 분석 대상으로 승격할 수 있습니다.", "원문 수신일(2026-12-19) 기준 검증 대기·후속 추적 권장."], "summary2to3": ["[알파경제] 네이버 '버드', 그림은 오픈AI에 맡겼다…소버린 AI보다 급했던 안방 수성", "수집 일자: 2026-12-19 (토요일 · INDUSTRY, TECH & EDU) · 원문 코드 SAT-261219-FCAB58", "카드를 북마크해 두고 핵심 기사 분석 대상으로 승격할 수 있습니다."], "stakeholders": ["해당 산업 기업", "소비자·이용자", "규제 당국·연구계"], "coreClaim": "[알파경제] 네이버 '버드', 그림은 오픈AI에 맡겼다…소버린 AI보다 급했던 안방 수성", "keyMetrics": ["네이버", "소버린AI"], "followUpChecks": ["원문 링크에서 최신 정정 여부 확인", "타 매체 공식 수치 교차 대조"], "sourceLogs": [{"briefingKey": "sat", "briefingLabel": "토요일 · INDUSTRY, TECH & EDU", "codeId": "SAT-261219-FCAB58", "receivedDate": "2026-12-19"}]}, {"id": "a19-s11", "archiveDate": "2026-12-19", "codeId": "SAT-261219-F99C91", "briefingKey": "sat", "briefingLabel": "토요일 · INDUSTRY, TECH & EDU", "date": "2026-12-18", "category": "AI·과학", "isCore": false, "isCompact": true, "title": "Axis Robotics raised $12M Funding to Build the compounding data engine accelerating physical AI", "subtitle": "Yellow.com · SAT-261219-F99C91", "tags": ["피지컬AI", "투자"], "factBadges": [{"label": "FACT", "text": "Gmail 브리핑(토요일 · INDUSTRY, TECH & EDU, 2026-12-19)에 수록된 실제 기사입니다. 출처: Yellow.com (2026-12-18), 식별자: SAT-261219-F99C91."}, {"label": "UNCERTAIN", "text": "상세 본문 분석(5W1H·STAR·반론)은 원문 확인 또는 Phase 2 자동 요약 연동 후 확장됩니다."}], "summary3": ["[Yellow.com] Axis Robotics raised $12M Funding to Build the compounding data engine accelerating physical AI", "수집 일자: 2026-12-19 (토요일 · INDUSTRY, TECH & EDU) · 원문 코드 SAT-261219-F99C91", "카드를 북마크해 두고 핵심 기사 분석 대상으로 승격할 수 있습니다."], "w5h1": {"who": "보도 매체: Yellow.com", "when": "2026-12-18", "where": "Gmail 브리핑 아카이브", "what": "Axis Robotics raised $12M Funding to Build the compounding data engine accelerating physical AI", "why": "AI·과학 영역의 주요 동향으로 브리핑에 선정됨", "how": "메일 원문 식별자 SAT-261219-F99C91 기준 수록"}, "star": {"applicable": false, "note": "해당 없음 — 원문 헤드라인 기반 아카이브 항목입니다. 원문 열람 후 STAR 사례로 확장하세요."}, "counterargument": "아카이브 요약 항목이므로 원문 보도 시각과 이해관계자별 반론을 함께 대조하는 것을 권장합니다.", "takeawayPrep": "지원 직무와 연결되는 AI·과학 최신 동향 키워드(\"피지컬AI\")로 면접 답변 소재를 메모해 두세요.", "takeawayWork": "AI·과학 영역의 변화 신호로 기록하고, 팀의 의사결정·리스크 점검 체크리스트와 연결해 보세요.", "sources": [{"title": "Yellow.com (2026-12-18) · 메일 아카이브 SAT-261219-F99C91", "url": ""}], "linkedExprIds": [], "tier": "compressed", "score": 82, "priority": "HIGH", "author": "확인 불가 (기사 원문/매체 기준)", "url": "", "sourceDisplay": "Yellow.com (2026-12-18) · 메일 아카이브 SAT-261219-F99C91", "receivedDate": "2026-12-19", "categoryTag": "PART19 · AI·과학", "summary4": ["[Yellow.com] Axis Robotics raised $12M Funding to Build the compounding data engine accelerating physical AI", "수집 일자: 2026-12-19 (토요일 · INDUSTRY, TECH & EDU) · 원문 코드 SAT-261219-F99C91", "카드를 북마크해 두고 핵심 기사 분석 대상으로 승격할 수 있습니다.", "원문 수신일(2026-12-19) 기준 검증 대기·후속 추적 권장."], "summary2to3": ["[Yellow.com] Axis Robotics raised $12M Funding to Build the compounding data engine accelerating physical AI", "수집 일자: 2026-12-19 (토요일 · INDUSTRY, TECH & EDU) · 원문 코드 SAT-261219-F99C91", "카드를 북마크해 두고 핵심 기사 분석 대상으로 승격할 수 있습니다."], "stakeholders": ["해당 산업 기업", "소비자·이용자", "규제 당국·연구계"], "coreClaim": "[Yellow.com] Axis Robotics raised $12M Funding to Build the compounding data engine accelerating physical AI", "keyMetrics": ["피지컬AI", "투자"], "followUpChecks": ["원문 링크에서 최신 정정 여부 확인", "타 매체 공식 수치 교차 대조"], "sourceLogs": [{"briefingKey": "sat", "briefingLabel": "토요일 · INDUSTRY, TECH & EDU", "codeId": "SAT-261219-F99C91", "receivedDate": "2026-12-19"}]}, {"id": "a19-m1", "archiveDate": "2026-12-19", "codeId": "ECO-261219-48CA01", "briefingKey": "morning", "briefingLabel": "아침 · SHINSEGAE BRIEF", "date": "2026-12-16", "category": "거시·경제", "isCore": false, "isCompact": true, "title": "Disney World and the paradox at the heart of America’s economy", "subtitle": "The Economist · ECO-261219-48CA01", "tags": ["미국 경제", "소비 역설"], "factBadges": [{"label": "FACT", "text": "Gmail 브리핑(아침 · SHINSEGAE BRIEF, 2026-12-19)에 수록된 실제 기사입니다. 출처: The Economist (2026-12-16), 식별자: ECO-261219-48CA01."}, {"label": "UNCERTAIN", "text": "상세 본문 분석(5W1H·STAR·반론)은 원문 확인 또는 Phase 2 자동 요약 연동 후 확장됩니다."}], "summary3": ["[The Economist] Disney World and the paradox at the heart of America’s economy", "수집 일자: 2026-12-19 (아침 · SHINSEGAE BRIEF) · 원문 코드 ECO-261219-48CA01", "카드를 북마크해 두고 핵심 기사 분석 대상으로 승격할 수 있습니다."], "w5h1": {"who": "보도 매체: The Economist", "when": "2026-12-16", "where": "Gmail 브리핑 아카이브", "what": "Disney World and the paradox at the heart of America’s economy", "why": "거시·경제 영역의 주요 동향으로 브리핑에 선정됨", "how": "메일 원문 식별자 ECO-261219-48CA01 기준 수록"}, "star": {"applicable": false, "note": "해당 없음 — 원문 헤드라인 기반 아카이브 항목입니다. 원문 열람 후 STAR 사례로 확장하세요."}, "counterargument": "아카이브 요약 항목이므로 원문 보도 시각과 이해관계자별 반론을 함께 대조하는 것을 권장합니다.", "takeawayPrep": "지원 직무와 연결되는 거시·경제 최신 동향 키워드(\"미국 경제\")로 면접 답변 소재를 메모해 두세요.", "takeawayWork": "거시·경제 영역의 변화 신호로 기록하고, 팀의 의사결정·리스크 점검 체크리스트와 연결해 보세요.", "sources": [{"title": "The Economist (2026-12-16)", "url": "https://www.economist.com/business/2026/12/15/disney-world-and-the-paradox-at-the-heart-of-americas-economy"}], "linkedExprIds": [], "tier": "compressed", "score": 80, "priority": "MEDIUM", "author": "확인 불가 (기사 원문/매체 기준)", "url": "https://www.economist.com/business/2026/12/15/disney-world-and-the-paradox-at-the-heart-of-americas-economy", "sourceDisplay": "The Economist (2026-12-16)", "receivedDate": "2026-12-19", "categoryTag": "PART19 · 거시·경제", "summary4": ["[The Economist] Disney World and the paradox at the heart of America’s economy", "수집 일자: 2026-12-19 (아침 · SHINSEGAE BRIEF) · 원문 코드 ECO-261219-48CA01", "카드를 북마크해 두고 핵심 기사 분석 대상으로 승격할 수 있습니다.", "원문 수신일(2026-12-19) 기준 검증 대기·후속 추적 권장."], "summary2to3": ["[The Economist] Disney World and the paradox at the heart of America’s economy", "수집 일자: 2026-12-19 (아침 · SHINSEGAE BRIEF) · 원문 코드 ECO-261219-48CA01", "카드를 북마크해 두고 핵심 기사 분석 대상으로 승격할 수 있습니다."], "stakeholders": ["해당 산업 기업", "소비자·이용자", "규제 당국·연구계"], "coreClaim": "[The Economist] Disney World and the paradox at the heart of America’s economy", "keyMetrics": ["미국 경제", "소비 역설"], "followUpChecks": ["원문 링크에서 최신 정정 여부 확인", "타 매체 공식 수치 교차 대조"], "sourceLogs": [{"briefingKey": "morning", "briefingLabel": "아침 · SHINSEGAE BRIEF", "codeId": "ECO-261219-48CA01", "receivedDate": "2026-12-19"}]}, {"id": "a19-m3", "archiveDate": "2026-12-19", "codeId": "GLOBAL-261219-A88E86", "briefingKey": "morning", "briefingLabel": "아침 · SHINSEGAE BRIEF", "date": "2026-12-19", "category": "거시·경제", "isCore": false, "isCompact": true, "title": "Iran's economy is under siege, but resisting collapse", "subtitle": "Reuters · GLOBAL-261219-A88E86", "tags": ["이란", "거시경제"], "factBadges": [{"label": "FACT", "text": "Gmail 브리핑(아침 · SHINSEGAE BRIEF, 2026-12-19)에 수록된 실제 기사입니다. 출처: Reuters (2026-12-19), 식별자: GLOBAL-261219-A88E86."}, {"label": "UNCERTAIN", "text": "상세 본문 분석(5W1H·STAR·반론)은 원문 확인 또는 Phase 2 자동 요약 연동 후 확장됩니다."}], "summary3": ["[Reuters] Iran's economy is under siege, but resisting collapse", "수집 일자: 2026-12-19 (아침 · SHINSEGAE BRIEF) · 원문 코드 GLOBAL-261219-A88E86", "카드를 북마크해 두고 핵심 기사 분석 대상으로 승격할 수 있습니다."], "w5h1": {"who": "보도 매체: Reuters", "when": "2026-12-19", "where": "Gmail 브리핑 아카이브", "what": "Iran's economy is under siege, but resisting collapse", "why": "거시·경제 영역의 주요 동향으로 브리핑에 선정됨", "how": "메일 원문 식별자 GLOBAL-261219-A88E86 기준 수록"}, "star": {"applicable": false, "note": "해당 없음 — 원문 헤드라인 기반 아카이브 항목입니다. 원문 열람 후 STAR 사례로 확장하세요."}, "counterargument": "아카이브 요약 항목이므로 원문 보도 시각과 이해관계자별 반론을 함께 대조하는 것을 권장합니다.", "takeawayPrep": "지원 직무와 연결되는 거시·경제 최신 동향 키워드(\"이란\")로 면접 답변 소재를 메모해 두세요.", "takeawayWork": "거시·경제 영역의 변화 신호로 기록하고, 팀의 의사결정·리스크 점검 체크리스트와 연결해 보세요.", "sources": [{"title": "Reuters (2026-12-19) · 메일 아카이브 GLOBAL-261219-A88E86", "url": ""}], "linkedExprIds": [], "tier": "compressed", "score": 80, "priority": "MEDIUM", "author": "확인 불가 (기사 원문/매체 기준)", "url": "", "sourceDisplay": "Reuters (2026-12-19) · 메일 아카이브 GLOBAL-261219-A88E86", "receivedDate": "2026-12-19", "categoryTag": "PART19 · 거시·경제", "summary4": ["[Reuters] Iran's economy is under siege, but resisting collapse", "수집 일자: 2026-12-19 (아침 · SHINSEGAE BRIEF) · 원문 코드 GLOBAL-261219-A88E86", "카드를 북마크해 두고 핵심 기사 분석 대상으로 승격할 수 있습니다.", "원문 수신일(2026-12-19) 기준 검증 대기·후속 추적 권장."], "summary2to3": ["[Reuters] Iran's economy is under siege, but resisting collapse", "수집 일자: 2026-12-19 (아침 · SHINSEGAE BRIEF) · 원문 코드 GLOBAL-261219-A88E86", "카드를 북마크해 두고 핵심 기사 분석 대상으로 승격할 수 있습니다."], "stakeholders": ["해당 산업 기업", "소비자·이용자", "규제 당국·연구계"], "coreClaim": "[Reuters] Iran's economy is under siege, but resisting collapse", "keyMetrics": ["이란", "거시경제"], "followUpChecks": ["원문 링크에서 최신 정정 여부 확인", "타 매체 공식 수치 교차 대조"], "sourceLogs": [{"briefingKey": "morning", "briefingLabel": "아침 · SHINSEGAE BRIEF", "codeId": "GLOBAL-261219-A88E86", "receivedDate": "2026-12-19"}]}, {"id": "a19-s7", "archiveDate": "2026-12-19", "codeId": "SAT-261219-7AEB1F", "briefingKey": "sat", "briefingLabel": "토요일 · INDUSTRY, TECH & EDU", "date": "2026-12-16", "category": "리테일·비즈니스", "isCore": true, "isCompact": true, "title": "16년 만에 간판 바꾼다…우아한형제들, '배민'으로 사명 변경", "subtitle": "전자신문 · SAT-261219-7AEB1F", "tags": ["배민", "브랜딩"], "factBadges": [{"label": "FACT", "text": "Gmail 브리핑(토요일 · INDUSTRY, TECH & EDU, 2026-12-19)에 수록된 실제 기사입니다. 출처: 전자신문 (2026-12-16), 식별자: SAT-261219-7AEB1F."}, {"label": "UNCERTAIN", "text": "상세 본문 분석(5W1H·STAR·반론)은 원문 확인 또는 Phase 2 자동 요약 연동 후 확장됩니다."}], "summary3": ["[전자신문] 16년 만에 간판 바꾼다…우아한형제들, '배민'으로 사명 변경", "수집 일자: 2026-12-19 (토요일 · INDUSTRY, TECH & EDU) · 원문 코드 SAT-261219-7AEB1F", "카드를 북마크해 두고 핵심 기사 분석 대상으로 승격할 수 있습니다."], "w5h1": {"who": "보도 매체: 전자신문", "when": "2026-12-16", "where": "Gmail 브리핑 아카이브", "what": "16년 만에 간판 바꾼다…우아한형제들, '배민'으로 사명 변경", "why": "리테일·비즈니스 영역의 주요 동향으로 브리핑에 선정됨", "how": "메일 원문 식별자 SAT-261219-7AEB1F 기준 수록"}, "star": {"applicable": false, "note": "해당 없음 — 원문 헤드라인 기반 아카이브 항목입니다. 원문 열람 후 STAR 사례로 확장하세요."}, "counterargument": "아카이브 요약 항목이므로 원문 보도 시각과 이해관계자별 반론을 함께 대조하는 것을 권장합니다.", "takeawayPrep": "지원 직무와 연결되는 리테일·비즈니스 최신 동향 키워드(\"배민\")로 면접 답변 소재를 메모해 두세요.", "takeawayWork": "리테일·비즈니스 영역의 변화 신호로 기록하고, 팀의 의사결정·리스크 점검 체크리스트와 연결해 보세요.", "sources": [{"title": "전자신문 (2026-12-16) · 메일 아카이브 SAT-261219-7AEB1F", "url": ""}], "linkedExprIds": [], "tier": "deep", "score": 80, "priority": "MEDIUM", "author": "확인 불가 (기사 원문/매체 기준)", "url": "", "sourceDisplay": "전자신문 (2026-12-16) · 메일 아카이브 SAT-261219-7AEB1F", "receivedDate": "2026-12-19", "categoryTag": "PART19 · 리테일·비즈니스", "summary4": ["[전자신문] 16년 만에 간판 바꾼다…우아한형제들, '배민'으로 사명 변경", "수집 일자: 2026-12-19 (토요일 · INDUSTRY, TECH & EDU) · 원문 코드 SAT-261219-7AEB1F", "카드를 북마크해 두고 핵심 기사 분석 대상으로 승격할 수 있습니다.", "원문 수신일(2026-12-19) 기준 검증 대기·후속 추적 권장."], "summary2to3": ["[전자신문] 16년 만에 간판 바꾼다…우아한형제들, '배민'으로 사명 변경", "수집 일자: 2026-12-19 (토요일 · INDUSTRY, TECH & EDU) · 원문 코드 SAT-261219-7AEB1F", "카드를 북마크해 두고 핵심 기사 분석 대상으로 승격할 수 있습니다."], "stakeholders": ["해당 산업 기업", "소비자·이용자", "규제 당국·연구계"], "coreClaim": "[전자신문] 16년 만에 간판 바꾼다…우아한형제들, '배민'으로 사명 변경", "keyMetrics": ["배민", "브랜딩"], "followUpChecks": ["원문 링크에서 최신 정정 여부 확인", "타 매체 공식 수치 교차 대조"], "sourceLogs": [{"briefingKey": "sat", "briefingLabel": "토요일 · INDUSTRY, TECH & EDU", "codeId": "SAT-261219-7AEB1F", "receivedDate": "2026-12-19"}]}, {"id": "a19-s8", "archiveDate": "2026-12-19", "codeId": "SAT-261219-9ED24F", "briefingKey": "sat", "briefingLabel": "토요일 · INDUSTRY, TECH & EDU", "date": "2026-12-18", "category": "AI·과학", "isCore": false, "isCompact": true, "title": "Gemini Helium surfaces in Google Cloud billing data ahead of public pricing", "subtitle": "RuntimeWire · SAT-261219-9ED24F", "tags": ["Google Cloud", "Gemini"], "factBadges": [{"label": "FACT", "text": "Gmail 브리핑(토요일 · INDUSTRY, TECH & EDU, 2026-12-19)에 수록된 실제 기사입니다. 출처: RuntimeWire (2026-12-18), 식별자: SAT-261219-9ED24F."}, {"label": "UNCERTAIN", "text": "상세 본문 분석(5W1H·STAR·반론)은 원문 확인 또는 Phase 2 자동 요약 연동 후 확장됩니다."}], "summary3": ["[RuntimeWire] Gemini Helium surfaces in Google Cloud billing data ahead of public pricing", "수집 일자: 2026-12-19 (토요일 · INDUSTRY, TECH & EDU) · 원문 코드 SAT-261219-9ED24F", "카드를 북마크해 두고 핵심 기사 분석 대상으로 승격할 수 있습니다."], "w5h1": {"who": "보도 매체: RuntimeWire", "when": "2026-12-18", "where": "Gmail 브리핑 아카이브", "what": "Gemini Helium surfaces in Google Cloud billing data ahead of public pricing", "why": "AI·과학 영역의 주요 동향으로 브리핑에 선정됨", "how": "메일 원문 식별자 SAT-261219-9ED24F 기준 수록"}, "star": {"applicable": false, "note": "해당 없음 — 원문 헤드라인 기반 아카이브 항목입니다. 원문 열람 후 STAR 사례로 확장하세요."}, "counterargument": "아카이브 요약 항목이므로 원문 보도 시각과 이해관계자별 반론을 함께 대조하는 것을 권장합니다.", "takeawayPrep": "지원 직무와 연결되는 AI·과학 최신 동향 키워드(\"Google Cloud\")로 면접 답변 소재를 메모해 두세요.", "takeawayWork": "AI·과학 영역의 변화 신호로 기록하고, 팀의 의사결정·리스크 점검 체크리스트와 연결해 보세요.", "sources": [{"title": "RuntimeWire (2026-12-18) · 메일 아카이브 SAT-261219-9ED24F", "url": ""}], "linkedExprIds": [], "tier": "compressed", "score": 79, "priority": "MEDIUM", "author": "확인 불가 (기사 원문/매체 기준)", "url": "", "sourceDisplay": "RuntimeWire (2026-12-18) · 메일 아카이브 SAT-261219-9ED24F", "receivedDate": "2026-12-19", "categoryTag": "PART19 · AI·과학", "summary4": ["[RuntimeWire] Gemini Helium surfaces in Google Cloud billing data ahead of public pricing", "수집 일자: 2026-12-19 (토요일 · INDUSTRY, TECH & EDU) · 원문 코드 SAT-261219-9ED24F", "카드를 북마크해 두고 핵심 기사 분석 대상으로 승격할 수 있습니다.", "원문 수신일(2026-12-19) 기준 검증 대기·후속 추적 권장."], "summary2to3": ["[RuntimeWire] Gemini Helium surfaces in Google Cloud billing data ahead of public pricing", "수집 일자: 2026-12-19 (토요일 · INDUSTRY, TECH & EDU) · 원문 코드 SAT-261219-9ED24F", "카드를 북마크해 두고 핵심 기사 분석 대상으로 승격할 수 있습니다."], "stakeholders": ["해당 산업 기업", "소비자·이용자", "규제 당국·연구계"], "coreClaim": "[RuntimeWire] Gemini Helium surfaces in Google Cloud billing data ahead of public pricing", "keyMetrics": ["Google Cloud", "Gemini"], "followUpChecks": ["원문 링크에서 최신 정정 여부 확인", "타 매체 공식 수치 교차 대조"], "sourceLogs": [{"briefingKey": "sat", "briefingLabel": "토요일 · INDUSTRY, TECH & EDU", "codeId": "SAT-261219-9ED24F", "receivedDate": "2026-12-19"}]}, {"id": "a19-m12", "archiveDate": "2026-12-19", "codeId": "A-261219-EE99A6", "briefingKey": "morning", "briefingLabel": "아침 · SHINSEGAE BRIEF", "date": "2026-12-18", "category": "리테일·비즈니스", "isCore": false, "isCompact": true, "title": "신세계까사, 산타에게 휴식 선물하는 AI 홀리데이 영상 공개", "subtitle": "로이슈 · A-261219-EE99A6", "tags": ["신세계까사", "AI 마케팅"], "factBadges": [{"label": "FACT", "text": "Gmail 브리핑(아침 · SHINSEGAE BRIEF, 2026-12-19)에 수록된 실제 기사입니다. 출처: 로이슈 (2026-12-18), 식별자: A-261219-EE99A6."}, {"label": "UNCERTAIN", "text": "상세 본문 분석(5W1H·STAR·반론)은 원문 확인 또는 Phase 2 자동 요약 연동 후 확장됩니다."}], "summary3": ["[로이슈] 신세계까사, 산타에게 휴식 선물하는 AI 홀리데이 영상 공개", "수집 일자: 2026-12-19 (아침 · SHINSEGAE BRIEF) · 원문 코드 A-261219-EE99A6", "카드를 북마크해 두고 핵심 기사 분석 대상으로 승격할 수 있습니다."], "w5h1": {"who": "보도 매체: 로이슈", "when": "2026-12-18", "where": "Gmail 브리핑 아카이브", "what": "신세계까사, 산타에게 휴식 선물하는 AI 홀리데이 영상 공개", "why": "리테일·비즈니스 영역의 주요 동향으로 브리핑에 선정됨", "how": "메일 원문 식별자 A-261219-EE99A6 기준 수록"}, "star": {"applicable": false, "note": "해당 없음 — 원문 헤드라인 기반 아카이브 항목입니다. 원문 열람 후 STAR 사례로 확장하세요."}, "counterargument": "아카이브 요약 항목이므로 원문 보도 시각과 이해관계자별 반론을 함께 대조하는 것을 권장합니다.", "takeawayPrep": "지원 직무와 연결되는 리테일·비즈니스 최신 동향 키워드(\"신세계까사\")로 면접 답변 소재를 메모해 두세요.", "takeawayWork": "리테일·비즈니스 영역의 변화 신호로 기록하고, 팀의 의사결정·리스크 점검 체크리스트와 연결해 보세요.", "sources": [{"title": "로이슈 (2026-12-18) · 메일 아카이브 A-261219-EE99A6", "url": ""}], "linkedExprIds": [], "tier": "compressed", "score": 78, "priority": "MEDIUM", "author": "확인 불가 (기사 원문/매체 기준)", "url": "", "sourceDisplay": "로이슈 (2026-12-18) · 메일 아카이브 A-261219-EE99A6", "receivedDate": "2026-12-19", "categoryTag": "PART19 · 리테일·비즈니스", "summary4": ["[로이슈] 신세계까사, 산타에게 휴식 선물하는 AI 홀리데이 영상 공개", "수집 일자: 2026-12-19 (아침 · SHINSEGAE BRIEF) · 원문 코드 A-261219-EE99A6", "카드를 북마크해 두고 핵심 기사 분석 대상으로 승격할 수 있습니다.", "원문 수신일(2026-12-19) 기준 검증 대기·후속 추적 권장."], "summary2to3": ["[로이슈] 신세계까사, 산타에게 휴식 선물하는 AI 홀리데이 영상 공개", "수집 일자: 2026-12-19 (아침 · SHINSEGAE BRIEF) · 원문 코드 A-261219-EE99A6", "카드를 북마크해 두고 핵심 기사 분석 대상으로 승격할 수 있습니다."], "stakeholders": ["해당 산업 기업", "소비자·이용자", "규제 당국·연구계"], "coreClaim": "[로이슈] 신세계까사, 산타에게 휴식 선물하는 AI 홀리데이 영상 공개", "keyMetrics": ["신세계까사", "AI 마케팅"], "followUpChecks": ["원문 링크에서 최신 정정 여부 확인", "타 매체 공식 수치 교차 대조"], "sourceLogs": [{"briefingKey": "morning", "briefingLabel": "아침 · SHINSEGAE BRIEF", "codeId": "A-261219-EE99A6", "receivedDate": "2026-12-19"}]}, {"id": "a19-m13", "archiveDate": "2026-12-19", "codeId": "B-261219-5224BA", "briefingKey": "morning", "briefingLabel": "아침 · SHINSEGAE BRIEF", "date": "2026-12-19", "category": "거시·경제", "isCore": false, "isCompact": true, "title": "러 중앙은행, 기준금리 14% 동결…물가 불안에 인상 가능성 시사", "subtitle": "뉴시스 · B-261219-5224BA", "tags": ["기준금리", "러시아"], "factBadges": [{"label": "FACT", "text": "Gmail 브리핑(아침 · SHINSEGAE BRIEF, 2026-12-19)에 수록된 실제 기사입니다. 출처: 뉴시스 (2026-12-19), 식별자: B-261219-5224BA."}, {"label": "UNCERTAIN", "text": "상세 본문 분석(5W1H·STAR·반론)은 원문 확인 또는 Phase 2 자동 요약 연동 후 확장됩니다."}], "summary3": ["[뉴시스] 러 중앙은행, 기준금리 14% 동결…물가 불안에 인상 가능성 시사", "수집 일자: 2026-12-19 (아침 · SHINSEGAE BRIEF) · 원문 코드 B-261219-5224BA", "카드를 북마크해 두고 핵심 기사 분석 대상으로 승격할 수 있습니다."], "w5h1": {"who": "보도 매체: 뉴시스", "when": "2026-12-19", "where": "Gmail 브리핑 아카이브", "what": "러 중앙은행, 기준금리 14% 동결…물가 불안에 인상 가능성 시사", "why": "거시·경제 영역의 주요 동향으로 브리핑에 선정됨", "how": "메일 원문 식별자 B-261219-5224BA 기준 수록"}, "star": {"applicable": false, "note": "해당 없음 — 원문 헤드라인 기반 아카이브 항목입니다. 원문 열람 후 STAR 사례로 확장하세요."}, "counterargument": "아카이브 요약 항목이므로 원문 보도 시각과 이해관계자별 반론을 함께 대조하는 것을 권장합니다.", "takeawayPrep": "지원 직무와 연결되는 거시·경제 최신 동향 키워드(\"기준금리\")로 면접 답변 소재를 메모해 두세요.", "takeawayWork": "거시·경제 영역의 변화 신호로 기록하고, 팀의 의사결정·리스크 점검 체크리스트와 연결해 보세요.", "sources": [{"title": "뉴시스 (2026-12-19) · 메일 아카이브 B-261219-5224BA", "url": ""}], "linkedExprIds": [], "tier": "compressed", "score": 78, "priority": "MEDIUM", "author": "확인 불가 (기사 원문/매체 기준)", "url": "", "sourceDisplay": "뉴시스 (2026-12-19) · 메일 아카이브 B-261219-5224BA", "receivedDate": "2026-12-19", "categoryTag": "PART19 · 거시·경제", "summary4": ["[뉴시스] 러 중앙은행, 기준금리 14% 동결…물가 불안에 인상 가능성 시사", "수집 일자: 2026-12-19 (아침 · SHINSEGAE BRIEF) · 원문 코드 B-261219-5224BA", "카드를 북마크해 두고 핵심 기사 분석 대상으로 승격할 수 있습니다.", "원문 수신일(2026-12-19) 기준 검증 대기·후속 추적 권장."], "summary2to3": ["[뉴시스] 러 중앙은행, 기준금리 14% 동결…물가 불안에 인상 가능성 시사", "수집 일자: 2026-12-19 (아침 · SHINSEGAE BRIEF) · 원문 코드 B-261219-5224BA", "카드를 북마크해 두고 핵심 기사 분석 대상으로 승격할 수 있습니다."], "stakeholders": ["해당 산업 기업", "소비자·이용자", "규제 당국·연구계"], "coreClaim": "[뉴시스] 러 중앙은행, 기준금리 14% 동결…물가 불안에 인상 가능성 시사", "keyMetrics": ["기준금리", "러시아"], "followUpChecks": ["원문 링크에서 최신 정정 여부 확인", "타 매체 공식 수치 교차 대조"], "sourceLogs": [{"briefingKey": "morning", "briefingLabel": "아침 · SHINSEGAE BRIEF", "codeId": "B-261219-5224BA", "receivedDate": "2026-12-19"}]}, {"id": "a19-m14", "archiveDate": "2026-12-19", "codeId": "B-261219-6EF275", "briefingKey": "morning", "briefingLabel": "아침 · SHINSEGAE BRIEF", "date": "2026-12-19", "category": "거시·경제", "isCore": false, "isCompact": true, "title": "뉴욕 연은 총재 \"AI發 수요 충격…통화정책 약간 더 제약적이어야\"", "subtitle": "연합인포맥스 · B-261219-6EF275", "tags": ["연준", "AI 수요"], "factBadges": [{"label": "FACT", "text": "Gmail 브리핑(아침 · SHINSEGAE BRIEF, 2026-12-19)에 수록된 실제 기사입니다. 출처: 연합인포맥스 (2026-12-19), 식별자: B-261219-6EF275."}, {"label": "UNCERTAIN", "text": "상세 본문 분석(5W1H·STAR·반론)은 원문 확인 또는 Phase 2 자동 요약 연동 후 확장됩니다."}], "summary3": ["[연합인포맥스] 뉴욕 연은 총재 \"AI發 수요 충격…통화정책 약간 더 제약적이어야\"", "수집 일자: 2026-12-19 (아침 · SHINSEGAE BRIEF) · 원문 코드 B-261219-6EF275", "카드를 북마크해 두고 핵심 기사 분석 대상으로 승격할 수 있습니다."], "w5h1": {"who": "보도 매체: 연합인포맥스", "when": "2026-12-19", "where": "Gmail 브리핑 아카이브", "what": "뉴욕 연은 총재 \"AI發 수요 충격…통화정책 약간 더 제약적이어야\"", "why": "거시·경제 영역의 주요 동향으로 브리핑에 선정됨", "how": "메일 원문 식별자 B-261219-6EF275 기준 수록"}, "star": {"applicable": false, "note": "해당 없음 — 원문 헤드라인 기반 아카이브 항목입니다. 원문 열람 후 STAR 사례로 확장하세요."}, "counterargument": "아카이브 요약 항목이므로 원문 보도 시각과 이해관계자별 반론을 함께 대조하는 것을 권장합니다.", "takeawayPrep": "지원 직무와 연결되는 거시·경제 최신 동향 키워드(\"연준\")로 면접 답변 소재를 메모해 두세요.", "takeawayWork": "거시·경제 영역의 변화 신호로 기록하고, 팀의 의사결정·리스크 점검 체크리스트와 연결해 보세요.", "sources": [{"title": "연합인포맥스 (2026-12-19) · 메일 아카이브 B-261219-6EF275", "url": ""}], "linkedExprIds": [], "tier": "compressed", "score": 78, "priority": "MEDIUM", "author": "확인 불가 (기사 원문/매체 기준)", "url": "", "sourceDisplay": "연합인포맥스 (2026-12-19) · 메일 아카이브 B-261219-6EF275", "receivedDate": "2026-12-19", "categoryTag": "PART19 · 거시·경제", "summary4": ["[연합인포맥스] 뉴욕 연은 총재 \"AI發 수요 충격…통화정책 약간 더 제약적이어야\"", "수집 일자: 2026-12-19 (아침 · SHINSEGAE BRIEF) · 원문 코드 B-261219-6EF275", "카드를 북마크해 두고 핵심 기사 분석 대상으로 승격할 수 있습니다.", "원문 수신일(2026-12-19) 기준 검증 대기·후속 추적 권장."], "summary2to3": ["[연합인포맥스] 뉴욕 연은 총재 \"AI發 수요 충격…통화정책 약간 더 제약적이어야\"", "수집 일자: 2026-12-19 (아침 · SHINSEGAE BRIEF) · 원문 코드 B-261219-6EF275", "카드를 북마크해 두고 핵심 기사 분석 대상으로 승격할 수 있습니다."], "stakeholders": ["해당 산업 기업", "소비자·이용자", "규제 당국·연구계"], "coreClaim": "[연합인포맥스] 뉴욕 연은 총재 \"AI發 수요 충격…통화정책 약간 더 제약적이어야\"", "keyMetrics": ["연준", "AI 수요"], "followUpChecks": ["원문 링크에서 최신 정정 여부 확인", "타 매체 공식 수치 교차 대조"], "sourceLogs": [{"briefingKey": "morning", "briefingLabel": "아침 · SHINSEGAE BRIEF", "codeId": "B-261219-6EF275", "receivedDate": "2026-12-19"}]}, {"id": "a19-m18", "archiveDate": "2026-12-19", "codeId": "G-261219-3B545C", "briefingKey": "morning", "briefingLabel": "아침 · SHINSEGAE BRIEF", "date": "2026-12-19", "category": "산업·반도체", "isCore": false, "isCompact": true, "title": "앰코 송도 테스트동 준공, 광주와 AI 반도체 후공정 연계", "subtitle": "elec4 · G-261219-3B545C", "tags": ["AI 반도체", "후공정"], "factBadges": [{"label": "FACT", "text": "Gmail 브리핑(아침 · SHINSEGAE BRIEF, 2026-12-19)에 수록된 실제 기사입니다. 출처: elec4 (2026-12-19), 식별자: G-261219-3B545C."}, {"label": "UNCERTAIN", "text": "상세 본문 분석(5W1H·STAR·반론)은 원문 확인 또는 Phase 2 자동 요약 연동 후 확장됩니다."}], "summary3": ["[elec4] 앰코 송도 테스트동 준공, 광주와 AI 반도체 후공정 연계", "수집 일자: 2026-12-19 (아침 · SHINSEGAE BRIEF) · 원문 코드 G-261219-3B545C", "카드를 북마크해 두고 핵심 기사 분석 대상으로 승격할 수 있습니다."], "w5h1": {"who": "보도 매체: elec4", "when": "2026-12-19", "where": "Gmail 브리핑 아카이브", "what": "앰코 송도 테스트동 준공, 광주와 AI 반도체 후공정 연계", "why": "산업·반도체 영역의 주요 동향으로 브리핑에 선정됨", "how": "메일 원문 식별자 G-261219-3B545C 기준 수록"}, "star": {"applicable": false, "note": "해당 없음 — 원문 헤드라인 기반 아카이브 항목입니다. 원문 열람 후 STAR 사례로 확장하세요."}, "counterargument": "아카이브 요약 항목이므로 원문 보도 시각과 이해관계자별 반론을 함께 대조하는 것을 권장합니다.", "takeawayPrep": "지원 직무와 연결되는 산업·반도체 최신 동향 키워드(\"AI 반도체\")로 면접 답변 소재를 메모해 두세요.", "takeawayWork": "산업·반도체 영역의 변화 신호로 기록하고, 팀의 의사결정·리스크 점검 체크리스트와 연결해 보세요.", "sources": [{"title": "elec4 (2026-12-19) · 메일 아카이브 G-261219-3B545C", "url": ""}], "linkedExprIds": [], "tier": "compressed", "score": 78, "priority": "MEDIUM", "author": "확인 불가 (기사 원문/매체 기준)", "url": "", "sourceDisplay": "elec4 (2026-12-19) · 메일 아카이브 G-261219-3B545C", "receivedDate": "2026-12-19", "categoryTag": "PART19 · 산업·반도체", "summary4": ["[elec4] 앰코 송도 테스트동 준공, 광주와 AI 반도체 후공정 연계", "수집 일자: 2026-12-19 (아침 · SHINSEGAE BRIEF) · 원문 코드 G-261219-3B545C", "카드를 북마크해 두고 핵심 기사 분석 대상으로 승격할 수 있습니다.", "원문 수신일(2026-12-19) 기준 검증 대기·후속 추적 권장."], "summary2to3": ["[elec4] 앰코 송도 테스트동 준공, 광주와 AI 반도체 후공정 연계", "수집 일자: 2026-12-19 (아침 · SHINSEGAE BRIEF) · 원문 코드 G-261219-3B545C", "카드를 북마크해 두고 핵심 기사 분석 대상으로 승격할 수 있습니다."], "stakeholders": ["해당 산업 기업", "소비자·이용자", "규제 당국·연구계"], "coreClaim": "[elec4] 앰코 송도 테스트동 준공, 광주와 AI 반도체 후공정 연계", "keyMetrics": ["AI 반도체", "후공정"], "followUpChecks": ["원문 링크에서 최신 정정 여부 확인", "타 매체 공식 수치 교차 대조"], "sourceLogs": [{"briefingKey": "morning", "briefingLabel": "아침 · SHINSEGAE BRIEF", "codeId": "G-261219-3B545C", "receivedDate": "2026-12-19"}]}, {"id": "a19-s2", "archiveDate": "2026-12-19", "codeId": "SAT-261219-936AC6", "briefingKey": "sat", "briefingLabel": "토요일 · INDUSTRY, TECH & EDU", "date": "2026-12-18", "category": "산업·반도체", "isCore": false, "isCompact": true, "title": "여수국가산단, 반도체·AI 데이터센터·신재생에너지로 대전환", "subtitle": "연합뉴스 · SAT-261219-936AC6", "tags": ["AI 데이터센터", "지역산업"], "factBadges": [{"label": "FACT", "text": "Gmail 브리핑(토요일 · INDUSTRY, TECH & EDU, 2026-12-19)에 수록된 실제 기사입니다. 출처: 연합뉴스 (2026-12-18), 식별자: SAT-261219-936AC6."}, {"label": "UNCERTAIN", "text": "상세 본문 분석(5W1H·STAR·반론)은 원문 확인 또는 Phase 2 자동 요약 연동 후 확장됩니다."}], "summary3": ["[연합뉴스] 여수국가산단, 반도체·AI 데이터센터·신재생에너지로 대전환", "수집 일자: 2026-12-19 (토요일 · INDUSTRY, TECH & EDU) · 원문 코드 SAT-261219-936AC6", "카드를 북마크해 두고 핵심 기사 분석 대상으로 승격할 수 있습니다."], "w5h1": {"who": "보도 매체: 연합뉴스", "when": "2026-12-18", "where": "Gmail 브리핑 아카이브", "what": "여수국가산단, 반도체·AI 데이터센터·신재생에너지로 대전환", "why": "산업·반도체 영역의 주요 동향으로 브리핑에 선정됨", "how": "메일 원문 식별자 SAT-261219-936AC6 기준 수록"}, "star": {"applicable": false, "note": "해당 없음 — 원문 헤드라인 기반 아카이브 항목입니다. 원문 열람 후 STAR 사례로 확장하세요."}, "counterargument": "아카이브 요약 항목이므로 원문 보도 시각과 이해관계자별 반론을 함께 대조하는 것을 권장합니다.", "takeawayPrep": "지원 직무와 연결되는 산업·반도체 최신 동향 키워드(\"AI 데이터센터\")로 면접 답변 소재를 메모해 두세요.", "takeawayWork": "산업·반도체 영역의 변화 신호로 기록하고, 팀의 의사결정·리스크 점검 체크리스트와 연결해 보세요.", "sources": [{"title": "연합뉴스 (2026-12-18) · 메일 아카이브 SAT-261219-936AC6", "url": ""}], "linkedExprIds": [], "tier": "compressed", "score": 78, "priority": "MEDIUM", "author": "확인 불가 (기사 원문/매체 기준)", "url": "", "sourceDisplay": "연합뉴스 (2026-12-18) · 메일 아카이브 SAT-261219-936AC6", "receivedDate": "2026-12-19", "categoryTag": "PART19 · 산업·반도체", "summary4": ["[연합뉴스] 여수국가산단, 반도체·AI 데이터센터·신재생에너지로 대전환", "수집 일자: 2026-12-19 (토요일 · INDUSTRY, TECH & EDU) · 원문 코드 SAT-261219-936AC6", "카드를 북마크해 두고 핵심 기사 분석 대상으로 승격할 수 있습니다.", "원문 수신일(2026-12-19) 기준 검증 대기·후속 추적 권장."], "summary2to3": ["[연합뉴스] 여수국가산단, 반도체·AI 데이터센터·신재생에너지로 대전환", "수집 일자: 2026-12-19 (토요일 · INDUSTRY, TECH & EDU) · 원문 코드 SAT-261219-936AC6", "카드를 북마크해 두고 핵심 기사 분석 대상으로 승격할 수 있습니다."], "stakeholders": ["해당 산업 기업", "소비자·이용자", "규제 당국·연구계"], "coreClaim": "[연합뉴스] 여수국가산단, 반도체·AI 데이터센터·신재생에너지로 대전환", "keyMetrics": ["AI 데이터센터", "지역산업"], "followUpChecks": ["원문 링크에서 최신 정정 여부 확인", "타 매체 공식 수치 교차 대조"], "sourceLogs": [{"briefingKey": "sat", "briefingLabel": "토요일 · INDUSTRY, TECH & EDU", "codeId": "SAT-261219-936AC6", "receivedDate": "2026-12-19"}]}, {"id": "a19-s3", "archiveDate": "2026-12-19", "codeId": "SAT-261219-271085", "briefingKey": "sat", "briefingLabel": "토요일 · INDUSTRY, TECH & EDU", "date": "2026-12-18", "category": "산업·반도체", "isCore": false, "isCompact": true, "title": "당진 송산2일반산단에 100MW급 1호 AI 데이터센터 첫 삽", "subtitle": "연합뉴스TV · SAT-261219-271085", "tags": ["AI 인프라", "당진"], "factBadges": [{"label": "FACT", "text": "Gmail 브리핑(토요일 · INDUSTRY, TECH & EDU, 2026-12-19)에 수록된 실제 기사입니다. 출처: 연합뉴스TV (2026-12-18), 식별자: SAT-261219-271085."}, {"label": "UNCERTAIN", "text": "상세 본문 분석(5W1H·STAR·반론)은 원문 확인 또는 Phase 2 자동 요약 연동 후 확장됩니다."}], "summary3": ["[연합뉴스TV] 당진 송산2일반산단에 100MW급 1호 AI 데이터센터 첫 삽", "수집 일자: 2026-12-19 (토요일 · INDUSTRY, TECH & EDU) · 원문 코드 SAT-261219-271085", "카드를 북마크해 두고 핵심 기사 분석 대상으로 승격할 수 있습니다."], "w5h1": {"who": "보도 매체: 연합뉴스TV", "when": "2026-12-18", "where": "Gmail 브리핑 아카이브", "what": "당진 송산2일반산단에 100MW급 1호 AI 데이터센터 첫 삽", "why": "산업·반도체 영역의 주요 동향으로 브리핑에 선정됨", "how": "메일 원문 식별자 SAT-261219-271085 기준 수록"}, "star": {"applicable": false, "note": "해당 없음 — 원문 헤드라인 기반 아카이브 항목입니다. 원문 열람 후 STAR 사례로 확장하세요."}, "counterargument": "아카이브 요약 항목이므로 원문 보도 시각과 이해관계자별 반론을 함께 대조하는 것을 권장합니다.", "takeawayPrep": "지원 직무와 연결되는 산업·반도체 최신 동향 키워드(\"AI 인프라\")로 면접 답변 소재를 메모해 두세요.", "takeawayWork": "산업·반도체 영역의 변화 신호로 기록하고, 팀의 의사결정·리스크 점검 체크리스트와 연결해 보세요.", "sources": [{"title": "연합뉴스TV (2026-12-18) · 메일 아카이브 SAT-261219-271085", "url": ""}], "linkedExprIds": [], "tier": "compressed", "score": 78, "priority": "MEDIUM", "author": "확인 불가 (기사 원문/매체 기준)", "url": "", "sourceDisplay": "연합뉴스TV (2026-12-18) · 메일 아카이브 SAT-261219-271085", "receivedDate": "2026-12-19", "categoryTag": "PART19 · 산업·반도체", "summary4": ["[연합뉴스TV] 당진 송산2일반산단에 100MW급 1호 AI 데이터센터 첫 삽", "수집 일자: 2026-12-19 (토요일 · INDUSTRY, TECH & EDU) · 원문 코드 SAT-261219-271085", "카드를 북마크해 두고 핵심 기사 분석 대상으로 승격할 수 있습니다.", "원문 수신일(2026-12-19) 기준 검증 대기·후속 추적 권장."], "summary2to3": ["[연합뉴스TV] 당진 송산2일반산단에 100MW급 1호 AI 데이터센터 첫 삽", "수집 일자: 2026-12-19 (토요일 · INDUSTRY, TECH & EDU) · 원문 코드 SAT-261219-271085", "카드를 북마크해 두고 핵심 기사 분석 대상으로 승격할 수 있습니다."], "stakeholders": ["해당 산업 기업", "소비자·이용자", "규제 당국·연구계"], "coreClaim": "[연합뉴스TV] 당진 송산2일반산단에 100MW급 1호 AI 데이터센터 첫 삽", "keyMetrics": ["AI 인프라", "당진"], "followUpChecks": ["원문 링크에서 최신 정정 여부 확인", "타 매체 공식 수치 교차 대조"], "sourceLogs": [{"briefingKey": "sat", "briefingLabel": "토요일 · INDUSTRY, TECH & EDU", "codeId": "SAT-261219-271085", "receivedDate": "2026-12-19"}]}, {"id": "a19-s4", "archiveDate": "2026-12-19", "codeId": "SAT-261219-593091", "briefingKey": "sat", "briefingLabel": "토요일 · INDUSTRY, TECH & EDU", "date": "2026-12-19", "category": "산업·반도체", "isCore": false, "isCompact": true, "title": "로보틱스 프리미엄 사라진 현대차그룹… \"상반기 방어, 하반기 피지컬 AI 공략\"", "subtitle": "한국경제 · SAT-261219-593091", "tags": ["현대차", "피지컬AI"], "factBadges": [{"label": "FACT", "text": "Gmail 브리핑(토요일 · INDUSTRY, TECH & EDU, 2026-12-19)에 수록된 실제 기사입니다. 출처: 한국경제 (2026-12-19), 식별자: SAT-261219-593091."}, {"label": "UNCERTAIN", "text": "상세 본문 분석(5W1H·STAR·반론)은 원문 확인 또는 Phase 2 자동 요약 연동 후 확장됩니다."}], "summary3": ["[한국경제] 로보틱스 프리미엄 사라진 현대차그룹… \"상반기 방어, 하반기 피지컬 AI 공략\"", "수집 일자: 2026-12-19 (토요일 · INDUSTRY, TECH & EDU) · 원문 코드 SAT-261219-593091", "카드를 북마크해 두고 핵심 기사 분석 대상으로 승격할 수 있습니다."], "w5h1": {"who": "보도 매체: 한국경제", "when": "2026-12-19", "where": "Gmail 브리핑 아카이브", "what": "로보틱스 프리미엄 사라진 현대차그룹… \"상반기 방어, 하반기 피지컬 AI 공략\"", "why": "산업·반도체 영역의 주요 동향으로 브리핑에 선정됨", "how": "메일 원문 식별자 SAT-261219-593091 기준 수록"}, "star": {"applicable": false, "note": "해당 없음 — 원문 헤드라인 기반 아카이브 항목입니다. 원문 열람 후 STAR 사례로 확장하세요."}, "counterargument": "아카이브 요약 항목이므로 원문 보도 시각과 이해관계자별 반론을 함께 대조하는 것을 권장합니다.", "takeawayPrep": "지원 직무와 연결되는 산업·반도체 최신 동향 키워드(\"현대차\")로 면접 답변 소재를 메모해 두세요.", "takeawayWork": "산업·반도체 영역의 변화 신호로 기록하고, 팀의 의사결정·리스크 점검 체크리스트와 연결해 보세요.", "sources": [{"title": "한국경제 (2026-12-19) · 메일 아카이브 SAT-261219-593091", "url": ""}], "linkedExprIds": [], "tier": "compressed", "score": 78, "priority": "MEDIUM", "author": "확인 불가 (기사 원문/매체 기준)", "url": "", "sourceDisplay": "한국경제 (2026-12-19) · 메일 아카이브 SAT-261219-593091", "receivedDate": "2026-12-19", "categoryTag": "PART19 · 산업·반도체", "summary4": ["[한국경제] 로보틱스 프리미엄 사라진 현대차그룹… \"상반기 방어, 하반기 피지컬 AI 공략\"", "수집 일자: 2026-12-19 (토요일 · INDUSTRY, TECH & EDU) · 원문 코드 SAT-261219-593091", "카드를 북마크해 두고 핵심 기사 분석 대상으로 승격할 수 있습니다.", "원문 수신일(2026-12-19) 기준 검증 대기·후속 추적 권장."], "summary2to3": ["[한국경제] 로보틱스 프리미엄 사라진 현대차그룹… \"상반기 방어, 하반기 피지컬 AI 공략\"", "수집 일자: 2026-12-19 (토요일 · INDUSTRY, TECH & EDU) · 원문 코드 SAT-261219-593091", "카드를 북마크해 두고 핵심 기사 분석 대상으로 승격할 수 있습니다."], "stakeholders": ["해당 산업 기업", "소비자·이용자", "규제 당국·연구계"], "coreClaim": "[한국경제] 로보틱스 프리미엄 사라진 현대차그룹… \"상반기 방어, 하반기 피지컬 AI 공략\"", "keyMetrics": ["현대차", "피지컬AI"], "followUpChecks": ["원문 링크에서 최신 정정 여부 확인", "타 매체 공식 수치 교차 대조"], "sourceLogs": [{"briefingKey": "sat", "briefingLabel": "토요일 · INDUSTRY, TECH & EDU", "codeId": "SAT-261219-593091", "receivedDate": "2026-12-19"}]}, {"id": "a19-m2", "archiveDate": "2026-12-19", "codeId": "GLOBAL-261219-92B3D2", "briefingKey": "morning", "briefingLabel": "아침 · SHINSEGAE BRIEF", "date": "2026-12-19", "category": "국제·안보", "isCore": false, "isCompact": true, "title": "Trump administration blacklists Megaspeed unit", "subtitle": "Reuters · GLOBAL-261219-92B3D2", "tags": ["무역제재", "미국"], "factBadges": [{"label": "FACT", "text": "Gmail 브리핑(아침 · SHINSEGAE BRIEF, 2026-12-19)에 수록된 실제 기사입니다. 출처: Reuters (2026-12-19), 식별자: GLOBAL-261219-92B3D2."}, {"label": "UNCERTAIN", "text": "상세 본문 분석(5W1H·STAR·반론)은 원문 확인 또는 Phase 2 자동 요약 연동 후 확장됩니다."}], "summary3": ["[Reuters] Trump administration blacklists Megaspeed unit", "수집 일자: 2026-12-19 (아침 · SHINSEGAE BRIEF) · 원문 코드 GLOBAL-261219-92B3D2", "카드를 북마크해 두고 핵심 기사 분석 대상으로 승격할 수 있습니다."], "w5h1": {"who": "보도 매체: Reuters", "when": "2026-12-19", "where": "Gmail 브리핑 아카이브", "what": "Trump administration blacklists Megaspeed unit", "why": "국제·안보 영역의 주요 동향으로 브리핑에 선정됨", "how": "메일 원문 식별자 GLOBAL-261219-92B3D2 기준 수록"}, "star": {"applicable": false, "note": "해당 없음 — 원문 헤드라인 기반 아카이브 항목입니다. 원문 열람 후 STAR 사례로 확장하세요."}, "counterargument": "아카이브 요약 항목이므로 원문 보도 시각과 이해관계자별 반론을 함께 대조하는 것을 권장합니다.", "takeawayPrep": "지원 직무와 연결되는 국제·안보 최신 동향 키워드(\"무역제재\")로 면접 답변 소재를 메모해 두세요.", "takeawayWork": "국제·안보 영역의 변화 신호로 기록하고, 팀의 의사결정·리스크 점검 체크리스트와 연결해 보세요.", "sources": [{"title": "Reuters (2026-12-19) · 메일 아카이브 GLOBAL-261219-92B3D2", "url": ""}], "linkedExprIds": [], "tier": "compressed", "score": 76, "priority": "MEDIUM", "author": "확인 불가 (기사 원문/매체 기준)", "url": "", "sourceDisplay": "Reuters (2026-12-19) · 메일 아카이브 GLOBAL-261219-92B3D2", "receivedDate": "2026-12-19", "categoryTag": "PART19 · 국제·안보", "summary4": ["[Reuters] Trump administration blacklists Megaspeed unit", "수집 일자: 2026-12-19 (아침 · SHINSEGAE BRIEF) · 원문 코드 GLOBAL-261219-92B3D2", "카드를 북마크해 두고 핵심 기사 분석 대상으로 승격할 수 있습니다.", "원문 수신일(2026-12-19) 기준 검증 대기·후속 추적 권장."], "summary2to3": ["[Reuters] Trump administration blacklists Megaspeed unit", "수집 일자: 2026-12-19 (아침 · SHINSEGAE BRIEF) · 원문 코드 GLOBAL-261219-92B3D2", "카드를 북마크해 두고 핵심 기사 분석 대상으로 승격할 수 있습니다."], "stakeholders": ["해당 산업 기업", "소비자·이용자", "규제 당국·연구계"], "coreClaim": "[Reuters] Trump administration blacklists Megaspeed unit", "keyMetrics": ["무역제재", "미국"], "followUpChecks": ["원문 링크에서 최신 정정 여부 확인", "타 매체 공식 수치 교차 대조"], "sourceLogs": [{"briefingKey": "morning", "briefingLabel": "아침 · SHINSEGAE BRIEF", "codeId": "GLOBAL-261219-92B3D2", "receivedDate": "2026-12-19"}]}, {"id": "a19-l1", "archiveDate": "2026-12-19", "codeId": "LG-261219-C963DB", "briefingKey": "lunch", "briefingLabel": "점심 · LUNCH EXPLORE 2.0", "date": "2026-12-18", "category": "과학·교양", "isCore": false, "isCompact": true, "title": "Do digestifs help digestion?", "subtitle": "The Economist · LG-261219-C963DB", "tags": ["건강상식", "교양"], "factBadges": [{"label": "FACT", "text": "Gmail 브리핑(점심 · LUNCH EXPLORE 2.0, 2026-12-19)에 수록된 실제 기사입니다. 출처: The Economist (2026-12-18), 식별자: LG-261219-C963DB."}, {"label": "UNCERTAIN", "text": "상세 본문 분석(5W1H·STAR·반론)은 원문 확인 또는 Phase 2 자동 요약 연동 후 확장됩니다."}], "summary3": ["[The Economist] Do digestifs help digestion?", "수집 일자: 2026-12-19 (점심 · LUNCH EXPLORE 2.0) · 원문 코드 LG-261219-C963DB", "카드를 북마크해 두고 핵심 기사 분석 대상으로 승격할 수 있습니다."], "w5h1": {"who": "보도 매체: The Economist", "when": "2026-12-18", "where": "Gmail 브리핑 아카이브", "what": "Do digestifs help digestion?", "why": "과학·교양 영역의 주요 동향으로 브리핑에 선정됨", "how": "메일 원문 식별자 LG-261219-C963DB 기준 수록"}, "star": {"applicable": false, "note": "해당 없음 — 원문 헤드라인 기반 아카이브 항목입니다. 원문 열람 후 STAR 사례로 확장하세요."}, "counterargument": "아카이브 요약 항목이므로 원문 보도 시각과 이해관계자별 반론을 함께 대조하는 것을 권장합니다.", "takeawayPrep": "지원 직무와 연결되는 과학·교양 최신 동향 키워드(\"건강상식\")로 면접 답변 소재를 메모해 두세요.", "takeawayWork": "과학·교양 영역의 변화 신호로 기록하고, 팀의 의사결정·리스크 점검 체크리스트와 연결해 보세요.", "sources": [{"title": "The Economist (2026-12-18)", "url": "https://www.economist.com/science-and-technology/2026/12/18/do-digestifs-help-digestion"}], "linkedExprIds": [], "tier": "compressed", "score": 76, "priority": "MEDIUM", "author": "확인 불가 (기사 원문/매체 기준)", "url": "https://www.economist.com/science-and-technology/2026/12/18/do-digestifs-help-digestion", "sourceDisplay": "The Economist (2026-12-18)", "receivedDate": "2026-12-19", "categoryTag": "PART19 · 과학·교양", "summary4": ["[The Economist] Do digestifs help digestion?", "수집 일자: 2026-12-19 (점심 · LUNCH EXPLORE 2.0) · 원문 코드 LG-261219-C963DB", "카드를 북마크해 두고 핵심 기사 분석 대상으로 승격할 수 있습니다.", "원문 수신일(2026-12-19) 기준 검증 대기·후속 추적 권장."], "summary2to3": ["[The Economist] Do digestifs help digestion?", "수집 일자: 2026-12-19 (점심 · LUNCH EXPLORE 2.0) · 원문 코드 LG-261219-C963DB", "카드를 북마크해 두고 핵심 기사 분석 대상으로 승격할 수 있습니다."], "stakeholders": ["해당 산업 기업", "소비자·이용자", "규제 당국·연구계"], "coreClaim": "[The Economist] Do digestifs help digestion?", "keyMetrics": ["건강상식", "교양"], "followUpChecks": ["원문 링크에서 최신 정정 여부 확인", "타 매체 공식 수치 교차 대조"], "sourceLogs": [{"briefingKey": "lunch", "briefingLabel": "점심 · LUNCH EXPLORE 2.0", "codeId": "LG-261219-C963DB", "receivedDate": "2026-12-19"}]}, {"id": "a19-l2", "archiveDate": "2026-12-19", "codeId": "LG-261219-84C1AC", "briefingKey": "lunch", "briefingLabel": "점심 · LUNCH EXPLORE 2.0", "date": "2026-12-15", "category": "국제·안보", "isCore": false, "isCompact": true, "title": "The War Room newsletter: Songs of war", "subtitle": "The Economist · LG-261219-84C1AC", "tags": ["국제", "문화"], "factBadges": [{"label": "FACT", "text": "Gmail 브리핑(점심 · LUNCH EXPLORE 2.0, 2026-12-19)에 수록된 실제 기사입니다. 출처: The Economist (2026-12-15), 식별자: LG-261219-84C1AC."}, {"label": "UNCERTAIN", "text": "상세 본문 분석(5W1H·STAR·반론)은 원문 확인 또는 Phase 2 자동 요약 연동 후 확장됩니다."}], "summary3": ["[The Economist] The War Room newsletter: Songs of war", "수집 일자: 2026-12-19 (점심 · LUNCH EXPLORE 2.0) · 원문 코드 LG-261219-84C1AC", "카드를 북마크해 두고 핵심 기사 분석 대상으로 승격할 수 있습니다."], "w5h1": {"who": "보도 매체: The Economist", "when": "2026-12-15", "where": "Gmail 브리핑 아카이브", "what": "The War Room newsletter: Songs of war", "why": "국제·안보 영역의 주요 동향으로 브리핑에 선정됨", "how": "메일 원문 식별자 LG-261219-84C1AC 기준 수록"}, "star": {"applicable": false, "note": "해당 없음 — 원문 헤드라인 기반 아카이브 항목입니다. 원문 열람 후 STAR 사례로 확장하세요."}, "counterargument": "아카이브 요약 항목이므로 원문 보도 시각과 이해관계자별 반론을 함께 대조하는 것을 권장합니다.", "takeawayPrep": "지원 직무와 연결되는 국제·안보 최신 동향 키워드(\"국제\")로 면접 답변 소재를 메모해 두세요.", "takeawayWork": "국제·안보 영역의 변화 신호로 기록하고, 팀의 의사결정·리스크 점검 체크리스트와 연결해 보세요.", "sources": [{"title": "The Economist (2026-12-15)", "url": "https://www.economist.com/international/2026/12/14/the-war-room-newsletter-songs-of-war"}], "linkedExprIds": [], "tier": "compressed", "score": 76, "priority": "MEDIUM", "author": "확인 불가 (기사 원문/매체 기준)", "url": "https://www.economist.com/international/2026/12/14/the-war-room-newsletter-songs-of-war", "sourceDisplay": "The Economist (2026-12-15)", "receivedDate": "2026-12-19", "categoryTag": "PART19 · 국제·안보", "summary4": ["[The Economist] The War Room newsletter: Songs of war", "수집 일자: 2026-12-19 (점심 · LUNCH EXPLORE 2.0) · 원문 코드 LG-261219-84C1AC", "카드를 북마크해 두고 핵심 기사 분석 대상으로 승격할 수 있습니다.", "원문 수신일(2026-12-19) 기준 검증 대기·후속 추적 권장."], "summary2to3": ["[The Economist] The War Room newsletter: Songs of war", "수집 일자: 2026-12-19 (점심 · LUNCH EXPLORE 2.0) · 원문 코드 LG-261219-84C1AC", "카드를 북마크해 두고 핵심 기사 분석 대상으로 승격할 수 있습니다."], "stakeholders": ["해당 산업 기업", "소비자·이용자", "규제 당국·연구계"], "coreClaim": "[The Economist] The War Room newsletter: Songs of war", "keyMetrics": ["국제", "문화"], "followUpChecks": ["원문 링크에서 최신 정정 여부 확인", "타 매체 공식 수치 교차 대조"], "sourceLogs": [{"briefingKey": "lunch", "briefingLabel": "점심 · LUNCH EXPLORE 2.0", "codeId": "LG-261219-84C1AC", "receivedDate": "2026-12-19"}]}, {"id": "a19-l4", "archiveDate": "2026-12-19", "codeId": "LG-261219-0F8511", "briefingKey": "lunch", "briefingLabel": "점심 · LUNCH EXPLORE 2.0", "date": "2026-12-18", "category": "과학·교양", "isCore": false, "isCompact": true, "title": "2026’s Biggest Breakthroughs in Physics", "subtitle": "Quanta Magazine · LG-261219-0F8511", "tags": ["물리학", "2026 결산"], "factBadges": [{"label": "FACT", "text": "Gmail 브리핑(점심 · LUNCH EXPLORE 2.0, 2026-12-19)에 수록된 실제 기사입니다. 출처: Quanta Magazine (2026-12-18), 식별자: LG-261219-0F8511."}, {"label": "UNCERTAIN", "text": "상세 본문 분석(5W1H·STAR·반론)은 원문 확인 또는 Phase 2 자동 요약 연동 후 확장됩니다."}], "summary3": ["[Quanta Magazine] 2026’s Biggest Breakthroughs in Physics", "수집 일자: 2026-12-19 (점심 · LUNCH EXPLORE 2.0) · 원문 코드 LG-261219-0F8511", "카드를 북마크해 두고 핵심 기사 분석 대상으로 승격할 수 있습니다."], "w5h1": {"who": "보도 매체: Quanta Magazine", "when": "2026-12-18", "where": "Gmail 브리핑 아카이브", "what": "2026’s Biggest Breakthroughs in Physics", "why": "과학·교양 영역의 주요 동향으로 브리핑에 선정됨", "how": "메일 원문 식별자 LG-261219-0F8511 기준 수록"}, "star": {"applicable": false, "note": "해당 없음 — 원문 헤드라인 기반 아카이브 항목입니다. 원문 열람 후 STAR 사례로 확장하세요."}, "counterargument": "아카이브 요약 항목이므로 원문 보도 시각과 이해관계자별 반론을 함께 대조하는 것을 권장합니다.", "takeawayPrep": "지원 직무와 연결되는 과학·교양 최신 동향 키워드(\"물리학\")로 면접 답변 소재를 메모해 두세요.", "takeawayWork": "과학·교양 영역의 변화 신호로 기록하고, 팀의 의사결정·리스크 점검 체크리스트와 연결해 보세요.", "sources": [{"title": "Quanta Magazine (2026-12-18) · 메일 아카이브 LG-261219-0F8511", "url": ""}], "linkedExprIds": [], "tier": "compressed", "score": 76, "priority": "MEDIUM", "author": "확인 불가 (기사 원문/매체 기준)", "url": "", "sourceDisplay": "Quanta Magazine (2026-12-18) · 메일 아카이브 LG-261219-0F8511", "receivedDate": "2026-12-19", "categoryTag": "PART19 · 과학·교양", "summary4": ["[Quanta Magazine] 2026’s Biggest Breakthroughs in Physics", "수집 일자: 2026-12-19 (점심 · LUNCH EXPLORE 2.0) · 원문 코드 LG-261219-0F8511", "카드를 북마크해 두고 핵심 기사 분석 대상으로 승격할 수 있습니다.", "원문 수신일(2026-12-19) 기준 검증 대기·후속 추적 권장."], "summary2to3": ["[Quanta Magazine] 2026’s Biggest Breakthroughs in Physics", "수집 일자: 2026-12-19 (점심 · LUNCH EXPLORE 2.0) · 원문 코드 LG-261219-0F8511", "카드를 북마크해 두고 핵심 기사 분석 대상으로 승격할 수 있습니다."], "stakeholders": ["해당 산업 기업", "소비자·이용자", "규제 당국·연구계"], "coreClaim": "[Quanta Magazine] 2026’s Biggest Breakthroughs in Physics", "keyMetrics": ["물리학", "2026 결산"], "followUpChecks": ["원문 링크에서 최신 정정 여부 확인", "타 매체 공식 수치 교차 대조"], "sourceLogs": [{"briefingKey": "lunch", "briefingLabel": "점심 · LUNCH EXPLORE 2.0", "codeId": "LG-261219-0F8511", "receivedDate": "2026-12-19"}]}, {"id": "a19-l5", "archiveDate": "2026-12-19", "codeId": "LG-261219-8A16CC", "briefingKey": "lunch", "briefingLabel": "점심 · LUNCH EXPLORE 2.0", "date": "2026-12-19", "category": "과학·교양", "isCore": false, "isCompact": true, "title": "NASA’s Dragonfly Gears Up to Probe Titan, Element by Element", "subtitle": "NASA Science · LG-261219-8A16CC", "tags": ["우주탐사", "NASA"], "factBadges": [{"label": "FACT", "text": "Gmail 브리핑(점심 · LUNCH EXPLORE 2.0, 2026-12-19)에 수록된 실제 기사입니다. 출처: NASA Science (2026-12-19), 식별자: LG-261219-8A16CC."}, {"label": "UNCERTAIN", "text": "상세 본문 분석(5W1H·STAR·반론)은 원문 확인 또는 Phase 2 자동 요약 연동 후 확장됩니다."}], "summary3": ["[NASA Science] NASA’s Dragonfly Gears Up to Probe Titan, Element by Element", "수집 일자: 2026-12-19 (점심 · LUNCH EXPLORE 2.0) · 원문 코드 LG-261219-8A16CC", "카드를 북마크해 두고 핵심 기사 분석 대상으로 승격할 수 있습니다."], "w5h1": {"who": "보도 매체: NASA Science", "when": "2026-12-19", "where": "Gmail 브리핑 아카이브", "what": "NASA’s Dragonfly Gears Up to Probe Titan, Element by Element", "why": "과학·교양 영역의 주요 동향으로 브리핑에 선정됨", "how": "메일 원문 식별자 LG-261219-8A16CC 기준 수록"}, "star": {"applicable": false, "note": "해당 없음 — 원문 헤드라인 기반 아카이브 항목입니다. 원문 열람 후 STAR 사례로 확장하세요."}, "counterargument": "아카이브 요약 항목이므로 원문 보도 시각과 이해관계자별 반론을 함께 대조하는 것을 권장합니다.", "takeawayPrep": "지원 직무와 연결되는 과학·교양 최신 동향 키워드(\"우주탐사\")로 면접 답변 소재를 메모해 두세요.", "takeawayWork": "과학·교양 영역의 변화 신호로 기록하고, 팀의 의사결정·리스크 점검 체크리스트와 연결해 보세요.", "sources": [{"title": "NASA Science (2026-12-19) · 메일 아카이브 LG-261219-8A16CC", "url": ""}], "linkedExprIds": [], "tier": "compressed", "score": 76, "priority": "MEDIUM", "author": "확인 불가 (기사 원문/매체 기준)", "url": "", "sourceDisplay": "NASA Science (2026-12-19) · 메일 아카이브 LG-261219-8A16CC", "receivedDate": "2026-12-19", "categoryTag": "PART19 · 과학·교양", "summary4": ["[NASA Science] NASA’s Dragonfly Gears Up to Probe Titan, Element by Element", "수집 일자: 2026-12-19 (점심 · LUNCH EXPLORE 2.0) · 원문 코드 LG-261219-8A16CC", "카드를 북마크해 두고 핵심 기사 분석 대상으로 승격할 수 있습니다.", "원문 수신일(2026-12-19) 기준 검증 대기·후속 추적 권장."], "summary2to3": ["[NASA Science] NASA’s Dragonfly Gears Up to Probe Titan, Element by Element", "수집 일자: 2026-12-19 (점심 · LUNCH EXPLORE 2.0) · 원문 코드 LG-261219-8A16CC", "카드를 북마크해 두고 핵심 기사 분석 대상으로 승격할 수 있습니다."], "stakeholders": ["해당 산업 기업", "소비자·이용자", "규제 당국·연구계"], "coreClaim": "[NASA Science] NASA’s Dragonfly Gears Up to Probe Titan, Element by Element", "keyMetrics": ["우주탐사", "NASA"], "followUpChecks": ["원문 링크에서 최신 정정 여부 확인", "타 매체 공식 수치 교차 대조"], "sourceLogs": [{"briefingKey": "lunch", "briefingLabel": "점심 · LUNCH EXPLORE 2.0", "codeId": "LG-261219-8A16CC", "receivedDate": "2026-12-19"}]}, {"id": "a19-m8", "archiveDate": "2026-12-19", "codeId": "A-261219-26038F", "briefingKey": "morning", "briefingLabel": "아침 · SHINSEGAE BRIEF", "date": "2026-12-18", "category": "리테일·비즈니스", "isCore": false, "isCompact": true, "title": "[기획] 이마트24, 수익성 위한 '내실 우선'...매출 반등 관건", "subtitle": "더리브스 · A-261219-26038F", "tags": ["이마트24", "편의점"], "factBadges": [{"label": "FACT", "text": "Gmail 브리핑(아침 · SHINSEGAE BRIEF, 2026-12-19)에 수록된 실제 기사입니다. 출처: 더리브스 (2026-12-18), 식별자: A-261219-26038F."}, {"label": "UNCERTAIN", "text": "상세 본문 분석(5W1H·STAR·반론)은 원문 확인 또는 Phase 2 자동 요약 연동 후 확장됩니다."}], "summary3": ["[더리브스] [기획] 이마트24, 수익성 위한 '내실 우선'...매출 반등 관건", "수집 일자: 2026-12-19 (아침 · SHINSEGAE BRIEF) · 원문 코드 A-261219-26038F", "카드를 북마크해 두고 핵심 기사 분석 대상으로 승격할 수 있습니다."], "w5h1": {"who": "보도 매체: 더리브스", "when": "2026-12-18", "where": "Gmail 브리핑 아카이브", "what": "[기획] 이마트24, 수익성 위한 '내실 우선'...매출 반등 관건", "why": "리테일·비즈니스 영역의 주요 동향으로 브리핑에 선정됨", "how": "메일 원문 식별자 A-261219-26038F 기준 수록"}, "star": {"applicable": false, "note": "해당 없음 — 원문 헤드라인 기반 아카이브 항목입니다. 원문 열람 후 STAR 사례로 확장하세요."}, "counterargument": "아카이브 요약 항목이므로 원문 보도 시각과 이해관계자별 반론을 함께 대조하는 것을 권장합니다.", "takeawayPrep": "지원 직무와 연결되는 리테일·비즈니스 최신 동향 키워드(\"이마트24\")로 면접 답변 소재를 메모해 두세요.", "takeawayWork": "리테일·비즈니스 영역의 변화 신호로 기록하고, 팀의 의사결정·리스크 점검 체크리스트와 연결해 보세요.", "sources": [{"title": "더리브스 (2026-12-18) · 메일 아카이브 A-261219-26038F", "url": ""}], "linkedExprIds": [], "tier": "compressed", "score": 75, "priority": "MEDIUM", "author": "확인 불가 (기사 원문/매체 기준)", "url": "", "sourceDisplay": "더리브스 (2026-12-18) · 메일 아카이브 A-261219-26038F", "receivedDate": "2026-12-19", "categoryTag": "PART19 · 리테일·비즈니스", "summary4": ["[더리브스] [기획] 이마트24, 수익성 위한 '내실 우선'...매출 반등 관건", "수집 일자: 2026-12-19 (아침 · SHINSEGAE BRIEF) · 원문 코드 A-261219-26038F", "카드를 북마크해 두고 핵심 기사 분석 대상으로 승격할 수 있습니다.", "원문 수신일(2026-12-19) 기준 검증 대기·후속 추적 권장."], "summary2to3": ["[더리브스] [기획] 이마트24, 수익성 위한 '내실 우선'...매출 반등 관건", "수집 일자: 2026-12-19 (아침 · SHINSEGAE BRIEF) · 원문 코드 A-261219-26038F", "카드를 북마크해 두고 핵심 기사 분석 대상으로 승격할 수 있습니다."], "stakeholders": ["해당 산업 기업", "소비자·이용자", "규제 당국·연구계"], "coreClaim": "[더리브스] [기획] 이마트24, 수익성 위한 '내실 우선'...매출 반등 관건", "keyMetrics": ["이마트24", "편의점"], "followUpChecks": ["원문 링크에서 최신 정정 여부 확인", "타 매체 공식 수치 교차 대조"], "sourceLogs": [{"briefingKey": "morning", "briefingLabel": "아침 · SHINSEGAE BRIEF", "codeId": "A-261219-26038F", "receivedDate": "2026-12-19"}]}, {"id": "a19-m9", "archiveDate": "2026-12-19", "codeId": "A-261219-96F837", "briefingKey": "morning", "briefingLabel": "아침 · SHINSEGAE BRIEF", "date": "2026-12-18", "category": "리테일·비즈니스", "isCore": false, "isCompact": true, "title": "이마트 와우샵, G마켓·SSG닷컴 입점···초저가 상품 온라인 판로 확대", "subtitle": "폴리뉴스 · A-261219-96F837", "tags": ["이마트", "G마켓", "SSG닷컴"], "factBadges": [{"label": "FACT", "text": "Gmail 브리핑(아침 · SHINSEGAE BRIEF, 2026-12-19)에 수록된 실제 기사입니다. 출처: 폴리뉴스 (2026-12-18), 식별자: A-261219-96F837."}, {"label": "UNCERTAIN", "text": "상세 본문 분석(5W1H·STAR·반론)은 원문 확인 또는 Phase 2 자동 요약 연동 후 확장됩니다."}], "summary3": ["[폴리뉴스] 이마트 와우샵, G마켓·SSG닷컴 입점···초저가 상품 온라인 판로 확대", "수집 일자: 2026-12-19 (아침 · SHINSEGAE BRIEF) · 원문 코드 A-261219-96F837", "카드를 북마크해 두고 핵심 기사 분석 대상으로 승격할 수 있습니다."], "w5h1": {"who": "보도 매체: 폴리뉴스", "when": "2026-12-18", "where": "Gmail 브리핑 아카이브", "what": "이마트 와우샵, G마켓·SSG닷컴 입점···초저가 상품 온라인 판로 확대", "why": "리테일·비즈니스 영역의 주요 동향으로 브리핑에 선정됨", "how": "메일 원문 식별자 A-261219-96F837 기준 수록"}, "star": {"applicable": false, "note": "해당 없음 — 원문 헤드라인 기반 아카이브 항목입니다. 원문 열람 후 STAR 사례로 확장하세요."}, "counterargument": "아카이브 요약 항목이므로 원문 보도 시각과 이해관계자별 반론을 함께 대조하는 것을 권장합니다.", "takeawayPrep": "지원 직무와 연결되는 리테일·비즈니스 최신 동향 키워드(\"이마트\")로 면접 답변 소재를 메모해 두세요.", "takeawayWork": "리테일·비즈니스 영역의 변화 신호로 기록하고, 팀의 의사결정·리스크 점검 체크리스트와 연결해 보세요.", "sources": [{"title": "폴리뉴스 (2026-12-18) · 메일 아카이브 A-261219-96F837", "url": ""}], "linkedExprIds": [], "tier": "compressed", "score": 75, "priority": "MEDIUM", "author": "확인 불가 (기사 원문/매체 기준)", "url": "", "sourceDisplay": "폴리뉴스 (2026-12-18) · 메일 아카이브 A-261219-96F837", "receivedDate": "2026-12-19", "categoryTag": "PART19 · 리테일·비즈니스", "summary4": ["[폴리뉴스] 이마트 와우샵, G마켓·SSG닷컴 입점···초저가 상품 온라인 판로 확대", "수집 일자: 2026-12-19 (아침 · SHINSEGAE BRIEF) · 원문 코드 A-261219-96F837", "카드를 북마크해 두고 핵심 기사 분석 대상으로 승격할 수 있습니다.", "원문 수신일(2026-12-19) 기준 검증 대기·후속 추적 권장."], "summary2to3": ["[폴리뉴스] 이마트 와우샵, G마켓·SSG닷컴 입점···초저가 상품 온라인 판로 확대", "수집 일자: 2026-12-19 (아침 · SHINSEGAE BRIEF) · 원문 코드 A-261219-96F837", "카드를 북마크해 두고 핵심 기사 분석 대상으로 승격할 수 있습니다."], "stakeholders": ["해당 산업 기업", "소비자·이용자", "규제 당국·연구계"], "coreClaim": "[폴리뉴스] 이마트 와우샵, G마켓·SSG닷컴 입점···초저가 상품 온라인 판로 확대", "keyMetrics": ["이마트", "G마켓", "SSG닷컴"], "followUpChecks": ["원문 링크에서 최신 정정 여부 확인", "타 매체 공식 수치 교차 대조"], "sourceLogs": [{"briefingKey": "morning", "briefingLabel": "아침 · SHINSEGAE BRIEF", "codeId": "A-261219-96F837", "receivedDate": "2026-12-19"}]}, {"id": "a19-m10", "archiveDate": "2026-12-19", "codeId": "A-261219-79E122", "briefingKey": "morning", "briefingLabel": "아침 · SHINSEGAE BRIEF", "date": "2026-12-18", "category": "리테일·비즈니스", "isCore": false, "isCompact": true, "title": "G마켓 셀러 배송 지원 서비스 G마켓배송 오픈", "subtitle": "로이슈 · A-261219-79E122", "tags": ["G마켓", "물류"], "factBadges": [{"label": "FACT", "text": "Gmail 브리핑(아침 · SHINSEGAE BRIEF, 2026-12-19)에 수록된 실제 기사입니다. 출처: 로이슈 (2026-12-18), 식별자: A-261219-79E122."}, {"label": "UNCERTAIN", "text": "상세 본문 분석(5W1H·STAR·반론)은 원문 확인 또는 Phase 2 자동 요약 연동 후 확장됩니다."}], "summary3": ["[로이슈] G마켓 셀러 배송 지원 서비스 G마켓배송 오픈", "수집 일자: 2026-12-19 (아침 · SHINSEGAE BRIEF) · 원문 코드 A-261219-79E122", "카드를 북마크해 두고 핵심 기사 분석 대상으로 승격할 수 있습니다."], "w5h1": {"who": "보도 매체: 로이슈", "when": "2026-12-18", "where": "Gmail 브리핑 아카이브", "what": "G마켓 셀러 배송 지원 서비스 G마켓배송 오픈", "why": "리테일·비즈니스 영역의 주요 동향으로 브리핑에 선정됨", "how": "메일 원문 식별자 A-261219-79E122 기준 수록"}, "star": {"applicable": false, "note": "해당 없음 — 원문 헤드라인 기반 아카이브 항목입니다. 원문 열람 후 STAR 사례로 확장하세요."}, "counterargument": "아카이브 요약 항목이므로 원문 보도 시각과 이해관계자별 반론을 함께 대조하는 것을 권장합니다.", "takeawayPrep": "지원 직무와 연결되는 리테일·비즈니스 최신 동향 키워드(\"G마켓\")로 면접 답변 소재를 메모해 두세요.", "takeawayWork": "리테일·비즈니스 영역의 변화 신호로 기록하고, 팀의 의사결정·리스크 점검 체크리스트와 연결해 보세요.", "sources": [{"title": "로이슈 (2026-12-18) · 메일 아카이브 A-261219-79E122", "url": ""}], "linkedExprIds": [], "tier": "compressed", "score": 75, "priority": "MEDIUM", "author": "확인 불가 (기사 원문/매체 기준)", "url": "", "sourceDisplay": "로이슈 (2026-12-18) · 메일 아카이브 A-261219-79E122", "receivedDate": "2026-12-19", "categoryTag": "PART19 · 리테일·비즈니스", "summary4": ["[로이슈] G마켓 셀러 배송 지원 서비스 G마켓배송 오픈", "수집 일자: 2026-12-19 (아침 · SHINSEGAE BRIEF) · 원문 코드 A-261219-79E122", "카드를 북마크해 두고 핵심 기사 분석 대상으로 승격할 수 있습니다.", "원문 수신일(2026-12-19) 기준 검증 대기·후속 추적 권장."], "summary2to3": ["[로이슈] G마켓 셀러 배송 지원 서비스 G마켓배송 오픈", "수집 일자: 2026-12-19 (아침 · SHINSEGAE BRIEF) · 원문 코드 A-261219-79E122", "카드를 북마크해 두고 핵심 기사 분석 대상으로 승격할 수 있습니다."], "stakeholders": ["해당 산업 기업", "소비자·이용자", "규제 당국·연구계"], "coreClaim": "[로이슈] G마켓 셀러 배송 지원 서비스 G마켓배송 오픈", "keyMetrics": ["G마켓", "물류"], "followUpChecks": ["원문 링크에서 최신 정정 여부 확인", "타 매체 공식 수치 교차 대조"], "sourceLogs": [{"briefingKey": "morning", "briefingLabel": "아침 · SHINSEGAE BRIEF", "codeId": "A-261219-79E122", "receivedDate": "2026-12-19"}]}, {"id": "a19-m11", "archiveDate": "2026-12-19", "codeId": "A-261219-D447B6", "briefingKey": "morning", "briefingLabel": "아침 · SHINSEGAE BRIEF", "date": "2026-12-18", "category": "리테일·비즈니스", "isCore": false, "isCompact": true, "title": "\"외국인 쇼핑객 넓힌다\"…신세계사이먼, 알리페이플러스와 맞손", "subtitle": "뉴스핌 · A-261219-D447B6", "tags": ["신세계사이먼", "방한객"], "factBadges": [{"label": "FACT", "text": "Gmail 브리핑(아침 · SHINSEGAE BRIEF, 2026-12-19)에 수록된 실제 기사입니다. 출처: 뉴스핌 (2026-12-18), 식별자: A-261219-D447B6."}, {"label": "UNCERTAIN", "text": "상세 본문 분석(5W1H·STAR·반론)은 원문 확인 또는 Phase 2 자동 요약 연동 후 확장됩니다."}], "summary3": ["[뉴스핌] \"외국인 쇼핑객 넓힌다\"…신세계사이먼, 알리페이플러스와 맞손", "수집 일자: 2026-12-19 (아침 · SHINSEGAE BRIEF) · 원문 코드 A-261219-D447B6", "카드를 북마크해 두고 핵심 기사 분석 대상으로 승격할 수 있습니다."], "w5h1": {"who": "보도 매체: 뉴스핌", "when": "2026-12-18", "where": "Gmail 브리핑 아카이브", "what": "\"외국인 쇼핑객 넓힌다\"…신세계사이먼, 알리페이플러스와 맞손", "why": "리테일·비즈니스 영역의 주요 동향으로 브리핑에 선정됨", "how": "메일 원문 식별자 A-261219-D447B6 기준 수록"}, "star": {"applicable": false, "note": "해당 없음 — 원문 헤드라인 기반 아카이브 항목입니다. 원문 열람 후 STAR 사례로 확장하세요."}, "counterargument": "아카이브 요약 항목이므로 원문 보도 시각과 이해관계자별 반론을 함께 대조하는 것을 권장합니다.", "takeawayPrep": "지원 직무와 연결되는 리테일·비즈니스 최신 동향 키워드(\"신세계사이먼\")로 면접 답변 소재를 메모해 두세요.", "takeawayWork": "리테일·비즈니스 영역의 변화 신호로 기록하고, 팀의 의사결정·리스크 점검 체크리스트와 연결해 보세요.", "sources": [{"title": "뉴스핌 (2026-12-18) · 메일 아카이브 A-261219-D447B6", "url": ""}], "linkedExprIds": [], "tier": "compressed", "score": 75, "priority": "MEDIUM", "author": "확인 불가 (기사 원문/매체 기준)", "url": "", "sourceDisplay": "뉴스핌 (2026-12-18) · 메일 아카이브 A-261219-D447B6", "receivedDate": "2026-12-19", "categoryTag": "PART19 · 리테일·비즈니스", "summary4": ["[뉴스핌] \"외국인 쇼핑객 넓힌다\"…신세계사이먼, 알리페이플러스와 맞손", "수집 일자: 2026-12-19 (아침 · SHINSEGAE BRIEF) · 원문 코드 A-261219-D447B6", "카드를 북마크해 두고 핵심 기사 분석 대상으로 승격할 수 있습니다.", "원문 수신일(2026-12-19) 기준 검증 대기·후속 추적 권장."], "summary2to3": ["[뉴스핌] \"외국인 쇼핑객 넓힌다\"…신세계사이먼, 알리페이플러스와 맞손", "수집 일자: 2026-12-19 (아침 · SHINSEGAE BRIEF) · 원문 코드 A-261219-D447B6", "카드를 북마크해 두고 핵심 기사 분석 대상으로 승격할 수 있습니다."], "stakeholders": ["해당 산업 기업", "소비자·이용자", "규제 당국·연구계"], "coreClaim": "[뉴스핌] \"외국인 쇼핑객 넓힌다\"…신세계사이먼, 알리페이플러스와 맞손", "keyMetrics": ["신세계사이먼", "방한객"], "followUpChecks": ["원문 링크에서 최신 정정 여부 확인", "타 매체 공식 수치 교차 대조"], "sourceLogs": [{"briefingKey": "morning", "briefingLabel": "아침 · SHINSEGAE BRIEF", "codeId": "A-261219-D447B6", "receivedDate": "2026-12-19"}]}, {"id": "a19-m15", "archiveDate": "2026-12-19", "codeId": "B-261219-A85A9B", "briefingKey": "morning", "briefingLabel": "아침 · SHINSEGAE BRIEF", "date": "2026-12-19", "category": "거시·경제", "isCore": false, "isCompact": true, "title": "미국 12월 소비자심리지수 56.4…예상 웃돌고 기대인플레이션 하락", "subtitle": "블루밍비트 · B-261219-A85A9B", "tags": ["소비자심리", "미국"], "factBadges": [{"label": "FACT", "text": "Gmail 브리핑(아침 · SHINSEGAE BRIEF, 2026-12-19)에 수록된 실제 기사입니다. 출처: 블루밍비트 (2026-12-19), 식별자: B-261219-A85A9B."}, {"label": "UNCERTAIN", "text": "상세 본문 분석(5W1H·STAR·반론)은 원문 확인 또는 Phase 2 자동 요약 연동 후 확장됩니다."}], "summary3": ["[블루밍비트] 미국 12월 소비자심리지수 56.4…예상 웃돌고 기대인플레이션 하락", "수집 일자: 2026-12-19 (아침 · SHINSEGAE BRIEF) · 원문 코드 B-261219-A85A9B", "카드를 북마크해 두고 핵심 기사 분석 대상으로 승격할 수 있습니다."], "w5h1": {"who": "보도 매체: 블루밍비트", "when": "2026-12-19", "where": "Gmail 브리핑 아카이브", "what": "미국 12월 소비자심리지수 56.4…예상 웃돌고 기대인플레이션 하락", "why": "거시·경제 영역의 주요 동향으로 브리핑에 선정됨", "how": "메일 원문 식별자 B-261219-A85A9B 기준 수록"}, "star": {"applicable": false, "note": "해당 없음 — 원문 헤드라인 기반 아카이브 항목입니다. 원문 열람 후 STAR 사례로 확장하세요."}, "counterargument": "아카이브 요약 항목이므로 원문 보도 시각과 이해관계자별 반론을 함께 대조하는 것을 권장합니다.", "takeawayPrep": "지원 직무와 연결되는 거시·경제 최신 동향 키워드(\"소비자심리\")로 면접 답변 소재를 메모해 두세요.", "takeawayWork": "거시·경제 영역의 변화 신호로 기록하고, 팀의 의사결정·리스크 점검 체크리스트와 연결해 보세요.", "sources": [{"title": "블루밍비트 (2026-12-19) · 메일 아카이브 B-261219-A85A9B", "url": ""}], "linkedExprIds": [], "tier": "compressed", "score": 75, "priority": "MEDIUM", "author": "확인 불가 (기사 원문/매체 기준)", "url": "", "sourceDisplay": "블루밍비트 (2026-12-19) · 메일 아카이브 B-261219-A85A9B", "receivedDate": "2026-12-19", "categoryTag": "PART19 · 거시·경제", "summary4": ["[블루밍비트] 미국 12월 소비자심리지수 56.4…예상 웃돌고 기대인플레이션 하락", "수집 일자: 2026-12-19 (아침 · SHINSEGAE BRIEF) · 원문 코드 B-261219-A85A9B", "카드를 북마크해 두고 핵심 기사 분석 대상으로 승격할 수 있습니다.", "원문 수신일(2026-12-19) 기준 검증 대기·후속 추적 권장."], "summary2to3": ["[블루밍비트] 미국 12월 소비자심리지수 56.4…예상 웃돌고 기대인플레이션 하락", "수집 일자: 2026-12-19 (아침 · SHINSEGAE BRIEF) · 원문 코드 B-261219-A85A9B", "카드를 북마크해 두고 핵심 기사 분석 대상으로 승격할 수 있습니다."], "stakeholders": ["해당 산업 기업", "소비자·이용자", "규제 당국·연구계"], "coreClaim": "[블루밍비트] 미국 12월 소비자심리지수 56.4…예상 웃돌고 기대인플레이션 하락", "keyMetrics": ["소비자심리", "미국"], "followUpChecks": ["원문 링크에서 최신 정정 여부 확인", "타 매체 공식 수치 교차 대조"], "sourceLogs": [{"briefingKey": "morning", "briefingLabel": "아침 · SHINSEGAE BRIEF", "codeId": "B-261219-A85A9B", "receivedDate": "2026-12-19"}]}, {"id": "a19-m16", "archiveDate": "2026-12-19", "codeId": "F-261219-4CAF3F", "briefingKey": "morning", "briefingLabel": "아침 · SHINSEGAE BRIEF", "date": "2026-12-18", "category": "리테일·비즈니스", "isCore": false, "isCompact": true, "title": "새벽배송 규제에 네이버까지 참전···이커머스 경쟁 '속도'서 '비용'으로", "subtitle": "시사저널e · F-261219-4CAF3F", "tags": ["네이버", "새벽배송"], "factBadges": [{"label": "FACT", "text": "Gmail 브리핑(아침 · SHINSEGAE BRIEF, 2026-12-19)에 수록된 실제 기사입니다. 출처: 시사저널e (2026-12-18), 식별자: F-261219-4CAF3F."}, {"label": "UNCERTAIN", "text": "상세 본문 분석(5W1H·STAR·반론)은 원문 확인 또는 Phase 2 자동 요약 연동 후 확장됩니다."}], "summary3": ["[시사저널e] 새벽배송 규제에 네이버까지 참전···이커머스 경쟁 '속도'서 '비용'으로", "수집 일자: 2026-12-19 (아침 · SHINSEGAE BRIEF) · 원문 코드 F-261219-4CAF3F", "카드를 북마크해 두고 핵심 기사 분석 대상으로 승격할 수 있습니다."], "w5h1": {"who": "보도 매체: 시사저널e", "when": "2026-12-18", "where": "Gmail 브리핑 아카이브", "what": "새벽배송 규제에 네이버까지 참전···이커머스 경쟁 '속도'서 '비용'으로", "why": "리테일·비즈니스 영역의 주요 동향으로 브리핑에 선정됨", "how": "메일 원문 식별자 F-261219-4CAF3F 기준 수록"}, "star": {"applicable": false, "note": "해당 없음 — 원문 헤드라인 기반 아카이브 항목입니다. 원문 열람 후 STAR 사례로 확장하세요."}, "counterargument": "아카이브 요약 항목이므로 원문 보도 시각과 이해관계자별 반론을 함께 대조하는 것을 권장합니다.", "takeawayPrep": "지원 직무와 연결되는 리테일·비즈니스 최신 동향 키워드(\"네이버\")로 면접 답변 소재를 메모해 두세요.", "takeawayWork": "리테일·비즈니스 영역의 변화 신호로 기록하고, 팀의 의사결정·리스크 점검 체크리스트와 연결해 보세요.", "sources": [{"title": "시사저널e (2026-12-18) · 메일 아카이브 F-261219-4CAF3F", "url": ""}], "linkedExprIds": [], "tier": "compressed", "score": 75, "priority": "MEDIUM", "author": "확인 불가 (기사 원문/매체 기준)", "url": "", "sourceDisplay": "시사저널e (2026-12-18) · 메일 아카이브 F-261219-4CAF3F", "receivedDate": "2026-12-19", "categoryTag": "PART19 · 리테일·비즈니스", "summary4": ["[시사저널e] 새벽배송 규제에 네이버까지 참전···이커머스 경쟁 '속도'서 '비용'으로", "수집 일자: 2026-12-19 (아침 · SHINSEGAE BRIEF) · 원문 코드 F-261219-4CAF3F", "카드를 북마크해 두고 핵심 기사 분석 대상으로 승격할 수 있습니다.", "원문 수신일(2026-12-19) 기준 검증 대기·후속 추적 권장."], "summary2to3": ["[시사저널e] 새벽배송 규제에 네이버까지 참전···이커머스 경쟁 '속도'서 '비용'으로", "수집 일자: 2026-12-19 (아침 · SHINSEGAE BRIEF) · 원문 코드 F-261219-4CAF3F", "카드를 북마크해 두고 핵심 기사 분석 대상으로 승격할 수 있습니다."], "stakeholders": ["해당 산업 기업", "소비자·이용자", "규제 당국·연구계"], "coreClaim": "[시사저널e] 새벽배송 규제에 네이버까지 참전···이커머스 경쟁 '속도'서 '비용'으로", "keyMetrics": ["네이버", "새벽배송"], "followUpChecks": ["원문 링크에서 최신 정정 여부 확인", "타 매체 공식 수치 교차 대조"], "sourceLogs": [{"briefingKey": "morning", "briefingLabel": "아침 · SHINSEGAE BRIEF", "codeId": "F-261219-4CAF3F", "receivedDate": "2026-12-19"}]}, {"id": "a19-m17", "archiveDate": "2026-12-19", "codeId": "F-261219-2B7D3F", "briefingKey": "morning", "briefingLabel": "아침 · SHINSEGAE BRIEF", "date": "2026-12-19", "category": "리테일·비즈니스", "isCore": false, "isCompact": true, "title": "온라인에 밀린 오프라인 유통…생존 키워드는 '집객력'", "subtitle": "뉴시스 · F-261219-2B7D3F", "tags": ["오프라인 유통", "집객력"], "factBadges": [{"label": "FACT", "text": "Gmail 브리핑(아침 · SHINSEGAE BRIEF, 2026-12-19)에 수록된 실제 기사입니다. 출처: 뉴시스 (2026-12-19), 식별자: F-261219-2B7D3F."}, {"label": "UNCERTAIN", "text": "상세 본문 분석(5W1H·STAR·반론)은 원문 확인 또는 Phase 2 자동 요약 연동 후 확장됩니다."}], "summary3": ["[뉴시스] 온라인에 밀린 오프라인 유통…생존 키워드는 '집객력'", "수집 일자: 2026-12-19 (아침 · SHINSEGAE BRIEF) · 원문 코드 F-261219-2B7D3F", "카드를 북마크해 두고 핵심 기사 분석 대상으로 승격할 수 있습니다."], "w5h1": {"who": "보도 매체: 뉴시스", "when": "2026-12-19", "where": "Gmail 브리핑 아카이브", "what": "온라인에 밀린 오프라인 유통…생존 키워드는 '집객력'", "why": "리테일·비즈니스 영역의 주요 동향으로 브리핑에 선정됨", "how": "메일 원문 식별자 F-261219-2B7D3F 기준 수록"}, "star": {"applicable": false, "note": "해당 없음 — 원문 헤드라인 기반 아카이브 항목입니다. 원문 열람 후 STAR 사례로 확장하세요."}, "counterargument": "아카이브 요약 항목이므로 원문 보도 시각과 이해관계자별 반론을 함께 대조하는 것을 권장합니다.", "takeawayPrep": "지원 직무와 연결되는 리테일·비즈니스 최신 동향 키워드(\"오프라인 유통\")로 면접 답변 소재를 메모해 두세요.", "takeawayWork": "리테일·비즈니스 영역의 변화 신호로 기록하고, 팀의 의사결정·리스크 점검 체크리스트와 연결해 보세요.", "sources": [{"title": "뉴시스 (2026-12-19) · 메일 아카이브 F-261219-2B7D3F", "url": ""}], "linkedExprIds": [], "tier": "compressed", "score": 75, "priority": "MEDIUM", "author": "확인 불가 (기사 원문/매체 기준)", "url": "", "sourceDisplay": "뉴시스 (2026-12-19) · 메일 아카이브 F-261219-2B7D3F", "receivedDate": "2026-12-19", "categoryTag": "PART19 · 리테일·비즈니스", "summary4": ["[뉴시스] 온라인에 밀린 오프라인 유통…생존 키워드는 '집객력'", "수집 일자: 2026-12-19 (아침 · SHINSEGAE BRIEF) · 원문 코드 F-261219-2B7D3F", "카드를 북마크해 두고 핵심 기사 분석 대상으로 승격할 수 있습니다.", "원문 수신일(2026-12-19) 기준 검증 대기·후속 추적 권장."], "summary2to3": ["[뉴시스] 온라인에 밀린 오프라인 유통…생존 키워드는 '집객력'", "수집 일자: 2026-12-19 (아침 · SHINSEGAE BRIEF) · 원문 코드 F-261219-2B7D3F", "카드를 북마크해 두고 핵심 기사 분석 대상으로 승격할 수 있습니다."], "stakeholders": ["해당 산업 기업", "소비자·이용자", "규제 당국·연구계"], "coreClaim": "[뉴시스] 온라인에 밀린 오프라인 유통…생존 키워드는 '집객력'", "keyMetrics": ["오프라인 유통", "집객력"], "followUpChecks": ["원문 링크에서 최신 정정 여부 확인", "타 매체 공식 수치 교차 대조"], "sourceLogs": [{"briefingKey": "morning", "briefingLabel": "아침 · SHINSEGAE BRIEF", "codeId": "F-261219-2B7D3F", "receivedDate": "2026-12-19"}]}, {"id": "a19-l10", "archiveDate": "2026-12-19", "codeId": "LK-261219-D1A898", "briefingKey": "lunch", "briefingLabel": "점심 · LUNCH EXPLORE 2.0", "date": "2026-12-18", "category": "ESG·에너지", "isCore": false, "isCompact": true, "title": "LS전선, CDP 기후변화 평가 최고등급 'A' 획득…수주 경쟁력 강화", "subtitle": "한국전력신문 · LK-261219-D1A898", "tags": ["ESG", "CDP"], "factBadges": [{"label": "FACT", "text": "Gmail 브리핑(점심 · LUNCH EXPLORE 2.0, 2026-12-19)에 수록된 실제 기사입니다. 출처: 한국전력신문 (2026-12-18), 식별자: LK-261219-D1A898."}, {"label": "UNCERTAIN", "text": "상세 본문 분석(5W1H·STAR·반론)은 원문 확인 또는 Phase 2 자동 요약 연동 후 확장됩니다."}], "summary3": ["[한국전력신문] LS전선, CDP 기후변화 평가 최고등급 'A' 획득…수주 경쟁력 강화", "수집 일자: 2026-12-19 (점심 · LUNCH EXPLORE 2.0) · 원문 코드 LK-261219-D1A898", "카드를 북마크해 두고 핵심 기사 분석 대상으로 승격할 수 있습니다."], "w5h1": {"who": "보도 매체: 한국전력신문", "when": "2026-12-18", "where": "Gmail 브리핑 아카이브", "what": "LS전선, CDP 기후변화 평가 최고등급 'A' 획득…수주 경쟁력 강화", "why": "ESG·에너지 영역의 주요 동향으로 브리핑에 선정됨", "how": "메일 원문 식별자 LK-261219-D1A898 기준 수록"}, "star": {"applicable": false, "note": "해당 없음 — 원문 헤드라인 기반 아카이브 항목입니다. 원문 열람 후 STAR 사례로 확장하세요."}, "counterargument": "아카이브 요약 항목이므로 원문 보도 시각과 이해관계자별 반론을 함께 대조하는 것을 권장합니다.", "takeawayPrep": "지원 직무와 연결되는 ESG·에너지 최신 동향 키워드(\"ESG\")로 면접 답변 소재를 메모해 두세요.", "takeawayWork": "ESG·에너지 영역의 변화 신호로 기록하고, 팀의 의사결정·리스크 점검 체크리스트와 연결해 보세요.", "sources": [{"title": "한국전력신문 (2026-12-18) · 메일 아카이브 LK-261219-D1A898", "url": ""}], "linkedExprIds": [], "tier": "compressed", "score": 75, "priority": "MEDIUM", "author": "확인 불가 (기사 원문/매체 기준)", "url": "", "sourceDisplay": "한국전력신문 (2026-12-18) · 메일 아카이브 LK-261219-D1A898", "receivedDate": "2026-12-19", "categoryTag": "PART19 · ESG·에너지", "summary4": ["[한국전력신문] LS전선, CDP 기후변화 평가 최고등급 'A' 획득…수주 경쟁력 강화", "수집 일자: 2026-12-19 (점심 · LUNCH EXPLORE 2.0) · 원문 코드 LK-261219-D1A898", "카드를 북마크해 두고 핵심 기사 분석 대상으로 승격할 수 있습니다.", "원문 수신일(2026-12-19) 기준 검증 대기·후속 추적 권장."], "summary2to3": ["[한국전력신문] LS전선, CDP 기후변화 평가 최고등급 'A' 획득…수주 경쟁력 강화", "수집 일자: 2026-12-19 (점심 · LUNCH EXPLORE 2.0) · 원문 코드 LK-261219-D1A898", "카드를 북마크해 두고 핵심 기사 분석 대상으로 승격할 수 있습니다."], "stakeholders": ["해당 산업 기업", "소비자·이용자", "규제 당국·연구계"], "coreClaim": "[한국전력신문] LS전선, CDP 기후변화 평가 최고등급 'A' 획득…수주 경쟁력 강화", "keyMetrics": ["ESG", "CDP"], "followUpChecks": ["원문 링크에서 최신 정정 여부 확인", "타 매체 공식 수치 교차 대조"], "sourceLogs": [{"briefingKey": "lunch", "briefingLabel": "점심 · LUNCH EXPLORE 2.0", "codeId": "LK-261219-D1A898", "receivedDate": "2026-12-19"}]}, {"id": "a19-l11", "archiveDate": "2026-12-19", "codeId": "LK-261219-6C5E4F", "briefingKey": "lunch", "briefingLabel": "점심 · LUNCH EXPLORE 2.0", "date": "2026-12-19", "category": "보안·신뢰", "isCore": false, "isCompact": true, "title": "서클, 27개 블록체인에 양자내성 키 레지스트리 열었다…자금 보호·복구는 약속하지 않는다", "subtitle": "위키트리 · LK-261219-6C5E4F", "tags": ["양자내성", "블록체인"], "factBadges": [{"label": "FACT", "text": "Gmail 브리핑(점심 · LUNCH EXPLORE 2.0, 2026-12-19)에 수록된 실제 기사입니다. 출처: 위키트리 (2026-12-19), 식별자: LK-261219-6C5E4F."}, {"label": "UNCERTAIN", "text": "상세 본문 분석(5W1H·STAR·반론)은 원문 확인 또는 Phase 2 자동 요약 연동 후 확장됩니다."}], "summary3": ["[위키트리] 서클, 27개 블록체인에 양자내성 키 레지스트리 열었다…자금 보호·복구는 약속하지 않는다", "수집 일자: 2026-12-19 (점심 · LUNCH EXPLORE 2.0) · 원문 코드 LK-261219-6C5E4F", "카드를 북마크해 두고 핵심 기사 분석 대상으로 승격할 수 있습니다."], "w5h1": {"who": "보도 매체: 위키트리", "when": "2026-12-19", "where": "Gmail 브리핑 아카이브", "what": "서클, 27개 블록체인에 양자내성 키 레지스트리 열었다…자금 보호·복구는 약속하지 않는다", "why": "보안·신뢰 영역의 주요 동향으로 브리핑에 선정됨", "how": "메일 원문 식별자 LK-261219-6C5E4F 기준 수록"}, "star": {"applicable": false, "note": "해당 없음 — 원문 헤드라인 기반 아카이브 항목입니다. 원문 열람 후 STAR 사례로 확장하세요."}, "counterargument": "아카이브 요약 항목이므로 원문 보도 시각과 이해관계자별 반론을 함께 대조하는 것을 권장합니다.", "takeawayPrep": "지원 직무와 연결되는 보안·신뢰 최신 동향 키워드(\"양자내성\")로 면접 답변 소재를 메모해 두세요.", "takeawayWork": "보안·신뢰 영역의 변화 신호로 기록하고, 팀의 의사결정·리스크 점검 체크리스트와 연결해 보세요.", "sources": [{"title": "위키트리 (2026-12-19) · 메일 아카이브 LK-261219-6C5E4F", "url": ""}], "linkedExprIds": [], "tier": "compressed", "score": 75, "priority": "MEDIUM", "author": "확인 불가 (기사 원문/매체 기준)", "url": "", "sourceDisplay": "위키트리 (2026-12-19) · 메일 아카이브 LK-261219-6C5E4F", "receivedDate": "2026-12-19", "categoryTag": "PART19 · 보안·신뢰", "summary4": ["[위키트리] 서클, 27개 블록체인에 양자내성 키 레지스트리 열었다…자금 보호·복구는 약속하지 않는다", "수집 일자: 2026-12-19 (점심 · LUNCH EXPLORE 2.0) · 원문 코드 LK-261219-6C5E4F", "카드를 북마크해 두고 핵심 기사 분석 대상으로 승격할 수 있습니다.", "원문 수신일(2026-12-19) 기준 검증 대기·후속 추적 권장."], "summary2to3": ["[위키트리] 서클, 27개 블록체인에 양자내성 키 레지스트리 열었다…자금 보호·복구는 약속하지 않는다", "수집 일자: 2026-12-19 (점심 · LUNCH EXPLORE 2.0) · 원문 코드 LK-261219-6C5E4F", "카드를 북마크해 두고 핵심 기사 분석 대상으로 승격할 수 있습니다."], "stakeholders": ["해당 산업 기업", "소비자·이용자", "규제 당국·연구계"], "coreClaim": "[위키트리] 서클, 27개 블록체인에 양자내성 키 레지스트리 열었다…자금 보호·복구는 약속하지 않는다", "keyMetrics": ["양자내성", "블록체인"], "followUpChecks": ["원문 링크에서 최신 정정 여부 확인", "타 매체 공식 수치 교차 대조"], "sourceLogs": [{"briefingKey": "lunch", "briefingLabel": "점심 · LUNCH EXPLORE 2.0", "codeId": "LK-261219-6C5E4F", "receivedDate": "2026-12-19"}]}, {"id": "a19-l12", "archiveDate": "2026-12-19", "codeId": "LK-261219-AF5FF7", "briefingKey": "lunch", "briefingLabel": "점심 · LUNCH EXPLORE 2.0", "date": "2026-12-18", "category": "거시·경제", "isCore": false, "isCompact": true, "title": "블룸버그 이코노믹스 \"한은 이전, 통화정책 영향 없지만\"…신뢰성 위험 제기", "subtitle": "연합뉴스 · LK-261219-AF5FF7", "tags": ["한국은행", "통화정책"], "factBadges": [{"label": "FACT", "text": "Gmail 브리핑(점심 · LUNCH EXPLORE 2.0, 2026-12-19)에 수록된 실제 기사입니다. 출처: 연합뉴스 (2026-12-18), 식별자: LK-261219-AF5FF7."}, {"label": "UNCERTAIN", "text": "상세 본문 분석(5W1H·STAR·반론)은 원문 확인 또는 Phase 2 자동 요약 연동 후 확장됩니다."}], "summary3": ["[연합뉴스] 블룸버그 이코노믹스 \"한은 이전, 통화정책 영향 없지만\"…신뢰성 위험 제기", "수집 일자: 2026-12-19 (점심 · LUNCH EXPLORE 2.0) · 원문 코드 LK-261219-AF5FF7", "카드를 북마크해 두고 핵심 기사 분석 대상으로 승격할 수 있습니다."], "w5h1": {"who": "보도 매체: 연합뉴스", "when": "2026-12-18", "where": "Gmail 브리핑 아카이브", "what": "블룸버그 이코노믹스 \"한은 이전, 통화정책 영향 없지만\"…신뢰성 위험 제기", "why": "거시·경제 영역의 주요 동향으로 브리핑에 선정됨", "how": "메일 원문 식별자 LK-261219-AF5FF7 기준 수록"}, "star": {"applicable": false, "note": "해당 없음 — 원문 헤드라인 기반 아카이브 항목입니다. 원문 열람 후 STAR 사례로 확장하세요."}, "counterargument": "아카이브 요약 항목이므로 원문 보도 시각과 이해관계자별 반론을 함께 대조하는 것을 권장합니다.", "takeawayPrep": "지원 직무와 연결되는 거시·경제 최신 동향 키워드(\"한국은행\")로 면접 답변 소재를 메모해 두세요.", "takeawayWork": "거시·경제 영역의 변화 신호로 기록하고, 팀의 의사결정·리스크 점검 체크리스트와 연결해 보세요.", "sources": [{"title": "연합뉴스 (2026-12-18) · 메일 아카이브 LK-261219-AF5FF7", "url": ""}], "linkedExprIds": [], "tier": "compressed", "score": 75, "priority": "MEDIUM", "author": "확인 불가 (기사 원문/매체 기준)", "url": "", "sourceDisplay": "연합뉴스 (2026-12-18) · 메일 아카이브 LK-261219-AF5FF7", "receivedDate": "2026-12-19", "categoryTag": "PART19 · 거시·경제", "summary4": ["[연합뉴스] 블룸버그 이코노믹스 \"한은 이전, 통화정책 영향 없지만\"…신뢰성 위험 제기", "수집 일자: 2026-12-19 (점심 · LUNCH EXPLORE 2.0) · 원문 코드 LK-261219-AF5FF7", "카드를 북마크해 두고 핵심 기사 분석 대상으로 승격할 수 있습니다.", "원문 수신일(2026-12-19) 기준 검증 대기·후속 추적 권장."], "summary2to3": ["[연합뉴스] 블룸버그 이코노믹스 \"한은 이전, 통화정책 영향 없지만\"…신뢰성 위험 제기", "수집 일자: 2026-12-19 (점심 · LUNCH EXPLORE 2.0) · 원문 코드 LK-261219-AF5FF7", "카드를 북마크해 두고 핵심 기사 분석 대상으로 승격할 수 있습니다."], "stakeholders": ["해당 산업 기업", "소비자·이용자", "규제 당국·연구계"], "coreClaim": "[연합뉴스] 블룸버그 이코노믹스 \"한은 이전, 통화정책 영향 없지만\"…신뢰성 위험 제기", "keyMetrics": ["한국은행", "통화정책"], "followUpChecks": ["원문 링크에서 최신 정정 여부 확인", "타 매체 공식 수치 교차 대조"], "sourceLogs": [{"briefingKey": "lunch", "briefingLabel": "점심 · LUNCH EXPLORE 2.0", "codeId": "LK-261219-AF5FF7", "receivedDate": "2026-12-19"}]}, {"id": "a19-s1", "archiveDate": "2026-12-19", "codeId": "SAT-261219-8A1BD6", "briefingKey": "sat", "briefingLabel": "토요일 · INDUSTRY, TECH & EDU", "date": "2026-12-18", "category": "ESG·에너지", "isCore": false, "isCompact": true, "title": "동화일렉트로라이트, 美 ESS용 전해액 3만t 추가 수주", "subtitle": "한국경제 · SAT-261219-8A1BD6", "tags": ["ESS", "배터리"], "factBadges": [{"label": "FACT", "text": "Gmail 브리핑(토요일 · INDUSTRY, TECH & EDU, 2026-12-19)에 수록된 실제 기사입니다. 출처: 한국경제 (2026-12-18), 식별자: SAT-261219-8A1BD6."}, {"label": "UNCERTAIN", "text": "상세 본문 분석(5W1H·STAR·반론)은 원문 확인 또는 Phase 2 자동 요약 연동 후 확장됩니다."}], "summary3": ["[한국경제] 동화일렉트로라이트, 美 ESS용 전해액 3만t 추가 수주", "수집 일자: 2026-12-19 (토요일 · INDUSTRY, TECH & EDU) · 원문 코드 SAT-261219-8A1BD6", "카드를 북마크해 두고 핵심 기사 분석 대상으로 승격할 수 있습니다."], "w5h1": {"who": "보도 매체: 한국경제", "when": "2026-12-18", "where": "Gmail 브리핑 아카이브", "what": "동화일렉트로라이트, 美 ESS용 전해액 3만t 추가 수주", "why": "ESG·에너지 영역의 주요 동향으로 브리핑에 선정됨", "how": "메일 원문 식별자 SAT-261219-8A1BD6 기준 수록"}, "star": {"applicable": false, "note": "해당 없음 — 원문 헤드라인 기반 아카이브 항목입니다. 원문 열람 후 STAR 사례로 확장하세요."}, "counterargument": "아카이브 요약 항목이므로 원문 보도 시각과 이해관계자별 반론을 함께 대조하는 것을 권장합니다.", "takeawayPrep": "지원 직무와 연결되는 ESG·에너지 최신 동향 키워드(\"ESS\")로 면접 답변 소재를 메모해 두세요.", "takeawayWork": "ESG·에너지 영역의 변화 신호로 기록하고, 팀의 의사결정·리스크 점검 체크리스트와 연결해 보세요.", "sources": [{"title": "한국경제 (2026-12-18) · 메일 아카이브 SAT-261219-8A1BD6", "url": ""}], "linkedExprIds": [], "tier": "compressed", "score": 75, "priority": "MEDIUM", "author": "확인 불가 (기사 원문/매체 기준)", "url": "", "sourceDisplay": "한국경제 (2026-12-18) · 메일 아카이브 SAT-261219-8A1BD6", "receivedDate": "2026-12-19", "categoryTag": "PART19 · ESG·에너지", "summary4": ["[한국경제] 동화일렉트로라이트, 美 ESS용 전해액 3만t 추가 수주", "수집 일자: 2026-12-19 (토요일 · INDUSTRY, TECH & EDU) · 원문 코드 SAT-261219-8A1BD6", "카드를 북마크해 두고 핵심 기사 분석 대상으로 승격할 수 있습니다.", "원문 수신일(2026-12-19) 기준 검증 대기·후속 추적 권장."], "summary2to3": ["[한국경제] 동화일렉트로라이트, 美 ESS용 전해액 3만t 추가 수주", "수집 일자: 2026-12-19 (토요일 · INDUSTRY, TECH & EDU) · 원문 코드 SAT-261219-8A1BD6", "카드를 북마크해 두고 핵심 기사 분석 대상으로 승격할 수 있습니다."], "stakeholders": ["해당 산업 기업", "소비자·이용자", "규제 당국·연구계"], "coreClaim": "[한국경제] 동화일렉트로라이트, 美 ESS용 전해액 3만t 추가 수주", "keyMetrics": ["ESS", "배터리"], "followUpChecks": ["원문 링크에서 최신 정정 여부 확인", "타 매체 공식 수치 교차 대조"], "sourceLogs": [{"briefingKey": "sat", "briefingLabel": "토요일 · INDUSTRY, TECH & EDU", "codeId": "SAT-261219-8A1BD6", "receivedDate": "2026-12-19"}]}, {"id": "a19-s9", "archiveDate": "2026-12-19", "codeId": "SAT-261219-FB9B56", "briefingKey": "sat", "briefingLabel": "토요일 · INDUSTRY, TECH & EDU", "date": "2026-12-18", "category": "산업·반도체", "isCore": false, "isCompact": true, "title": "Tesla Cybercab crash in Texas comes amid robotaxi expansion", "subtitle": "TechCrunch · SAT-261219-FB9B56", "tags": ["로보택시", "안전"], "factBadges": [{"label": "FACT", "text": "Gmail 브리핑(토요일 · INDUSTRY, TECH & EDU, 2026-12-19)에 수록된 실제 기사입니다. 출처: TechCrunch (2026-12-18), 식별자: SAT-261219-FB9B56."}, {"label": "UNCERTAIN", "text": "상세 본문 분석(5W1H·STAR·반론)은 원문 확인 또는 Phase 2 자동 요약 연동 후 확장됩니다."}], "summary3": ["[TechCrunch] Tesla Cybercab crash in Texas comes amid robotaxi expansion", "수집 일자: 2026-12-19 (토요일 · INDUSTRY, TECH & EDU) · 원문 코드 SAT-261219-FB9B56", "카드를 북마크해 두고 핵심 기사 분석 대상으로 승격할 수 있습니다."], "w5h1": {"who": "보도 매체: TechCrunch", "when": "2026-12-18", "where": "Gmail 브리핑 아카이브", "what": "Tesla Cybercab crash in Texas comes amid robotaxi expansion", "why": "산업·반도체 영역의 주요 동향으로 브리핑에 선정됨", "how": "메일 원문 식별자 SAT-261219-FB9B56 기준 수록"}, "star": {"applicable": false, "note": "해당 없음 — 원문 헤드라인 기반 아카이브 항목입니다. 원문 열람 후 STAR 사례로 확장하세요."}, "counterargument": "아카이브 요약 항목이므로 원문 보도 시각과 이해관계자별 반론을 함께 대조하는 것을 권장합니다.", "takeawayPrep": "지원 직무와 연결되는 산업·반도체 최신 동향 키워드(\"로보택시\")로 면접 답변 소재를 메모해 두세요.", "takeawayWork": "산업·반도체 영역의 변화 신호로 기록하고, 팀의 의사결정·리스크 점검 체크리스트와 연결해 보세요.", "sources": [{"title": "TechCrunch (2026-12-18) · 메일 아카이브 SAT-261219-FB9B56", "url": ""}], "linkedExprIds": [], "tier": "compressed", "score": 75, "priority": "MEDIUM", "author": "확인 불가 (기사 원문/매체 기준)", "url": "", "sourceDisplay": "TechCrunch (2026-12-18) · 메일 아카이브 SAT-261219-FB9B56", "receivedDate": "2026-12-19", "categoryTag": "PART19 · 산업·반도체", "summary4": ["[TechCrunch] Tesla Cybercab crash in Texas comes amid robotaxi expansion", "수집 일자: 2026-12-19 (토요일 · INDUSTRY, TECH & EDU) · 원문 코드 SAT-261219-FB9B56", "카드를 북마크해 두고 핵심 기사 분석 대상으로 승격할 수 있습니다.", "원문 수신일(2026-12-19) 기준 검증 대기·후속 추적 권장."], "summary2to3": ["[TechCrunch] Tesla Cybercab crash in Texas comes amid robotaxi expansion", "수집 일자: 2026-12-19 (토요일 · INDUSTRY, TECH & EDU) · 원문 코드 SAT-261219-FB9B56", "카드를 북마크해 두고 핵심 기사 분석 대상으로 승격할 수 있습니다."], "stakeholders": ["해당 산업 기업", "소비자·이용자", "규제 당국·연구계"], "coreClaim": "[TechCrunch] Tesla Cybercab crash in Texas comes amid robotaxi expansion", "keyMetrics": ["로보택시", "안전"], "followUpChecks": ["원문 링크에서 최신 정정 여부 확인", "타 매체 공식 수치 교차 대조"], "sourceLogs": [{"briefingKey": "sat", "briefingLabel": "토요일 · INDUSTRY, TECH & EDU", "codeId": "SAT-261219-FB9B56", "receivedDate": "2026-12-19"}]}, {"id": "a19-m7", "archiveDate": "2026-12-19", "codeId": "GLOBAL-261219-43BDBA", "briefingKey": "morning", "briefingLabel": "아침 · SHINSEGAE BRIEF", "date": "2026-12-18", "category": "국제·안보", "isCore": false, "isCompact": true, "title": "The Case for Technocommunitarianism", "subtitle": "Foreign Affairs · GLOBAL-261219-43BDBA", "tags": ["기술정책", "국제질서"], "factBadges": [{"label": "FACT", "text": "Gmail 브리핑(아침 · SHINSEGAE BRIEF, 2026-12-19)에 수록된 실제 기사입니다. 출처: Foreign Affairs (2026-12-18), 식별자: GLOBAL-261219-43BDBA."}, {"label": "UNCERTAIN", "text": "상세 본문 분석(5W1H·STAR·반론)은 원문 확인 또는 Phase 2 자동 요약 연동 후 확장됩니다."}], "summary3": ["[Foreign Affairs] The Case for Technocommunitarianism", "수집 일자: 2026-12-19 (아침 · SHINSEGAE BRIEF) · 원문 코드 GLOBAL-261219-43BDBA", "카드를 북마크해 두고 핵심 기사 분석 대상으로 승격할 수 있습니다."], "w5h1": {"who": "보도 매체: Foreign Affairs", "when": "2026-12-18", "where": "Gmail 브리핑 아카이브", "what": "The Case for Technocommunitarianism", "why": "국제·안보 영역의 주요 동향으로 브리핑에 선정됨", "how": "메일 원문 식별자 GLOBAL-261219-43BDBA 기준 수록"}, "star": {"applicable": false, "note": "해당 없음 — 원문 헤드라인 기반 아카이브 항목입니다. 원문 열람 후 STAR 사례로 확장하세요."}, "counterargument": "아카이브 요약 항목이므로 원문 보도 시각과 이해관계자별 반론을 함께 대조하는 것을 권장합니다.", "takeawayPrep": "지원 직무와 연결되는 국제·안보 최신 동향 키워드(\"기술정책\")로 면접 답변 소재를 메모해 두세요.", "takeawayWork": "국제·안보 영역의 변화 신호로 기록하고, 팀의 의사결정·리스크 점검 체크리스트와 연결해 보세요.", "sources": [{"title": "Foreign Affairs (2026-12-18) · 메일 아카이브 GLOBAL-261219-43BDBA", "url": ""}], "linkedExprIds": [], "tier": "compressed", "score": 74, "priority": "MEDIUM", "author": "확인 불가 (기사 원문/매체 기준)", "url": "", "sourceDisplay": "Foreign Affairs (2026-12-18) · 메일 아카이브 GLOBAL-261219-43BDBA", "receivedDate": "2026-12-19", "categoryTag": "PART19 · 국제·안보", "summary4": ["[Foreign Affairs] The Case for Technocommunitarianism", "수집 일자: 2026-12-19 (아침 · SHINSEGAE BRIEF) · 원문 코드 GLOBAL-261219-43BDBA", "카드를 북마크해 두고 핵심 기사 분석 대상으로 승격할 수 있습니다.", "원문 수신일(2026-12-19) 기준 검증 대기·후속 추적 권장."], "summary2to3": ["[Foreign Affairs] The Case for Technocommunitarianism", "수집 일자: 2026-12-19 (아침 · SHINSEGAE BRIEF) · 원문 코드 GLOBAL-261219-43BDBA", "카드를 북마크해 두고 핵심 기사 분석 대상으로 승격할 수 있습니다."], "stakeholders": ["해당 산업 기업", "소비자·이용자", "규제 당국·연구계"], "coreClaim": "[Foreign Affairs] The Case for Technocommunitarianism", "keyMetrics": ["기술정책", "국제질서"], "followUpChecks": ["원문 링크에서 최신 정정 여부 확인", "타 매체 공식 수치 교차 대조"], "sourceLogs": [{"briefingKey": "morning", "briefingLabel": "아침 · SHINSEGAE BRIEF", "codeId": "GLOBAL-261219-43BDBA", "receivedDate": "2026-12-19"}]}, {"id": "a19-l13", "archiveDate": "2026-12-19", "codeId": "LK-261219-94A15E", "briefingKey": "lunch", "briefingLabel": "점심 · LUNCH EXPLORE 2.0", "date": "2026-12-19", "category": "사회·인구", "isCore": false, "isCompact": true, "title": "전국 주민등록 인구 1년 새 6만 4,075명 감소…16개 시도 중 11곳 줄어", "subtitle": "글로벌에픽 · LK-261219-94A15E", "tags": ["인구감소", "지역"], "factBadges": [{"label": "FACT", "text": "Gmail 브리핑(점심 · LUNCH EXPLORE 2.0, 2026-12-19)에 수록된 실제 기사입니다. 출처: 글로벌에픽 (2026-12-19), 식별자: LK-261219-94A15E."}, {"label": "UNCERTAIN", "text": "상세 본문 분석(5W1H·STAR·반론)은 원문 확인 또는 Phase 2 자동 요약 연동 후 확장됩니다."}], "summary3": ["[글로벌에픽] 전국 주민등록 인구 1년 새 6만 4,075명 감소…16개 시도 중 11곳 줄어", "수집 일자: 2026-12-19 (점심 · LUNCH EXPLORE 2.0) · 원문 코드 LK-261219-94A15E", "카드를 북마크해 두고 핵심 기사 분석 대상으로 승격할 수 있습니다."], "w5h1": {"who": "보도 매체: 글로벌에픽", "when": "2026-12-19", "where": "Gmail 브리핑 아카이브", "what": "전국 주민등록 인구 1년 새 6만 4,075명 감소…16개 시도 중 11곳 줄어", "why": "사회·인구 영역의 주요 동향으로 브리핑에 선정됨", "how": "메일 원문 식별자 LK-261219-94A15E 기준 수록"}, "star": {"applicable": false, "note": "해당 없음 — 원문 헤드라인 기반 아카이브 항목입니다. 원문 열람 후 STAR 사례로 확장하세요."}, "counterargument": "아카이브 요약 항목이므로 원문 보도 시각과 이해관계자별 반론을 함께 대조하는 것을 권장합니다.", "takeawayPrep": "지원 직무와 연결되는 사회·인구 최신 동향 키워드(\"인구감소\")로 면접 답변 소재를 메모해 두세요.", "takeawayWork": "사회·인구 영역의 변화 신호로 기록하고, 팀의 의사결정·리스크 점검 체크리스트와 연결해 보세요.", "sources": [{"title": "글로벌에픽 (2026-12-19) · 메일 아카이브 LK-261219-94A15E", "url": ""}], "linkedExprIds": [], "tier": "deep", "score": 74, "priority": "MEDIUM", "author": "확인 불가 (기사 원문/매체 기준)", "url": "", "sourceDisplay": "글로벌에픽 (2026-12-19) · 메일 아카이브 LK-261219-94A15E", "receivedDate": "2026-12-19", "categoryTag": "PART19 · 사회·인구", "summary4": ["[글로벌에픽] 전국 주민등록 인구 1년 새 6만 4,075명 감소…16개 시도 중 11곳 줄어", "수집 일자: 2026-12-19 (점심 · LUNCH EXPLORE 2.0) · 원문 코드 LK-261219-94A15E", "카드를 북마크해 두고 핵심 기사 분석 대상으로 승격할 수 있습니다.", "원문 수신일(2026-12-19) 기준 검증 대기·후속 추적 권장."], "summary2to3": ["[글로벌에픽] 전국 주민등록 인구 1년 새 6만 4,075명 감소…16개 시도 중 11곳 줄어", "수집 일자: 2026-12-19 (점심 · LUNCH EXPLORE 2.0) · 원문 코드 LK-261219-94A15E", "카드를 북마크해 두고 핵심 기사 분석 대상으로 승격할 수 있습니다."], "stakeholders": ["해당 산업 기업", "소비자·이용자", "규제 당국·연구계"], "coreClaim": "[글로벌에픽] 전국 주민등록 인구 1년 새 6만 4,075명 감소…16개 시도 중 11곳 줄어", "keyMetrics": ["인구감소", "지역"], "followUpChecks": ["원문 링크에서 최신 정정 여부 확인", "타 매체 공식 수치 교차 대조"], "sourceLogs": [{"briefingKey": "lunch", "briefingLabel": "점심 · LUNCH EXPLORE 2.0", "codeId": "LK-261219-94A15E", "receivedDate": "2026-12-19"}]}, {"id": "a19-l15", "archiveDate": "2026-12-19", "codeId": "LK-261219-8FD25A", "briefingKey": "lunch", "briefingLabel": "점심 · LUNCH EXPLORE 2.0", "date": "2026-12-17", "category": "사회·인구", "isCore": false, "isCompact": true, "title": "디자인 '유사 여부', 무료로 판단해주는… '디자인 유사판단제도' 시범 실시", "subtitle": "IPDaily · LK-261219-8FD25A", "tags": ["지식재산", "제도"], "factBadges": [{"label": "FACT", "text": "Gmail 브리핑(점심 · LUNCH EXPLORE 2.0, 2026-12-19)에 수록된 실제 기사입니다. 출처: IPDaily (2026-12-17), 식별자: LK-261219-8FD25A."}, {"label": "UNCERTAIN", "text": "상세 본문 분석(5W1H·STAR·반론)은 원문 확인 또는 Phase 2 자동 요약 연동 후 확장됩니다."}], "summary3": ["[IPDaily] 디자인 '유사 여부', 무료로 판단해주는… '디자인 유사판단제도' 시범 실시", "수집 일자: 2026-12-19 (점심 · LUNCH EXPLORE 2.0) · 원문 코드 LK-261219-8FD25A", "카드를 북마크해 두고 핵심 기사 분석 대상으로 승격할 수 있습니다."], "w5h1": {"who": "보도 매체: IPDaily", "when": "2026-12-17", "where": "Gmail 브리핑 아카이브", "what": "디자인 '유사 여부', 무료로 판단해주는… '디자인 유사판단제도' 시범 실시", "why": "사회·인구 영역의 주요 동향으로 브리핑에 선정됨", "how": "메일 원문 식별자 LK-261219-8FD25A 기준 수록"}, "star": {"applicable": false, "note": "해당 없음 — 원문 헤드라인 기반 아카이브 항목입니다. 원문 열람 후 STAR 사례로 확장하세요."}, "counterargument": "아카이브 요약 항목이므로 원문 보도 시각과 이해관계자별 반론을 함께 대조하는 것을 권장합니다.", "takeawayPrep": "지원 직무와 연결되는 사회·인구 최신 동향 키워드(\"지식재산\")로 면접 답변 소재를 메모해 두세요.", "takeawayWork": "사회·인구 영역의 변화 신호로 기록하고, 팀의 의사결정·리스크 점검 체크리스트와 연결해 보세요.", "sources": [{"title": "IPDaily (2026-12-17) · 메일 아카이브 LK-261219-8FD25A", "url": ""}], "linkedExprIds": [], "tier": "compressed", "score": 74, "priority": "MEDIUM", "author": "확인 불가 (기사 원문/매체 기준)", "url": "", "sourceDisplay": "IPDaily (2026-12-17) · 메일 아카이브 LK-261219-8FD25A", "receivedDate": "2026-12-19", "categoryTag": "PART19 · 사회·인구", "summary4": ["[IPDaily] 디자인 '유사 여부', 무료로 판단해주는… '디자인 유사판단제도' 시범 실시", "수집 일자: 2026-12-19 (점심 · LUNCH EXPLORE 2.0) · 원문 코드 LK-261219-8FD25A", "카드를 북마크해 두고 핵심 기사 분석 대상으로 승격할 수 있습니다.", "원문 수신일(2026-12-19) 기준 검증 대기·후속 추적 권장."], "summary2to3": ["[IPDaily] 디자인 '유사 여부', 무료로 판단해주는… '디자인 유사판단제도' 시범 실시", "수집 일자: 2026-12-19 (점심 · LUNCH EXPLORE 2.0) · 원문 코드 LK-261219-8FD25A", "카드를 북마크해 두고 핵심 기사 분석 대상으로 승격할 수 있습니다."], "stakeholders": ["해당 산업 기업", "소비자·이용자", "규제 당국·연구계"], "coreClaim": "[IPDaily] 디자인 '유사 여부', 무료로 판단해주는… '디자인 유사판단제도' 시범 실시", "keyMetrics": ["지식재산", "제도"], "followUpChecks": ["원문 링크에서 최신 정정 여부 확인", "타 매체 공식 수치 교차 대조"], "sourceLogs": [{"briefingKey": "lunch", "briefingLabel": "점심 · LUNCH EXPLORE 2.0", "codeId": "LK-261219-8FD25A", "receivedDate": "2026-12-19"}]}, {"id": "a19-s12", "archiveDate": "2026-12-19", "codeId": "SAT-261219-B08E4D", "briefingKey": "sat", "briefingLabel": "토요일 · INDUSTRY, TECH & EDU", "date": "2026-12-16", "category": "교육·평가", "isCore": false, "isCompact": true, "title": "Want fair, secure, authentic assessments? Let’s talk about oral exams", "subtitle": "Times Higher Education · SAT-261219-B08E4D", "tags": ["구술평가", "교육"], "factBadges": [{"label": "FACT", "text": "Gmail 브리핑(토요일 · INDUSTRY, TECH & EDU, 2026-12-19)에 수록된 실제 기사입니다. 출처: Times Higher Education (2026-12-16), 식별자: SAT-261219-B08E4D."}, {"label": "UNCERTAIN", "text": "상세 본문 분석(5W1H·STAR·반론)은 원문 확인 또는 Phase 2 자동 요약 연동 후 확장됩니다."}], "summary3": ["[Times Higher Education] Want fair, secure, authentic assessments? Let’s talk about oral exams", "수집 일자: 2026-12-19 (토요일 · INDUSTRY, TECH & EDU) · 원문 코드 SAT-261219-B08E4D", "카드를 북마크해 두고 핵심 기사 분석 대상으로 승격할 수 있습니다."], "w5h1": {"who": "보도 매체: Times Higher Education", "when": "2026-12-16", "where": "Gmail 브리핑 아카이브", "what": "Want fair, secure, authentic assessments? Let’s talk about oral exams", "why": "교육·평가 영역의 주요 동향으로 브리핑에 선정됨", "how": "메일 원문 식별자 SAT-261219-B08E4D 기준 수록"}, "star": {"applicable": false, "note": "해당 없음 — 원문 헤드라인 기반 아카이브 항목입니다. 원문 열람 후 STAR 사례로 확장하세요."}, "counterargument": "아카이브 요약 항목이므로 원문 보도 시각과 이해관계자별 반론을 함께 대조하는 것을 권장합니다.", "takeawayPrep": "지원 직무와 연결되는 교육·평가 최신 동향 키워드(\"구술평가\")로 면접 답변 소재를 메모해 두세요.", "takeawayWork": "교육·평가 영역의 변화 신호로 기록하고, 팀의 의사결정·리스크 점검 체크리스트와 연결해 보세요.", "sources": [{"title": "Times Higher Education (2026-12-16) · 메일 아카이브 SAT-261219-B08E4D", "url": ""}], "linkedExprIds": [], "tier": "compressed", "score": 74, "priority": "MEDIUM", "author": "확인 불가 (기사 원문/매체 기준)", "url": "", "sourceDisplay": "Times Higher Education (2026-12-16) · 메일 아카이브 SAT-261219-B08E4D", "receivedDate": "2026-12-19", "categoryTag": "PART19 · 교육·평가", "summary4": ["[Times Higher Education] Want fair, secure, authentic assessments? Let’s talk about oral exams", "수집 일자: 2026-12-19 (토요일 · INDUSTRY, TECH & EDU) · 원문 코드 SAT-261219-B08E4D", "카드를 북마크해 두고 핵심 기사 분석 대상으로 승격할 수 있습니다.", "원문 수신일(2026-12-19) 기준 검증 대기·후속 추적 권장."], "summary2to3": ["[Times Higher Education] Want fair, secure, authentic assessments? Let’s talk about oral exams", "수집 일자: 2026-12-19 (토요일 · INDUSTRY, TECH & EDU) · 원문 코드 SAT-261219-B08E4D", "카드를 북마크해 두고 핵심 기사 분석 대상으로 승격할 수 있습니다."], "stakeholders": ["해당 산업 기업", "소비자·이용자", "규제 당국·연구계"], "coreClaim": "[Times Higher Education] Want fair, secure, authentic assessments? Let’s talk about oral exams", "keyMetrics": ["구술평가", "교육"], "followUpChecks": ["원문 링크에서 최신 정정 여부 확인", "타 매체 공식 수치 교차 대조"], "sourceLogs": [{"briefingKey": "sat", "briefingLabel": "토요일 · INDUSTRY, TECH & EDU", "codeId": "SAT-261219-B08E4D", "receivedDate": "2026-12-19"}]}, {"id": "a19-s13", "archiveDate": "2026-12-19", "codeId": "SAT-261219-81F2CB", "briefingKey": "sat", "briefingLabel": "토요일 · INDUSTRY, TECH & EDU", "date": "2026-12-16", "category": "교육·평가", "isCore": false, "isCompact": true, "title": "“Return the College Scholastic Ability Test (CSAT) to Absolute Grading Again”... AI Cheating Scandal Spurs Push to Introduce Written-Response and Essay Assessments", "subtitle": "매일경제 · SAT-261219-81F2CB", "tags": ["수능", "서술형"], "factBadges": [{"label": "FACT", "text": "Gmail 브리핑(토요일 · INDUSTRY, TECH & EDU, 2026-12-19)에 수록된 실제 기사입니다. 출처: 매일경제 (2026-12-16), 식별자: SAT-261219-81F2CB."}, {"label": "UNCERTAIN", "text": "상세 본문 분석(5W1H·STAR·반론)은 원문 확인 또는 Phase 2 자동 요약 연동 후 확장됩니다."}], "summary3": ["[매일경제] “Return the College Scholastic Ability Test (CSAT) to Absolute Grading Again”... AI Cheating Scandal Spurs Push to Introduce Written-Response and Essay Assessments", "수집 일자: 2026-12-19 (토요일 · INDUSTRY, TECH & EDU) · 원문 코드 SAT-261219-81F2CB", "카드를 북마크해 두고 핵심 기사 분석 대상으로 승격할 수 있습니다."], "w5h1": {"who": "보도 매체: 매일경제", "when": "2026-12-16", "where": "Gmail 브리핑 아카이브", "what": "“Return the College Scholastic Ability Test (CSAT) to Absolute Grading Again”... AI Cheating Scandal Spurs Push to Introduce Written-Response and Essay Assessments", "why": "교육·평가 영역의 주요 동향으로 브리핑에 선정됨", "how": "메일 원문 식별자 SAT-261219-81F2CB 기준 수록"}, "star": {"applicable": false, "note": "해당 없음 — 원문 헤드라인 기반 아카이브 항목입니다. 원문 열람 후 STAR 사례로 확장하세요."}, "counterargument": "아카이브 요약 항목이므로 원문 보도 시각과 이해관계자별 반론을 함께 대조하는 것을 권장합니다.", "takeawayPrep": "지원 직무와 연결되는 교육·평가 최신 동향 키워드(\"수능\")로 면접 답변 소재를 메모해 두세요.", "takeawayWork": "교육·평가 영역의 변화 신호로 기록하고, 팀의 의사결정·리스크 점검 체크리스트와 연결해 보세요.", "sources": [{"title": "매일경제 (2026-12-16) · 메일 아카이브 SAT-261219-81F2CB", "url": ""}], "linkedExprIds": [], "tier": "compressed", "score": 74, "priority": "MEDIUM", "author": "확인 불가 (기사 원문/매체 기준)", "url": "", "sourceDisplay": "매일경제 (2026-12-16) · 메일 아카이브 SAT-261219-81F2CB", "receivedDate": "2026-12-19", "categoryTag": "PART19 · 교육·평가", "summary4": ["[매일경제] “Return the College Scholastic Ability Test (CSAT) to Absolute Grading Again”... AI Cheating Scandal Spurs Push to Introduce Written-Response and Essay Assessments", "수집 일자: 2026-12-19 (토요일 · INDUSTRY, TECH & EDU) · 원문 코드 SAT-261219-81F2CB", "카드를 북마크해 두고 핵심 기사 분석 대상으로 승격할 수 있습니다.", "원문 수신일(2026-12-19) 기준 검증 대기·후속 추적 권장."], "summary2to3": ["[매일경제] “Return the College Scholastic Ability Test (CSAT) to Absolute Grading Again”... AI Cheating Scandal Spurs Push to Introduce Written-Response and Essay Assessments", "수집 일자: 2026-12-19 (토요일 · INDUSTRY, TECH & EDU) · 원문 코드 SAT-261219-81F2CB", "카드를 북마크해 두고 핵심 기사 분석 대상으로 승격할 수 있습니다."], "stakeholders": ["해당 산업 기업", "소비자·이용자", "규제 당국·연구계"], "coreClaim": "[매일경제] “Return the College Scholastic Ability Test (CSAT) to Absolute Grading Again”... AI Cheating Scandal Spurs Push to Introduce Written-Response and Essay Assessments", "keyMetrics": ["수능", "서술형"], "followUpChecks": ["원문 링크에서 최신 정정 여부 확인", "타 매체 공식 수치 교차 대조"], "sourceLogs": [{"briefingKey": "sat", "briefingLabel": "토요일 · INDUSTRY, TECH & EDU", "codeId": "SAT-261219-81F2CB", "receivedDate": "2026-12-19"}]}, {"id": "a19-l9", "archiveDate": "2026-12-19", "codeId": "LK-261219-EBFCFB", "briefingKey": "lunch", "briefingLabel": "점심 · LUNCH EXPLORE 2.0", "date": "2026-12-19", "category": "바이오·정책", "isCore": false, "isCompact": true, "title": "美 FDA, 40년 만에 임상시험 규제 대수술…신약개발 환경 대변화 예고", "subtitle": "헬스코리아뉴스 · LK-261219-EBFCFB", "tags": ["FDA", "임상규제"], "factBadges": [{"label": "FACT", "text": "Gmail 브리핑(점심 · LUNCH EXPLORE 2.0, 2026-12-19)에 수록된 실제 기사입니다. 출처: 헬스코리아뉴스 (2026-12-19), 식별자: LK-261219-EBFCFB."}, {"label": "UNCERTAIN", "text": "상세 본문 분석(5W1H·STAR·반론)은 원문 확인 또는 Phase 2 자동 요약 연동 후 확장됩니다."}], "summary3": ["[헬스코리아뉴스] 美 FDA, 40년 만에 임상시험 규제 대수술…신약개발 환경 대변화 예고", "수집 일자: 2026-12-19 (점심 · LUNCH EXPLORE 2.0) · 원문 코드 LK-261219-EBFCFB", "카드를 북마크해 두고 핵심 기사 분석 대상으로 승격할 수 있습니다."], "w5h1": {"who": "보도 매체: 헬스코리아뉴스", "when": "2026-12-19", "where": "Gmail 브리핑 아카이브", "what": "美 FDA, 40년 만에 임상시험 규제 대수술…신약개발 환경 대변화 예고", "why": "바이오·정책 영역의 주요 동향으로 브리핑에 선정됨", "how": "메일 원문 식별자 LK-261219-EBFCFB 기준 수록"}, "star": {"applicable": false, "note": "해당 없음 — 원문 헤드라인 기반 아카이브 항목입니다. 원문 열람 후 STAR 사례로 확장하세요."}, "counterargument": "아카이브 요약 항목이므로 원문 보도 시각과 이해관계자별 반론을 함께 대조하는 것을 권장합니다.", "takeawayPrep": "지원 직무와 연결되는 바이오·정책 최신 동향 키워드(\"FDA\")로 면접 답변 소재를 메모해 두세요.", "takeawayWork": "바이오·정책 영역의 변화 신호로 기록하고, 팀의 의사결정·리스크 점검 체크리스트와 연결해 보세요.", "sources": [{"title": "헬스코리아뉴스 (2026-12-19) · 메일 아카이브 LK-261219-EBFCFB", "url": ""}], "linkedExprIds": [], "tier": "compressed", "score": 71, "priority": "MEDIUM", "author": "확인 불가 (기사 원문/매체 기준)", "url": "", "sourceDisplay": "헬스코리아뉴스 (2026-12-19) · 메일 아카이브 LK-261219-EBFCFB", "receivedDate": "2026-12-19", "categoryTag": "PART19 · 바이오·정책", "summary4": ["[헬스코리아뉴스] 美 FDA, 40년 만에 임상시험 규제 대수술…신약개발 환경 대변화 예고", "수집 일자: 2026-12-19 (점심 · LUNCH EXPLORE 2.0) · 원문 코드 LK-261219-EBFCFB", "카드를 북마크해 두고 핵심 기사 분석 대상으로 승격할 수 있습니다.", "원문 수신일(2026-12-19) 기준 검증 대기·후속 추적 권장."], "summary2to3": ["[헬스코리아뉴스] 美 FDA, 40년 만에 임상시험 규제 대수술…신약개발 환경 대변화 예고", "수집 일자: 2026-12-19 (점심 · LUNCH EXPLORE 2.0) · 원문 코드 LK-261219-EBFCFB", "카드를 북마크해 두고 핵심 기사 분석 대상으로 승격할 수 있습니다."], "stakeholders": ["해당 산업 기업", "소비자·이용자", "규제 당국·연구계"], "coreClaim": "[헬스코리아뉴스] 美 FDA, 40년 만에 임상시험 규제 대수술…신약개발 환경 대변화 예고", "keyMetrics": ["FDA", "임상규제"], "followUpChecks": ["원문 링크에서 최신 정정 여부 확인", "타 매체 공식 수치 교차 대조"], "sourceLogs": [{"briefingKey": "lunch", "briefingLabel": "점심 · LUNCH EXPLORE 2.0", "codeId": "LK-261219-EBFCFB", "receivedDate": "2026-12-19"}]}, {"id": "a19-l14", "archiveDate": "2026-12-19", "codeId": "LK-261219-94E732", "briefingKey": "lunch", "briefingLabel": "점심 · LUNCH EXPLORE 2.0", "date": "2026-12-19", "category": "인문·철학", "isCore": false, "isCompact": true, "title": "\"모든 것을 무심하게 대하고 미덕이 아니면 신경 쓰지 말라\" [안광복의 주말의 철학]", "subtitle": "조선일보 · LK-261219-94E732", "tags": ["철학", "스토아"], "factBadges": [{"label": "FACT", "text": "Gmail 브리핑(점심 · LUNCH EXPLORE 2.0, 2026-12-19)에 수록된 실제 기사입니다. 출처: 조선일보 (2026-12-19), 식별자: LK-261219-94E732."}, {"label": "UNCERTAIN", "text": "상세 본문 분석(5W1H·STAR·반론)은 원문 확인 또는 Phase 2 자동 요약 연동 후 확장됩니다."}], "summary3": ["[조선일보] \"모든 것을 무심하게 대하고 미덕이 아니면 신경 쓰지 말라\" [안광복의 주말의 철학]", "수집 일자: 2026-12-19 (점심 · LUNCH EXPLORE 2.0) · 원문 코드 LK-261219-94E732", "카드를 북마크해 두고 핵심 기사 분석 대상으로 승격할 수 있습니다."], "w5h1": {"who": "보도 매체: 조선일보", "when": "2026-12-19", "where": "Gmail 브리핑 아카이브", "what": "\"모든 것을 무심하게 대하고 미덕이 아니면 신경 쓰지 말라\" [안광복의 주말의 철학]", "why": "인문·철학 영역의 주요 동향으로 브리핑에 선정됨", "how": "메일 원문 식별자 LK-261219-94E732 기준 수록"}, "star": {"applicable": false, "note": "해당 없음 — 원문 헤드라인 기반 아카이브 항목입니다. 원문 열람 후 STAR 사례로 확장하세요."}, "counterargument": "아카이브 요약 항목이므로 원문 보도 시각과 이해관계자별 반론을 함께 대조하는 것을 권장합니다.", "takeawayPrep": "지원 직무와 연결되는 인문·철학 최신 동향 키워드(\"철학\")로 면접 답변 소재를 메모해 두세요.", "takeawayWork": "인문·철학 영역의 변화 신호로 기록하고, 팀의 의사결정·리스크 점검 체크리스트와 연결해 보세요.", "sources": [{"title": "조선일보 (2026-12-19) · 메일 아카이브 LK-261219-94E732", "url": ""}], "linkedExprIds": [], "tier": "compressed", "score": 71, "priority": "MEDIUM", "author": "확인 불가 (기사 원문/매체 기준)", "url": "", "sourceDisplay": "조선일보 (2026-12-19) · 메일 아카이브 LK-261219-94E732", "receivedDate": "2026-12-19", "categoryTag": "PART19 · 인문·철학", "summary4": ["[조선일보] \"모든 것을 무심하게 대하고 미덕이 아니면 신경 쓰지 말라\" [안광복의 주말의 철학]", "수집 일자: 2026-12-19 (점심 · LUNCH EXPLORE 2.0) · 원문 코드 LK-261219-94E732", "카드를 북마크해 두고 핵심 기사 분석 대상으로 승격할 수 있습니다.", "원문 수신일(2026-12-19) 기준 검증 대기·후속 추적 권장."], "summary2to3": ["[조선일보] \"모든 것을 무심하게 대하고 미덕이 아니면 신경 쓰지 말라\" [안광복의 주말의 철학]", "수집 일자: 2026-12-19 (점심 · LUNCH EXPLORE 2.0) · 원문 코드 LK-261219-94E732", "카드를 북마크해 두고 핵심 기사 분석 대상으로 승격할 수 있습니다."], "stakeholders": ["해당 산업 기업", "소비자·이용자", "규제 당국·연구계"], "coreClaim": "[조선일보] \"모든 것을 무심하게 대하고 미덕이 아니면 신경 쓰지 말라\" [안광복의 주말의 철학]", "keyMetrics": ["철학", "스토아"], "followUpChecks": ["원문 링크에서 최신 정정 여부 확인", "타 매체 공식 수치 교차 대조"], "sourceLogs": [{"briefingKey": "lunch", "briefingLabel": "점심 · LUNCH EXPLORE 2.0", "codeId": "LK-261219-94E732", "receivedDate": "2026-12-19"}]}, {"id": "a19-s5", "archiveDate": "2026-12-19", "codeId": "SAT-261219-2CCF13", "briefingKey": "sat", "briefingLabel": "토요일 · INDUSTRY, TECH & EDU", "date": "2026-12-18", "category": "국제·안보", "isCore": false, "isCompact": true, "title": "HD현대, 페루서 조선·방산 협력 서명식…잠수함·상선 협력 확대", "subtitle": "전자신문 · SAT-261219-2CCF13", "tags": ["방산", "HD현대"], "factBadges": [{"label": "FACT", "text": "Gmail 브리핑(토요일 · INDUSTRY, TECH & EDU, 2026-12-19)에 수록된 실제 기사입니다. 출처: 전자신문 (2026-12-18), 식별자: SAT-261219-2CCF13."}, {"label": "UNCERTAIN", "text": "상세 본문 분석(5W1H·STAR·반론)은 원문 확인 또는 Phase 2 자동 요약 연동 후 확장됩니다."}], "summary3": ["[전자신문] HD현대, 페루서 조선·방산 협력 서명식…잠수함·상선 협력 확대", "수집 일자: 2026-12-19 (토요일 · INDUSTRY, TECH & EDU) · 원문 코드 SAT-261219-2CCF13", "카드를 북마크해 두고 핵심 기사 분석 대상으로 승격할 수 있습니다."], "w5h1": {"who": "보도 매체: 전자신문", "when": "2026-12-18", "where": "Gmail 브리핑 아카이브", "what": "HD현대, 페루서 조선·방산 협력 서명식…잠수함·상선 협력 확대", "why": "국제·안보 영역의 주요 동향으로 브리핑에 선정됨", "how": "메일 원문 식별자 SAT-261219-2CCF13 기준 수록"}, "star": {"applicable": false, "note": "해당 없음 — 원문 헤드라인 기반 아카이브 항목입니다. 원문 열람 후 STAR 사례로 확장하세요."}, "counterargument": "아카이브 요약 항목이므로 원문 보도 시각과 이해관계자별 반론을 함께 대조하는 것을 권장합니다.", "takeawayPrep": "지원 직무와 연결되는 국제·안보 최신 동향 키워드(\"방산\")로 면접 답변 소재를 메모해 두세요.", "takeawayWork": "국제·안보 영역의 변화 신호로 기록하고, 팀의 의사결정·리스크 점검 체크리스트와 연결해 보세요.", "sources": [{"title": "전자신문 (2026-12-18) · 메일 아카이브 SAT-261219-2CCF13", "url": ""}], "linkedExprIds": [], "tier": "compressed", "score": 71, "priority": "MEDIUM", "author": "확인 불가 (기사 원문/매체 기준)", "url": "", "sourceDisplay": "전자신문 (2026-12-18) · 메일 아카이브 SAT-261219-2CCF13", "receivedDate": "2026-12-19", "categoryTag": "PART19 · 국제·안보", "summary4": ["[전자신문] HD현대, 페루서 조선·방산 협력 서명식…잠수함·상선 협력 확대", "수집 일자: 2026-12-19 (토요일 · INDUSTRY, TECH & EDU) · 원문 코드 SAT-261219-2CCF13", "카드를 북마크해 두고 핵심 기사 분석 대상으로 승격할 수 있습니다.", "원문 수신일(2026-12-19) 기준 검증 대기·후속 추적 권장."], "summary2to3": ["[전자신문] HD현대, 페루서 조선·방산 협력 서명식…잠수함·상선 협력 확대", "수집 일자: 2026-12-19 (토요일 · INDUSTRY, TECH & EDU) · 원문 코드 SAT-261219-2CCF13", "카드를 북마크해 두고 핵심 기사 분석 대상으로 승격할 수 있습니다."], "stakeholders": ["해당 산업 기업", "소비자·이용자", "규제 당국·연구계"], "coreClaim": "[전자신문] HD현대, 페루서 조선·방산 협력 서명식…잠수함·상선 협력 확대", "keyMetrics": ["방산", "HD현대"], "followUpChecks": ["원문 링크에서 최신 정정 여부 확인", "타 매체 공식 수치 교차 대조"], "sourceLogs": [{"briefingKey": "sat", "briefingLabel": "토요일 · INDUSTRY, TECH & EDU", "codeId": "SAT-261219-2CCF13", "receivedDate": "2026-12-19"}]}, {"id": "a19-s14", "archiveDate": "2026-12-19", "codeId": "SAT-261219-08D6AA", "briefingKey": "sat", "briefingLabel": "토요일 · INDUSTRY, TECH & EDU", "date": "2026-12-16", "category": "국제·안보", "isCore": false, "isCompact": true, "title": "Korea's Favorability Rises in the U.S. and Europe, Falls in Asia ... Why?", "subtitle": "매일경제 · SAT-261219-08D6AA", "tags": ["한국 이미지", "외교"], "factBadges": [{"label": "FACT", "text": "Gmail 브리핑(토요일 · INDUSTRY, TECH & EDU, 2026-12-19)에 수록된 실제 기사입니다. 출처: 매일경제 (2026-12-16), 식별자: SAT-261219-08D6AA."}, {"label": "UNCERTAIN", "text": "상세 본문 분석(5W1H·STAR·반론)은 원문 확인 또는 Phase 2 자동 요약 연동 후 확장됩니다."}], "summary3": ["[매일경제] Korea's Favorability Rises in the U.S. and Europe, Falls in Asia ... Why?", "수집 일자: 2026-12-19 (토요일 · INDUSTRY, TECH & EDU) · 원문 코드 SAT-261219-08D6AA", "카드를 북마크해 두고 핵심 기사 분석 대상으로 승격할 수 있습니다."], "w5h1": {"who": "보도 매체: 매일경제", "when": "2026-12-16", "where": "Gmail 브리핑 아카이브", "what": "Korea's Favorability Rises in the U.S. and Europe, Falls in Asia ... Why?", "why": "국제·안보 영역의 주요 동향으로 브리핑에 선정됨", "how": "메일 원문 식별자 SAT-261219-08D6AA 기준 수록"}, "star": {"applicable": false, "note": "해당 없음 — 원문 헤드라인 기반 아카이브 항목입니다. 원문 열람 후 STAR 사례로 확장하세요."}, "counterargument": "아카이브 요약 항목이므로 원문 보도 시각과 이해관계자별 반론을 함께 대조하는 것을 권장합니다.", "takeawayPrep": "지원 직무와 연결되는 국제·안보 최신 동향 키워드(\"한국 이미지\")로 면접 답변 소재를 메모해 두세요.", "takeawayWork": "국제·안보 영역의 변화 신호로 기록하고, 팀의 의사결정·리스크 점검 체크리스트와 연결해 보세요.", "sources": [{"title": "매일경제 (2026-12-16) · 메일 아카이브 SAT-261219-08D6AA", "url": ""}], "linkedExprIds": [], "tier": "compressed", "score": 71, "priority": "MEDIUM", "author": "확인 불가 (기사 원문/매체 기준)", "url": "", "sourceDisplay": "매일경제 (2026-12-16) · 메일 아카이브 SAT-261219-08D6AA", "receivedDate": "2026-12-19", "categoryTag": "PART19 · 국제·안보", "summary4": ["[매일경제] Korea's Favorability Rises in the U.S. and Europe, Falls in Asia ... Why?", "수집 일자: 2026-12-19 (토요일 · INDUSTRY, TECH & EDU) · 원문 코드 SAT-261219-08D6AA", "카드를 북마크해 두고 핵심 기사 분석 대상으로 승격할 수 있습니다.", "원문 수신일(2026-12-19) 기준 검증 대기·후속 추적 권장."], "summary2to3": ["[매일경제] Korea's Favorability Rises in the U.S. and Europe, Falls in Asia ... Why?", "수집 일자: 2026-12-19 (토요일 · INDUSTRY, TECH & EDU) · 원문 코드 SAT-261219-08D6AA", "카드를 북마크해 두고 핵심 기사 분석 대상으로 승격할 수 있습니다."], "stakeholders": ["해당 산업 기업", "소비자·이용자", "규제 당국·연구계"], "coreClaim": "[매일경제] Korea's Favorability Rises in the U.S. and Europe, Falls in Asia ... Why?", "keyMetrics": ["한국 이미지", "외교"], "followUpChecks": ["원문 링크에서 최신 정정 여부 확인", "타 매체 공식 수치 교차 대조"], "sourceLogs": [{"briefingKey": "sat", "briefingLabel": "토요일 · INDUSTRY, TECH & EDU", "codeId": "SAT-261219-08D6AA", "receivedDate": "2026-12-19"}]}, {"id": "a18-l1", "archiveDate": "2026-12-18", "codeId": "LG-261218-00D732", "briefingKey": "lunch", "briefingLabel": "점심 · LUNCH EXPLORE 2.0", "date": "2026-12-18", "category": "AI·과학", "isCore": false, "isCompact": true, "title": "Anthropic releases hundreds of AI biology ‘conjectures’ — and offers $100 million for testing them", "subtitle": "Nature · LG-261218-00D732", "tags": ["Anthropic", "바이오"], "factBadges": [{"label": "FACT", "text": "Gmail 브리핑(점심 · LUNCH EXPLORE 2.0, 2026-12-18)에 수록된 실제 기사입니다. 출처: Nature (2026-12-18), 식별자: LG-261218-00D732."}, {"label": "UNCERTAIN", "text": "상세 본문 분석(5W1H·STAR·반론)은 원문 확인 또는 Phase 2 자동 요약 연동 후 확장됩니다."}], "summary3": ["[Nature] Anthropic releases hundreds of AI biology ‘conjectures’ — and offers $100 million for testing them", "수집 일자: 2026-12-18 (점심 · LUNCH EXPLORE 2.0) · 원문 코드 LG-261218-00D732", "카드를 북마크해 두고 핵심 기사 분석 대상으로 승격할 수 있습니다."], "w5h1": {"who": "보도 매체: Nature", "when": "2026-12-18", "where": "Gmail 브리핑 아카이브", "what": "Anthropic releases hundreds of AI biology ‘conjectures’ — and offers $100 million for testing them", "why": "AI·과학 영역의 주요 동향으로 브리핑에 선정됨", "how": "메일 원문 식별자 LG-261218-00D732 기준 수록"}, "star": {"applicable": false, "note": "해당 없음 — 원문 헤드라인 기반 아카이브 항목입니다. 원문 열람 후 STAR 사례로 확장하세요."}, "counterargument": "아카이브 요약 항목이므로 원문 보도 시각과 이해관계자별 반론을 함께 대조하는 것을 권장합니다.", "takeawayPrep": "지원 직무와 연결되는 AI·과학 최신 동향 키워드(\"Anthropic\")로 면접 답변 소재를 메모해 두세요.", "takeawayWork": "AI·과학 영역의 변화 신호로 기록하고, 팀의 의사결정·리스크 점검 체크리스트와 연결해 보세요.", "sources": [{"title": "Nature (2026-12-18) · 메일 아카이브 LG-261218-00D732", "url": ""}], "linkedExprIds": [], "tier": "compressed", "score": 92, "priority": "HIGH", "author": "확인 불가 (기사 원문/매체 기준)", "url": "", "sourceDisplay": "Nature (2026-12-18) · 메일 아카이브 LG-261218-00D732", "receivedDate": "2026-12-18", "categoryTag": "PART19 · AI·과학", "summary4": ["[Nature] Anthropic releases hundreds of AI biology ‘conjectures’ — and offers $100 million for testing them", "수집 일자: 2026-12-18 (점심 · LUNCH EXPLORE 2.0) · 원문 코드 LG-261218-00D732", "카드를 북마크해 두고 핵심 기사 분석 대상으로 승격할 수 있습니다.", "원문 수신일(2026-12-18) 기준 검증 대기·후속 추적 권장."], "summary2to3": ["[Nature] Anthropic releases hundreds of AI biology ‘conjectures’ — and offers $100 million for testing them", "수집 일자: 2026-12-18 (점심 · LUNCH EXPLORE 2.0) · 원문 코드 LG-261218-00D732", "카드를 북마크해 두고 핵심 기사 분석 대상으로 승격할 수 있습니다."], "stakeholders": ["해당 산업 기업", "소비자·이용자", "규제 당국·연구계"], "coreClaim": "[Nature] Anthropic releases hundreds of AI biology ‘conjectures’ — and offers $100 million for testing them", "keyMetrics": ["Anthropic", "바이오"], "followUpChecks": ["원문 링크에서 최신 정정 여부 확인", "타 매체 공식 수치 교차 대조"], "sourceLogs": [{"briefingKey": "lunch", "briefingLabel": "점심 · LUNCH EXPLORE 2.0", "codeId": "LG-261218-00D732", "receivedDate": "2026-12-18"}]}, {"id": "a18-l2", "archiveDate": "2026-12-18", "codeId": "LG-261218-B9E3E6", "briefingKey": "lunch", "briefingLabel": "점심 · LUNCH EXPLORE 2.0", "date": "2026-12-18", "category": "AI·과학", "isCore": false, "isCompact": true, "title": "Science’s 2026 Breakthrough of the Year: AI transforms math", "subtitle": "Science | AAAS · LG-261218-B9E3E6", "tags": ["AI 수학", "Science"], "factBadges": [{"label": "FACT", "text": "Gmail 브리핑(점심 · LUNCH EXPLORE 2.0, 2026-12-18)에 수록된 실제 기사입니다. 출처: Science | AAAS (2026-12-18), 식별자: LG-261218-B9E3E6."}, {"label": "UNCERTAIN", "text": "상세 본문 분석(5W1H·STAR·반론)은 원문 확인 또는 Phase 2 자동 요약 연동 후 확장됩니다."}], "summary3": ["[Science | AAAS] Science’s 2026 Breakthrough of the Year: AI transforms math", "수집 일자: 2026-12-18 (점심 · LUNCH EXPLORE 2.0) · 원문 코드 LG-261218-B9E3E6", "카드를 북마크해 두고 핵심 기사 분석 대상으로 승격할 수 있습니다."], "w5h1": {"who": "보도 매체: Science | AAAS", "when": "2026-12-18", "where": "Gmail 브리핑 아카이브", "what": "Science’s 2026 Breakthrough of the Year: AI transforms math", "why": "AI·과학 영역의 주요 동향으로 브리핑에 선정됨", "how": "메일 원문 식별자 LG-261218-B9E3E6 기준 수록"}, "star": {"applicable": false, "note": "해당 없음 — 원문 헤드라인 기반 아카이브 항목입니다. 원문 열람 후 STAR 사례로 확장하세요."}, "counterargument": "아카이브 요약 항목이므로 원문 보도 시각과 이해관계자별 반론을 함께 대조하는 것을 권장합니다.", "takeawayPrep": "지원 직무와 연결되는 AI·과학 최신 동향 키워드(\"AI 수학\")로 면접 답변 소재를 메모해 두세요.", "takeawayWork": "AI·과학 영역의 변화 신호로 기록하고, 팀의 의사결정·리스크 점검 체크리스트와 연결해 보세요.", "sources": [{"title": "Science | AAAS (2026-12-18) · 메일 아카이브 LG-261218-B9E3E6", "url": ""}], "linkedExprIds": [], "tier": "compressed", "score": 92, "priority": "HIGH", "author": "확인 불가 (기사 원문/매체 기준)", "url": "", "sourceDisplay": "Science | AAAS (2026-12-18) · 메일 아카이브 LG-261218-B9E3E6", "receivedDate": "2026-12-18", "categoryTag": "PART19 · AI·과학", "summary4": ["[Science | AAAS] Science’s 2026 Breakthrough of the Year: AI transforms math", "수집 일자: 2026-12-18 (점심 · LUNCH EXPLORE 2.0) · 원문 코드 LG-261218-B9E3E6", "카드를 북마크해 두고 핵심 기사 분석 대상으로 승격할 수 있습니다.", "원문 수신일(2026-12-18) 기준 검증 대기·후속 추적 권장."], "summary2to3": ["[Science | AAAS] Science’s 2026 Breakthrough of the Year: AI transforms math", "수집 일자: 2026-12-18 (점심 · LUNCH EXPLORE 2.0) · 원문 코드 LG-261218-B9E3E6", "카드를 북마크해 두고 핵심 기사 분석 대상으로 승격할 수 있습니다."], "stakeholders": ["해당 산업 기업", "소비자·이용자", "규제 당국·연구계"], "coreClaim": "[Science | AAAS] Science’s 2026 Breakthrough of the Year: AI transforms math", "keyMetrics": ["AI 수학", "Science"], "followUpChecks": ["원문 링크에서 최신 정정 여부 확인", "타 매체 공식 수치 교차 대조"], "sourceLogs": [{"briefingKey": "lunch", "briefingLabel": "점심 · LUNCH EXPLORE 2.0", "codeId": "LG-261218-B9E3E6", "receivedDate": "2026-12-18"}]}, {"id": "art-18-eco1", "archiveDate": "2026-12-18", "codeId": "ECO-261218-BAB2E7", "briefingKey": "morning", "briefingLabel": "아침 · SHINSEGAE BRIEF", "date": "2026-12-17", "category": "거시·경제", "isCore": true, "isCompact": false, "title": "AI will redraw the boundaries of companies", "subtitle": "The Economist 분석 — 거래비용 하락과 에이전트 확산이 기업 규모·외주·조직 경계를 재편", "tags": ["The Economist", "AI 조직", "기업 경계", "거시"], "factBadges": [{"label": "FACT", "text": "2026년 12월 17일 The Economist Finance & Economics 섹션에 게재된 분석 기사입니다 (메일 식별자 ECO-261218-BAB2E7)."}, {"label": "INTERPRETATION", "text": "기업이 내부에 두어야 할 기능과 외부 AI·전문가로 대체할 기능의 경계가 비용 구조에 따라 다시 그어질 수 있다는 시각을 제시합니다."}, {"label": "UNCERTAIN", "text": "전통 대기업의 실제 인력·부서 축소 속도는 산업별 규제와 책임 소재 정립에 따라 달라질 수 있습니다."}], "summary3": ["AI가 내부 조정·거래 비용을 낮추면서 기업의 적정 규모와 조직 경계가 재편되는 흐름을 다룹니다.", "단순 도구 도입을 넘어 \"어떤 일을 내재화하고 어떤 일을 외부화·자동화할지\" 재설계하는 것이 핵심 과제로 부상했습니다.", "같은 날 아침 브리핑의 \"고용한파·신규채용 70만 개 감소\" 보도와 맞물려 취업 준비 전략 점검에 참고할 만합니다."], "w5h1": {"who": "글로벌 기업·경영진·노동시장", "when": "2026-12-17 보도 (12/18 아침 브리핑 수록)", "where": "글로벌 경제 전반", "what": "AI로 인한 기업 조직 경계 재편 분석", "why": "정보 처리 및 내부 조정 비용이 구조적으로 낮아지고 있기 때문", "how": "경제학적 기업 이론 관점에서 AI 확산의 장기 파급력 해석"}, "star": {"applicable": false, "note": "해당 없음 — 글로벌 경제지 분석 칼럼입니다."}, "counterargument": "보안·책임·브랜드 신뢰가 중요한 업무는 거래비용이 낮아져도 쉽게 외주화·자동화하기 어렵다는 반론이 가능합니다.", "takeawayPrep": "조직이 작아지고 정예화될수록 \"AI가 대체하기 어려운 문제 정의·대인 조율·최종 책임 역량\"을 포트폴리오에 드러내는 것이 유리합니다.", "takeawayWork": "우리 팀이 지금 내부에서 꼭 직접 해야 하는 핵심 역량(Core)과 표준화·자동화할 영역을 한 번 구분해 보세요.", "sources": [{"title": "The Economist (2026-12-17)", "url": "https://www.economist.com/finance-and-economics/2026/12/17/ai-will-redraw-the-boundaries-of-companies"}], "linkedExprIds": ["set-4"], "tier": "deep", "score": 88, "priority": "HIGH", "author": "확인 불가 (기사 원문/매체 기준)", "url": "https://www.economist.com/finance-and-economics/2026/12/17/ai-will-redraw-the-boundaries-of-companies", "sourceDisplay": "The Economist (2026-12-17)", "receivedDate": "2026-12-18", "categoryTag": "PART19 · 거시·경제", "summary4": ["AI가 내부 조정·거래 비용을 낮추면서 기업의 적정 규모와 조직 경계가 재편되는 흐름을 다룹니다.", "단순 도구 도입을 넘어 \"어떤 일을 내재화하고 어떤 일을 외부화·자동화할지\" 재설계하는 것이 핵심 과제로 부상했습니다.", "같은 날 아침 브리핑의 \"고용한파·신규채용 70만 개 감소\" 보도와 맞물려 취업 준비 전략 점검에 참고할 만합니다.", "원문 수신일(2026-12-18) 기준 검증 대기·후속 추적 권장."], "summary2to3": ["AI가 내부 조정·거래 비용을 낮추면서 기업의 적정 규모와 조직 경계가 재편되는 흐름을 다룹니다.", "단순 도구 도입을 넘어 \"어떤 일을 내재화하고 어떤 일을 외부화·자동화할지\" 재설계하는 것이 핵심 과제로 부상했습니다.", "같은 날 아침 브리핑의 \"고용한파·신규채용 70만 개 감소\" 보도와 맞물려 취업 준비 전략 점검에 참고할 만합니다."], "stakeholders": ["해당 산업 기업", "소비자·이용자", "규제 당국·연구계"], "coreClaim": "AI가 내부 조정·거래 비용을 낮추면서 기업의 적정 규모와 조직 경계가 재편되는 흐름을 다룹니다.", "keyMetrics": ["The Economist", "AI 조직", "기업 경계", "거시"], "followUpChecks": ["원문 링크에서 최신 정정 여부 확인", "타 매체 공식 수치 교차 대조"], "sourceLogs": [{"briefingKey": "morning", "briefingLabel": "아침 · SHINSEGAE BRIEF", "codeId": "ECO-261218-BAB2E7", "receivedDate": "2026-12-18"}]}, {"id": "a18-m2", "archiveDate": "2026-12-18", "codeId": "ECO-261218-462503", "briefingKey": "morning", "briefingLabel": "아침 · SHINSEGAE BRIEF", "date": "2026-12-17", "category": "거시·경제", "isCore": false, "isCompact": true, "title": "Indians are borrowing against their family gold", "subtitle": "The Economist · ECO-261218-462503", "tags": ["인도", "가계금융"], "factBadges": [{"label": "FACT", "text": "Gmail 브리핑(아침 · SHINSEGAE BRIEF, 2026-12-18)에 수록된 실제 기사입니다. 출처: The Economist (2026-12-17), 식별자: ECO-261218-462503."}, {"label": "UNCERTAIN", "text": "상세 본문 분석(5W1H·STAR·반론)은 원문 확인 또는 Phase 2 자동 요약 연동 후 확장됩니다."}], "summary3": ["[The Economist] Indians are borrowing against their family gold", "수집 일자: 2026-12-18 (아침 · SHINSEGAE BRIEF) · 원문 코드 ECO-261218-462503", "카드를 북마크해 두고 핵심 기사 분석 대상으로 승격할 수 있습니다."], "w5h1": {"who": "보도 매체: The Economist", "when": "2026-12-17", "where": "Gmail 브리핑 아카이브", "what": "Indians are borrowing against their family gold", "why": "거시·경제 영역의 주요 동향으로 브리핑에 선정됨", "how": "메일 원문 식별자 ECO-261218-462503 기준 수록"}, "star": {"applicable": false, "note": "해당 없음 — 원문 헤드라인 기반 아카이브 항목입니다. 원문 열람 후 STAR 사례로 확장하세요."}, "counterargument": "아카이브 요약 항목이므로 원문 보도 시각과 이해관계자별 반론을 함께 대조하는 것을 권장합니다.", "takeawayPrep": "지원 직무와 연결되는 거시·경제 최신 동향 키워드(\"인도\")로 면접 답변 소재를 메모해 두세요.", "takeawayWork": "거시·경제 영역의 변화 신호로 기록하고, 팀의 의사결정·리스크 점검 체크리스트와 연결해 보세요.", "sources": [{"title": "The Economist (2026-12-17)", "url": "https://www.economist.com/finance-and-economics/2026/12/17/indians-are-borrowing-against-their-family-gold"}], "linkedExprIds": [], "tier": "compressed", "score": 83, "priority": "HIGH", "author": "확인 불가 (기사 원문/매체 기준)", "url": "https://www.economist.com/finance-and-economics/2026/12/17/indians-are-borrowing-against-their-family-gold", "sourceDisplay": "The Economist (2026-12-17)", "receivedDate": "2026-12-18", "categoryTag": "PART19 · 거시·경제", "summary4": ["[The Economist] Indians are borrowing against their family gold", "수집 일자: 2026-12-18 (아침 · SHINSEGAE BRIEF) · 원문 코드 ECO-261218-462503", "카드를 북마크해 두고 핵심 기사 분석 대상으로 승격할 수 있습니다.", "원문 수신일(2026-12-18) 기준 검증 대기·후속 추적 권장."], "summary2to3": ["[The Economist] Indians are borrowing against their family gold", "수집 일자: 2026-12-18 (아침 · SHINSEGAE BRIEF) · 원문 코드 ECO-261218-462503", "카드를 북마크해 두고 핵심 기사 분석 대상으로 승격할 수 있습니다."], "stakeholders": ["해당 산업 기업", "소비자·이용자", "규제 당국·연구계"], "coreClaim": "[The Economist] Indians are borrowing against their family gold", "keyMetrics": ["인도", "가계금융"], "followUpChecks": ["원문 링크에서 최신 정정 여부 확인", "타 매체 공식 수치 교차 대조"], "sourceLogs": [{"briefingKey": "morning", "briefingLabel": "아침 · SHINSEGAE BRIEF", "codeId": "ECO-261218-462503", "receivedDate": "2026-12-18"}]}, {"id": "a18-n1", "archiveDate": "2026-12-18", "codeId": "NGL-261218-B4AB3C", "briefingKey": "night", "briefingLabel": "밤 · NIGHT BRIEF 2.0", "date": "2026-12-18", "category": "거시·경제", "isCore": false, "isCompact": true, "title": "US retail investors’ exposure to AI stocks grows to more than a third", "subtitle": "FT · NGL-261218-B4AB3C", "tags": ["AI 주식", "미국 개인투자"], "factBadges": [{"label": "FACT", "text": "Gmail 브리핑(밤 · NIGHT BRIEF 2.0, 2026-12-18)에 수록된 실제 기사입니다. 출처: FT (2026-12-18), 식별자: NGL-261218-B4AB3C."}, {"label": "UNCERTAIN", "text": "상세 본문 분석(5W1H·STAR·반론)은 원문 확인 또는 Phase 2 자동 요약 연동 후 확장됩니다."}], "summary3": ["[FT] US retail investors’ exposure to AI stocks grows to more than a third", "수집 일자: 2026-12-18 (밤 · NIGHT BRIEF 2.0) · 원문 코드 NGL-261218-B4AB3C", "카드를 북마크해 두고 핵심 기사 분석 대상으로 승격할 수 있습니다."], "w5h1": {"who": "보도 매체: FT", "when": "2026-12-18", "where": "Gmail 브리핑 아카이브", "what": "US retail investors’ exposure to AI stocks grows to more than a third", "why": "거시·경제 영역의 주요 동향으로 브리핑에 선정됨", "how": "메일 원문 식별자 NGL-261218-B4AB3C 기준 수록"}, "star": {"applicable": false, "note": "해당 없음 — 원문 헤드라인 기반 아카이브 항목입니다. 원문 열람 후 STAR 사례로 확장하세요."}, "counterargument": "아카이브 요약 항목이므로 원문 보도 시각과 이해관계자별 반론을 함께 대조하는 것을 권장합니다.", "takeawayPrep": "지원 직무와 연결되는 거시·경제 최신 동향 키워드(\"AI 주식\")로 면접 답변 소재를 메모해 두세요.", "takeawayWork": "거시·경제 영역의 변화 신호로 기록하고, 팀의 의사결정·리스크 점검 체크리스트와 연결해 보세요.", "sources": [{"title": "FT (2026-12-18) · 메일 아카이브 NGL-261218-B4AB3C", "url": ""}], "linkedExprIds": [], "tier": "compressed", "score": 83, "priority": "HIGH", "author": "확인 불가 (기사 원문/매체 기준)", "url": "", "sourceDisplay": "FT (2026-12-18) · 메일 아카이브 NGL-261218-B4AB3C", "receivedDate": "2026-12-18", "categoryTag": "PART19 · 거시·경제", "summary4": ["[FT] US retail investors’ exposure to AI stocks grows to more than a third", "수집 일자: 2026-12-18 (밤 · NIGHT BRIEF 2.0) · 원문 코드 NGL-261218-B4AB3C", "카드를 북마크해 두고 핵심 기사 분석 대상으로 승격할 수 있습니다.", "원문 수신일(2026-12-18) 기준 검증 대기·후속 추적 권장."], "summary2to3": ["[FT] US retail investors’ exposure to AI stocks grows to more than a third", "수집 일자: 2026-12-18 (밤 · NIGHT BRIEF 2.0) · 원문 코드 NGL-261218-B4AB3C", "카드를 북마크해 두고 핵심 기사 분석 대상으로 승격할 수 있습니다."], "stakeholders": ["해당 산업 기업", "소비자·이용자", "규제 당국·연구계"], "coreClaim": "[FT] US retail investors’ exposure to AI stocks grows to more than a third", "keyMetrics": ["AI 주식", "미국 개인투자"], "followUpChecks": ["원문 링크에서 최신 정정 여부 확인", "타 매체 공식 수치 교차 대조"], "sourceLogs": [{"briefingKey": "night", "briefingLabel": "밤 · NIGHT BRIEF 2.0", "codeId": "NGL-261218-B4AB3C", "receivedDate": "2026-12-18"}]}, {"id": "a18-m4", "archiveDate": "2026-12-18", "codeId": "A-261218-92F4C1", "briefingKey": "morning", "briefingLabel": "아침 · SHINSEGAE BRIEF", "date": "2026-12-17", "category": "리테일·비즈니스", "isCore": false, "isCompact": true, "title": "신세계백화점 강남점, 국내 최초 연매출 4조원 돌파…이세탄 신주쿠와 나란히", "subtitle": "비즈트리뷴 · A-261218-92F4C1", "tags": ["신세계 강남점", "4조 원"], "factBadges": [{"label": "FACT", "text": "Gmail 브리핑(아침 · SHINSEGAE BRIEF, 2026-12-18)에 수록된 실제 기사입니다. 출처: 비즈트리뷴 (2026-12-17), 식별자: A-261218-92F4C1."}, {"label": "UNCERTAIN", "text": "상세 본문 분석(5W1H·STAR·반론)은 원문 확인 또는 Phase 2 자동 요약 연동 후 확장됩니다."}], "summary3": ["[비즈트리뷴] 신세계백화점 강남점, 국내 최초 연매출 4조원 돌파…이세탄 신주쿠와 나란히", "수집 일자: 2026-12-18 (아침 · SHINSEGAE BRIEF) · 원문 코드 A-261218-92F4C1", "카드를 북마크해 두고 핵심 기사 분석 대상으로 승격할 수 있습니다."], "w5h1": {"who": "보도 매체: 비즈트리뷴", "when": "2026-12-17", "where": "Gmail 브리핑 아카이브", "what": "신세계백화점 강남점, 국내 최초 연매출 4조원 돌파…이세탄 신주쿠와 나란히", "why": "리테일·비즈니스 영역의 주요 동향으로 브리핑에 선정됨", "how": "메일 원문 식별자 A-261218-92F4C1 기준 수록"}, "star": {"applicable": false, "note": "해당 없음 — 원문 헤드라인 기반 아카이브 항목입니다. 원문 열람 후 STAR 사례로 확장하세요."}, "counterargument": "아카이브 요약 항목이므로 원문 보도 시각과 이해관계자별 반론을 함께 대조하는 것을 권장합니다.", "takeawayPrep": "지원 직무와 연결되는 리테일·비즈니스 최신 동향 키워드(\"신세계 강남점\")로 면접 답변 소재를 메모해 두세요.", "takeawayWork": "리테일·비즈니스 영역의 변화 신호로 기록하고, 팀의 의사결정·리스크 점검 체크리스트와 연결해 보세요.", "sources": [{"title": "비즈트리뷴 (2026-12-17) · 메일 아카이브 A-261218-92F4C1", "url": ""}], "linkedExprIds": [], "tier": "compressed", "score": 80, "priority": "MEDIUM", "author": "확인 불가 (기사 원문/매체 기준)", "url": "", "sourceDisplay": "비즈트리뷴 (2026-12-17) · 메일 아카이브 A-261218-92F4C1", "receivedDate": "2026-12-18", "categoryTag": "PART19 · 리테일·비즈니스", "summary4": ["[비즈트리뷴] 신세계백화점 강남점, 국내 최초 연매출 4조원 돌파…이세탄 신주쿠와 나란히", "수집 일자: 2026-12-18 (아침 · SHINSEGAE BRIEF) · 원문 코드 A-261218-92F4C1", "카드를 북마크해 두고 핵심 기사 분석 대상으로 승격할 수 있습니다.", "원문 수신일(2026-12-18) 기준 검증 대기·후속 추적 권장."], "summary2to3": ["[비즈트리뷴] 신세계백화점 강남점, 국내 최초 연매출 4조원 돌파…이세탄 신주쿠와 나란히", "수집 일자: 2026-12-18 (아침 · SHINSEGAE BRIEF) · 원문 코드 A-261218-92F4C1", "카드를 북마크해 두고 핵심 기사 분석 대상으로 승격할 수 있습니다."], "stakeholders": ["해당 산업 기업", "소비자·이용자", "규제 당국·연구계"], "coreClaim": "[비즈트리뷴] 신세계백화점 강남점, 국내 최초 연매출 4조원 돌파…이세탄 신주쿠와 나란히", "keyMetrics": ["신세계 강남점", "4조 원"], "followUpChecks": ["원문 링크에서 최신 정정 여부 확인", "타 매체 공식 수치 교차 대조"], "sourceLogs": [{"briefingKey": "morning", "briefingLabel": "아침 · SHINSEGAE BRIEF", "codeId": "A-261218-92F4C1", "receivedDate": "2026-12-18"}]}, {"id": "a18-m8", "archiveDate": "2026-12-18", "codeId": "G-261218-610DD8", "briefingKey": "morning", "briefingLabel": "아침 · SHINSEGAE BRIEF", "date": "2026-12-18", "category": "산업·반도체", "isCore": false, "isCompact": true, "title": "폴라리스쓰리디, 산업용 휴머노이드 로봇 내년 출시…\"다크팩토리 구현 목표\"", "subtitle": "MTN · G-261218-610DD8", "tags": ["휴머노이드", "로봇"], "factBadges": [{"label": "FACT", "text": "Gmail 브리핑(아침 · SHINSEGAE BRIEF, 2026-12-18)에 수록된 실제 기사입니다. 출처: MTN (2026-12-18), 식별자: G-261218-610DD8."}, {"label": "UNCERTAIN", "text": "상세 본문 분석(5W1H·STAR·반론)은 원문 확인 또는 Phase 2 자동 요약 연동 후 확장됩니다."}], "summary3": ["[MTN] 폴라리스쓰리디, 산업용 휴머노이드 로봇 내년 출시…\"다크팩토리 구현 목표\"", "수집 일자: 2026-12-18 (아침 · SHINSEGAE BRIEF) · 원문 코드 G-261218-610DD8", "카드를 북마크해 두고 핵심 기사 분석 대상으로 승격할 수 있습니다."], "w5h1": {"who": "보도 매체: MTN", "when": "2026-12-18", "where": "Gmail 브리핑 아카이브", "what": "폴라리스쓰리디, 산업용 휴머노이드 로봇 내년 출시…\"다크팩토리 구현 목표\"", "why": "산업·반도체 영역의 주요 동향으로 브리핑에 선정됨", "how": "메일 원문 식별자 G-261218-610DD8 기준 수록"}, "star": {"applicable": false, "note": "해당 없음 — 원문 헤드라인 기반 아카이브 항목입니다. 원문 열람 후 STAR 사례로 확장하세요."}, "counterargument": "아카이브 요약 항목이므로 원문 보도 시각과 이해관계자별 반론을 함께 대조하는 것을 권장합니다.", "takeawayPrep": "지원 직무와 연결되는 산업·반도체 최신 동향 키워드(\"휴머노이드\")로 면접 답변 소재를 메모해 두세요.", "takeawayWork": "산업·반도체 영역의 변화 신호로 기록하고, 팀의 의사결정·리스크 점검 체크리스트와 연결해 보세요.", "sources": [{"title": "MTN (2026-12-18) · 메일 아카이브 G-261218-610DD8", "url": ""}], "linkedExprIds": [], "tier": "compressed", "score": 80, "priority": "MEDIUM", "author": "확인 불가 (기사 원문/매체 기준)", "url": "", "sourceDisplay": "MTN (2026-12-18) · 메일 아카이브 G-261218-610DD8", "receivedDate": "2026-12-18", "categoryTag": "PART19 · 산업·반도체", "summary4": ["[MTN] 폴라리스쓰리디, 산업용 휴머노이드 로봇 내년 출시…\"다크팩토리 구현 목표\"", "수집 일자: 2026-12-18 (아침 · SHINSEGAE BRIEF) · 원문 코드 G-261218-610DD8", "카드를 북마크해 두고 핵심 기사 분석 대상으로 승격할 수 있습니다.", "원문 수신일(2026-12-18) 기준 검증 대기·후속 추적 권장."], "summary2to3": ["[MTN] 폴라리스쓰리디, 산업용 휴머노이드 로봇 내년 출시…\"다크팩토리 구현 목표\"", "수집 일자: 2026-12-18 (아침 · SHINSEGAE BRIEF) · 원문 코드 G-261218-610DD8", "카드를 북마크해 두고 핵심 기사 분석 대상으로 승격할 수 있습니다."], "stakeholders": ["해당 산업 기업", "소비자·이용자", "규제 당국·연구계"], "coreClaim": "[MTN] 폴라리스쓰리디, 산업용 휴머노이드 로봇 내년 출시…\"다크팩토리 구현 목표\"", "keyMetrics": ["휴머노이드", "로봇"], "followUpChecks": ["원문 링크에서 최신 정정 여부 확인", "타 매체 공식 수치 교차 대조"], "sourceLogs": [{"briefingKey": "morning", "briefingLabel": "아침 · SHINSEGAE BRIEF", "codeId": "G-261218-610DD8", "receivedDate": "2026-12-18"}]}, {"id": "a18-m7", "archiveDate": "2026-12-18", "codeId": "B-261218-C1722E", "briefingKey": "morning", "briefingLabel": "아침 · SHINSEGAE BRIEF", "date": "2026-12-17", "category": "사회·인구", "isCore": true, "isCompact": true, "title": "기업 실적 개선에도 고용한파⋯신규채용 70만개 줄고 건설업 급랭", "subtitle": "이투데이 · B-261218-C1722E", "tags": ["고용한파", "신규채용"], "factBadges": [{"label": "FACT", "text": "Gmail 브리핑(아침 · SHINSEGAE BRIEF, 2026-12-18)에 수록된 실제 기사입니다. 출처: 이투데이 (2026-12-17), 식별자: B-261218-C1722E."}, {"label": "UNCERTAIN", "text": "상세 본문 분석(5W1H·STAR·반론)은 원문 확인 또는 Phase 2 자동 요약 연동 후 확장됩니다."}], "summary3": ["[이투데이] 기업 실적 개선에도 고용한파⋯신규채용 70만개 줄고 건설업 급랭", "수집 일자: 2026-12-18 (아침 · SHINSEGAE BRIEF) · 원문 코드 B-261218-C1722E", "카드를 북마크해 두고 핵심 기사 분석 대상으로 승격할 수 있습니다."], "w5h1": {"who": "보도 매체: 이투데이", "when": "2026-12-17", "where": "Gmail 브리핑 아카이브", "what": "기업 실적 개선에도 고용한파⋯신규채용 70만개 줄고 건설업 급랭", "why": "사회·인구 영역의 주요 동향으로 브리핑에 선정됨", "how": "메일 원문 식별자 B-261218-C1722E 기준 수록"}, "star": {"applicable": false, "note": "해당 없음 — 원문 헤드라인 기반 아카이브 항목입니다. 원문 열람 후 STAR 사례로 확장하세요."}, "counterargument": "아카이브 요약 항목이므로 원문 보도 시각과 이해관계자별 반론을 함께 대조하는 것을 권장합니다.", "takeawayPrep": "지원 직무와 연결되는 사회·인구 최신 동향 키워드(\"고용한파\")로 면접 답변 소재를 메모해 두세요.", "takeawayWork": "사회·인구 영역의 변화 신호로 기록하고, 팀의 의사결정·리스크 점검 체크리스트와 연결해 보세요.", "sources": [{"title": "이투데이 (2026-12-17) · 메일 아카이브 B-261218-C1722E", "url": ""}], "linkedExprIds": [], "tier": "deep", "score": 79, "priority": "MEDIUM", "author": "확인 불가 (기사 원문/매체 기준)", "url": "", "sourceDisplay": "이투데이 (2026-12-17) · 메일 아카이브 B-261218-C1722E", "receivedDate": "2026-12-18", "categoryTag": "PART19 · 사회·인구", "summary4": ["[이투데이] 기업 실적 개선에도 고용한파⋯신규채용 70만개 줄고 건설업 급랭", "수집 일자: 2026-12-18 (아침 · SHINSEGAE BRIEF) · 원문 코드 B-261218-C1722E", "카드를 북마크해 두고 핵심 기사 분석 대상으로 승격할 수 있습니다.", "원문 수신일(2026-12-18) 기준 검증 대기·후속 추적 권장."], "summary2to3": ["[이투데이] 기업 실적 개선에도 고용한파⋯신규채용 70만개 줄고 건설업 급랭", "수집 일자: 2026-12-18 (아침 · SHINSEGAE BRIEF) · 원문 코드 B-261218-C1722E", "카드를 북마크해 두고 핵심 기사 분석 대상으로 승격할 수 있습니다."], "stakeholders": ["해당 산업 기업", "소비자·이용자", "규제 당국·연구계"], "coreClaim": "[이투데이] 기업 실적 개선에도 고용한파⋯신규채용 70만개 줄고 건설업 급랭", "keyMetrics": ["고용한파", "신규채용"], "followUpChecks": ["원문 링크에서 최신 정정 여부 확인", "타 매체 공식 수치 교차 대조"], "sourceLogs": [{"briefingKey": "morning", "briefingLabel": "아침 · SHINSEGAE BRIEF", "codeId": "B-261218-C1722E", "receivedDate": "2026-12-18"}]}, {"id": "a18-m6", "archiveDate": "2026-12-18", "codeId": "B-261218-9F9C40", "briefingKey": "morning", "briefingLabel": "아침 · SHINSEGAE BRIEF", "date": "2026-12-17", "category": "거시·경제", "isCore": false, "isCompact": true, "title": "유럽중앙은행, 기준금리 0.25%P 인상…연 2.75%", "subtitle": "머니투데이 · B-261218-9F9C40", "tags": ["ECB", "금리"], "factBadges": [{"label": "FACT", "text": "Gmail 브리핑(아침 · SHINSEGAE BRIEF, 2026-12-18)에 수록된 실제 기사입니다. 출처: 머니투데이 (2026-12-17), 식별자: B-261218-9F9C40."}, {"label": "UNCERTAIN", "text": "상세 본문 분석(5W1H·STAR·반론)은 원문 확인 또는 Phase 2 자동 요약 연동 후 확장됩니다."}], "summary3": ["[머니투데이] 유럽중앙은행, 기준금리 0.25%P 인상…연 2.75%", "수집 일자: 2026-12-18 (아침 · SHINSEGAE BRIEF) · 원문 코드 B-261218-9F9C40", "카드를 북마크해 두고 핵심 기사 분석 대상으로 승격할 수 있습니다."], "w5h1": {"who": "보도 매체: 머니투데이", "when": "2026-12-17", "where": "Gmail 브리핑 아카이브", "what": "유럽중앙은행, 기준금리 0.25%P 인상…연 2.75%", "why": "거시·경제 영역의 주요 동향으로 브리핑에 선정됨", "how": "메일 원문 식별자 B-261218-9F9C40 기준 수록"}, "star": {"applicable": false, "note": "해당 없음 — 원문 헤드라인 기반 아카이브 항목입니다. 원문 열람 후 STAR 사례로 확장하세요."}, "counterargument": "아카이브 요약 항목이므로 원문 보도 시각과 이해관계자별 반론을 함께 대조하는 것을 권장합니다.", "takeawayPrep": "지원 직무와 연결되는 거시·경제 최신 동향 키워드(\"ECB\")로 면접 답변 소재를 메모해 두세요.", "takeawayWork": "거시·경제 영역의 변화 신호로 기록하고, 팀의 의사결정·리스크 점검 체크리스트와 연결해 보세요.", "sources": [{"title": "머니투데이 (2026-12-17) · 메일 아카이브 B-261218-9F9C40", "url": ""}], "linkedExprIds": [], "tier": "compressed", "score": 78, "priority": "MEDIUM", "author": "확인 불가 (기사 원문/매체 기준)", "url": "", "sourceDisplay": "머니투데이 (2026-12-17) · 메일 아카이브 B-261218-9F9C40", "receivedDate": "2026-12-18", "categoryTag": "PART19 · 거시·경제", "summary4": ["[머니투데이] 유럽중앙은행, 기준금리 0.25%P 인상…연 2.75%", "수집 일자: 2026-12-18 (아침 · SHINSEGAE BRIEF) · 원문 코드 B-261218-9F9C40", "카드를 북마크해 두고 핵심 기사 분석 대상으로 승격할 수 있습니다.", "원문 수신일(2026-12-18) 기준 검증 대기·후속 추적 권장."], "summary2to3": ["[머니투데이] 유럽중앙은행, 기준금리 0.25%P 인상…연 2.75%", "수집 일자: 2026-12-18 (아침 · SHINSEGAE BRIEF) · 원문 코드 B-261218-9F9C40", "카드를 북마크해 두고 핵심 기사 분석 대상으로 승격할 수 있습니다."], "stakeholders": ["해당 산업 기업", "소비자·이용자", "규제 당국·연구계"], "coreClaim": "[머니투데이] 유럽중앙은행, 기준금리 0.25%P 인상…연 2.75%", "keyMetrics": ["ECB", "금리"], "followUpChecks": ["원문 링크에서 최신 정정 여부 확인", "타 매체 공식 수치 교차 대조"], "sourceLogs": [{"briefingKey": "morning", "briefingLabel": "아침 · SHINSEGAE BRIEF", "codeId": "B-261218-9F9C40", "receivedDate": "2026-12-18"}]}, {"id": "a18-l4", "archiveDate": "2026-12-18", "codeId": "LK-261218-C2D6F9", "briefingKey": "lunch", "briefingLabel": "점심 · LUNCH EXPLORE 2.0", "date": "2026-12-18", "category": "산업·반도체", "isCore": false, "isCompact": true, "title": "전북도·현대차그룹, 새만금 AI 데이터센터·태양광 6조원대 '투자협약'", "subtitle": "뉴스핌 · LK-261218-C2D6F9", "tags": ["새만금", "AI 데이터센터"], "factBadges": [{"label": "FACT", "text": "Gmail 브리핑(점심 · LUNCH EXPLORE 2.0, 2026-12-18)에 수록된 실제 기사입니다. 출처: 뉴스핌 (2026-12-18), 식별자: LK-261218-C2D6F9."}, {"label": "UNCERTAIN", "text": "상세 본문 분석(5W1H·STAR·반론)은 원문 확인 또는 Phase 2 자동 요약 연동 후 확장됩니다."}], "summary3": ["[뉴스핌] 전북도·현대차그룹, 새만금 AI 데이터센터·태양광 6조원대 '투자협약'", "수집 일자: 2026-12-18 (점심 · LUNCH EXPLORE 2.0) · 원문 코드 LK-261218-C2D6F9", "카드를 북마크해 두고 핵심 기사 분석 대상으로 승격할 수 있습니다."], "w5h1": {"who": "보도 매체: 뉴스핌", "when": "2026-12-18", "where": "Gmail 브리핑 아카이브", "what": "전북도·현대차그룹, 새만금 AI 데이터센터·태양광 6조원대 '투자협약'", "why": "산업·반도체 영역의 주요 동향으로 브리핑에 선정됨", "how": "메일 원문 식별자 LK-261218-C2D6F9 기준 수록"}, "star": {"applicable": false, "note": "해당 없음 — 원문 헤드라인 기반 아카이브 항목입니다. 원문 열람 후 STAR 사례로 확장하세요."}, "counterargument": "아카이브 요약 항목이므로 원문 보도 시각과 이해관계자별 반론을 함께 대조하는 것을 권장합니다.", "takeawayPrep": "지원 직무와 연결되는 산업·반도체 최신 동향 키워드(\"새만금\")로 면접 답변 소재를 메모해 두세요.", "takeawayWork": "산업·반도체 영역의 변화 신호로 기록하고, 팀의 의사결정·리스크 점검 체크리스트와 연결해 보세요.", "sources": [{"title": "뉴스핌 (2026-12-18) · 메일 아카이브 LK-261218-C2D6F9", "url": ""}], "linkedExprIds": [], "tier": "compressed", "score": 78, "priority": "MEDIUM", "author": "확인 불가 (기사 원문/매체 기준)", "url": "", "sourceDisplay": "뉴스핌 (2026-12-18) · 메일 아카이브 LK-261218-C2D6F9", "receivedDate": "2026-12-18", "categoryTag": "PART19 · 산업·반도체", "summary4": ["[뉴스핌] 전북도·현대차그룹, 새만금 AI 데이터센터·태양광 6조원대 '투자협약'", "수집 일자: 2026-12-18 (점심 · LUNCH EXPLORE 2.0) · 원문 코드 LK-261218-C2D6F9", "카드를 북마크해 두고 핵심 기사 분석 대상으로 승격할 수 있습니다.", "원문 수신일(2026-12-18) 기준 검증 대기·후속 추적 권장."], "summary2to3": ["[뉴스핌] 전북도·현대차그룹, 새만금 AI 데이터센터·태양광 6조원대 '투자협약'", "수집 일자: 2026-12-18 (점심 · LUNCH EXPLORE 2.0) · 원문 코드 LK-261218-C2D6F9", "카드를 북마크해 두고 핵심 기사 분석 대상으로 승격할 수 있습니다."], "stakeholders": ["해당 산업 기업", "소비자·이용자", "규제 당국·연구계"], "coreClaim": "[뉴스핌] 전북도·현대차그룹, 새만금 AI 데이터센터·태양광 6조원대 '투자협약'", "keyMetrics": ["새만금", "AI 데이터센터"], "followUpChecks": ["원문 링크에서 최신 정정 여부 확인", "타 매체 공식 수치 교차 대조"], "sourceLogs": [{"briefingKey": "lunch", "briefingLabel": "점심 · LUNCH EXPLORE 2.0", "codeId": "LK-261218-C2D6F9", "receivedDate": "2026-12-18"}]}, {"id": "a18-l6", "archiveDate": "2026-12-18", "codeId": "LK-261218-7FC18C", "briefingKey": "lunch", "briefingLabel": "점심 · LUNCH EXPLORE 2.0", "date": "2026-12-18", "category": "거시·경제", "isCore": false, "isCompact": true, "title": "\"AI는 축복이자 저주\"…2027년 세계 경제의 위험은", "subtitle": "연합인포맥스 · LK-261218-7FC18C", "tags": ["AI 리스크", "2027 전망"], "factBadges": [{"label": "FACT", "text": "Gmail 브리핑(점심 · LUNCH EXPLORE 2.0, 2026-12-18)에 수록된 실제 기사입니다. 출처: 연합인포맥스 (2026-12-18), 식별자: LK-261218-7FC18C."}, {"label": "UNCERTAIN", "text": "상세 본문 분석(5W1H·STAR·반론)은 원문 확인 또는 Phase 2 자동 요약 연동 후 확장됩니다."}], "summary3": ["[연합인포맥스] \"AI는 축복이자 저주\"…2027년 세계 경제의 위험은", "수집 일자: 2026-12-18 (점심 · LUNCH EXPLORE 2.0) · 원문 코드 LK-261218-7FC18C", "카드를 북마크해 두고 핵심 기사 분석 대상으로 승격할 수 있습니다."], "w5h1": {"who": "보도 매체: 연합인포맥스", "when": "2026-12-18", "where": "Gmail 브리핑 아카이브", "what": "\"AI는 축복이자 저주\"…2027년 세계 경제의 위험은", "why": "거시·경제 영역의 주요 동향으로 브리핑에 선정됨", "how": "메일 원문 식별자 LK-261218-7FC18C 기준 수록"}, "star": {"applicable": false, "note": "해당 없음 — 원문 헤드라인 기반 아카이브 항목입니다. 원문 열람 후 STAR 사례로 확장하세요."}, "counterargument": "아카이브 요약 항목이므로 원문 보도 시각과 이해관계자별 반론을 함께 대조하는 것을 권장합니다.", "takeawayPrep": "지원 직무와 연결되는 거시·경제 최신 동향 키워드(\"AI 리스크\")로 면접 답변 소재를 메모해 두세요.", "takeawayWork": "거시·경제 영역의 변화 신호로 기록하고, 팀의 의사결정·리스크 점검 체크리스트와 연결해 보세요.", "sources": [{"title": "연합인포맥스 (2026-12-18) · 메일 아카이브 LK-261218-7FC18C", "url": ""}], "linkedExprIds": [], "tier": "compressed", "score": 78, "priority": "MEDIUM", "author": "확인 불가 (기사 원문/매체 기준)", "url": "", "sourceDisplay": "연합인포맥스 (2026-12-18) · 메일 아카이브 LK-261218-7FC18C", "receivedDate": "2026-12-18", "categoryTag": "PART19 · 거시·경제", "summary4": ["[연합인포맥스] \"AI는 축복이자 저주\"…2027년 세계 경제의 위험은", "수집 일자: 2026-12-18 (점심 · LUNCH EXPLORE 2.0) · 원문 코드 LK-261218-7FC18C", "카드를 북마크해 두고 핵심 기사 분석 대상으로 승격할 수 있습니다.", "원문 수신일(2026-12-18) 기준 검증 대기·후속 추적 권장."], "summary2to3": ["[연합인포맥스] \"AI는 축복이자 저주\"…2027년 세계 경제의 위험은", "수집 일자: 2026-12-18 (점심 · LUNCH EXPLORE 2.0) · 원문 코드 LK-261218-7FC18C", "카드를 북마크해 두고 핵심 기사 분석 대상으로 승격할 수 있습니다."], "stakeholders": ["해당 산업 기업", "소비자·이용자", "규제 당국·연구계"], "coreClaim": "[연합인포맥스] \"AI는 축복이자 저주\"…2027년 세계 경제의 위험은", "keyMetrics": ["AI 리스크", "2027 전망"], "followUpChecks": ["원문 링크에서 최신 정정 여부 확인", "타 매체 공식 수치 교차 대조"], "sourceLogs": [{"briefingKey": "lunch", "briefingLabel": "점심 · LUNCH EXPLORE 2.0", "codeId": "LK-261218-7FC18C", "receivedDate": "2026-12-18"}]}, {"id": "a18-n2", "archiveDate": "2026-12-18", "codeId": "NGL-261218-2B9629", "briefingKey": "night", "briefingLabel": "밤 · NIGHT BRIEF 2.0", "date": "2026-12-17", "category": "리테일·비즈니스", "isCore": false, "isCompact": true, "title": "Walmart completes over 25 rapid store remodels", "subtitle": "Retail Dive · NGL-261218-2B9629", "tags": ["월마트", "매장 리모델링"], "factBadges": [{"label": "FACT", "text": "Gmail 브리핑(밤 · NIGHT BRIEF 2.0, 2026-12-18)에 수록된 실제 기사입니다. 출처: Retail Dive (2026-12-17), 식별자: NGL-261218-2B9629."}, {"label": "UNCERTAIN", "text": "상세 본문 분석(5W1H·STAR·반론)은 원문 확인 또는 Phase 2 자동 요약 연동 후 확장됩니다."}], "summary3": ["[Retail Dive] Walmart completes over 25 rapid store remodels", "수집 일자: 2026-12-18 (밤 · NIGHT BRIEF 2.0) · 원문 코드 NGL-261218-2B9629", "카드를 북마크해 두고 핵심 기사 분석 대상으로 승격할 수 있습니다."], "w5h1": {"who": "보도 매체: Retail Dive", "when": "2026-12-17", "where": "Gmail 브리핑 아카이브", "what": "Walmart completes over 25 rapid store remodels", "why": "리테일·비즈니스 영역의 주요 동향으로 브리핑에 선정됨", "how": "메일 원문 식별자 NGL-261218-2B9629 기준 수록"}, "star": {"applicable": false, "note": "해당 없음 — 원문 헤드라인 기반 아카이브 항목입니다. 원문 열람 후 STAR 사례로 확장하세요."}, "counterargument": "아카이브 요약 항목이므로 원문 보도 시각과 이해관계자별 반론을 함께 대조하는 것을 권장합니다.", "takeawayPrep": "지원 직무와 연결되는 리테일·비즈니스 최신 동향 키워드(\"월마트\")로 면접 답변 소재를 메모해 두세요.", "takeawayWork": "리테일·비즈니스 영역의 변화 신호로 기록하고, 팀의 의사결정·리스크 점검 체크리스트와 연결해 보세요.", "sources": [{"title": "Retail Dive (2026-12-17) · 메일 아카이브 NGL-261218-2B9629", "url": ""}], "linkedExprIds": [], "tier": "compressed", "score": 78, "priority": "MEDIUM", "author": "확인 불가 (기사 원문/매체 기준)", "url": "", "sourceDisplay": "Retail Dive (2026-12-17) · 메일 아카이브 NGL-261218-2B9629", "receivedDate": "2026-12-18", "categoryTag": "PART19 · 리테일·비즈니스", "summary4": ["[Retail Dive] Walmart completes over 25 rapid store remodels", "수집 일자: 2026-12-18 (밤 · NIGHT BRIEF 2.0) · 원문 코드 NGL-261218-2B9629", "카드를 북마크해 두고 핵심 기사 분석 대상으로 승격할 수 있습니다.", "원문 수신일(2026-12-18) 기준 검증 대기·후속 추적 권장."], "summary2to3": ["[Retail Dive] Walmart completes over 25 rapid store remodels", "수집 일자: 2026-12-18 (밤 · NIGHT BRIEF 2.0) · 원문 코드 NGL-261218-2B9629", "카드를 북마크해 두고 핵심 기사 분석 대상으로 승격할 수 있습니다."], "stakeholders": ["해당 산업 기업", "소비자·이용자", "규제 당국·연구계"], "coreClaim": "[Retail Dive] Walmart completes over 25 rapid store remodels", "keyMetrics": ["월마트", "매장 리모델링"], "followUpChecks": ["원문 링크에서 최신 정정 여부 확인", "타 매체 공식 수치 교차 대조"], "sourceLogs": [{"briefingKey": "night", "briefingLabel": "밤 · NIGHT BRIEF 2.0", "codeId": "NGL-261218-2B9629", "receivedDate": "2026-12-18"}]}, {"id": "a18-n5", "archiveDate": "2026-12-18", "codeId": "NKR-261218-B156B7", "briefingKey": "night", "briefingLabel": "밤 · NIGHT BRIEF 2.0", "date": "2026-12-18", "category": "리테일·비즈니스", "isCore": false, "isCompact": true, "title": "쿠팡풀필먼트서비스, 대구·경북 물류거점에 2500명 추가 채용", "subtitle": "뉴데일리 경제 · NKR-261218-B156B7", "tags": ["쿠팡", "대구·경북 채용"], "factBadges": [{"label": "FACT", "text": "Gmail 브리핑(밤 · NIGHT BRIEF 2.0, 2026-12-18)에 수록된 실제 기사입니다. 출처: 뉴데일리 경제 (2026-12-18), 식별자: NKR-261218-B156B7."}, {"label": "UNCERTAIN", "text": "상세 본문 분석(5W1H·STAR·반론)은 원문 확인 또는 Phase 2 자동 요약 연동 후 확장됩니다."}], "summary3": ["[뉴데일리 경제] 쿠팡풀필먼트서비스, 대구·경북 물류거점에 2500명 추가 채용", "수집 일자: 2026-12-18 (밤 · NIGHT BRIEF 2.0) · 원문 코드 NKR-261218-B156B7", "카드를 북마크해 두고 핵심 기사 분석 대상으로 승격할 수 있습니다."], "w5h1": {"who": "보도 매체: 뉴데일리 경제", "when": "2026-12-18", "where": "Gmail 브리핑 아카이브", "what": "쿠팡풀필먼트서비스, 대구·경북 물류거점에 2500명 추가 채용", "why": "리테일·비즈니스 영역의 주요 동향으로 브리핑에 선정됨", "how": "메일 원문 식별자 NKR-261218-B156B7 기준 수록"}, "star": {"applicable": false, "note": "해당 없음 — 원문 헤드라인 기반 아카이브 항목입니다. 원문 열람 후 STAR 사례로 확장하세요."}, "counterargument": "아카이브 요약 항목이므로 원문 보도 시각과 이해관계자별 반론을 함께 대조하는 것을 권장합니다.", "takeawayPrep": "지원 직무와 연결되는 리테일·비즈니스 최신 동향 키워드(\"쿠팡\")로 면접 답변 소재를 메모해 두세요.", "takeawayWork": "리테일·비즈니스 영역의 변화 신호로 기록하고, 팀의 의사결정·리스크 점검 체크리스트와 연결해 보세요.", "sources": [{"title": "뉴데일리 경제 (2026-12-18) · 메일 아카이브 NKR-261218-B156B7", "url": ""}], "linkedExprIds": [], "tier": "compressed", "score": 78, "priority": "MEDIUM", "author": "확인 불가 (기사 원문/매체 기준)", "url": "", "sourceDisplay": "뉴데일리 경제 (2026-12-18) · 메일 아카이브 NKR-261218-B156B7", "receivedDate": "2026-12-18", "categoryTag": "PART19 · 리테일·비즈니스", "summary4": ["[뉴데일리 경제] 쿠팡풀필먼트서비스, 대구·경북 물류거점에 2500명 추가 채용", "수집 일자: 2026-12-18 (밤 · NIGHT BRIEF 2.0) · 원문 코드 NKR-261218-B156B7", "카드를 북마크해 두고 핵심 기사 분석 대상으로 승격할 수 있습니다.", "원문 수신일(2026-12-18) 기준 검증 대기·후속 추적 권장."], "summary2to3": ["[뉴데일리 경제] 쿠팡풀필먼트서비스, 대구·경북 물류거점에 2500명 추가 채용", "수집 일자: 2026-12-18 (밤 · NIGHT BRIEF 2.0) · 원문 코드 NKR-261218-B156B7", "카드를 북마크해 두고 핵심 기사 분석 대상으로 승격할 수 있습니다."], "stakeholders": ["해당 산업 기업", "소비자·이용자", "규제 당국·연구계"], "coreClaim": "[뉴데일리 경제] 쿠팡풀필먼트서비스, 대구·경북 물류거점에 2500명 추가 채용", "keyMetrics": ["쿠팡", "대구·경북 채용"], "followUpChecks": ["원문 링크에서 최신 정정 여부 확인", "타 매체 공식 수치 교차 대조"], "sourceLogs": [{"briefingKey": "night", "briefingLabel": "밤 · NIGHT BRIEF 2.0", "codeId": "NKR-261218-B156B7", "receivedDate": "2026-12-18"}]}, {"id": "a18-m3", "archiveDate": "2026-12-18", "codeId": "GLOBAL-261218-F3D6AC", "briefingKey": "morning", "briefingLabel": "아침 · SHINSEGAE BRIEF", "date": "2026-12-17", "category": "국제·안보", "isCore": false, "isCompact": true, "title": "China and US will work to extend trade truce, Chinese ministry says", "subtitle": "Reuters · GLOBAL-261218-F3D6AC", "tags": ["미중 무역", "관세"], "factBadges": [{"label": "FACT", "text": "Gmail 브리핑(아침 · SHINSEGAE BRIEF, 2026-12-18)에 수록된 실제 기사입니다. 출처: Reuters (2026-12-17), 식별자: GLOBAL-261218-F3D6AC."}, {"label": "UNCERTAIN", "text": "상세 본문 분석(5W1H·STAR·반론)은 원문 확인 또는 Phase 2 자동 요약 연동 후 확장됩니다."}], "summary3": ["[Reuters] China and US will work to extend trade truce, Chinese ministry says", "수집 일자: 2026-12-18 (아침 · SHINSEGAE BRIEF) · 원문 코드 GLOBAL-261218-F3D6AC", "카드를 북마크해 두고 핵심 기사 분석 대상으로 승격할 수 있습니다."], "w5h1": {"who": "보도 매체: Reuters", "when": "2026-12-17", "where": "Gmail 브리핑 아카이브", "what": "China and US will work to extend trade truce, Chinese ministry says", "why": "국제·안보 영역의 주요 동향으로 브리핑에 선정됨", "how": "메일 원문 식별자 GLOBAL-261218-F3D6AC 기준 수록"}, "star": {"applicable": false, "note": "해당 없음 — 원문 헤드라인 기반 아카이브 항목입니다. 원문 열람 후 STAR 사례로 확장하세요."}, "counterargument": "아카이브 요약 항목이므로 원문 보도 시각과 이해관계자별 반론을 함께 대조하는 것을 권장합니다.", "takeawayPrep": "지원 직무와 연결되는 국제·안보 최신 동향 키워드(\"미중 무역\")로 면접 답변 소재를 메모해 두세요.", "takeawayWork": "국제·안보 영역의 변화 신호로 기록하고, 팀의 의사결정·리스크 점검 체크리스트와 연결해 보세요.", "sources": [{"title": "Reuters (2026-12-17) · 메일 아카이브 GLOBAL-261218-F3D6AC", "url": ""}], "linkedExprIds": [], "tier": "compressed", "score": 76, "priority": "MEDIUM", "author": "확인 불가 (기사 원문/매체 기준)", "url": "", "sourceDisplay": "Reuters (2026-12-17) · 메일 아카이브 GLOBAL-261218-F3D6AC", "receivedDate": "2026-12-18", "categoryTag": "PART19 · 국제·안보", "summary4": ["[Reuters] China and US will work to extend trade truce, Chinese ministry says", "수집 일자: 2026-12-18 (아침 · SHINSEGAE BRIEF) · 원문 코드 GLOBAL-261218-F3D6AC", "카드를 북마크해 두고 핵심 기사 분석 대상으로 승격할 수 있습니다.", "원문 수신일(2026-12-18) 기준 검증 대기·후속 추적 권장."], "summary2to3": ["[Reuters] China and US will work to extend trade truce, Chinese ministry says", "수집 일자: 2026-12-18 (아침 · SHINSEGAE BRIEF) · 원문 코드 GLOBAL-261218-F3D6AC", "카드를 북마크해 두고 핵심 기사 분석 대상으로 승격할 수 있습니다."], "stakeholders": ["해당 산업 기업", "소비자·이용자", "규제 당국·연구계"], "coreClaim": "[Reuters] China and US will work to extend trade truce, Chinese ministry says", "keyMetrics": ["미중 무역", "관세"], "followUpChecks": ["원문 링크에서 최신 정정 여부 확인", "타 매체 공식 수치 교차 대조"], "sourceLogs": [{"briefingKey": "morning", "briefingLabel": "아침 · SHINSEGAE BRIEF", "codeId": "GLOBAL-261218-F3D6AC", "receivedDate": "2026-12-18"}]}, {"id": "a18-l5", "archiveDate": "2026-12-18", "codeId": "LK-261218-F0AEFE", "briefingKey": "lunch", "briefingLabel": "점심 · LUNCH EXPLORE 2.0", "date": "2026-12-18", "category": "바이오·정책", "isCore": false, "isCompact": true, "title": "[2026년 10대뉴스⑩] K제약바이오 기술수출 20조원 돌파…플랫폼 기술 존재감", "subtitle": "약사공론 · LK-261218-F0AEFE", "tags": ["제약바이오", "기술수출"], "factBadges": [{"label": "FACT", "text": "Gmail 브리핑(점심 · LUNCH EXPLORE 2.0, 2026-12-18)에 수록된 실제 기사입니다. 출처: 약사공론 (2026-12-18), 식별자: LK-261218-F0AEFE."}, {"label": "UNCERTAIN", "text": "상세 본문 분석(5W1H·STAR·반론)은 원문 확인 또는 Phase 2 자동 요약 연동 후 확장됩니다."}], "summary3": ["[약사공론] [2026년 10대뉴스⑩] K제약바이오 기술수출 20조원 돌파…플랫폼 기술 존재감", "수집 일자: 2026-12-18 (점심 · LUNCH EXPLORE 2.0) · 원문 코드 LK-261218-F0AEFE", "카드를 북마크해 두고 핵심 기사 분석 대상으로 승격할 수 있습니다."], "w5h1": {"who": "보도 매체: 약사공론", "when": "2026-12-18", "where": "Gmail 브리핑 아카이브", "what": "[2026년 10대뉴스⑩] K제약바이오 기술수출 20조원 돌파…플랫폼 기술 존재감", "why": "바이오·정책 영역의 주요 동향으로 브리핑에 선정됨", "how": "메일 원문 식별자 LK-261218-F0AEFE 기준 수록"}, "star": {"applicable": false, "note": "해당 없음 — 원문 헤드라인 기반 아카이브 항목입니다. 원문 열람 후 STAR 사례로 확장하세요."}, "counterargument": "아카이브 요약 항목이므로 원문 보도 시각과 이해관계자별 반론을 함께 대조하는 것을 권장합니다.", "takeawayPrep": "지원 직무와 연결되는 바이오·정책 최신 동향 키워드(\"제약바이오\")로 면접 답변 소재를 메모해 두세요.", "takeawayWork": "바이오·정책 영역의 변화 신호로 기록하고, 팀의 의사결정·리스크 점검 체크리스트와 연결해 보세요.", "sources": [{"title": "약사공론 (2026-12-18) · 메일 아카이브 LK-261218-F0AEFE", "url": ""}], "linkedExprIds": [], "tier": "compressed", "score": 76, "priority": "MEDIUM", "author": "확인 불가 (기사 원문/매체 기준)", "url": "", "sourceDisplay": "약사공론 (2026-12-18) · 메일 아카이브 LK-261218-F0AEFE", "receivedDate": "2026-12-18", "categoryTag": "PART19 · 바이오·정책", "summary4": ["[약사공론] [2026년 10대뉴스⑩] K제약바이오 기술수출 20조원 돌파…플랫폼 기술 존재감", "수집 일자: 2026-12-18 (점심 · LUNCH EXPLORE 2.0) · 원문 코드 LK-261218-F0AEFE", "카드를 북마크해 두고 핵심 기사 분석 대상으로 승격할 수 있습니다.", "원문 수신일(2026-12-18) 기준 검증 대기·후속 추적 권장."], "summary2to3": ["[약사공론] [2026년 10대뉴스⑩] K제약바이오 기술수출 20조원 돌파…플랫폼 기술 존재감", "수집 일자: 2026-12-18 (점심 · LUNCH EXPLORE 2.0) · 원문 코드 LK-261218-F0AEFE", "카드를 북마크해 두고 핵심 기사 분석 대상으로 승격할 수 있습니다."], "stakeholders": ["해당 산업 기업", "소비자·이용자", "규제 당국·연구계"], "coreClaim": "[약사공론] [2026년 10대뉴스⑩] K제약바이오 기술수출 20조원 돌파…플랫폼 기술 존재감", "keyMetrics": ["제약바이오", "기술수출"], "followUpChecks": ["원문 링크에서 최신 정정 여부 확인", "타 매체 공식 수치 교차 대조"], "sourceLogs": [{"briefingKey": "lunch", "briefingLabel": "점심 · LUNCH EXPLORE 2.0", "codeId": "LK-261218-F0AEFE", "receivedDate": "2026-12-18"}]}, {"id": "a18-m5", "archiveDate": "2026-12-18", "codeId": "A-261218-2BA278", "briefingKey": "morning", "briefingLabel": "아침 · SHINSEGAE BRIEF", "date": "2026-12-18", "category": "리테일·비즈니스", "isCore": false, "isCompact": true, "title": "오프라인 힘 싣는 이마트, 이달에만 점포 3곳 개점", "subtitle": "동아일보 · A-261218-2BA278", "tags": ["이마트", "오프라인"], "factBadges": [{"label": "FACT", "text": "Gmail 브리핑(아침 · SHINSEGAE BRIEF, 2026-12-18)에 수록된 실제 기사입니다. 출처: 동아일보 (2026-12-18), 식별자: A-261218-2BA278."}, {"label": "UNCERTAIN", "text": "상세 본문 분석(5W1H·STAR·반론)은 원문 확인 또는 Phase 2 자동 요약 연동 후 확장됩니다."}], "summary3": ["[동아일보] 오프라인 힘 싣는 이마트, 이달에만 점포 3곳 개점", "수집 일자: 2026-12-18 (아침 · SHINSEGAE BRIEF) · 원문 코드 A-261218-2BA278", "카드를 북마크해 두고 핵심 기사 분석 대상으로 승격할 수 있습니다."], "w5h1": {"who": "보도 매체: 동아일보", "when": "2026-12-18", "where": "Gmail 브리핑 아카이브", "what": "오프라인 힘 싣는 이마트, 이달에만 점포 3곳 개점", "why": "리테일·비즈니스 영역의 주요 동향으로 브리핑에 선정됨", "how": "메일 원문 식별자 A-261218-2BA278 기준 수록"}, "star": {"applicable": false, "note": "해당 없음 — 원문 헤드라인 기반 아카이브 항목입니다. 원문 열람 후 STAR 사례로 확장하세요."}, "counterargument": "아카이브 요약 항목이므로 원문 보도 시각과 이해관계자별 반론을 함께 대조하는 것을 권장합니다.", "takeawayPrep": "지원 직무와 연결되는 리테일·비즈니스 최신 동향 키워드(\"이마트\")로 면접 답변 소재를 메모해 두세요.", "takeawayWork": "리테일·비즈니스 영역의 변화 신호로 기록하고, 팀의 의사결정·리스크 점검 체크리스트와 연결해 보세요.", "sources": [{"title": "동아일보 (2026-12-18) · 메일 아카이브 A-261218-2BA278", "url": ""}], "linkedExprIds": [], "tier": "compressed", "score": 75, "priority": "MEDIUM", "author": "확인 불가 (기사 원문/매체 기준)", "url": "", "sourceDisplay": "동아일보 (2026-12-18) · 메일 아카이브 A-261218-2BA278", "receivedDate": "2026-12-18", "categoryTag": "PART19 · 리테일·비즈니스", "summary4": ["[동아일보] 오프라인 힘 싣는 이마트, 이달에만 점포 3곳 개점", "수집 일자: 2026-12-18 (아침 · SHINSEGAE BRIEF) · 원문 코드 A-261218-2BA278", "카드를 북마크해 두고 핵심 기사 분석 대상으로 승격할 수 있습니다.", "원문 수신일(2026-12-18) 기준 검증 대기·후속 추적 권장."], "summary2to3": ["[동아일보] 오프라인 힘 싣는 이마트, 이달에만 점포 3곳 개점", "수집 일자: 2026-12-18 (아침 · SHINSEGAE BRIEF) · 원문 코드 A-261218-2BA278", "카드를 북마크해 두고 핵심 기사 분석 대상으로 승격할 수 있습니다."], "stakeholders": ["해당 산업 기업", "소비자·이용자", "규제 당국·연구계"], "coreClaim": "[동아일보] 오프라인 힘 싣는 이마트, 이달에만 점포 3곳 개점", "keyMetrics": ["이마트", "오프라인"], "followUpChecks": ["원문 링크에서 최신 정정 여부 확인", "타 매체 공식 수치 교차 대조"], "sourceLogs": [{"briefingKey": "morning", "briefingLabel": "아침 · SHINSEGAE BRIEF", "codeId": "A-261218-2BA278", "receivedDate": "2026-12-18"}]}, {"id": "a18-l3", "archiveDate": "2026-12-18", "codeId": "LG-261218-3385A0", "briefingKey": "lunch", "briefingLabel": "점심 · LUNCH EXPLORE 2.0", "date": "2026-12-17", "category": "ESG·에너지", "isCore": false, "isCompact": true, "title": "Global coal demand rises in 2026 as Hormuz crisis pushes up natural gas prices", "subtitle": "IEA · LG-261218-3385A0", "tags": ["에너지", "석탄"], "factBadges": [{"label": "FACT", "text": "Gmail 브리핑(점심 · LUNCH EXPLORE 2.0, 2026-12-18)에 수록된 실제 기사입니다. 출처: IEA (2026-12-17), 식별자: LG-261218-3385A0."}, {"label": "UNCERTAIN", "text": "상세 본문 분석(5W1H·STAR·반론)은 원문 확인 또는 Phase 2 자동 요약 연동 후 확장됩니다."}], "summary3": ["[IEA] Global coal demand rises in 2026 as Hormuz crisis pushes up natural gas prices", "수집 일자: 2026-12-18 (점심 · LUNCH EXPLORE 2.0) · 원문 코드 LG-261218-3385A0", "카드를 북마크해 두고 핵심 기사 분석 대상으로 승격할 수 있습니다."], "w5h1": {"who": "보도 매체: IEA", "when": "2026-12-17", "where": "Gmail 브리핑 아카이브", "what": "Global coal demand rises in 2026 as Hormuz crisis pushes up natural gas prices", "why": "ESG·에너지 영역의 주요 동향으로 브리핑에 선정됨", "how": "메일 원문 식별자 LG-261218-3385A0 기준 수록"}, "star": {"applicable": false, "note": "해당 없음 — 원문 헤드라인 기반 아카이브 항목입니다. 원문 열람 후 STAR 사례로 확장하세요."}, "counterargument": "아카이브 요약 항목이므로 원문 보도 시각과 이해관계자별 반론을 함께 대조하는 것을 권장합니다.", "takeawayPrep": "지원 직무와 연결되는 ESG·에너지 최신 동향 키워드(\"에너지\")로 면접 답변 소재를 메모해 두세요.", "takeawayWork": "ESG·에너지 영역의 변화 신호로 기록하고, 팀의 의사결정·리스크 점검 체크리스트와 연결해 보세요.", "sources": [{"title": "IEA (2026-12-17) · 메일 아카이브 LG-261218-3385A0", "url": ""}], "linkedExprIds": [], "tier": "compressed", "score": 75, "priority": "MEDIUM", "author": "확인 불가 (기사 원문/매체 기준)", "url": "", "sourceDisplay": "IEA (2026-12-17) · 메일 아카이브 LG-261218-3385A0", "receivedDate": "2026-12-18", "categoryTag": "PART19 · ESG·에너지", "summary4": ["[IEA] Global coal demand rises in 2026 as Hormuz crisis pushes up natural gas prices", "수집 일자: 2026-12-18 (점심 · LUNCH EXPLORE 2.0) · 원문 코드 LG-261218-3385A0", "카드를 북마크해 두고 핵심 기사 분석 대상으로 승격할 수 있습니다.", "원문 수신일(2026-12-18) 기준 검증 대기·후속 추적 권장."], "summary2to3": ["[IEA] Global coal demand rises in 2026 as Hormuz crisis pushes up natural gas prices", "수집 일자: 2026-12-18 (점심 · LUNCH EXPLORE 2.0) · 원문 코드 LG-261218-3385A0", "카드를 북마크해 두고 핵심 기사 분석 대상으로 승격할 수 있습니다."], "stakeholders": ["해당 산업 기업", "소비자·이용자", "규제 당국·연구계"], "coreClaim": "[IEA] Global coal demand rises in 2026 as Hormuz crisis pushes up natural gas prices", "keyMetrics": ["에너지", "석탄"], "followUpChecks": ["원문 링크에서 최신 정정 여부 확인", "타 매체 공식 수치 교차 대조"], "sourceLogs": [{"briefingKey": "lunch", "briefingLabel": "점심 · LUNCH EXPLORE 2.0", "codeId": "LG-261218-3385A0", "receivedDate": "2026-12-18"}]}, {"id": "a18-n3", "archiveDate": "2026-12-18", "codeId": "NKR-261218-AF21C2", "briefingKey": "night", "briefingLabel": "밤 · NIGHT BRIEF 2.0", "date": "2026-12-18", "category": "리테일·비즈니스", "isCore": false, "isCompact": true, "title": "현대백화점그룹 지배구조 개편 마무리, 현대지에프홀딩스 현대홈쇼핑지주 흡수합병", "subtitle": "비즈니스포스트 · NKR-261218-AF21C2", "tags": ["현대백화점", "지배구조"], "factBadges": [{"label": "FACT", "text": "Gmail 브리핑(밤 · NIGHT BRIEF 2.0, 2026-12-18)에 수록된 실제 기사입니다. 출처: 비즈니스포스트 (2026-12-18), 식별자: NKR-261218-AF21C2."}, {"label": "UNCERTAIN", "text": "상세 본문 분석(5W1H·STAR·반론)은 원문 확인 또는 Phase 2 자동 요약 연동 후 확장됩니다."}], "summary3": ["[비즈니스포스트] 현대백화점그룹 지배구조 개편 마무리, 현대지에프홀딩스 현대홈쇼핑지주 흡수합병", "수집 일자: 2026-12-18 (밤 · NIGHT BRIEF 2.0) · 원문 코드 NKR-261218-AF21C2", "카드를 북마크해 두고 핵심 기사 분석 대상으로 승격할 수 있습니다."], "w5h1": {"who": "보도 매체: 비즈니스포스트", "when": "2026-12-18", "where": "Gmail 브리핑 아카이브", "what": "현대백화점그룹 지배구조 개편 마무리, 현대지에프홀딩스 현대홈쇼핑지주 흡수합병", "why": "리테일·비즈니스 영역의 주요 동향으로 브리핑에 선정됨", "how": "메일 원문 식별자 NKR-261218-AF21C2 기준 수록"}, "star": {"applicable": false, "note": "해당 없음 — 원문 헤드라인 기반 아카이브 항목입니다. 원문 열람 후 STAR 사례로 확장하세요."}, "counterargument": "아카이브 요약 항목이므로 원문 보도 시각과 이해관계자별 반론을 함께 대조하는 것을 권장합니다.", "takeawayPrep": "지원 직무와 연결되는 리테일·비즈니스 최신 동향 키워드(\"현대백화점\")로 면접 답변 소재를 메모해 두세요.", "takeawayWork": "리테일·비즈니스 영역의 변화 신호로 기록하고, 팀의 의사결정·리스크 점검 체크리스트와 연결해 보세요.", "sources": [{"title": "비즈니스포스트 (2026-12-18) · 메일 아카이브 NKR-261218-AF21C2", "url": ""}], "linkedExprIds": [], "tier": "compressed", "score": 75, "priority": "MEDIUM", "author": "확인 불가 (기사 원문/매체 기준)", "url": "", "sourceDisplay": "비즈니스포스트 (2026-12-18) · 메일 아카이브 NKR-261218-AF21C2", "receivedDate": "2026-12-18", "categoryTag": "PART19 · 리테일·비즈니스", "summary4": ["[비즈니스포스트] 현대백화점그룹 지배구조 개편 마무리, 현대지에프홀딩스 현대홈쇼핑지주 흡수합병", "수집 일자: 2026-12-18 (밤 · NIGHT BRIEF 2.0) · 원문 코드 NKR-261218-AF21C2", "카드를 북마크해 두고 핵심 기사 분석 대상으로 승격할 수 있습니다.", "원문 수신일(2026-12-18) 기준 검증 대기·후속 추적 권장."], "summary2to3": ["[비즈니스포스트] 현대백화점그룹 지배구조 개편 마무리, 현대지에프홀딩스 현대홈쇼핑지주 흡수합병", "수집 일자: 2026-12-18 (밤 · NIGHT BRIEF 2.0) · 원문 코드 NKR-261218-AF21C2", "카드를 북마크해 두고 핵심 기사 분석 대상으로 승격할 수 있습니다."], "stakeholders": ["해당 산업 기업", "소비자·이용자", "규제 당국·연구계"], "coreClaim": "[비즈니스포스트] 현대백화점그룹 지배구조 개편 마무리, 현대지에프홀딩스 현대홈쇼핑지주 흡수합병", "keyMetrics": ["현대백화점", "지배구조"], "followUpChecks": ["원문 링크에서 최신 정정 여부 확인", "타 매체 공식 수치 교차 대조"], "sourceLogs": [{"briefingKey": "night", "briefingLabel": "밤 · NIGHT BRIEF 2.0", "codeId": "NKR-261218-AF21C2", "receivedDate": "2026-12-18"}]}, {"id": "a18-n4", "archiveDate": "2026-12-18", "codeId": "NKR-261218-EB4B5F", "briefingKey": "night", "briefingLabel": "밤 · NIGHT BRIEF 2.0", "date": "2026-12-18", "category": "리테일·비즈니스", "isCore": false, "isCompact": true, "title": "편의점 아메리카노 가격 내린다…GS25, 내년부터 커피값 300원 인하", "subtitle": "연합뉴스TV · NKR-261218-EB4B5F", "tags": ["GS25", "가격인하"], "factBadges": [{"label": "FACT", "text": "Gmail 브리핑(밤 · NIGHT BRIEF 2.0, 2026-12-18)에 수록된 실제 기사입니다. 출처: 연합뉴스TV (2026-12-18), 식별자: NKR-261218-EB4B5F."}, {"label": "UNCERTAIN", "text": "상세 본문 분석(5W1H·STAR·반론)은 원문 확인 또는 Phase 2 자동 요약 연동 후 확장됩니다."}], "summary3": ["[연합뉴스TV] 편의점 아메리카노 가격 내린다…GS25, 내년부터 커피값 300원 인하", "수집 일자: 2026-12-18 (밤 · NIGHT BRIEF 2.0) · 원문 코드 NKR-261218-EB4B5F", "카드를 북마크해 두고 핵심 기사 분석 대상으로 승격할 수 있습니다."], "w5h1": {"who": "보도 매체: 연합뉴스TV", "when": "2026-12-18", "where": "Gmail 브리핑 아카이브", "what": "편의점 아메리카노 가격 내린다…GS25, 내년부터 커피값 300원 인하", "why": "리테일·비즈니스 영역의 주요 동향으로 브리핑에 선정됨", "how": "메일 원문 식별자 NKR-261218-EB4B5F 기준 수록"}, "star": {"applicable": false, "note": "해당 없음 — 원문 헤드라인 기반 아카이브 항목입니다. 원문 열람 후 STAR 사례로 확장하세요."}, "counterargument": "아카이브 요약 항목이므로 원문 보도 시각과 이해관계자별 반론을 함께 대조하는 것을 권장합니다.", "takeawayPrep": "지원 직무와 연결되는 리테일·비즈니스 최신 동향 키워드(\"GS25\")로 면접 답변 소재를 메모해 두세요.", "takeawayWork": "리테일·비즈니스 영역의 변화 신호로 기록하고, 팀의 의사결정·리스크 점검 체크리스트와 연결해 보세요.", "sources": [{"title": "연합뉴스TV (2026-12-18) · 메일 아카이브 NKR-261218-EB4B5F", "url": ""}], "linkedExprIds": [], "tier": "compressed", "score": 75, "priority": "MEDIUM", "author": "확인 불가 (기사 원문/매체 기준)", "url": "", "sourceDisplay": "연합뉴스TV (2026-12-18) · 메일 아카이브 NKR-261218-EB4B5F", "receivedDate": "2026-12-18", "categoryTag": "PART19 · 리테일·비즈니스", "summary4": ["[연합뉴스TV] 편의점 아메리카노 가격 내린다…GS25, 내년부터 커피값 300원 인하", "수집 일자: 2026-12-18 (밤 · NIGHT BRIEF 2.0) · 원문 코드 NKR-261218-EB4B5F", "카드를 북마크해 두고 핵심 기사 분석 대상으로 승격할 수 있습니다.", "원문 수신일(2026-12-18) 기준 검증 대기·후속 추적 권장."], "summary2to3": ["[연합뉴스TV] 편의점 아메리카노 가격 내린다…GS25, 내년부터 커피값 300원 인하", "수집 일자: 2026-12-18 (밤 · NIGHT BRIEF 2.0) · 원문 코드 NKR-261218-EB4B5F", "카드를 북마크해 두고 핵심 기사 분석 대상으로 승격할 수 있습니다."], "stakeholders": ["해당 산업 기업", "소비자·이용자", "규제 당국·연구계"], "coreClaim": "[연합뉴스TV] 편의점 아메리카노 가격 내린다…GS25, 내년부터 커피값 300원 인하", "keyMetrics": ["GS25", "가격인하"], "followUpChecks": ["원문 링크에서 최신 정정 여부 확인", "타 매체 공식 수치 교차 대조"], "sourceLogs": [{"briefingKey": "night", "briefingLabel": "밤 · NIGHT BRIEF 2.0", "codeId": "NKR-261218-EB4B5F", "receivedDate": "2026-12-18"}]}, {"id": "a18-n6", "archiveDate": "2026-12-18", "codeId": "NKR-261218-508B1B", "briefingKey": "night", "briefingLabel": "밤 · NIGHT BRIEF 2.0", "date": "2026-12-18", "category": "리테일·비즈니스", "isCore": false, "isCompact": true, "title": "[무신사 IPO] 매출 26% 늘었는데 영업익 제자리…외형 확장에 수익성 뒷걸음", "subtitle": "더트래커 · NKR-261218-508B1B", "tags": ["무신사", "IPO"], "factBadges": [{"label": "FACT", "text": "Gmail 브리핑(밤 · NIGHT BRIEF 2.0, 2026-12-18)에 수록된 실제 기사입니다. 출처: 더트래커 (2026-12-18), 식별자: NKR-261218-508B1B."}, {"label": "UNCERTAIN", "text": "상세 본문 분석(5W1H·STAR·반론)은 원문 확인 또는 Phase 2 자동 요약 연동 후 확장됩니다."}], "summary3": ["[더트래커] [무신사 IPO] 매출 26% 늘었는데 영업익 제자리…외형 확장에 수익성 뒷걸음", "수집 일자: 2026-12-18 (밤 · NIGHT BRIEF 2.0) · 원문 코드 NKR-261218-508B1B", "카드를 북마크해 두고 핵심 기사 분석 대상으로 승격할 수 있습니다."], "w5h1": {"who": "보도 매체: 더트래커", "when": "2026-12-18", "where": "Gmail 브리핑 아카이브", "what": "[무신사 IPO] 매출 26% 늘었는데 영업익 제자리…외형 확장에 수익성 뒷걸음", "why": "리테일·비즈니스 영역의 주요 동향으로 브리핑에 선정됨", "how": "메일 원문 식별자 NKR-261218-508B1B 기준 수록"}, "star": {"applicable": false, "note": "해당 없음 — 원문 헤드라인 기반 아카이브 항목입니다. 원문 열람 후 STAR 사례로 확장하세요."}, "counterargument": "아카이브 요약 항목이므로 원문 보도 시각과 이해관계자별 반론을 함께 대조하는 것을 권장합니다.", "takeawayPrep": "지원 직무와 연결되는 리테일·비즈니스 최신 동향 키워드(\"무신사\")로 면접 답변 소재를 메모해 두세요.", "takeawayWork": "리테일·비즈니스 영역의 변화 신호로 기록하고, 팀의 의사결정·리스크 점검 체크리스트와 연결해 보세요.", "sources": [{"title": "더트래커 (2026-12-18) · 메일 아카이브 NKR-261218-508B1B", "url": ""}], "linkedExprIds": [], "tier": "compressed", "score": 75, "priority": "MEDIUM", "author": "확인 불가 (기사 원문/매체 기준)", "url": "", "sourceDisplay": "더트래커 (2026-12-18) · 메일 아카이브 NKR-261218-508B1B", "receivedDate": "2026-12-18", "categoryTag": "PART19 · 리테일·비즈니스", "summary4": ["[더트래커] [무신사 IPO] 매출 26% 늘었는데 영업익 제자리…외형 확장에 수익성 뒷걸음", "수집 일자: 2026-12-18 (밤 · NIGHT BRIEF 2.0) · 원문 코드 NKR-261218-508B1B", "카드를 북마크해 두고 핵심 기사 분석 대상으로 승격할 수 있습니다.", "원문 수신일(2026-12-18) 기준 검증 대기·후속 추적 권장."], "summary2to3": ["[더트래커] [무신사 IPO] 매출 26% 늘었는데 영업익 제자리…외형 확장에 수익성 뒷걸음", "수집 일자: 2026-12-18 (밤 · NIGHT BRIEF 2.0) · 원문 코드 NKR-261218-508B1B", "카드를 북마크해 두고 핵심 기사 분석 대상으로 승격할 수 있습니다."], "stakeholders": ["해당 산업 기업", "소비자·이용자", "규제 당국·연구계"], "coreClaim": "[더트래커] [무신사 IPO] 매출 26% 늘었는데 영업익 제자리…외형 확장에 수익성 뒷걸음", "keyMetrics": ["무신사", "IPO"], "followUpChecks": ["원문 링크에서 최신 정정 여부 확인", "타 매체 공식 수치 교차 대조"], "sourceLogs": [{"briefingKey": "night", "briefingLabel": "밤 · NIGHT BRIEF 2.0", "codeId": "NKR-261218-508B1B", "receivedDate": "2026-12-18"}]}, {"id": "a18-n7", "archiveDate": "2026-12-18", "codeId": "NKR-261218-8393C9", "briefingKey": "night", "briefingLabel": "밤 · NIGHT BRIEF 2.0", "date": "2026-12-18", "category": "리테일·비즈니스", "isCore": false, "isCompact": true, "title": "중국인 아침 식탁 공략한 풀무원 냉동김밥…2년여 만에 580만줄 판매", "subtitle": "디지털데일리 · NKR-261218-8393C9", "tags": ["K푸드", "풀무원"], "factBadges": [{"label": "FACT", "text": "Gmail 브리핑(밤 · NIGHT BRIEF 2.0, 2026-12-18)에 수록된 실제 기사입니다. 출처: 디지털데일리 (2026-12-18), 식별자: NKR-261218-8393C9."}, {"label": "UNCERTAIN", "text": "상세 본문 분석(5W1H·STAR·반론)은 원문 확인 또는 Phase 2 자동 요약 연동 후 확장됩니다."}], "summary3": ["[디지털데일리] 중국인 아침 식탁 공략한 풀무원 냉동김밥…2년여 만에 580만줄 판매", "수집 일자: 2026-12-18 (밤 · NIGHT BRIEF 2.0) · 원문 코드 NKR-261218-8393C9", "카드를 북마크해 두고 핵심 기사 분석 대상으로 승격할 수 있습니다."], "w5h1": {"who": "보도 매체: 디지털데일리", "when": "2026-12-18", "where": "Gmail 브리핑 아카이브", "what": "중국인 아침 식탁 공략한 풀무원 냉동김밥…2년여 만에 580만줄 판매", "why": "리테일·비즈니스 영역의 주요 동향으로 브리핑에 선정됨", "how": "메일 원문 식별자 NKR-261218-8393C9 기준 수록"}, "star": {"applicable": false, "note": "해당 없음 — 원문 헤드라인 기반 아카이브 항목입니다. 원문 열람 후 STAR 사례로 확장하세요."}, "counterargument": "아카이브 요약 항목이므로 원문 보도 시각과 이해관계자별 반론을 함께 대조하는 것을 권장합니다.", "takeawayPrep": "지원 직무와 연결되는 리테일·비즈니스 최신 동향 키워드(\"K푸드\")로 면접 답변 소재를 메모해 두세요.", "takeawayWork": "리테일·비즈니스 영역의 변화 신호로 기록하고, 팀의 의사결정·리스크 점검 체크리스트와 연결해 보세요.", "sources": [{"title": "디지털데일리 (2026-12-18) · 메일 아카이브 NKR-261218-8393C9", "url": ""}], "linkedExprIds": [], "tier": "compressed", "score": 75, "priority": "MEDIUM", "author": "확인 불가 (기사 원문/매체 기준)", "url": "", "sourceDisplay": "디지털데일리 (2026-12-18) · 메일 아카이브 NKR-261218-8393C9", "receivedDate": "2026-12-18", "categoryTag": "PART19 · 리테일·비즈니스", "summary4": ["[디지털데일리] 중국인 아침 식탁 공략한 풀무원 냉동김밥…2년여 만에 580만줄 판매", "수집 일자: 2026-12-18 (밤 · NIGHT BRIEF 2.0) · 원문 코드 NKR-261218-8393C9", "카드를 북마크해 두고 핵심 기사 분석 대상으로 승격할 수 있습니다.", "원문 수신일(2026-12-18) 기준 검증 대기·후속 추적 권장."], "summary2to3": ["[디지털데일리] 중국인 아침 식탁 공략한 풀무원 냉동김밥…2년여 만에 580만줄 판매", "수집 일자: 2026-12-18 (밤 · NIGHT BRIEF 2.0) · 원문 코드 NKR-261218-8393C9", "카드를 북마크해 두고 핵심 기사 분석 대상으로 승격할 수 있습니다."], "stakeholders": ["해당 산업 기업", "소비자·이용자", "규제 당국·연구계"], "coreClaim": "[디지털데일리] 중국인 아침 식탁 공략한 풀무원 냉동김밥…2년여 만에 580만줄 판매", "keyMetrics": ["K푸드", "풀무원"], "followUpChecks": ["원문 링크에서 최신 정정 여부 확인", "타 매체 공식 수치 교차 대조"], "sourceLogs": [{"briefingKey": "night", "briefingLabel": "밤 · NIGHT BRIEF 2.0", "codeId": "NKR-261218-8393C9", "receivedDate": "2026-12-18"}]}, {"id": "a17-m4", "archiveDate": "2026-12-17", "codeId": "GLOBAL-261217-89C38D", "briefingKey": "morning", "briefingLabel": "아침 · SHINSEGAE BRIEF", "date": "2026-12-17", "category": "AI·과학", "isCore": false, "isCompact": true, "title": "Companies Can’t Just Adopt AI. They Need to Rethink How They’re Organized.", "subtitle": "HBR · GLOBAL-261217-89C38D", "tags": ["AI 조직", "HBR"], "factBadges": [{"label": "FACT", "text": "Gmail 브리핑(아침 · SHINSEGAE BRIEF, 2026-12-17)에 수록된 실제 기사입니다. 출처: HBR (2026-12-17), 식별자: GLOBAL-261217-89C38D."}, {"label": "UNCERTAIN", "text": "상세 본문 분석(5W1H·STAR·반론)은 원문 확인 또는 Phase 2 자동 요약 연동 후 확장됩니다."}], "summary3": ["[HBR] Companies Can’t Just Adopt AI. They Need to Rethink How They’re Organized.", "수집 일자: 2026-12-17 (아침 · SHINSEGAE BRIEF) · 원문 코드 GLOBAL-261217-89C38D", "카드를 북마크해 두고 핵심 기사 분석 대상으로 승격할 수 있습니다."], "w5h1": {"who": "보도 매체: HBR", "when": "2026-12-17", "where": "Gmail 브리핑 아카이브", "what": "Companies Can’t Just Adopt AI. They Need to Rethink How They’re Organized.", "why": "AI·과학 영역의 주요 동향으로 브리핑에 선정됨", "how": "메일 원문 식별자 GLOBAL-261217-89C38D 기준 수록"}, "star": {"applicable": false, "note": "해당 없음 — 원문 헤드라인 기반 아카이브 항목입니다. 원문 열람 후 STAR 사례로 확장하세요."}, "counterargument": "아카이브 요약 항목이므로 원문 보도 시각과 이해관계자별 반론을 함께 대조하는 것을 권장합니다.", "takeawayPrep": "지원 직무와 연결되는 AI·과학 최신 동향 키워드(\"AI 조직\")로 면접 답변 소재를 메모해 두세요.", "takeawayWork": "AI·과학 영역의 변화 신호로 기록하고, 팀의 의사결정·리스크 점검 체크리스트와 연결해 보세요.", "sources": [{"title": "HBR (2026-12-17) · 메일 아카이브 GLOBAL-261217-89C38D", "url": ""}], "linkedExprIds": [], "tier": "compressed", "score": 87, "priority": "HIGH", "author": "확인 불가 (기사 원문/매체 기준)", "url": "", "sourceDisplay": "HBR (2026-12-17) · 메일 아카이브 GLOBAL-261217-89C38D", "receivedDate": "2026-12-17", "categoryTag": "PART19 · AI·과학", "summary4": ["[HBR] Companies Can’t Just Adopt AI. They Need to Rethink How They’re Organized.", "수집 일자: 2026-12-17 (아침 · SHINSEGAE BRIEF) · 원문 코드 GLOBAL-261217-89C38D", "카드를 북마크해 두고 핵심 기사 분석 대상으로 승격할 수 있습니다.", "원문 수신일(2026-12-17) 기준 검증 대기·후속 추적 권장."], "summary2to3": ["[HBR] Companies Can’t Just Adopt AI. They Need to Rethink How They’re Organized.", "수집 일자: 2026-12-17 (아침 · SHINSEGAE BRIEF) · 원문 코드 GLOBAL-261217-89C38D", "카드를 북마크해 두고 핵심 기사 분석 대상으로 승격할 수 있습니다."], "stakeholders": ["해당 산업 기업", "소비자·이용자", "규제 당국·연구계"], "coreClaim": "[HBR] Companies Can’t Just Adopt AI. They Need to Rethink How They’re Organized.", "keyMetrics": ["AI 조직", "HBR"], "followUpChecks": ["원문 링크에서 최신 정정 여부 확인", "타 매체 공식 수치 교차 대조"], "sourceLogs": [{"briefingKey": "morning", "briefingLabel": "아침 · SHINSEGAE BRIEF", "codeId": "GLOBAL-261217-89C38D", "receivedDate": "2026-12-17"}]}, {"id": "a17-m1", "archiveDate": "2026-12-17", "codeId": "ECO-261217-3B1986", "briefingKey": "morning", "briefingLabel": "아침 · SHINSEGAE BRIEF", "date": "2026-12-17", "category": "거시·경제", "isCore": true, "isCompact": true, "title": "How the Grinch stole China’s consumer spending", "subtitle": "The Economist · ECO-261217-3B1986", "tags": ["중국 소비", "거시경제"], "factBadges": [{"label": "FACT", "text": "Gmail 브리핑(아침 · SHINSEGAE BRIEF, 2026-12-17)에 수록된 실제 기사입니다. 출처: The Economist (2026-12-17), 식별자: ECO-261217-3B1986."}, {"label": "UNCERTAIN", "text": "상세 본문 분석(5W1H·STAR·반론)은 원문 확인 또는 Phase 2 자동 요약 연동 후 확장됩니다."}], "summary3": ["[The Economist] How the Grinch stole China’s consumer spending", "수집 일자: 2026-12-17 (아침 · SHINSEGAE BRIEF) · 원문 코드 ECO-261217-3B1986", "카드를 북마크해 두고 핵심 기사 분석 대상으로 승격할 수 있습니다."], "w5h1": {"who": "보도 매체: The Economist", "when": "2026-12-17", "where": "Gmail 브리핑 아카이브", "what": "How the Grinch stole China’s consumer spending", "why": "거시·경제 영역의 주요 동향으로 브리핑에 선정됨", "how": "메일 원문 식별자 ECO-261217-3B1986 기준 수록"}, "star": {"applicable": false, "note": "해당 없음 — 원문 헤드라인 기반 아카이브 항목입니다. 원문 열람 후 STAR 사례로 확장하세요."}, "counterargument": "아카이브 요약 항목이므로 원문 보도 시각과 이해관계자별 반론을 함께 대조하는 것을 권장합니다.", "takeawayPrep": "지원 직무와 연결되는 거시·경제 최신 동향 키워드(\"중국 소비\")로 면접 답변 소재를 메모해 두세요.", "takeawayWork": "거시·경제 영역의 변화 신호로 기록하고, 팀의 의사결정·리스크 점검 체크리스트와 연결해 보세요.", "sources": [{"title": "The Economist (2026-12-17)", "url": "https://www.economist.com/finance-and-economics/2026/12/16/how-the-grinch-stole-chinas-consumer-spending"}], "linkedExprIds": [], "tier": "deep", "score": 85, "priority": "HIGH", "author": "확인 불가 (기사 원문/매체 기준)", "url": "https://www.economist.com/finance-and-economics/2026/12/16/how-the-grinch-stole-chinas-consumer-spending", "sourceDisplay": "The Economist (2026-12-17)", "receivedDate": "2026-12-17", "categoryTag": "PART19 · 거시·경제", "summary4": ["[The Economist] How the Grinch stole China’s consumer spending", "수집 일자: 2026-12-17 (아침 · SHINSEGAE BRIEF) · 원문 코드 ECO-261217-3B1986", "카드를 북마크해 두고 핵심 기사 분석 대상으로 승격할 수 있습니다.", "원문 수신일(2026-12-17) 기준 검증 대기·후속 추적 권장."], "summary2to3": ["[The Economist] How the Grinch stole China’s consumer spending", "수집 일자: 2026-12-17 (아침 · SHINSEGAE BRIEF) · 원문 코드 ECO-261217-3B1986", "카드를 북마크해 두고 핵심 기사 분석 대상으로 승격할 수 있습니다."], "stakeholders": ["해당 산업 기업", "소비자·이용자", "규제 당국·연구계"], "coreClaim": "[The Economist] How the Grinch stole China’s consumer spending", "keyMetrics": ["중국 소비", "거시경제"], "followUpChecks": ["원문 링크에서 최신 정정 여부 확인", "타 매체 공식 수치 교차 대조"], "sourceLogs": [{"briefingKey": "morning", "briefingLabel": "아침 · SHINSEGAE BRIEF", "codeId": "ECO-261217-3B1986", "receivedDate": "2026-12-17"}]}, {"id": "a17-n2", "archiveDate": "2026-12-17", "codeId": "NGL-261217-3E78D4", "briefingKey": "night", "briefingLabel": "밤 · NIGHT BRIEF 2.0", "date": "2026-12-17", "category": "리테일·비즈니스", "isCore": false, "isCompact": true, "title": "Zara Owner Tops LVMH in Market Value for First Time Since 2017", "subtitle": "Bloomberg · NGL-261217-3E78D4", "tags": ["Inditex", "LVMH"], "factBadges": [{"label": "FACT", "text": "Gmail 브리핑(밤 · NIGHT BRIEF 2.0, 2026-12-17)에 수록된 실제 기사입니다. 출처: Bloomberg (2026-12-17), 식별자: NGL-261217-3E78D4."}, {"label": "UNCERTAIN", "text": "상세 본문 분석(5W1H·STAR·반론)은 원문 확인 또는 Phase 2 자동 요약 연동 후 확장됩니다."}], "summary3": ["[Bloomberg] Zara Owner Tops LVMH in Market Value for First Time Since 2017", "수집 일자: 2026-12-17 (밤 · NIGHT BRIEF 2.0) · 원문 코드 NGL-261217-3E78D4", "카드를 북마크해 두고 핵심 기사 분석 대상으로 승격할 수 있습니다."], "w5h1": {"who": "보도 매체: Bloomberg", "when": "2026-12-17", "where": "Gmail 브리핑 아카이브", "what": "Zara Owner Tops LVMH in Market Value for First Time Since 2017", "why": "리테일·비즈니스 영역의 주요 동향으로 브리핑에 선정됨", "how": "메일 원문 식별자 NGL-261217-3E78D4 기준 수록"}, "star": {"applicable": false, "note": "해당 없음 — 원문 헤드라인 기반 아카이브 항목입니다. 원문 열람 후 STAR 사례로 확장하세요."}, "counterargument": "아카이브 요약 항목이므로 원문 보도 시각과 이해관계자별 반론을 함께 대조하는 것을 권장합니다.", "takeawayPrep": "지원 직무와 연결되는 리테일·비즈니스 최신 동향 키워드(\"Inditex\")로 면접 답변 소재를 메모해 두세요.", "takeawayWork": "리테일·비즈니스 영역의 변화 신호로 기록하고, 팀의 의사결정·리스크 점검 체크리스트와 연결해 보세요.", "sources": [{"title": "Bloomberg (2026-12-17) · 메일 아카이브 NGL-261217-3E78D4", "url": ""}], "linkedExprIds": [], "tier": "compressed", "score": 85, "priority": "HIGH", "author": "확인 불가 (기사 원문/매체 기준)", "url": "", "sourceDisplay": "Bloomberg (2026-12-17) · 메일 아카이브 NGL-261217-3E78D4", "receivedDate": "2026-12-17", "categoryTag": "PART19 · 리테일·비즈니스", "summary4": ["[Bloomberg] Zara Owner Tops LVMH in Market Value for First Time Since 2017", "수집 일자: 2026-12-17 (밤 · NIGHT BRIEF 2.0) · 원문 코드 NGL-261217-3E78D4", "카드를 북마크해 두고 핵심 기사 분석 대상으로 승격할 수 있습니다.", "원문 수신일(2026-12-17) 기준 검증 대기·후속 추적 권장."], "summary2to3": ["[Bloomberg] Zara Owner Tops LVMH in Market Value for First Time Since 2017", "수집 일자: 2026-12-17 (밤 · NIGHT BRIEF 2.0) · 원문 코드 NGL-261217-3E78D4", "카드를 북마크해 두고 핵심 기사 분석 대상으로 승격할 수 있습니다."], "stakeholders": ["해당 산업 기업", "소비자·이용자", "규제 당국·연구계"], "coreClaim": "[Bloomberg] Zara Owner Tops LVMH in Market Value for First Time Since 2017", "keyMetrics": ["Inditex", "LVMH"], "followUpChecks": ["원문 링크에서 최신 정정 여부 확인", "타 매체 공식 수치 교차 대조"], "sourceLogs": [{"briefingKey": "night", "briefingLabel": "밤 · NIGHT BRIEF 2.0", "codeId": "NGL-261217-3E78D4", "receivedDate": "2026-12-17"}]}, {"id": "a17-n1", "archiveDate": "2026-12-17", "codeId": "NGL-261217-8C34A4", "briefingKey": "night", "briefingLabel": "밤 · NIGHT BRIEF 2.0", "date": "2026-12-17", "category": "보안·신뢰", "isCore": false, "isCompact": true, "title": "Microsoft and Amazon join Trump's AI pact as tech boss warns of mounting cyber-attacks", "subtitle": "BBC · NGL-261217-8C34A4", "tags": ["AI 협약", "사이버보안"], "factBadges": [{"label": "FACT", "text": "Gmail 브리핑(밤 · NIGHT BRIEF 2.0, 2026-12-17)에 수록된 실제 기사입니다. 출처: BBC (2026-12-17), 식별자: NGL-261217-8C34A4."}, {"label": "UNCERTAIN", "text": "상세 본문 분석(5W1H·STAR·반론)은 원문 확인 또는 Phase 2 자동 요약 연동 후 확장됩니다."}], "summary3": ["[BBC] Microsoft and Amazon join Trump's AI pact as tech boss warns of mounting cyber-attacks", "수집 일자: 2026-12-17 (밤 · NIGHT BRIEF 2.0) · 원문 코드 NGL-261217-8C34A4", "카드를 북마크해 두고 핵심 기사 분석 대상으로 승격할 수 있습니다."], "w5h1": {"who": "보도 매체: BBC", "when": "2026-12-17", "where": "Gmail 브리핑 아카이브", "what": "Microsoft and Amazon join Trump's AI pact as tech boss warns of mounting cyber-attacks", "why": "보안·신뢰 영역의 주요 동향으로 브리핑에 선정됨", "how": "메일 원문 식별자 NGL-261217-8C34A4 기준 수록"}, "star": {"applicable": false, "note": "해당 없음 — 원문 헤드라인 기반 아카이브 항목입니다. 원문 열람 후 STAR 사례로 확장하세요."}, "counterargument": "아카이브 요약 항목이므로 원문 보도 시각과 이해관계자별 반론을 함께 대조하는 것을 권장합니다.", "takeawayPrep": "지원 직무와 연결되는 보안·신뢰 최신 동향 키워드(\"AI 협약\")로 면접 답변 소재를 메모해 두세요.", "takeawayWork": "보안·신뢰 영역의 변화 신호로 기록하고, 팀의 의사결정·리스크 점검 체크리스트와 연결해 보세요.", "sources": [{"title": "BBC (2026-12-17)", "url": "https://www.bbc.com/news/articles/cq98xxl48wy6o"}], "linkedExprIds": [], "tier": "compressed", "score": 83, "priority": "HIGH", "author": "확인 불가 (기사 원문/매체 기준)", "url": "https://www.bbc.com/news/articles/cq98xxl48wy6o", "sourceDisplay": "BBC (2026-12-17)", "receivedDate": "2026-12-17", "categoryTag": "PART19 · 보안·신뢰", "summary4": ["[BBC] Microsoft and Amazon join Trump's AI pact as tech boss warns of mounting cyber-attacks", "수집 일자: 2026-12-17 (밤 · NIGHT BRIEF 2.0) · 원문 코드 NGL-261217-8C34A4", "카드를 북마크해 두고 핵심 기사 분석 대상으로 승격할 수 있습니다.", "원문 수신일(2026-12-17) 기준 검증 대기·후속 추적 권장."], "summary2to3": ["[BBC] Microsoft and Amazon join Trump's AI pact as tech boss warns of mounting cyber-attacks", "수집 일자: 2026-12-17 (밤 · NIGHT BRIEF 2.0) · 원문 코드 NGL-261217-8C34A4", "카드를 북마크해 두고 핵심 기사 분석 대상으로 승격할 수 있습니다."], "stakeholders": ["해당 산업 기업", "소비자·이용자", "규제 당국·연구계"], "coreClaim": "[BBC] Microsoft and Amazon join Trump's AI pact as tech boss warns of mounting cyber-attacks", "keyMetrics": ["AI 협약", "사이버보안"], "followUpChecks": ["원문 링크에서 최신 정정 여부 확인", "타 매체 공식 수치 교차 대조"], "sourceLogs": [{"briefingKey": "night", "briefingLabel": "밤 · NIGHT BRIEF 2.0", "codeId": "NGL-261217-8C34A4", "receivedDate": "2026-12-17"}]}, {"id": "a17-l2", "archiveDate": "2026-12-17", "codeId": "LG-261217-2EE6F5", "briefingKey": "lunch", "briefingLabel": "점심 · LUNCH EXPLORE 2.0", "date": "2026-12-16", "category": "AI·과학", "isCore": false, "isCompact": true, "title": "AI has completely turned mathematics on its head", "subtitle": "New Scientist · LG-261217-2EE6F5", "tags": ["AI 수학"], "factBadges": [{"label": "FACT", "text": "Gmail 브리핑(점심 · LUNCH EXPLORE 2.0, 2026-12-17)에 수록된 실제 기사입니다. 출처: New Scientist (2026-12-16), 식별자: LG-261217-2EE6F5."}, {"label": "UNCERTAIN", "text": "상세 본문 분석(5W1H·STAR·반론)은 원문 확인 또는 Phase 2 자동 요약 연동 후 확장됩니다."}], "summary3": ["[New Scientist] AI has completely turned mathematics on its head", "수집 일자: 2026-12-17 (점심 · LUNCH EXPLORE 2.0) · 원문 코드 LG-261217-2EE6F5", "카드를 북마크해 두고 핵심 기사 분석 대상으로 승격할 수 있습니다."], "w5h1": {"who": "보도 매체: New Scientist", "when": "2026-12-16", "where": "Gmail 브리핑 아카이브", "what": "AI has completely turned mathematics on its head", "why": "AI·과학 영역의 주요 동향으로 브리핑에 선정됨", "how": "메일 원문 식별자 LG-261217-2EE6F5 기준 수록"}, "star": {"applicable": false, "note": "해당 없음 — 원문 헤드라인 기반 아카이브 항목입니다. 원문 열람 후 STAR 사례로 확장하세요."}, "counterargument": "아카이브 요약 항목이므로 원문 보도 시각과 이해관계자별 반론을 함께 대조하는 것을 권장합니다.", "takeawayPrep": "지원 직무와 연결되는 AI·과학 최신 동향 키워드(\"AI 수학\")로 면접 답변 소재를 메모해 두세요.", "takeawayWork": "AI·과학 영역의 변화 신호로 기록하고, 팀의 의사결정·리스크 점검 체크리스트와 연결해 보세요.", "sources": [{"title": "New Scientist (2026-12-16) · 메일 아카이브 LG-261217-2EE6F5", "url": ""}], "linkedExprIds": [], "tier": "compressed", "score": 82, "priority": "HIGH", "author": "확인 불가 (기사 원문/매체 기준)", "url": "", "sourceDisplay": "New Scientist (2026-12-16) · 메일 아카이브 LG-261217-2EE6F5", "receivedDate": "2026-12-17", "categoryTag": "PART19 · AI·과학", "summary4": ["[New Scientist] AI has completely turned mathematics on its head", "수집 일자: 2026-12-17 (점심 · LUNCH EXPLORE 2.0) · 원문 코드 LG-261217-2EE6F5", "카드를 북마크해 두고 핵심 기사 분석 대상으로 승격할 수 있습니다.", "원문 수신일(2026-12-17) 기준 검증 대기·후속 추적 권장."], "summary2to3": ["[New Scientist] AI has completely turned mathematics on its head", "수집 일자: 2026-12-17 (점심 · LUNCH EXPLORE 2.0) · 원문 코드 LG-261217-2EE6F5", "카드를 북마크해 두고 핵심 기사 분석 대상으로 승격할 수 있습니다."], "stakeholders": ["해당 산업 기업", "소비자·이용자", "규제 당국·연구계"], "coreClaim": "[New Scientist] AI has completely turned mathematics on its head", "keyMetrics": ["AI 수학"], "followUpChecks": ["원문 링크에서 최신 정정 여부 확인", "타 매체 공식 수치 교차 대조"], "sourceLogs": [{"briefingKey": "lunch", "briefingLabel": "점심 · LUNCH EXPLORE 2.0", "codeId": "LG-261217-2EE6F5", "receivedDate": "2026-12-17"}]}, {"id": "a17-l5", "archiveDate": "2026-12-17", "codeId": "LK-261217-C651CE", "briefingKey": "lunch", "briefingLabel": "점심 · LUNCH EXPLORE 2.0", "date": "2026-12-17", "category": "AI·과학", "isCore": false, "isCompact": true, "title": "핀테크 램프, 30억달러 투자 유치...AI 툴로 확장 속도 낸다", "subtitle": "디지털투데이 · LK-261217-C651CE", "tags": ["핀테크", "AI"], "factBadges": [{"label": "FACT", "text": "Gmail 브리핑(점심 · LUNCH EXPLORE 2.0, 2026-12-17)에 수록된 실제 기사입니다. 출처: 디지털투데이 (2026-12-17), 식별자: LK-261217-C651CE."}, {"label": "UNCERTAIN", "text": "상세 본문 분석(5W1H·STAR·반론)은 원문 확인 또는 Phase 2 자동 요약 연동 후 확장됩니다."}], "summary3": ["[디지털투데이] 핀테크 램프, 30억달러 투자 유치...AI 툴로 확장 속도 낸다", "수집 일자: 2026-12-17 (점심 · LUNCH EXPLORE 2.0) · 원문 코드 LK-261217-C651CE", "카드를 북마크해 두고 핵심 기사 분석 대상으로 승격할 수 있습니다."], "w5h1": {"who": "보도 매체: 디지털투데이", "when": "2026-12-17", "where": "Gmail 브리핑 아카이브", "what": "핀테크 램프, 30억달러 투자 유치...AI 툴로 확장 속도 낸다", "why": "AI·과학 영역의 주요 동향으로 브리핑에 선정됨", "how": "메일 원문 식별자 LK-261217-C651CE 기준 수록"}, "star": {"applicable": false, "note": "해당 없음 — 원문 헤드라인 기반 아카이브 항목입니다. 원문 열람 후 STAR 사례로 확장하세요."}, "counterargument": "아카이브 요약 항목이므로 원문 보도 시각과 이해관계자별 반론을 함께 대조하는 것을 권장합니다.", "takeawayPrep": "지원 직무와 연결되는 AI·과학 최신 동향 키워드(\"핀테크\")로 면접 답변 소재를 메모해 두세요.", "takeawayWork": "AI·과학 영역의 변화 신호로 기록하고, 팀의 의사결정·리스크 점검 체크리스트와 연결해 보세요.", "sources": [{"title": "디지털투데이 (2026-12-17) · 메일 아카이브 LK-261217-C651CE", "url": ""}], "linkedExprIds": [], "tier": "compressed", "score": 82, "priority": "HIGH", "author": "확인 불가 (기사 원문/매체 기준)", "url": "", "sourceDisplay": "디지털투데이 (2026-12-17) · 메일 아카이브 LK-261217-C651CE", "receivedDate": "2026-12-17", "categoryTag": "PART19 · AI·과학", "summary4": ["[디지털투데이] 핀테크 램프, 30억달러 투자 유치...AI 툴로 확장 속도 낸다", "수집 일자: 2026-12-17 (점심 · LUNCH EXPLORE 2.0) · 원문 코드 LK-261217-C651CE", "카드를 북마크해 두고 핵심 기사 분석 대상으로 승격할 수 있습니다.", "원문 수신일(2026-12-17) 기준 검증 대기·후속 추적 권장."], "summary2to3": ["[디지털투데이] 핀테크 램프, 30억달러 투자 유치...AI 툴로 확장 속도 낸다", "수집 일자: 2026-12-17 (점심 · LUNCH EXPLORE 2.0) · 원문 코드 LK-261217-C651CE", "카드를 북마크해 두고 핵심 기사 분석 대상으로 승격할 수 있습니다."], "stakeholders": ["해당 산업 기업", "소비자·이용자", "규제 당국·연구계"], "coreClaim": "[디지털투데이] 핀테크 램프, 30억달러 투자 유치...AI 툴로 확장 속도 낸다", "keyMetrics": ["핀테크", "AI"], "followUpChecks": ["원문 링크에서 최신 정정 여부 확인", "타 매체 공식 수치 교차 대조"], "sourceLogs": [{"briefingKey": "lunch", "briefingLabel": "점심 · LUNCH EXPLORE 2.0", "codeId": "LK-261217-C651CE", "receivedDate": "2026-12-17"}]}, {"id": "a17-m2", "archiveDate": "2026-12-17", "codeId": "ECO-261217-51F279", "briefingKey": "morning", "briefingLabel": "아침 · SHINSEGAE BRIEF", "date": "2026-12-17", "category": "리테일·비즈니스", "isCore": false, "isCompact": true, "title": "Why nobody wants luxury stocks this Christmas", "subtitle": "The Economist · ECO-261217-51F279", "tags": ["럭셔리", "소비둔화"], "factBadges": [{"label": "FACT", "text": "Gmail 브리핑(아침 · SHINSEGAE BRIEF, 2026-12-17)에 수록된 실제 기사입니다. 출처: The Economist (2026-12-17), 식별자: ECO-261217-51F279."}, {"label": "UNCERTAIN", "text": "상세 본문 분석(5W1H·STAR·반론)은 원문 확인 또는 Phase 2 자동 요약 연동 후 확장됩니다."}], "summary3": ["[The Economist] Why nobody wants luxury stocks this Christmas", "수집 일자: 2026-12-17 (아침 · SHINSEGAE BRIEF) · 원문 코드 ECO-261217-51F279", "카드를 북마크해 두고 핵심 기사 분석 대상으로 승격할 수 있습니다."], "w5h1": {"who": "보도 매체: The Economist", "when": "2026-12-17", "where": "Gmail 브리핑 아카이브", "what": "Why nobody wants luxury stocks this Christmas", "why": "리테일·비즈니스 영역의 주요 동향으로 브리핑에 선정됨", "how": "메일 원문 식별자 ECO-261217-51F279 기준 수록"}, "star": {"applicable": false, "note": "해당 없음 — 원문 헤드라인 기반 아카이브 항목입니다. 원문 열람 후 STAR 사례로 확장하세요."}, "counterargument": "아카이브 요약 항목이므로 원문 보도 시각과 이해관계자별 반론을 함께 대조하는 것을 권장합니다.", "takeawayPrep": "지원 직무와 연결되는 리테일·비즈니스 최신 동향 키워드(\"럭셔리\")로 면접 답변 소재를 메모해 두세요.", "takeawayWork": "리테일·비즈니스 영역의 변화 신호로 기록하고, 팀의 의사결정·리스크 점검 체크리스트와 연결해 보세요.", "sources": [{"title": "The Economist (2026-12-17)", "url": "https://www.economist.com/business/2026/12/16/why-nobody-wants-luxury-stocks-this-christmas"}], "linkedExprIds": [], "tier": "compressed", "score": 80, "priority": "MEDIUM", "author": "확인 불가 (기사 원문/매체 기준)", "url": "https://www.economist.com/business/2026/12/16/why-nobody-wants-luxury-stocks-this-christmas", "sourceDisplay": "The Economist (2026-12-17)", "receivedDate": "2026-12-17", "categoryTag": "PART19 · 리테일·비즈니스", "summary4": ["[The Economist] Why nobody wants luxury stocks this Christmas", "수집 일자: 2026-12-17 (아침 · SHINSEGAE BRIEF) · 원문 코드 ECO-261217-51F279", "카드를 북마크해 두고 핵심 기사 분석 대상으로 승격할 수 있습니다.", "원문 수신일(2026-12-17) 기준 검증 대기·후속 추적 권장."], "summary2to3": ["[The Economist] Why nobody wants luxury stocks this Christmas", "수집 일자: 2026-12-17 (아침 · SHINSEGAE BRIEF) · 원문 코드 ECO-261217-51F279", "카드를 북마크해 두고 핵심 기사 분석 대상으로 승격할 수 있습니다."], "stakeholders": ["해당 산업 기업", "소비자·이용자", "규제 당국·연구계"], "coreClaim": "[The Economist] Why nobody wants luxury stocks this Christmas", "keyMetrics": ["럭셔리", "소비둔화"], "followUpChecks": ["원문 링크에서 최신 정정 여부 확인", "타 매체 공식 수치 교차 대조"], "sourceLogs": [{"briefingKey": "morning", "briefingLabel": "아침 · SHINSEGAE BRIEF", "codeId": "ECO-261217-51F279", "receivedDate": "2026-12-17"}]}, {"id": "a17-m6", "archiveDate": "2026-12-17", "codeId": "C-261217-9C7DB4", "briefingKey": "morning", "briefingLabel": "아침 · SHINSEGAE BRIEF", "date": "2026-12-16", "category": "거시·경제", "isCore": false, "isCompact": true, "title": "미중 갈등 반사이익… 부산항 물동량 2500만TEU 첫 돌파", "subtitle": "부산일보 · C-261217-9C7DB4", "tags": ["부산항", "물류"], "factBadges": [{"label": "FACT", "text": "Gmail 브리핑(아침 · SHINSEGAE BRIEF, 2026-12-17)에 수록된 실제 기사입니다. 출처: 부산일보 (2026-12-16), 식별자: C-261217-9C7DB4."}, {"label": "UNCERTAIN", "text": "상세 본문 분석(5W1H·STAR·반론)은 원문 확인 또는 Phase 2 자동 요약 연동 후 확장됩니다."}], "summary3": ["[부산일보] 미중 갈등 반사이익… 부산항 물동량 2500만TEU 첫 돌파", "수집 일자: 2026-12-17 (아침 · SHINSEGAE BRIEF) · 원문 코드 C-261217-9C7DB4", "카드를 북마크해 두고 핵심 기사 분석 대상으로 승격할 수 있습니다."], "w5h1": {"who": "보도 매체: 부산일보", "when": "2026-12-16", "where": "Gmail 브리핑 아카이브", "what": "미중 갈등 반사이익… 부산항 물동량 2500만TEU 첫 돌파", "why": "거시·경제 영역의 주요 동향으로 브리핑에 선정됨", "how": "메일 원문 식별자 C-261217-9C7DB4 기준 수록"}, "star": {"applicable": false, "note": "해당 없음 — 원문 헤드라인 기반 아카이브 항목입니다. 원문 열람 후 STAR 사례로 확장하세요."}, "counterargument": "아카이브 요약 항목이므로 원문 보도 시각과 이해관계자별 반론을 함께 대조하는 것을 권장합니다.", "takeawayPrep": "지원 직무와 연결되는 거시·경제 최신 동향 키워드(\"부산항\")로 면접 답변 소재를 메모해 두세요.", "takeawayWork": "거시·경제 영역의 변화 신호로 기록하고, 팀의 의사결정·리스크 점검 체크리스트와 연결해 보세요.", "sources": [{"title": "부산일보 (2026-12-16) · 메일 아카이브 C-261217-9C7DB4", "url": ""}], "linkedExprIds": [], "tier": "compressed", "score": 80, "priority": "MEDIUM", "author": "확인 불가 (기사 원문/매체 기준)", "url": "", "sourceDisplay": "부산일보 (2026-12-16) · 메일 아카이브 C-261217-9C7DB4", "receivedDate": "2026-12-17", "categoryTag": "PART19 · 거시·경제", "summary4": ["[부산일보] 미중 갈등 반사이익… 부산항 물동량 2500만TEU 첫 돌파", "수집 일자: 2026-12-17 (아침 · SHINSEGAE BRIEF) · 원문 코드 C-261217-9C7DB4", "카드를 북마크해 두고 핵심 기사 분석 대상으로 승격할 수 있습니다.", "원문 수신일(2026-12-17) 기준 검증 대기·후속 추적 권장."], "summary2to3": ["[부산일보] 미중 갈등 반사이익… 부산항 물동량 2500만TEU 첫 돌파", "수집 일자: 2026-12-17 (아침 · SHINSEGAE BRIEF) · 원문 코드 C-261217-9C7DB4", "카드를 북마크해 두고 핵심 기사 분석 대상으로 승격할 수 있습니다."], "stakeholders": ["해당 산업 기업", "소비자·이용자", "규제 당국·연구계"], "coreClaim": "[부산일보] 미중 갈등 반사이익… 부산항 물동량 2500만TEU 첫 돌파", "keyMetrics": ["부산항", "물류"], "followUpChecks": ["원문 링크에서 최신 정정 여부 확인", "타 매체 공식 수치 교차 대조"], "sourceLogs": [{"briefingKey": "morning", "briefingLabel": "아침 · SHINSEGAE BRIEF", "codeId": "C-261217-9C7DB4", "receivedDate": "2026-12-17"}]}, {"id": "a17-m7", "archiveDate": "2026-12-17", "codeId": "G-261217-EE4454", "briefingKey": "morning", "briefingLabel": "아침 · SHINSEGAE BRIEF", "date": "2026-12-17", "category": "산업·반도체", "isCore": false, "isCompact": true, "title": "삼성, 美에 'AI 반도체 턴키' 거점 구축…메모리 생산은 언급 안 했다", "subtitle": "한국경제 · G-261217-EE4454", "tags": ["삼성전자", "AI 반도체"], "factBadges": [{"label": "FACT", "text": "Gmail 브리핑(아침 · SHINSEGAE BRIEF, 2026-12-17)에 수록된 실제 기사입니다. 출처: 한국경제 (2026-12-17), 식별자: G-261217-EE4454."}, {"label": "UNCERTAIN", "text": "상세 본문 분석(5W1H·STAR·반론)은 원문 확인 또는 Phase 2 자동 요약 연동 후 확장됩니다."}], "summary3": ["[한국경제] 삼성, 美에 'AI 반도체 턴키' 거점 구축…메모리 생산은 언급 안 했다", "수집 일자: 2026-12-17 (아침 · SHINSEGAE BRIEF) · 원문 코드 G-261217-EE4454", "카드를 북마크해 두고 핵심 기사 분석 대상으로 승격할 수 있습니다."], "w5h1": {"who": "보도 매체: 한국경제", "when": "2026-12-17", "where": "Gmail 브리핑 아카이브", "what": "삼성, 美에 'AI 반도체 턴키' 거점 구축…메모리 생산은 언급 안 했다", "why": "산업·반도체 영역의 주요 동향으로 브리핑에 선정됨", "how": "메일 원문 식별자 G-261217-EE4454 기준 수록"}, "star": {"applicable": false, "note": "해당 없음 — 원문 헤드라인 기반 아카이브 항목입니다. 원문 열람 후 STAR 사례로 확장하세요."}, "counterargument": "아카이브 요약 항목이므로 원문 보도 시각과 이해관계자별 반론을 함께 대조하는 것을 권장합니다.", "takeawayPrep": "지원 직무와 연결되는 산업·반도체 최신 동향 키워드(\"삼성전자\")로 면접 답변 소재를 메모해 두세요.", "takeawayWork": "산업·반도체 영역의 변화 신호로 기록하고, 팀의 의사결정·리스크 점검 체크리스트와 연결해 보세요.", "sources": [{"title": "한국경제 (2026-12-17) · 메일 아카이브 G-261217-EE4454", "url": ""}], "linkedExprIds": [], "tier": "compressed", "score": 78, "priority": "MEDIUM", "author": "확인 불가 (기사 원문/매체 기준)", "url": "", "sourceDisplay": "한국경제 (2026-12-17) · 메일 아카이브 G-261217-EE4454", "receivedDate": "2026-12-17", "categoryTag": "PART19 · 산업·반도체", "summary4": ["[한국경제] 삼성, 美에 'AI 반도체 턴키' 거점 구축…메모리 생산은 언급 안 했다", "수집 일자: 2026-12-17 (아침 · SHINSEGAE BRIEF) · 원문 코드 G-261217-EE4454", "카드를 북마크해 두고 핵심 기사 분석 대상으로 승격할 수 있습니다.", "원문 수신일(2026-12-17) 기준 검증 대기·후속 추적 권장."], "summary2to3": ["[한국경제] 삼성, 美에 'AI 반도체 턴키' 거점 구축…메모리 생산은 언급 안 했다", "수집 일자: 2026-12-17 (아침 · SHINSEGAE BRIEF) · 원문 코드 G-261217-EE4454", "카드를 북마크해 두고 핵심 기사 분석 대상으로 승격할 수 있습니다."], "stakeholders": ["해당 산업 기업", "소비자·이용자", "규제 당국·연구계"], "coreClaim": "[한국경제] 삼성, 美에 'AI 반도체 턴키' 거점 구축…메모리 생산은 언급 안 했다", "keyMetrics": ["삼성전자", "AI 반도체"], "followUpChecks": ["원문 링크에서 최신 정정 여부 확인", "타 매체 공식 수치 교차 대조"], "sourceLogs": [{"briefingKey": "morning", "briefingLabel": "아침 · SHINSEGAE BRIEF", "codeId": "G-261217-EE4454", "receivedDate": "2026-12-17"}]}, {"id": "a17-n3", "archiveDate": "2026-12-17", "codeId": "NKR-261217-2266D8", "briefingKey": "night", "briefingLabel": "밤 · NIGHT BRIEF 2.0", "date": "2026-12-17", "category": "리테일·비즈니스", "isCore": false, "isCompact": true, "title": "1.2조 과징금·과세에 쿠팡 대규모 적자 예고…부산 투자·고용 '빨간불'", "subtitle": "부산일보 · NKR-261217-2266D8", "tags": ["쿠팡", "과징금"], "factBadges": [{"label": "FACT", "text": "Gmail 브리핑(밤 · NIGHT BRIEF 2.0, 2026-12-17)에 수록된 실제 기사입니다. 출처: 부산일보 (2026-12-17), 식별자: NKR-261217-2266D8."}, {"label": "UNCERTAIN", "text": "상세 본문 분석(5W1H·STAR·반론)은 원문 확인 또는 Phase 2 자동 요약 연동 후 확장됩니다."}], "summary3": ["[부산일보] 1.2조 과징금·과세에 쿠팡 대규모 적자 예고…부산 투자·고용 '빨간불'", "수집 일자: 2026-12-17 (밤 · NIGHT BRIEF 2.0) · 원문 코드 NKR-261217-2266D8", "카드를 북마크해 두고 핵심 기사 분석 대상으로 승격할 수 있습니다."], "w5h1": {"who": "보도 매체: 부산일보", "when": "2026-12-17", "where": "Gmail 브리핑 아카이브", "what": "1.2조 과징금·과세에 쿠팡 대규모 적자 예고…부산 투자·고용 '빨간불'", "why": "리테일·비즈니스 영역의 주요 동향으로 브리핑에 선정됨", "how": "메일 원문 식별자 NKR-261217-2266D8 기준 수록"}, "star": {"applicable": false, "note": "해당 없음 — 원문 헤드라인 기반 아카이브 항목입니다. 원문 열람 후 STAR 사례로 확장하세요."}, "counterargument": "아카이브 요약 항목이므로 원문 보도 시각과 이해관계자별 반론을 함께 대조하는 것을 권장합니다.", "takeawayPrep": "지원 직무와 연결되는 리테일·비즈니스 최신 동향 키워드(\"쿠팡\")로 면접 답변 소재를 메모해 두세요.", "takeawayWork": "리테일·비즈니스 영역의 변화 신호로 기록하고, 팀의 의사결정·리스크 점검 체크리스트와 연결해 보세요.", "sources": [{"title": "부산일보 (2026-12-17)", "url": "https://www.busan.com/view/busan/view.php?code=2026121714113388186"}], "linkedExprIds": [], "tier": "compressed", "score": 78, "priority": "MEDIUM", "author": "확인 불가 (기사 원문/매체 기준)", "url": "https://www.busan.com/view/busan/view.php?code=2026121714113388186", "sourceDisplay": "부산일보 (2026-12-17)", "receivedDate": "2026-12-17", "categoryTag": "PART19 · 리테일·비즈니스", "summary4": ["[부산일보] 1.2조 과징금·과세에 쿠팡 대규모 적자 예고…부산 투자·고용 '빨간불'", "수집 일자: 2026-12-17 (밤 · NIGHT BRIEF 2.0) · 원문 코드 NKR-261217-2266D8", "카드를 북마크해 두고 핵심 기사 분석 대상으로 승격할 수 있습니다.", "원문 수신일(2026-12-17) 기준 검증 대기·후속 추적 권장."], "summary2to3": ["[부산일보] 1.2조 과징금·과세에 쿠팡 대규모 적자 예고…부산 투자·고용 '빨간불'", "수집 일자: 2026-12-17 (밤 · NIGHT BRIEF 2.0) · 원문 코드 NKR-261217-2266D8", "카드를 북마크해 두고 핵심 기사 분석 대상으로 승격할 수 있습니다."], "stakeholders": ["해당 산업 기업", "소비자·이용자", "규제 당국·연구계"], "coreClaim": "[부산일보] 1.2조 과징금·과세에 쿠팡 대규모 적자 예고…부산 투자·고용 '빨간불'", "keyMetrics": ["쿠팡", "과징금"], "followUpChecks": ["원문 링크에서 최신 정정 여부 확인", "타 매체 공식 수치 교차 대조"], "sourceLogs": [{"briefingKey": "night", "briefingLabel": "밤 · NIGHT BRIEF 2.0", "codeId": "NKR-261217-2266D8", "receivedDate": "2026-12-17"}]}, {"id": "a17-n4", "archiveDate": "2026-12-17", "codeId": "NKR-261217-80ACA7", "briefingKey": "night", "briefingLabel": "밤 · NIGHT BRIEF 2.0", "date": "2026-12-17", "category": "보안·신뢰", "isCore": false, "isCompact": true, "title": "적자 장기화 롯데온, 개인정보 유출·손배소까지…추대식號 시험대", "subtitle": "CEO스코어데일리 · NKR-261217-80ACA7", "tags": ["롯데온", "개인정보유출"], "factBadges": [{"label": "FACT", "text": "Gmail 브리핑(밤 · NIGHT BRIEF 2.0, 2026-12-17)에 수록된 실제 기사입니다. 출처: CEO스코어데일리 (2026-12-17), 식별자: NKR-261217-80ACA7."}, {"label": "UNCERTAIN", "text": "상세 본문 분석(5W1H·STAR·반론)은 원문 확인 또는 Phase 2 자동 요약 연동 후 확장됩니다."}], "summary3": ["[CEO스코어데일리] 적자 장기화 롯데온, 개인정보 유출·손배소까지…추대식號 시험대", "수집 일자: 2026-12-17 (밤 · NIGHT BRIEF 2.0) · 원문 코드 NKR-261217-80ACA7", "카드를 북마크해 두고 핵심 기사 분석 대상으로 승격할 수 있습니다."], "w5h1": {"who": "보도 매체: CEO스코어데일리", "when": "2026-12-17", "where": "Gmail 브리핑 아카이브", "what": "적자 장기화 롯데온, 개인정보 유출·손배소까지…추대식號 시험대", "why": "보안·신뢰 영역의 주요 동향으로 브리핑에 선정됨", "how": "메일 원문 식별자 NKR-261217-80ACA7 기준 수록"}, "star": {"applicable": false, "note": "해당 없음 — 원문 헤드라인 기반 아카이브 항목입니다. 원문 열람 후 STAR 사례로 확장하세요."}, "counterargument": "아카이브 요약 항목이므로 원문 보도 시각과 이해관계자별 반론을 함께 대조하는 것을 권장합니다.", "takeawayPrep": "지원 직무와 연결되는 보안·신뢰 최신 동향 키워드(\"롯데온\")로 면접 답변 소재를 메모해 두세요.", "takeawayWork": "보안·신뢰 영역의 변화 신호로 기록하고, 팀의 의사결정·리스크 점검 체크리스트와 연결해 보세요.", "sources": [{"title": "CEO스코어데일리 (2026-12-17)", "url": "https://m.ceoscoredaily.com/page/view/2026121715412577222"}], "linkedExprIds": [], "tier": "compressed", "score": 78, "priority": "MEDIUM", "author": "확인 불가 (기사 원문/매체 기준)", "url": "https://m.ceoscoredaily.com/page/view/2026121715412577222", "sourceDisplay": "CEO스코어데일리 (2026-12-17)", "receivedDate": "2026-12-17", "categoryTag": "PART19 · 보안·신뢰", "summary4": ["[CEO스코어데일리] 적자 장기화 롯데온, 개인정보 유출·손배소까지…추대식號 시험대", "수집 일자: 2026-12-17 (밤 · NIGHT BRIEF 2.0) · 원문 코드 NKR-261217-80ACA7", "카드를 북마크해 두고 핵심 기사 분석 대상으로 승격할 수 있습니다.", "원문 수신일(2026-12-17) 기준 검증 대기·후속 추적 권장."], "summary2to3": ["[CEO스코어데일리] 적자 장기화 롯데온, 개인정보 유출·손배소까지…추대식號 시험대", "수집 일자: 2026-12-17 (밤 · NIGHT BRIEF 2.0) · 원문 코드 NKR-261217-80ACA7", "카드를 북마크해 두고 핵심 기사 분석 대상으로 승격할 수 있습니다."], "stakeholders": ["해당 산업 기업", "소비자·이용자", "규제 당국·연구계"], "coreClaim": "[CEO스코어데일리] 적자 장기화 롯데온, 개인정보 유출·손배소까지…추대식號 시험대", "keyMetrics": ["롯데온", "개인정보유출"], "followUpChecks": ["원문 링크에서 최신 정정 여부 확인", "타 매체 공식 수치 교차 대조"], "sourceLogs": [{"briefingKey": "night", "briefingLabel": "밤 · NIGHT BRIEF 2.0", "codeId": "NKR-261217-80ACA7", "receivedDate": "2026-12-17"}]}, {"id": "a17-l1", "archiveDate": "2026-12-17", "codeId": "LG-261217-E5FEAB", "briefingKey": "lunch", "briefingLabel": "점심 · LUNCH EXPLORE 2.0", "date": "2026-12-17", "category": "과학·교양", "isCore": false, "isCompact": true, "title": "A newly discovered material superconducts at a record-breaking 0°C", "subtitle": "The Economist · LG-261217-E5FEAB", "tags": ["초전도체", "과학"], "factBadges": [{"label": "FACT", "text": "Gmail 브리핑(점심 · LUNCH EXPLORE 2.0, 2026-12-17)에 수록된 실제 기사입니다. 출처: The Economist (2026-12-17), 식별자: LG-261217-E5FEAB."}, {"label": "UNCERTAIN", "text": "상세 본문 분석(5W1H·STAR·반론)은 원문 확인 또는 Phase 2 자동 요약 연동 후 확장됩니다."}], "summary3": ["[The Economist] A newly discovered material superconducts at a record-breaking 0°C", "수집 일자: 2026-12-17 (점심 · LUNCH EXPLORE 2.0) · 원문 코드 LG-261217-E5FEAB", "카드를 북마크해 두고 핵심 기사 분석 대상으로 승격할 수 있습니다."], "w5h1": {"who": "보도 매체: The Economist", "when": "2026-12-17", "where": "Gmail 브리핑 아카이브", "what": "A newly discovered material superconducts at a record-breaking 0°C", "why": "과학·교양 영역의 주요 동향으로 브리핑에 선정됨", "how": "메일 원문 식별자 LG-261217-E5FEAB 기준 수록"}, "star": {"applicable": false, "note": "해당 없음 — 원문 헤드라인 기반 아카이브 항목입니다. 원문 열람 후 STAR 사례로 확장하세요."}, "counterargument": "아카이브 요약 항목이므로 원문 보도 시각과 이해관계자별 반론을 함께 대조하는 것을 권장합니다.", "takeawayPrep": "지원 직무와 연결되는 과학·교양 최신 동향 키워드(\"초전도체\")로 면접 답변 소재를 메모해 두세요.", "takeawayWork": "과학·교양 영역의 변화 신호로 기록하고, 팀의 의사결정·리스크 점검 체크리스트와 연결해 보세요.", "sources": [{"title": "The Economist (2026-12-17)", "url": "https://www.economist.com/science-and-technology/2026/12/16/a-newly-discovered-material-superconducts-at-a-record-breaking-0c"}], "linkedExprIds": [], "tier": "compressed", "score": 76, "priority": "MEDIUM", "author": "확인 불가 (기사 원문/매체 기준)", "url": "https://www.economist.com/science-and-technology/2026/12/16/a-newly-discovered-material-superconducts-at-a-record-breaking-0c", "sourceDisplay": "The Economist (2026-12-17)", "receivedDate": "2026-12-17", "categoryTag": "PART19 · 과학·교양", "summary4": ["[The Economist] A newly discovered material superconducts at a record-breaking 0°C", "수집 일자: 2026-12-17 (점심 · LUNCH EXPLORE 2.0) · 원문 코드 LG-261217-E5FEAB", "카드를 북마크해 두고 핵심 기사 분석 대상으로 승격할 수 있습니다.", "원문 수신일(2026-12-17) 기준 검증 대기·후속 추적 권장."], "summary2to3": ["[The Economist] A newly discovered material superconducts at a record-breaking 0°C", "수집 일자: 2026-12-17 (점심 · LUNCH EXPLORE 2.0) · 원문 코드 LG-261217-E5FEAB", "카드를 북마크해 두고 핵심 기사 분석 대상으로 승격할 수 있습니다."], "stakeholders": ["해당 산업 기업", "소비자·이용자", "규제 당국·연구계"], "coreClaim": "[The Economist] A newly discovered material superconducts at a record-breaking 0°C", "keyMetrics": ["초전도체", "과학"], "followUpChecks": ["원문 링크에서 최신 정정 여부 확인", "타 매체 공식 수치 교차 대조"], "sourceLogs": [{"briefingKey": "lunch", "briefingLabel": "점심 · LUNCH EXPLORE 2.0", "codeId": "LG-261217-E5FEAB", "receivedDate": "2026-12-17"}]}, {"id": "a17-l4", "archiveDate": "2026-12-17", "codeId": "LK-261217-2F7E18", "briefingKey": "lunch", "briefingLabel": "점심 · LUNCH EXPLORE 2.0", "date": "2026-12-17", "category": "국제·안보", "isCore": false, "isCompact": true, "title": "EU·인도, 역사적 FTA… 세계경제 25% 거대시장 탄생", "subtitle": "문화일보 · LK-261217-2F7E18", "tags": ["EU", "인도", "FTA"], "factBadges": [{"label": "FACT", "text": "Gmail 브리핑(점심 · LUNCH EXPLORE 2.0, 2026-12-17)에 수록된 실제 기사입니다. 출처: 문화일보 (2026-12-17), 식별자: LK-261217-2F7E18."}, {"label": "UNCERTAIN", "text": "상세 본문 분석(5W1H·STAR·반론)은 원문 확인 또는 Phase 2 자동 요약 연동 후 확장됩니다."}], "summary3": ["[문화일보] EU·인도, 역사적 FTA… 세계경제 25% 거대시장 탄생", "수집 일자: 2026-12-17 (점심 · LUNCH EXPLORE 2.0) · 원문 코드 LK-261217-2F7E18", "카드를 북마크해 두고 핵심 기사 분석 대상으로 승격할 수 있습니다."], "w5h1": {"who": "보도 매체: 문화일보", "when": "2026-12-17", "where": "Gmail 브리핑 아카이브", "what": "EU·인도, 역사적 FTA… 세계경제 25% 거대시장 탄생", "why": "국제·안보 영역의 주요 동향으로 브리핑에 선정됨", "how": "메일 원문 식별자 LK-261217-2F7E18 기준 수록"}, "star": {"applicable": false, "note": "해당 없음 — 원문 헤드라인 기반 아카이브 항목입니다. 원문 열람 후 STAR 사례로 확장하세요."}, "counterargument": "아카이브 요약 항목이므로 원문 보도 시각과 이해관계자별 반론을 함께 대조하는 것을 권장합니다.", "takeawayPrep": "지원 직무와 연결되는 국제·안보 최신 동향 키워드(\"EU\")로 면접 답변 소재를 메모해 두세요.", "takeawayWork": "국제·안보 영역의 변화 신호로 기록하고, 팀의 의사결정·리스크 점검 체크리스트와 연결해 보세요.", "sources": [{"title": "문화일보 (2026-12-17) · 메일 아카이브 LK-261217-2F7E18", "url": ""}], "linkedExprIds": [], "tier": "compressed", "score": 76, "priority": "MEDIUM", "author": "확인 불가 (기사 원문/매체 기준)", "url": "", "sourceDisplay": "문화일보 (2026-12-17) · 메일 아카이브 LK-261217-2F7E18", "receivedDate": "2026-12-17", "categoryTag": "PART19 · 국제·안보", "summary4": ["[문화일보] EU·인도, 역사적 FTA… 세계경제 25% 거대시장 탄생", "수집 일자: 2026-12-17 (점심 · LUNCH EXPLORE 2.0) · 원문 코드 LK-261217-2F7E18", "카드를 북마크해 두고 핵심 기사 분석 대상으로 승격할 수 있습니다.", "원문 수신일(2026-12-17) 기준 검증 대기·후속 추적 권장."], "summary2to3": ["[문화일보] EU·인도, 역사적 FTA… 세계경제 25% 거대시장 탄생", "수집 일자: 2026-12-17 (점심 · LUNCH EXPLORE 2.0) · 원문 코드 LK-261217-2F7E18", "카드를 북마크해 두고 핵심 기사 분석 대상으로 승격할 수 있습니다."], "stakeholders": ["해당 산업 기업", "소비자·이용자", "규제 당국·연구계"], "coreClaim": "[문화일보] EU·인도, 역사적 FTA… 세계경제 25% 거대시장 탄생", "keyMetrics": ["EU", "인도", "FTA"], "followUpChecks": ["원문 링크에서 최신 정정 여부 확인", "타 매체 공식 수치 교차 대조"], "sourceLogs": [{"briefingKey": "lunch", "briefingLabel": "점심 · LUNCH EXPLORE 2.0", "codeId": "LK-261217-2F7E18", "receivedDate": "2026-12-17"}]}, {"id": "a17-m5", "archiveDate": "2026-12-17", "codeId": "A-261217-09FB46", "briefingKey": "morning", "briefingLabel": "아침 · SHINSEGAE BRIEF", "date": "2026-12-16", "category": "리테일·비즈니스", "isCore": false, "isCompact": true, "title": "W컨셉 거래액의 1/4은 '단독 상품'…'W Only' 32% 성장", "subtitle": "월요신문 · A-261217-09FB46", "tags": ["W컨셉", "단독상품"], "factBadges": [{"label": "FACT", "text": "Gmail 브리핑(아침 · SHINSEGAE BRIEF, 2026-12-17)에 수록된 실제 기사입니다. 출처: 월요신문 (2026-12-16), 식별자: A-261217-09FB46."}, {"label": "UNCERTAIN", "text": "상세 본문 분석(5W1H·STAR·반론)은 원문 확인 또는 Phase 2 자동 요약 연동 후 확장됩니다."}], "summary3": ["[월요신문] W컨셉 거래액의 1/4은 '단독 상품'…'W Only' 32% 성장", "수집 일자: 2026-12-17 (아침 · SHINSEGAE BRIEF) · 원문 코드 A-261217-09FB46", "카드를 북마크해 두고 핵심 기사 분석 대상으로 승격할 수 있습니다."], "w5h1": {"who": "보도 매체: 월요신문", "when": "2026-12-16", "where": "Gmail 브리핑 아카이브", "what": "W컨셉 거래액의 1/4은 '단독 상품'…'W Only' 32% 성장", "why": "리테일·비즈니스 영역의 주요 동향으로 브리핑에 선정됨", "how": "메일 원문 식별자 A-261217-09FB46 기준 수록"}, "star": {"applicable": false, "note": "해당 없음 — 원문 헤드라인 기반 아카이브 항목입니다. 원문 열람 후 STAR 사례로 확장하세요."}, "counterargument": "아카이브 요약 항목이므로 원문 보도 시각과 이해관계자별 반론을 함께 대조하는 것을 권장합니다.", "takeawayPrep": "지원 직무와 연결되는 리테일·비즈니스 최신 동향 키워드(\"W컨셉\")로 면접 답변 소재를 메모해 두세요.", "takeawayWork": "리테일·비즈니스 영역의 변화 신호로 기록하고, 팀의 의사결정·리스크 점검 체크리스트와 연결해 보세요.", "sources": [{"title": "월요신문 (2026-12-16) · 메일 아카이브 A-261217-09FB46", "url": ""}], "linkedExprIds": [], "tier": "compressed", "score": 75, "priority": "MEDIUM", "author": "확인 불가 (기사 원문/매체 기준)", "url": "", "sourceDisplay": "월요신문 (2026-12-16) · 메일 아카이브 A-261217-09FB46", "receivedDate": "2026-12-17", "categoryTag": "PART19 · 리테일·비즈니스", "summary4": ["[월요신문] W컨셉 거래액의 1/4은 '단독 상품'…'W Only' 32% 성장", "수집 일자: 2026-12-17 (아침 · SHINSEGAE BRIEF) · 원문 코드 A-261217-09FB46", "카드를 북마크해 두고 핵심 기사 분석 대상으로 승격할 수 있습니다.", "원문 수신일(2026-12-17) 기준 검증 대기·후속 추적 권장."], "summary2to3": ["[월요신문] W컨셉 거래액의 1/4은 '단독 상품'…'W Only' 32% 성장", "수집 일자: 2026-12-17 (아침 · SHINSEGAE BRIEF) · 원문 코드 A-261217-09FB46", "카드를 북마크해 두고 핵심 기사 분석 대상으로 승격할 수 있습니다."], "stakeholders": ["해당 산업 기업", "소비자·이용자", "규제 당국·연구계"], "coreClaim": "[월요신문] W컨셉 거래액의 1/4은 '단독 상품'…'W Only' 32% 성장", "keyMetrics": ["W컨셉", "단독상품"], "followUpChecks": ["원문 링크에서 최신 정정 여부 확인", "타 매체 공식 수치 교차 대조"], "sourceLogs": [{"briefingKey": "morning", "briefingLabel": "아침 · SHINSEGAE BRIEF", "codeId": "A-261217-09FB46", "receivedDate": "2026-12-17"}]}, {"id": "a17-n5", "archiveDate": "2026-12-17", "codeId": "NKR-261217-A67036", "briefingKey": "night", "briefingLabel": "밤 · NIGHT BRIEF 2.0", "date": "2026-12-17", "category": "리테일·비즈니스", "isCore": false, "isCompact": true, "title": "'누적 매출 1조' 롯데몰 하노이, 베트남 장관 표창까지", "subtitle": "위키리크스한국 · NKR-261217-A67036", "tags": ["롯데몰 하노이", "베트남"], "factBadges": [{"label": "FACT", "text": "Gmail 브리핑(밤 · NIGHT BRIEF 2.0, 2026-12-17)에 수록된 실제 기사입니다. 출처: 위키리크스한국 (2026-12-17), 식별자: NKR-261217-A67036."}, {"label": "UNCERTAIN", "text": "상세 본문 분석(5W1H·STAR·반론)은 원문 확인 또는 Phase 2 자동 요약 연동 후 확장됩니다."}], "summary3": ["[위키리크스한국] '누적 매출 1조' 롯데몰 하노이, 베트남 장관 표창까지", "수집 일자: 2026-12-17 (밤 · NIGHT BRIEF 2.0) · 원문 코드 NKR-261217-A67036", "카드를 북마크해 두고 핵심 기사 분석 대상으로 승격할 수 있습니다."], "w5h1": {"who": "보도 매체: 위키리크스한국", "when": "2026-12-17", "where": "Gmail 브리핑 아카이브", "what": "'누적 매출 1조' 롯데몰 하노이, 베트남 장관 표창까지", "why": "리테일·비즈니스 영역의 주요 동향으로 브리핑에 선정됨", "how": "메일 원문 식별자 NKR-261217-A67036 기준 수록"}, "star": {"applicable": false, "note": "해당 없음 — 원문 헤드라인 기반 아카이브 항목입니다. 원문 열람 후 STAR 사례로 확장하세요."}, "counterargument": "아카이브 요약 항목이므로 원문 보도 시각과 이해관계자별 반론을 함께 대조하는 것을 권장합니다.", "takeawayPrep": "지원 직무와 연결되는 리테일·비즈니스 최신 동향 키워드(\"롯데몰 하노이\")로 면접 답변 소재를 메모해 두세요.", "takeawayWork": "리테일·비즈니스 영역의 변화 신호로 기록하고, 팀의 의사결정·리스크 점검 체크리스트와 연결해 보세요.", "sources": [{"title": "위키리크스한국 (2026-12-17)", "url": "https://www.wikileaks-kr.org/news/articleView.html?idxno=196458"}], "linkedExprIds": [], "tier": "compressed", "score": 75, "priority": "MEDIUM", "author": "확인 불가 (기사 원문/매체 기준)", "url": "https://www.wikileaks-kr.org/news/articleView.html?idxno=196458", "sourceDisplay": "위키리크스한국 (2026-12-17)", "receivedDate": "2026-12-17", "categoryTag": "PART19 · 리테일·비즈니스", "summary4": ["[위키리크스한국] '누적 매출 1조' 롯데몰 하노이, 베트남 장관 표창까지", "수집 일자: 2026-12-17 (밤 · NIGHT BRIEF 2.0) · 원문 코드 NKR-261217-A67036", "카드를 북마크해 두고 핵심 기사 분석 대상으로 승격할 수 있습니다.", "원문 수신일(2026-12-17) 기준 검증 대기·후속 추적 권장."], "summary2to3": ["[위키리크스한국] '누적 매출 1조' 롯데몰 하노이, 베트남 장관 표창까지", "수집 일자: 2026-12-17 (밤 · NIGHT BRIEF 2.0) · 원문 코드 NKR-261217-A67036", "카드를 북마크해 두고 핵심 기사 분석 대상으로 승격할 수 있습니다."], "stakeholders": ["해당 산업 기업", "소비자·이용자", "규제 당국·연구계"], "coreClaim": "[위키리크스한국] '누적 매출 1조' 롯데몰 하노이, 베트남 장관 표창까지", "keyMetrics": ["롯데몰 하노이", "베트남"], "followUpChecks": ["원문 링크에서 최신 정정 여부 확인", "타 매체 공식 수치 교차 대조"], "sourceLogs": [{"briefingKey": "night", "briefingLabel": "밤 · NIGHT BRIEF 2.0", "codeId": "NKR-261217-A67036", "receivedDate": "2026-12-17"}]}, {"id": "a17-m3", "archiveDate": "2026-12-17", "codeId": "GLOBAL-261217-955428", "briefingKey": "morning", "briefingLabel": "아침 · SHINSEGAE BRIEF", "date": "2026-12-17", "category": "국제·안보", "isCore": false, "isCompact": true, "title": "India and the EU sign ‘mother of all deals’ as they build trade partnerships away from the US", "subtitle": "AP News · GLOBAL-261217-955428", "tags": ["EU·인도", "FTA"], "factBadges": [{"label": "FACT", "text": "Gmail 브리핑(아침 · SHINSEGAE BRIEF, 2026-12-17)에 수록된 실제 기사입니다. 출처: AP News (2026-12-17), 식별자: GLOBAL-261217-955428."}, {"label": "UNCERTAIN", "text": "상세 본문 분석(5W1H·STAR·반론)은 원문 확인 또는 Phase 2 자동 요약 연동 후 확장됩니다."}], "summary3": ["[AP News] India and the EU sign ‘mother of all deals’ as they build trade partnerships away from the US", "수집 일자: 2026-12-17 (아침 · SHINSEGAE BRIEF) · 원문 코드 GLOBAL-261217-955428", "카드를 북마크해 두고 핵심 기사 분석 대상으로 승격할 수 있습니다."], "w5h1": {"who": "보도 매체: AP News", "when": "2026-12-17", "where": "Gmail 브리핑 아카이브", "what": "India and the EU sign ‘mother of all deals’ as they build trade partnerships away from the US", "why": "국제·안보 영역의 주요 동향으로 브리핑에 선정됨", "how": "메일 원문 식별자 GLOBAL-261217-955428 기준 수록"}, "star": {"applicable": false, "note": "해당 없음 — 원문 헤드라인 기반 아카이브 항목입니다. 원문 열람 후 STAR 사례로 확장하세요."}, "counterargument": "아카이브 요약 항목이므로 원문 보도 시각과 이해관계자별 반론을 함께 대조하는 것을 권장합니다.", "takeawayPrep": "지원 직무와 연결되는 국제·안보 최신 동향 키워드(\"EU·인도\")로 면접 답변 소재를 메모해 두세요.", "takeawayWork": "국제·안보 영역의 변화 신호로 기록하고, 팀의 의사결정·리스크 점검 체크리스트와 연결해 보세요.", "sources": [{"title": "AP News (2026-12-17) · 메일 아카이브 GLOBAL-261217-955428", "url": ""}], "linkedExprIds": [], "tier": "compressed", "score": 71, "priority": "MEDIUM", "author": "확인 불가 (기사 원문/매체 기준)", "url": "", "sourceDisplay": "AP News (2026-12-17) · 메일 아카이브 GLOBAL-261217-955428", "receivedDate": "2026-12-17", "categoryTag": "PART19 · 국제·안보", "summary4": ["[AP News] India and the EU sign ‘mother of all deals’ as they build trade partnerships away from the US", "수집 일자: 2026-12-17 (아침 · SHINSEGAE BRIEF) · 원문 코드 GLOBAL-261217-955428", "카드를 북마크해 두고 핵심 기사 분석 대상으로 승격할 수 있습니다.", "원문 수신일(2026-12-17) 기준 검증 대기·후속 추적 권장."], "summary2to3": ["[AP News] India and the EU sign ‘mother of all deals’ as they build trade partnerships away from the US", "수집 일자: 2026-12-17 (아침 · SHINSEGAE BRIEF) · 원문 코드 GLOBAL-261217-955428", "카드를 북마크해 두고 핵심 기사 분석 대상으로 승격할 수 있습니다."], "stakeholders": ["해당 산업 기업", "소비자·이용자", "규제 당국·연구계"], "coreClaim": "[AP News] India and the EU sign ‘mother of all deals’ as they build trade partnerships away from the US", "keyMetrics": ["EU·인도", "FTA"], "followUpChecks": ["원문 링크에서 최신 정정 여부 확인", "타 매체 공식 수치 교차 대조"], "sourceLogs": [{"briefingKey": "morning", "briefingLabel": "아침 · SHINSEGAE BRIEF", "codeId": "GLOBAL-261217-955428", "receivedDate": "2026-12-17"}]}, {"id": "a17-l3", "archiveDate": "2026-12-17", "codeId": "LK-261217-90A754", "briefingKey": "lunch", "briefingLabel": "점심 · LUNCH EXPLORE 2.0", "date": "2026-12-17", "category": "바이오·정책", "isCore": false, "isCompact": true, "title": "첨단바이오·양자·우주항공… 내년 국가전략기술에 13.7조원 투자", "subtitle": "Chosunbiz · LK-261217-90A754", "tags": ["국가전략기술", "R&D"], "factBadges": [{"label": "FACT", "text": "Gmail 브리핑(점심 · LUNCH EXPLORE 2.0, 2026-12-17)에 수록된 실제 기사입니다. 출처: Chosunbiz (2026-12-17), 식별자: LK-261217-90A754."}, {"label": "UNCERTAIN", "text": "상세 본문 분석(5W1H·STAR·반론)은 원문 확인 또는 Phase 2 자동 요약 연동 후 확장됩니다."}], "summary3": ["[Chosunbiz] 첨단바이오·양자·우주항공… 내년 국가전략기술에 13.7조원 투자", "수집 일자: 2026-12-17 (점심 · LUNCH EXPLORE 2.0) · 원문 코드 LK-261217-90A754", "카드를 북마크해 두고 핵심 기사 분석 대상으로 승격할 수 있습니다."], "w5h1": {"who": "보도 매체: Chosunbiz", "when": "2026-12-17", "where": "Gmail 브리핑 아카이브", "what": "첨단바이오·양자·우주항공… 내년 국가전략기술에 13.7조원 투자", "why": "바이오·정책 영역의 주요 동향으로 브리핑에 선정됨", "how": "메일 원문 식별자 LK-261217-90A754 기준 수록"}, "star": {"applicable": false, "note": "해당 없음 — 원문 헤드라인 기반 아카이브 항목입니다. 원문 열람 후 STAR 사례로 확장하세요."}, "counterargument": "아카이브 요약 항목이므로 원문 보도 시각과 이해관계자별 반론을 함께 대조하는 것을 권장합니다.", "takeawayPrep": "지원 직무와 연결되는 바이오·정책 최신 동향 키워드(\"국가전략기술\")로 면접 답변 소재를 메모해 두세요.", "takeawayWork": "바이오·정책 영역의 변화 신호로 기록하고, 팀의 의사결정·리스크 점검 체크리스트와 연결해 보세요.", "sources": [{"title": "Chosunbiz (2026-12-17) · 메일 아카이브 LK-261217-90A754", "url": ""}], "linkedExprIds": [], "tier": "compressed", "score": 71, "priority": "MEDIUM", "author": "확인 불가 (기사 원문/매체 기준)", "url": "", "sourceDisplay": "Chosunbiz (2026-12-17) · 메일 아카이브 LK-261217-90A754", "receivedDate": "2026-12-17", "categoryTag": "PART19 · 바이오·정책", "summary4": ["[Chosunbiz] 첨단바이오·양자·우주항공… 내년 국가전략기술에 13.7조원 투자", "수집 일자: 2026-12-17 (점심 · LUNCH EXPLORE 2.0) · 원문 코드 LK-261217-90A754", "카드를 북마크해 두고 핵심 기사 분석 대상으로 승격할 수 있습니다.", "원문 수신일(2026-12-17) 기준 검증 대기·후속 추적 권장."], "summary2to3": ["[Chosunbiz] 첨단바이오·양자·우주항공… 내년 국가전략기술에 13.7조원 투자", "수집 일자: 2026-12-17 (점심 · LUNCH EXPLORE 2.0) · 원문 코드 LK-261217-90A754", "카드를 북마크해 두고 핵심 기사 분석 대상으로 승격할 수 있습니다."], "stakeholders": ["해당 산업 기업", "소비자·이용자", "규제 당국·연구계"], "coreClaim": "[Chosunbiz] 첨단바이오·양자·우주항공… 내년 국가전략기술에 13.7조원 투자", "keyMetrics": ["국가전략기술", "R&D"], "followUpChecks": ["원문 링크에서 최신 정정 여부 확인", "타 매체 공식 수치 교차 대조"], "sourceLogs": [{"briefingKey": "lunch", "briefingLabel": "점심 · LUNCH EXPLORE 2.0", "codeId": "LK-261217-90A754", "receivedDate": "2026-12-17"}]}, {"id": "a16-m1", "archiveDate": "2026-12-16", "codeId": "ECO-261216-F867C4", "briefingKey": "morning", "briefingLabel": "아침 · SHINSEGAE BRIEF", "date": "2026-12-15", "category": "AI·과학", "isCore": true, "isCompact": true, "title": "Is Oracle betting the house on OpenAI?", "subtitle": "The Economist · ECO-261216-F867C4", "tags": ["Oracle", "OpenAI"], "factBadges": [{"label": "FACT", "text": "Gmail 브리핑(아침 · SHINSEGAE BRIEF, 2026-12-16)에 수록된 실제 기사입니다. 출처: The Economist (2026-12-15), 식별자: ECO-261216-F867C4."}, {"label": "UNCERTAIN", "text": "상세 본문 분석(5W1H·STAR·반론)은 원문 확인 또는 Phase 2 자동 요약 연동 후 확장됩니다."}], "summary3": ["[The Economist] Is Oracle betting the house on OpenAI?", "수집 일자: 2026-12-16 (아침 · SHINSEGAE BRIEF) · 원문 코드 ECO-261216-F867C4", "카드를 북마크해 두고 핵심 기사 분석 대상으로 승격할 수 있습니다."], "w5h1": {"who": "보도 매체: The Economist", "when": "2026-12-15", "where": "Gmail 브리핑 아카이브", "what": "Is Oracle betting the house on OpenAI?", "why": "AI·과학 영역의 주요 동향으로 브리핑에 선정됨", "how": "메일 원문 식별자 ECO-261216-F867C4 기준 수록"}, "star": {"applicable": false, "note": "해당 없음 — 원문 헤드라인 기반 아카이브 항목입니다. 원문 열람 후 STAR 사례로 확장하세요."}, "counterargument": "아카이브 요약 항목이므로 원문 보도 시각과 이해관계자별 반론을 함께 대조하는 것을 권장합니다.", "takeawayPrep": "지원 직무와 연결되는 AI·과학 최신 동향 키워드(\"Oracle\")로 면접 답변 소재를 메모해 두세요.", "takeawayWork": "AI·과학 영역의 변화 신호로 기록하고, 팀의 의사결정·리스크 점검 체크리스트와 연결해 보세요.", "sources": [{"title": "The Economist (2026-12-15)", "url": "https://www.economist.com/business/2026/12/15/is-oracle-betting-the-house-on-openai"}], "linkedExprIds": [], "tier": "deep", "score": 92, "priority": "HIGH", "author": "확인 불가 (기사 원문/매체 기준)", "url": "https://www.economist.com/business/2026/12/15/is-oracle-betting-the-house-on-openai", "sourceDisplay": "The Economist (2026-12-15)", "receivedDate": "2026-12-16", "categoryTag": "PART19 · AI·과학", "summary4": ["[The Economist] Is Oracle betting the house on OpenAI?", "수집 일자: 2026-12-16 (아침 · SHINSEGAE BRIEF) · 원문 코드 ECO-261216-F867C4", "카드를 북마크해 두고 핵심 기사 분석 대상으로 승격할 수 있습니다.", "원문 수신일(2026-12-16) 기준 검증 대기·후속 추적 권장."], "summary2to3": ["[The Economist] Is Oracle betting the house on OpenAI?", "수집 일자: 2026-12-16 (아침 · SHINSEGAE BRIEF) · 원문 코드 ECO-261216-F867C4", "카드를 북마크해 두고 핵심 기사 분석 대상으로 승격할 수 있습니다."], "stakeholders": ["해당 산업 기업", "소비자·이용자", "규제 당국·연구계"], "coreClaim": "[The Economist] Is Oracle betting the house on OpenAI?", "keyMetrics": ["Oracle", "OpenAI"], "followUpChecks": ["원문 링크에서 최신 정정 여부 확인", "타 매체 공식 수치 교차 대조"], "sourceLogs": [{"briefingKey": "morning", "briefingLabel": "아침 · SHINSEGAE BRIEF", "codeId": "ECO-261216-F867C4", "receivedDate": "2026-12-16"}]}, {"id": "a16-l1", "archiveDate": "2026-12-16", "codeId": "LG-261216-ACEB12", "briefingKey": "lunch", "briefingLabel": "점심 · LUNCH EXPLORE 2.0", "date": "2026-12-16", "category": "AI·과학", "isCore": false, "isCompact": true, "title": "After AI backlash, a U.K. funder returned to human reviewers—and got very different results", "subtitle": "Science | AAAS · LG-261216-ACEB12", "tags": ["AI 평가", "인간심사"], "factBadges": [{"label": "FACT", "text": "Gmail 브리핑(점심 · LUNCH EXPLORE 2.0, 2026-12-16)에 수록된 실제 기사입니다. 출처: Science | AAAS (2026-12-16), 식별자: LG-261216-ACEB12."}, {"label": "UNCERTAIN", "text": "상세 본문 분석(5W1H·STAR·반론)은 원문 확인 또는 Phase 2 자동 요약 연동 후 확장됩니다."}], "summary3": ["[Science | AAAS] After AI backlash, a U.K. funder returned to human reviewers—and got very different results", "수집 일자: 2026-12-16 (점심 · LUNCH EXPLORE 2.0) · 원문 코드 LG-261216-ACEB12", "카드를 북마크해 두고 핵심 기사 분석 대상으로 승격할 수 있습니다."], "w5h1": {"who": "보도 매체: Science | AAAS", "when": "2026-12-16", "where": "Gmail 브리핑 아카이브", "what": "After AI backlash, a U.K. funder returned to human reviewers—and got very different results", "why": "AI·과학 영역의 주요 동향으로 브리핑에 선정됨", "how": "메일 원문 식별자 LG-261216-ACEB12 기준 수록"}, "star": {"applicable": false, "note": "해당 없음 — 원문 헤드라인 기반 아카이브 항목입니다. 원문 열람 후 STAR 사례로 확장하세요."}, "counterargument": "아카이브 요약 항목이므로 원문 보도 시각과 이해관계자별 반론을 함께 대조하는 것을 권장합니다.", "takeawayPrep": "지원 직무와 연결되는 AI·과학 최신 동향 키워드(\"AI 평가\")로 면접 답변 소재를 메모해 두세요.", "takeawayWork": "AI·과학 영역의 변화 신호로 기록하고, 팀의 의사결정·리스크 점검 체크리스트와 연결해 보세요.", "sources": [{"title": "Science | AAAS (2026-12-16) · 메일 아카이브 LG-261216-ACEB12", "url": ""}], "linkedExprIds": [], "tier": "compressed", "score": 87, "priority": "HIGH", "author": "확인 불가 (기사 원문/매체 기준)", "url": "", "sourceDisplay": "Science | AAAS (2026-12-16) · 메일 아카이브 LG-261216-ACEB12", "receivedDate": "2026-12-16", "categoryTag": "PART19 · AI·과학", "summary4": ["[Science | AAAS] After AI backlash, a U.K. funder returned to human reviewers—and got very different results", "수집 일자: 2026-12-16 (점심 · LUNCH EXPLORE 2.0) · 원문 코드 LG-261216-ACEB12", "카드를 북마크해 두고 핵심 기사 분석 대상으로 승격할 수 있습니다.", "원문 수신일(2026-12-16) 기준 검증 대기·후속 추적 권장."], "summary2to3": ["[Science | AAAS] After AI backlash, a U.K. funder returned to human reviewers—and got very different results", "수집 일자: 2026-12-16 (점심 · LUNCH EXPLORE 2.0) · 원문 코드 LG-261216-ACEB12", "카드를 북마크해 두고 핵심 기사 분석 대상으로 승격할 수 있습니다."], "stakeholders": ["해당 산업 기업", "소비자·이용자", "규제 당국·연구계"], "coreClaim": "[Science | AAAS] After AI backlash, a U.K. funder returned to human reviewers—and got very different results", "keyMetrics": ["AI 평가", "인간심사"], "followUpChecks": ["원문 링크에서 최신 정정 여부 확인", "타 매체 공식 수치 교차 대조"], "sourceLogs": [{"briefingKey": "lunch", "briefingLabel": "점심 · LUNCH EXPLORE 2.0", "codeId": "LG-261216-ACEB12", "receivedDate": "2026-12-16"}]}, {"id": "a16-l2", "archiveDate": "2026-12-16", "codeId": "LG-261216-018B07", "briefingKey": "lunch", "briefingLabel": "점심 · LUNCH EXPLORE 2.0", "date": "2026-12-16", "category": "AI·과학", "isCore": false, "isCompact": true, "title": "What will AI do in 2027? Model collapse, cybersecurity hacks and physics revolution", "subtitle": "Nature · LG-261216-018B07", "tags": ["2027 전망", "Nature"], "factBadges": [{"label": "FACT", "text": "Gmail 브리핑(점심 · LUNCH EXPLORE 2.0, 2026-12-16)에 수록된 실제 기사입니다. 출처: Nature (2026-12-16), 식별자: LG-261216-018B07."}, {"label": "UNCERTAIN", "text": "상세 본문 분석(5W1H·STAR·반론)은 원문 확인 또는 Phase 2 자동 요약 연동 후 확장됩니다."}], "summary3": ["[Nature] What will AI do in 2027? Model collapse, cybersecurity hacks and physics revolution", "수집 일자: 2026-12-16 (점심 · LUNCH EXPLORE 2.0) · 원문 코드 LG-261216-018B07", "카드를 북마크해 두고 핵심 기사 분석 대상으로 승격할 수 있습니다."], "w5h1": {"who": "보도 매체: Nature", "when": "2026-12-16", "where": "Gmail 브리핑 아카이브", "what": "What will AI do in 2027? Model collapse, cybersecurity hacks and physics revolution", "why": "AI·과학 영역의 주요 동향으로 브리핑에 선정됨", "how": "메일 원문 식별자 LG-261216-018B07 기준 수록"}, "star": {"applicable": false, "note": "해당 없음 — 원문 헤드라인 기반 아카이브 항목입니다. 원문 열람 후 STAR 사례로 확장하세요."}, "counterargument": "아카이브 요약 항목이므로 원문 보도 시각과 이해관계자별 반론을 함께 대조하는 것을 권장합니다.", "takeawayPrep": "지원 직무와 연결되는 AI·과학 최신 동향 키워드(\"2027 전망\")로 면접 답변 소재를 메모해 두세요.", "takeawayWork": "AI·과학 영역의 변화 신호로 기록하고, 팀의 의사결정·리스크 점검 체크리스트와 연결해 보세요.", "sources": [{"title": "Nature (2026-12-16) · 메일 아카이브 LG-261216-018B07", "url": ""}], "linkedExprIds": [], "tier": "compressed", "score": 87, "priority": "HIGH", "author": "확인 불가 (기사 원문/매체 기준)", "url": "", "sourceDisplay": "Nature (2026-12-16) · 메일 아카이브 LG-261216-018B07", "receivedDate": "2026-12-16", "categoryTag": "PART19 · AI·과학", "summary4": ["[Nature] What will AI do in 2027? Model collapse, cybersecurity hacks and physics revolution", "수집 일자: 2026-12-16 (점심 · LUNCH EXPLORE 2.0) · 원문 코드 LG-261216-018B07", "카드를 북마크해 두고 핵심 기사 분석 대상으로 승격할 수 있습니다.", "원문 수신일(2026-12-16) 기준 검증 대기·후속 추적 권장."], "summary2to3": ["[Nature] What will AI do in 2027? Model collapse, cybersecurity hacks and physics revolution", "수집 일자: 2026-12-16 (점심 · LUNCH EXPLORE 2.0) · 원문 코드 LG-261216-018B07", "카드를 북마크해 두고 핵심 기사 분석 대상으로 승격할 수 있습니다."], "stakeholders": ["해당 산업 기업", "소비자·이용자", "규제 당국·연구계"], "coreClaim": "[Nature] What will AI do in 2027? Model collapse, cybersecurity hacks and physics revolution", "keyMetrics": ["2027 전망", "Nature"], "followUpChecks": ["원문 링크에서 최신 정정 여부 확인", "타 매체 공식 수치 교차 대조"], "sourceLogs": [{"briefingKey": "lunch", "briefingLabel": "점심 · LUNCH EXPLORE 2.0", "codeId": "LG-261216-018B07", "receivedDate": "2026-12-16"}]}, {"id": "a16-l3", "archiveDate": "2026-12-16", "codeId": "LK-261216-736D44", "briefingKey": "lunch", "briefingLabel": "점심 · LUNCH EXPLORE 2.0", "date": "2026-12-16", "category": "AI·과학", "isCore": false, "isCompact": true, "title": "카카오, AI 에이전트 연동 플랫폼 'Kanana Business Connect' 출시", "subtitle": "카카오 · LK-261216-736D44", "tags": ["카카오", "AI 에이전트"], "factBadges": [{"label": "FACT", "text": "Gmail 브리핑(점심 · LUNCH EXPLORE 2.0, 2026-12-16)에 수록된 실제 기사입니다. 출처: 카카오 (2026-12-16), 식별자: LK-261216-736D44."}, {"label": "UNCERTAIN", "text": "상세 본문 분석(5W1H·STAR·반론)은 원문 확인 또는 Phase 2 자동 요약 연동 후 확장됩니다."}], "summary3": ["[카카오] 카카오, AI 에이전트 연동 플랫폼 'Kanana Business Connect' 출시", "수집 일자: 2026-12-16 (점심 · LUNCH EXPLORE 2.0) · 원문 코드 LK-261216-736D44", "카드를 북마크해 두고 핵심 기사 분석 대상으로 승격할 수 있습니다."], "w5h1": {"who": "보도 매체: 카카오", "when": "2026-12-16", "where": "Gmail 브리핑 아카이브", "what": "카카오, AI 에이전트 연동 플랫폼 'Kanana Business Connect' 출시", "why": "AI·과학 영역의 주요 동향으로 브리핑에 선정됨", "how": "메일 원문 식별자 LK-261216-736D44 기준 수록"}, "star": {"applicable": false, "note": "해당 없음 — 원문 헤드라인 기반 아카이브 항목입니다. 원문 열람 후 STAR 사례로 확장하세요."}, "counterargument": "아카이브 요약 항목이므로 원문 보도 시각과 이해관계자별 반론을 함께 대조하는 것을 권장합니다.", "takeawayPrep": "지원 직무와 연결되는 AI·과학 최신 동향 키워드(\"카카오\")로 면접 답변 소재를 메모해 두세요.", "takeawayWork": "AI·과학 영역의 변화 신호로 기록하고, 팀의 의사결정·리스크 점검 체크리스트와 연결해 보세요.", "sources": [{"title": "카카오 (2026-12-16)", "url": "https://www.kakaocorp.com/page/detail/12231"}], "linkedExprIds": [], "tier": "compressed", "score": 87, "priority": "HIGH", "author": "확인 불가 (기사 원문/매체 기준)", "url": "https://www.kakaocorp.com/page/detail/12231", "sourceDisplay": "카카오 (2026-12-16)", "receivedDate": "2026-12-16", "categoryTag": "PART19 · AI·과학", "summary4": ["[카카오] 카카오, AI 에이전트 연동 플랫폼 'Kanana Business Connect' 출시", "수집 일자: 2026-12-16 (점심 · LUNCH EXPLORE 2.0) · 원문 코드 LK-261216-736D44", "카드를 북마크해 두고 핵심 기사 분석 대상으로 승격할 수 있습니다.", "원문 수신일(2026-12-16) 기준 검증 대기·후속 추적 권장."], "summary2to3": ["[카카오] 카카오, AI 에이전트 연동 플랫폼 'Kanana Business Connect' 출시", "수집 일자: 2026-12-16 (점심 · LUNCH EXPLORE 2.0) · 원문 코드 LK-261216-736D44", "카드를 북마크해 두고 핵심 기사 분석 대상으로 승격할 수 있습니다."], "stakeholders": ["해당 산업 기업", "소비자·이용자", "규제 당국·연구계"], "coreClaim": "[카카오] 카카오, AI 에이전트 연동 플랫폼 'Kanana Business Connect' 출시", "keyMetrics": ["카카오", "AI 에이전트"], "followUpChecks": ["원문 링크에서 최신 정정 여부 확인", "타 매체 공식 수치 교차 대조"], "sourceLogs": [{"briefingKey": "lunch", "briefingLabel": "점심 · LUNCH EXPLORE 2.0", "codeId": "LK-261216-736D44", "receivedDate": "2026-12-16"}]}, {"id": "a16-m3", "archiveDate": "2026-12-16", "codeId": "GLOBAL-261216-02D56C", "briefingKey": "morning", "briefingLabel": "아침 · SHINSEGAE BRIEF", "date": "2026-12-16", "category": "거시·경제", "isCore": false, "isCompact": true, "title": "The AI Spending Spree Is Biting Back", "subtitle": "WSJ · GLOBAL-261216-02D56C", "tags": ["AI 투자", "수익성"], "factBadges": [{"label": "FACT", "text": "Gmail 브리핑(아침 · SHINSEGAE BRIEF, 2026-12-16)에 수록된 실제 기사입니다. 출처: WSJ (2026-12-16), 식별자: GLOBAL-261216-02D56C."}, {"label": "UNCERTAIN", "text": "상세 본문 분석(5W1H·STAR·반론)은 원문 확인 또는 Phase 2 자동 요약 연동 후 확장됩니다."}], "summary3": ["[WSJ] The AI Spending Spree Is Biting Back", "수집 일자: 2026-12-16 (아침 · SHINSEGAE BRIEF) · 원문 코드 GLOBAL-261216-02D56C", "카드를 북마크해 두고 핵심 기사 분석 대상으로 승격할 수 있습니다."], "w5h1": {"who": "보도 매체: WSJ", "when": "2026-12-16", "where": "Gmail 브리핑 아카이브", "what": "The AI Spending Spree Is Biting Back", "why": "거시·경제 영역의 주요 동향으로 브리핑에 선정됨", "how": "메일 원문 식별자 GLOBAL-261216-02D56C 기준 수록"}, "star": {"applicable": false, "note": "해당 없음 — 원문 헤드라인 기반 아카이브 항목입니다. 원문 열람 후 STAR 사례로 확장하세요."}, "counterargument": "아카이브 요약 항목이므로 원문 보도 시각과 이해관계자별 반론을 함께 대조하는 것을 권장합니다.", "takeawayPrep": "지원 직무와 연결되는 거시·경제 최신 동향 키워드(\"AI 투자\")로 면접 답변 소재를 메모해 두세요.", "takeawayWork": "거시·경제 영역의 변화 신호로 기록하고, 팀의 의사결정·리스크 점검 체크리스트와 연결해 보세요.", "sources": [{"title": "WSJ (2026-12-16) · 메일 아카이브 GLOBAL-261216-02D56C", "url": ""}], "linkedExprIds": [], "tier": "compressed", "score": 83, "priority": "HIGH", "author": "확인 불가 (기사 원문/매체 기준)", "url": "", "sourceDisplay": "WSJ (2026-12-16) · 메일 아카이브 GLOBAL-261216-02D56C", "receivedDate": "2026-12-16", "categoryTag": "PART19 · 거시·경제", "summary4": ["[WSJ] The AI Spending Spree Is Biting Back", "수집 일자: 2026-12-16 (아침 · SHINSEGAE BRIEF) · 원문 코드 GLOBAL-261216-02D56C", "카드를 북마크해 두고 핵심 기사 분석 대상으로 승격할 수 있습니다.", "원문 수신일(2026-12-16) 기준 검증 대기·후속 추적 권장."], "summary2to3": ["[WSJ] The AI Spending Spree Is Biting Back", "수집 일자: 2026-12-16 (아침 · SHINSEGAE BRIEF) · 원문 코드 GLOBAL-261216-02D56C", "카드를 북마크해 두고 핵심 기사 분석 대상으로 승격할 수 있습니다."], "stakeholders": ["해당 산업 기업", "소비자·이용자", "규제 당국·연구계"], "coreClaim": "[WSJ] The AI Spending Spree Is Biting Back", "keyMetrics": ["AI 투자", "수익성"], "followUpChecks": ["원문 링크에서 최신 정정 여부 확인", "타 매체 공식 수치 교차 대조"], "sourceLogs": [{"briefingKey": "morning", "briefingLabel": "아침 · SHINSEGAE BRIEF", "codeId": "GLOBAL-261216-02D56C", "receivedDate": "2026-12-16"}]}, {"id": "a16-n1", "archiveDate": "2026-12-16", "codeId": "NGL-261216-A58A48", "briefingKey": "night", "briefingLabel": "밤 · NIGHT BRIEF 2.0", "date": "2026-12-16", "category": "거시·경제", "isCore": false, "isCompact": true, "title": "Global Stocks on Brink of Losing 2026 Gains as AI Trade Unravels", "subtitle": "Bloomberg · NGL-261216-A58A48", "tags": ["증시", "AI 투자"], "factBadges": [{"label": "FACT", "text": "Gmail 브리핑(밤 · NIGHT BRIEF 2.0, 2026-12-16)에 수록된 실제 기사입니다. 출처: Bloomberg (2026-12-16), 식별자: NGL-261216-A58A48."}, {"label": "UNCERTAIN", "text": "상세 본문 분석(5W1H·STAR·반론)은 원문 확인 또는 Phase 2 자동 요약 연동 후 확장됩니다."}], "summary3": ["[Bloomberg] Global Stocks on Brink of Losing 2026 Gains as AI Trade Unravels", "수집 일자: 2026-12-16 (밤 · NIGHT BRIEF 2.0) · 원문 코드 NGL-261216-A58A48", "카드를 북마크해 두고 핵심 기사 분석 대상으로 승격할 수 있습니다."], "w5h1": {"who": "보도 매체: Bloomberg", "when": "2026-12-16", "where": "Gmail 브리핑 아카이브", "what": "Global Stocks on Brink of Losing 2026 Gains as AI Trade Unravels", "why": "거시·경제 영역의 주요 동향으로 브리핑에 선정됨", "how": "메일 원문 식별자 NGL-261216-A58A48 기준 수록"}, "star": {"applicable": false, "note": "해당 없음 — 원문 헤드라인 기반 아카이브 항목입니다. 원문 열람 후 STAR 사례로 확장하세요."}, "counterargument": "아카이브 요약 항목이므로 원문 보도 시각과 이해관계자별 반론을 함께 대조하는 것을 권장합니다.", "takeawayPrep": "지원 직무와 연결되는 거시·경제 최신 동향 키워드(\"증시\")로 면접 답변 소재를 메모해 두세요.", "takeawayWork": "거시·경제 영역의 변화 신호로 기록하고, 팀의 의사결정·리스크 점검 체크리스트와 연결해 보세요.", "sources": [{"title": "Bloomberg (2026-12-16) · 메일 아카이브 NGL-261216-A58A48", "url": ""}], "linkedExprIds": [], "tier": "compressed", "score": 83, "priority": "HIGH", "author": "확인 불가 (기사 원문/매체 기준)", "url": "", "sourceDisplay": "Bloomberg (2026-12-16) · 메일 아카이브 NGL-261216-A58A48", "receivedDate": "2026-12-16", "categoryTag": "PART19 · 거시·경제", "summary4": ["[Bloomberg] Global Stocks on Brink of Losing 2026 Gains as AI Trade Unravels", "수집 일자: 2026-12-16 (밤 · NIGHT BRIEF 2.0) · 원문 코드 NGL-261216-A58A48", "카드를 북마크해 두고 핵심 기사 분석 대상으로 승격할 수 있습니다.", "원문 수신일(2026-12-16) 기준 검증 대기·후속 추적 권장."], "summary2to3": ["[Bloomberg] Global Stocks on Brink of Losing 2026 Gains as AI Trade Unravels", "수집 일자: 2026-12-16 (밤 · NIGHT BRIEF 2.0) · 원문 코드 NGL-261216-A58A48", "카드를 북마크해 두고 핵심 기사 분석 대상으로 승격할 수 있습니다."], "stakeholders": ["해당 산업 기업", "소비자·이용자", "규제 당국·연구계"], "coreClaim": "[Bloomberg] Global Stocks on Brink of Losing 2026 Gains as AI Trade Unravels", "keyMetrics": ["증시", "AI 투자"], "followUpChecks": ["원문 링크에서 최신 정정 여부 확인", "타 매체 공식 수치 교차 대조"], "sourceLogs": [{"briefingKey": "night", "briefingLabel": "밤 · NIGHT BRIEF 2.0", "codeId": "NGL-261216-A58A48", "receivedDate": "2026-12-16"}]}, {"id": "a16-l4", "archiveDate": "2026-12-16", "codeId": "LK-261216-CCD9D7", "briefingKey": "lunch", "briefingLabel": "점심 · LUNCH EXPLORE 2.0", "date": "2026-12-16", "category": "AI·과학", "isCore": false, "isCompact": true, "title": "네이버, AI 에이전트 '버드' 선봬…일상 업무 처리 지원", "subtitle": "매일일보 · LK-261216-CCD9D7", "tags": ["네이버", "버드"], "factBadges": [{"label": "FACT", "text": "Gmail 브리핑(점심 · LUNCH EXPLORE 2.0, 2026-12-16)에 수록된 실제 기사입니다. 출처: 매일일보 (2026-12-16), 식별자: LK-261216-CCD9D7."}, {"label": "UNCERTAIN", "text": "상세 본문 분석(5W1H·STAR·반론)은 원문 확인 또는 Phase 2 자동 요약 연동 후 확장됩니다."}], "summary3": ["[매일일보] 네이버, AI 에이전트 '버드' 선봬…일상 업무 처리 지원", "수집 일자: 2026-12-16 (점심 · LUNCH EXPLORE 2.0) · 원문 코드 LK-261216-CCD9D7", "카드를 북마크해 두고 핵심 기사 분석 대상으로 승격할 수 있습니다."], "w5h1": {"who": "보도 매체: 매일일보", "when": "2026-12-16", "where": "Gmail 브리핑 아카이브", "what": "네이버, AI 에이전트 '버드' 선봬…일상 업무 처리 지원", "why": "AI·과학 영역의 주요 동향으로 브리핑에 선정됨", "how": "메일 원문 식별자 LK-261216-CCD9D7 기준 수록"}, "star": {"applicable": false, "note": "해당 없음 — 원문 헤드라인 기반 아카이브 항목입니다. 원문 열람 후 STAR 사례로 확장하세요."}, "counterargument": "아카이브 요약 항목이므로 원문 보도 시각과 이해관계자별 반론을 함께 대조하는 것을 권장합니다.", "takeawayPrep": "지원 직무와 연결되는 AI·과학 최신 동향 키워드(\"네이버\")로 면접 답변 소재를 메모해 두세요.", "takeawayWork": "AI·과학 영역의 변화 신호로 기록하고, 팀의 의사결정·리스크 점검 체크리스트와 연결해 보세요.", "sources": [{"title": "매일일보 (2026-12-16)", "url": "https://www.m-i.kr/news/articleView.html?idxno=2031670"}], "linkedExprIds": [], "tier": "compressed", "score": 82, "priority": "HIGH", "author": "확인 불가 (기사 원문/매체 기준)", "url": "https://www.m-i.kr/news/articleView.html?idxno=2031670", "sourceDisplay": "매일일보 (2026-12-16)", "receivedDate": "2026-12-16", "categoryTag": "PART19 · AI·과학", "summary4": ["[매일일보] 네이버, AI 에이전트 '버드' 선봬…일상 업무 처리 지원", "수집 일자: 2026-12-16 (점심 · LUNCH EXPLORE 2.0) · 원문 코드 LK-261216-CCD9D7", "카드를 북마크해 두고 핵심 기사 분석 대상으로 승격할 수 있습니다.", "원문 수신일(2026-12-16) 기준 검증 대기·후속 추적 권장."], "summary2to3": ["[매일일보] 네이버, AI 에이전트 '버드' 선봬…일상 업무 처리 지원", "수집 일자: 2026-12-16 (점심 · LUNCH EXPLORE 2.0) · 원문 코드 LK-261216-CCD9D7", "카드를 북마크해 두고 핵심 기사 분석 대상으로 승격할 수 있습니다."], "stakeholders": ["해당 산업 기업", "소비자·이용자", "규제 당국·연구계"], "coreClaim": "[매일일보] 네이버, AI 에이전트 '버드' 선봬…일상 업무 처리 지원", "keyMetrics": ["네이버", "버드"], "followUpChecks": ["원문 링크에서 최신 정정 여부 확인", "타 매체 공식 수치 교차 대조"], "sourceLogs": [{"briefingKey": "lunch", "briefingLabel": "점심 · LUNCH EXPLORE 2.0", "codeId": "LK-261216-CCD9D7", "receivedDate": "2026-12-16"}]}, {"id": "a16-m4", "archiveDate": "2026-12-16", "codeId": "A-261216-735DD8", "briefingKey": "morning", "briefingLabel": "아침 · SHINSEGAE BRIEF", "date": "2026-12-16", "category": "리테일·비즈니스", "isCore": false, "isCompact": true, "title": "“고객 유입에서 AI의 선택으로”…G마켓, 오픈마켓 경쟁력으로 AI커머스 선점 나서", "subtitle": "글로벌이코노믹 · A-261216-735DD8", "tags": ["G마켓", "AI커머스"], "factBadges": [{"label": "FACT", "text": "Gmail 브리핑(아침 · SHINSEGAE BRIEF, 2026-12-16)에 수록된 실제 기사입니다. 출처: 글로벌이코노믹 (2026-12-16), 식별자: A-261216-735DD8."}, {"label": "UNCERTAIN", "text": "상세 본문 분석(5W1H·STAR·반론)은 원문 확인 또는 Phase 2 자동 요약 연동 후 확장됩니다."}], "summary3": ["[글로벌이코노믹] “고객 유입에서 AI의 선택으로”…G마켓, 오픈마켓 경쟁력으로 AI커머스 선점 나서", "수집 일자: 2026-12-16 (아침 · SHINSEGAE BRIEF) · 원문 코드 A-261216-735DD8", "카드를 북마크해 두고 핵심 기사 분석 대상으로 승격할 수 있습니다."], "w5h1": {"who": "보도 매체: 글로벌이코노믹", "when": "2026-12-16", "where": "Gmail 브리핑 아카이브", "what": "“고객 유입에서 AI의 선택으로”…G마켓, 오픈마켓 경쟁력으로 AI커머스 선점 나서", "why": "리테일·비즈니스 영역의 주요 동향으로 브리핑에 선정됨", "how": "메일 원문 식별자 A-261216-735DD8 기준 수록"}, "star": {"applicable": false, "note": "해당 없음 — 원문 헤드라인 기반 아카이브 항목입니다. 원문 열람 후 STAR 사례로 확장하세요."}, "counterargument": "아카이브 요약 항목이므로 원문 보도 시각과 이해관계자별 반론을 함께 대조하는 것을 권장합니다.", "takeawayPrep": "지원 직무와 연결되는 리테일·비즈니스 최신 동향 키워드(\"G마켓\")로 면접 답변 소재를 메모해 두세요.", "takeawayWork": "리테일·비즈니스 영역의 변화 신호로 기록하고, 팀의 의사결정·리스크 점검 체크리스트와 연결해 보세요.", "sources": [{"title": "글로벌이코노믹 (2026-12-16) · 메일 아카이브 A-261216-735DD8", "url": ""}], "linkedExprIds": [], "tier": "compressed", "score": 78, "priority": "MEDIUM", "author": "확인 불가 (기사 원문/매체 기준)", "url": "", "sourceDisplay": "글로벌이코노믹 (2026-12-16) · 메일 아카이브 A-261216-735DD8", "receivedDate": "2026-12-16", "categoryTag": "PART19 · 리테일·비즈니스", "summary4": ["[글로벌이코노믹] “고객 유입에서 AI의 선택으로”…G마켓, 오픈마켓 경쟁력으로 AI커머스 선점 나서", "수집 일자: 2026-12-16 (아침 · SHINSEGAE BRIEF) · 원문 코드 A-261216-735DD8", "카드를 북마크해 두고 핵심 기사 분석 대상으로 승격할 수 있습니다.", "원문 수신일(2026-12-16) 기준 검증 대기·후속 추적 권장."], "summary2to3": ["[글로벌이코노믹] “고객 유입에서 AI의 선택으로”…G마켓, 오픈마켓 경쟁력으로 AI커머스 선점 나서", "수집 일자: 2026-12-16 (아침 · SHINSEGAE BRIEF) · 원문 코드 A-261216-735DD8", "카드를 북마크해 두고 핵심 기사 분석 대상으로 승격할 수 있습니다."], "stakeholders": ["해당 산업 기업", "소비자·이용자", "규제 당국·연구계"], "coreClaim": "[글로벌이코노믹] “고객 유입에서 AI의 선택으로”…G마켓, 오픈마켓 경쟁력으로 AI커머스 선점 나서", "keyMetrics": ["G마켓", "AI커머스"], "followUpChecks": ["원문 링크에서 최신 정정 여부 확인", "타 매체 공식 수치 교차 대조"], "sourceLogs": [{"briefingKey": "morning", "briefingLabel": "아침 · SHINSEGAE BRIEF", "codeId": "A-261216-735DD8", "receivedDate": "2026-12-16"}]}, {"id": "a16-m6", "archiveDate": "2026-12-16", "codeId": "G-261216-F641C7", "briefingKey": "morning", "briefingLabel": "아침 · SHINSEGAE BRIEF", "date": "2026-12-16", "category": "산업·반도체", "isCore": false, "isCompact": true, "title": "엔비디아, 주가 120달러 붕괴…젠슨 황 리스크에 중국 AI 반도체 공급까지 제동", "subtitle": "제민일보 · G-261216-F641C7", "tags": ["엔비디아", "반도체"], "factBadges": [{"label": "FACT", "text": "Gmail 브리핑(아침 · SHINSEGAE BRIEF, 2026-12-16)에 수록된 실제 기사입니다. 출처: 제민일보 (2026-12-16), 식별자: G-261216-F641C7."}, {"label": "UNCERTAIN", "text": "상세 본문 분석(5W1H·STAR·반론)은 원문 확인 또는 Phase 2 자동 요약 연동 후 확장됩니다."}], "summary3": ["[제민일보] 엔비디아, 주가 120달러 붕괴…젠슨 황 리스크에 중국 AI 반도체 공급까지 제동", "수집 일자: 2026-12-16 (아침 · SHINSEGAE BRIEF) · 원문 코드 G-261216-F641C7", "카드를 북마크해 두고 핵심 기사 분석 대상으로 승격할 수 있습니다."], "w5h1": {"who": "보도 매체: 제민일보", "when": "2026-12-16", "where": "Gmail 브리핑 아카이브", "what": "엔비디아, 주가 120달러 붕괴…젠슨 황 리스크에 중국 AI 반도체 공급까지 제동", "why": "산업·반도체 영역의 주요 동향으로 브리핑에 선정됨", "how": "메일 원문 식별자 G-261216-F641C7 기준 수록"}, "star": {"applicable": false, "note": "해당 없음 — 원문 헤드라인 기반 아카이브 항목입니다. 원문 열람 후 STAR 사례로 확장하세요."}, "counterargument": "아카이브 요약 항목이므로 원문 보도 시각과 이해관계자별 반론을 함께 대조하는 것을 권장합니다.", "takeawayPrep": "지원 직무와 연결되는 산업·반도체 최신 동향 키워드(\"엔비디아\")로 면접 답변 소재를 메모해 두세요.", "takeawayWork": "산업·반도체 영역의 변화 신호로 기록하고, 팀의 의사결정·리스크 점검 체크리스트와 연결해 보세요.", "sources": [{"title": "제민일보 (2026-12-16) · 메일 아카이브 G-261216-F641C7", "url": ""}], "linkedExprIds": [], "tier": "compressed", "score": 78, "priority": "MEDIUM", "author": "확인 불가 (기사 원문/매체 기준)", "url": "", "sourceDisplay": "제민일보 (2026-12-16) · 메일 아카이브 G-261216-F641C7", "receivedDate": "2026-12-16", "categoryTag": "PART19 · 산업·반도체", "summary4": ["[제민일보] 엔비디아, 주가 120달러 붕괴…젠슨 황 리스크에 중국 AI 반도체 공급까지 제동", "수집 일자: 2026-12-16 (아침 · SHINSEGAE BRIEF) · 원문 코드 G-261216-F641C7", "카드를 북마크해 두고 핵심 기사 분석 대상으로 승격할 수 있습니다.", "원문 수신일(2026-12-16) 기준 검증 대기·후속 추적 권장."], "summary2to3": ["[제민일보] 엔비디아, 주가 120달러 붕괴…젠슨 황 리스크에 중국 AI 반도체 공급까지 제동", "수집 일자: 2026-12-16 (아침 · SHINSEGAE BRIEF) · 원문 코드 G-261216-F641C7", "카드를 북마크해 두고 핵심 기사 분석 대상으로 승격할 수 있습니다."], "stakeholders": ["해당 산업 기업", "소비자·이용자", "규제 당국·연구계"], "coreClaim": "[제민일보] 엔비디아, 주가 120달러 붕괴…젠슨 황 리스크에 중국 AI 반도체 공급까지 제동", "keyMetrics": ["엔비디아", "반도체"], "followUpChecks": ["원문 링크에서 최신 정정 여부 확인", "타 매체 공식 수치 교차 대조"], "sourceLogs": [{"briefingKey": "morning", "briefingLabel": "아침 · SHINSEGAE BRIEF", "codeId": "G-261216-F641C7", "receivedDate": "2026-12-16"}]}, {"id": "a16-n3", "archiveDate": "2026-12-16", "codeId": "NKR-261216-41CC51", "briefingKey": "night", "briefingLabel": "밤 · NIGHT BRIEF 2.0", "date": "2026-12-16", "category": "보안·신뢰", "isCore": false, "isCompact": true, "title": "하반기 롯데온·컬리·메가커피 등 14곳 털렸는데… 유통가 '보안 불감증' 여전", "subtitle": "Chosunbiz · NKR-261216-41CC51", "tags": ["유통 보안", "개인정보"], "factBadges": [{"label": "FACT", "text": "Gmail 브리핑(밤 · NIGHT BRIEF 2.0, 2026-12-16)에 수록된 실제 기사입니다. 출처: Chosunbiz (2026-12-16), 식별자: NKR-261216-41CC51."}, {"label": "UNCERTAIN", "text": "상세 본문 분석(5W1H·STAR·반론)은 원문 확인 또는 Phase 2 자동 요약 연동 후 확장됩니다."}], "summary3": ["[Chosunbiz] 하반기 롯데온·컬리·메가커피 등 14곳 털렸는데… 유통가 '보안 불감증' 여전", "수집 일자: 2026-12-16 (밤 · NIGHT BRIEF 2.0) · 원문 코드 NKR-261216-41CC51", "카드를 북마크해 두고 핵심 기사 분석 대상으로 승격할 수 있습니다."], "w5h1": {"who": "보도 매체: Chosunbiz", "when": "2026-12-16", "where": "Gmail 브리핑 아카이브", "what": "하반기 롯데온·컬리·메가커피 등 14곳 털렸는데… 유통가 '보안 불감증' 여전", "why": "보안·신뢰 영역의 주요 동향으로 브리핑에 선정됨", "how": "메일 원문 식별자 NKR-261216-41CC51 기준 수록"}, "star": {"applicable": false, "note": "해당 없음 — 원문 헤드라인 기반 아카이브 항목입니다. 원문 열람 후 STAR 사례로 확장하세요."}, "counterargument": "아카이브 요약 항목이므로 원문 보도 시각과 이해관계자별 반론을 함께 대조하는 것을 권장합니다.", "takeawayPrep": "지원 직무와 연결되는 보안·신뢰 최신 동향 키워드(\"유통 보안\")로 면접 답변 소재를 메모해 두세요.", "takeawayWork": "보안·신뢰 영역의 변화 신호로 기록하고, 팀의 의사결정·리스크 점검 체크리스트와 연결해 보세요.", "sources": [{"title": "Chosunbiz (2026-12-16) · 메일 아카이브 NKR-261216-41CC51", "url": ""}], "linkedExprIds": [], "tier": "compressed", "score": 78, "priority": "MEDIUM", "author": "확인 불가 (기사 원문/매체 기준)", "url": "", "sourceDisplay": "Chosunbiz (2026-12-16) · 메일 아카이브 NKR-261216-41CC51", "receivedDate": "2026-12-16", "categoryTag": "PART19 · 보안·신뢰", "summary4": ["[Chosunbiz] 하반기 롯데온·컬리·메가커피 등 14곳 털렸는데… 유통가 '보안 불감증' 여전", "수집 일자: 2026-12-16 (밤 · NIGHT BRIEF 2.0) · 원문 코드 NKR-261216-41CC51", "카드를 북마크해 두고 핵심 기사 분석 대상으로 승격할 수 있습니다.", "원문 수신일(2026-12-16) 기준 검증 대기·후속 추적 권장."], "summary2to3": ["[Chosunbiz] 하반기 롯데온·컬리·메가커피 등 14곳 털렸는데… 유통가 '보안 불감증' 여전", "수집 일자: 2026-12-16 (밤 · NIGHT BRIEF 2.0) · 원문 코드 NKR-261216-41CC51", "카드를 북마크해 두고 핵심 기사 분석 대상으로 승격할 수 있습니다."], "stakeholders": ["해당 산업 기업", "소비자·이용자", "규제 당국·연구계"], "coreClaim": "[Chosunbiz] 하반기 롯데온·컬리·메가커피 등 14곳 털렸는데… 유통가 '보안 불감증' 여전", "keyMetrics": ["유통 보안", "개인정보"], "followUpChecks": ["원문 링크에서 최신 정정 여부 확인", "타 매체 공식 수치 교차 대조"], "sourceLogs": [{"briefingKey": "night", "briefingLabel": "밤 · NIGHT BRIEF 2.0", "codeId": "NKR-261216-41CC51", "receivedDate": "2026-12-16"}]}, {"id": "a16-m2", "archiveDate": "2026-12-16", "codeId": "GLOBAL-261216-6716C8", "briefingKey": "morning", "briefingLabel": "아침 · SHINSEGAE BRIEF", "date": "2026-12-16", "category": "국제·안보", "isCore": false, "isCompact": true, "title": "World leaders chart independent course at Trump's G20 summit", "subtitle": "Reuters · GLOBAL-261216-6716C8", "tags": ["G20", "외교"], "factBadges": [{"label": "FACT", "text": "Gmail 브리핑(아침 · SHINSEGAE BRIEF, 2026-12-16)에 수록된 실제 기사입니다. 출처: Reuters (2026-12-16), 식별자: GLOBAL-261216-6716C8."}, {"label": "UNCERTAIN", "text": "상세 본문 분석(5W1H·STAR·반론)은 원문 확인 또는 Phase 2 자동 요약 연동 후 확장됩니다."}], "summary3": ["[Reuters] World leaders chart independent course at Trump's G20 summit", "수집 일자: 2026-12-16 (아침 · SHINSEGAE BRIEF) · 원문 코드 GLOBAL-261216-6716C8", "카드를 북마크해 두고 핵심 기사 분석 대상으로 승격할 수 있습니다."], "w5h1": {"who": "보도 매체: Reuters", "when": "2026-12-16", "where": "Gmail 브리핑 아카이브", "what": "World leaders chart independent course at Trump's G20 summit", "why": "국제·안보 영역의 주요 동향으로 브리핑에 선정됨", "how": "메일 원문 식별자 GLOBAL-261216-6716C8 기준 수록"}, "star": {"applicable": false, "note": "해당 없음 — 원문 헤드라인 기반 아카이브 항목입니다. 원문 열람 후 STAR 사례로 확장하세요."}, "counterargument": "아카이브 요약 항목이므로 원문 보도 시각과 이해관계자별 반론을 함께 대조하는 것을 권장합니다.", "takeawayPrep": "지원 직무와 연결되는 국제·안보 최신 동향 키워드(\"G20\")로 면접 답변 소재를 메모해 두세요.", "takeawayWork": "국제·안보 영역의 변화 신호로 기록하고, 팀의 의사결정·리스크 점검 체크리스트와 연결해 보세요.", "sources": [{"title": "Reuters (2026-12-16) · 메일 아카이브 GLOBAL-261216-6716C8", "url": ""}], "linkedExprIds": [], "tier": "compressed", "score": 76, "priority": "MEDIUM", "author": "확인 불가 (기사 원문/매체 기준)", "url": "", "sourceDisplay": "Reuters (2026-12-16) · 메일 아카이브 GLOBAL-261216-6716C8", "receivedDate": "2026-12-16", "categoryTag": "PART19 · 국제·안보", "summary4": ["[Reuters] World leaders chart independent course at Trump's G20 summit", "수집 일자: 2026-12-16 (아침 · SHINSEGAE BRIEF) · 원문 코드 GLOBAL-261216-6716C8", "카드를 북마크해 두고 핵심 기사 분석 대상으로 승격할 수 있습니다.", "원문 수신일(2026-12-16) 기준 검증 대기·후속 추적 권장."], "summary2to3": ["[Reuters] World leaders chart independent course at Trump's G20 summit", "수집 일자: 2026-12-16 (아침 · SHINSEGAE BRIEF) · 원문 코드 GLOBAL-261216-6716C8", "카드를 북마크해 두고 핵심 기사 분석 대상으로 승격할 수 있습니다."], "stakeholders": ["해당 산업 기업", "소비자·이용자", "규제 당국·연구계"], "coreClaim": "[Reuters] World leaders chart independent course at Trump's G20 summit", "keyMetrics": ["G20", "외교"], "followUpChecks": ["원문 링크에서 최신 정정 여부 확인", "타 매체 공식 수치 교차 대조"], "sourceLogs": [{"briefingKey": "morning", "briefingLabel": "아침 · SHINSEGAE BRIEF", "codeId": "GLOBAL-261216-6716C8", "receivedDate": "2026-12-16"}]}, {"id": "a16-m5", "archiveDate": "2026-12-16", "codeId": "B-261216-4E3AB4", "briefingKey": "morning", "briefingLabel": "아침 · SHINSEGAE BRIEF", "date": "2026-12-15", "category": "거시·경제", "isCore": false, "isCompact": true, "title": "GDP 대비 가계부채 비율 10년 만에 최저…정부 목표 4년 앞당겼지만 반도체 호황 덕 컸다", "subtitle": "조선일보 · B-261216-4E3AB4", "tags": ["가계부채", "GDP"], "factBadges": [{"label": "FACT", "text": "Gmail 브리핑(아침 · SHINSEGAE BRIEF, 2026-12-16)에 수록된 실제 기사입니다. 출처: 조선일보 (2026-12-15), 식별자: B-261216-4E3AB4."}, {"label": "UNCERTAIN", "text": "상세 본문 분석(5W1H·STAR·반론)은 원문 확인 또는 Phase 2 자동 요약 연동 후 확장됩니다."}], "summary3": ["[조선일보] GDP 대비 가계부채 비율 10년 만에 최저…정부 목표 4년 앞당겼지만 반도체 호황 덕 컸다", "수집 일자: 2026-12-16 (아침 · SHINSEGAE BRIEF) · 원문 코드 B-261216-4E3AB4", "카드를 북마크해 두고 핵심 기사 분석 대상으로 승격할 수 있습니다."], "w5h1": {"who": "보도 매체: 조선일보", "when": "2026-12-15", "where": "Gmail 브리핑 아카이브", "what": "GDP 대비 가계부채 비율 10년 만에 최저…정부 목표 4년 앞당겼지만 반도체 호황 덕 컸다", "why": "거시·경제 영역의 주요 동향으로 브리핑에 선정됨", "how": "메일 원문 식별자 B-261216-4E3AB4 기준 수록"}, "star": {"applicable": false, "note": "해당 없음 — 원문 헤드라인 기반 아카이브 항목입니다. 원문 열람 후 STAR 사례로 확장하세요."}, "counterargument": "아카이브 요약 항목이므로 원문 보도 시각과 이해관계자별 반론을 함께 대조하는 것을 권장합니다.", "takeawayPrep": "지원 직무와 연결되는 거시·경제 최신 동향 키워드(\"가계부채\")로 면접 답변 소재를 메모해 두세요.", "takeawayWork": "거시·경제 영역의 변화 신호로 기록하고, 팀의 의사결정·리스크 점검 체크리스트와 연결해 보세요.", "sources": [{"title": "조선일보 (2026-12-15) · 메일 아카이브 B-261216-4E3AB4", "url": ""}], "linkedExprIds": [], "tier": "compressed", "score": 75, "priority": "MEDIUM", "author": "확인 불가 (기사 원문/매체 기준)", "url": "", "sourceDisplay": "조선일보 (2026-12-15) · 메일 아카이브 B-261216-4E3AB4", "receivedDate": "2026-12-16", "categoryTag": "PART19 · 거시·경제", "summary4": ["[조선일보] GDP 대비 가계부채 비율 10년 만에 최저…정부 목표 4년 앞당겼지만 반도체 호황 덕 컸다", "수집 일자: 2026-12-16 (아침 · SHINSEGAE BRIEF) · 원문 코드 B-261216-4E3AB4", "카드를 북마크해 두고 핵심 기사 분석 대상으로 승격할 수 있습니다.", "원문 수신일(2026-12-16) 기준 검증 대기·후속 추적 권장."], "summary2to3": ["[조선일보] GDP 대비 가계부채 비율 10년 만에 최저…정부 목표 4년 앞당겼지만 반도체 호황 덕 컸다", "수집 일자: 2026-12-16 (아침 · SHINSEGAE BRIEF) · 원문 코드 B-261216-4E3AB4", "카드를 북마크해 두고 핵심 기사 분석 대상으로 승격할 수 있습니다."], "stakeholders": ["해당 산업 기업", "소비자·이용자", "규제 당국·연구계"], "coreClaim": "[조선일보] GDP 대비 가계부채 비율 10년 만에 최저…정부 목표 4년 앞당겼지만 반도체 호황 덕 컸다", "keyMetrics": ["가계부채", "GDP"], "followUpChecks": ["원문 링크에서 최신 정정 여부 확인", "타 매체 공식 수치 교차 대조"], "sourceLogs": [{"briefingKey": "morning", "briefingLabel": "아침 · SHINSEGAE BRIEF", "codeId": "B-261216-4E3AB4", "receivedDate": "2026-12-16"}]}, {"id": "a16-l5", "archiveDate": "2026-12-16", "codeId": "LK-261216-2E9542", "briefingKey": "lunch", "briefingLabel": "점심 · LUNCH EXPLORE 2.0", "date": "2026-12-14", "category": "보안·신뢰", "isCore": false, "isCompact": true, "title": "양자 위협에 블록체인 내년 초 암호 대전환…비트코인도 움직인다", "subtitle": "전자신문 · LK-261216-2E9542", "tags": ["양자암호", "보안"], "factBadges": [{"label": "FACT", "text": "Gmail 브리핑(점심 · LUNCH EXPLORE 2.0, 2026-12-16)에 수록된 실제 기사입니다. 출처: 전자신문 (2026-12-14), 식별자: LK-261216-2E9542."}, {"label": "UNCERTAIN", "text": "상세 본문 분석(5W1H·STAR·반론)은 원문 확인 또는 Phase 2 자동 요약 연동 후 확장됩니다."}], "summary3": ["[전자신문] 양자 위협에 블록체인 내년 초 암호 대전환…비트코인도 움직인다", "수집 일자: 2026-12-16 (점심 · LUNCH EXPLORE 2.0) · 원문 코드 LK-261216-2E9542", "카드를 북마크해 두고 핵심 기사 분석 대상으로 승격할 수 있습니다."], "w5h1": {"who": "보도 매체: 전자신문", "when": "2026-12-14", "where": "Gmail 브리핑 아카이브", "what": "양자 위협에 블록체인 내년 초 암호 대전환…비트코인도 움직인다", "why": "보안·신뢰 영역의 주요 동향으로 브리핑에 선정됨", "how": "메일 원문 식별자 LK-261216-2E9542 기준 수록"}, "star": {"applicable": false, "note": "해당 없음 — 원문 헤드라인 기반 아카이브 항목입니다. 원문 열람 후 STAR 사례로 확장하세요."}, "counterargument": "아카이브 요약 항목이므로 원문 보도 시각과 이해관계자별 반론을 함께 대조하는 것을 권장합니다.", "takeawayPrep": "지원 직무와 연결되는 보안·신뢰 최신 동향 키워드(\"양자암호\")로 면접 답변 소재를 메모해 두세요.", "takeawayWork": "보안·신뢰 영역의 변화 신호로 기록하고, 팀의 의사결정·리스크 점검 체크리스트와 연결해 보세요.", "sources": [{"title": "전자신문 (2026-12-14)", "url": "https://www.etnews.com/20261214000142"}], "linkedExprIds": [], "tier": "compressed", "score": 75, "priority": "MEDIUM", "author": "확인 불가 (기사 원문/매체 기준)", "url": "https://www.etnews.com/20261214000142", "sourceDisplay": "전자신문 (2026-12-14)", "receivedDate": "2026-12-16", "categoryTag": "PART19 · 보안·신뢰", "summary4": ["[전자신문] 양자 위협에 블록체인 내년 초 암호 대전환…비트코인도 움직인다", "수집 일자: 2026-12-16 (점심 · LUNCH EXPLORE 2.0) · 원문 코드 LK-261216-2E9542", "카드를 북마크해 두고 핵심 기사 분석 대상으로 승격할 수 있습니다.", "원문 수신일(2026-12-16) 기준 검증 대기·후속 추적 권장."], "summary2to3": ["[전자신문] 양자 위협에 블록체인 내년 초 암호 대전환…비트코인도 움직인다", "수집 일자: 2026-12-16 (점심 · LUNCH EXPLORE 2.0) · 원문 코드 LK-261216-2E9542", "카드를 북마크해 두고 핵심 기사 분석 대상으로 승격할 수 있습니다."], "stakeholders": ["해당 산업 기업", "소비자·이용자", "규제 당국·연구계"], "coreClaim": "[전자신문] 양자 위협에 블록체인 내년 초 암호 대전환…비트코인도 움직인다", "keyMetrics": ["양자암호", "보안"], "followUpChecks": ["원문 링크에서 최신 정정 여부 확인", "타 매체 공식 수치 교차 대조"], "sourceLogs": [{"briefingKey": "lunch", "briefingLabel": "점심 · LUNCH EXPLORE 2.0", "codeId": "LK-261216-2E9542", "receivedDate": "2026-12-16"}]}, {"id": "a16-n2", "archiveDate": "2026-12-16", "codeId": "NGL-261216-E8D3B0", "briefingKey": "night", "briefingLabel": "밤 · NIGHT BRIEF 2.0", "date": "2026-12-16", "category": "리테일·비즈니스", "isCore": false, "isCompact": true, "title": "Costco promises new benefits to answer Walmart’s $120 membership", "subtitle": "TheStreet · NGL-261216-E8D3B0", "tags": ["코스트코", "월마트"], "factBadges": [{"label": "FACT", "text": "Gmail 브리핑(밤 · NIGHT BRIEF 2.0, 2026-12-16)에 수록된 실제 기사입니다. 출처: TheStreet (2026-12-16), 식별자: NGL-261216-E8D3B0."}, {"label": "UNCERTAIN", "text": "상세 본문 분석(5W1H·STAR·반론)은 원문 확인 또는 Phase 2 자동 요약 연동 후 확장됩니다."}], "summary3": ["[TheStreet] Costco promises new benefits to answer Walmart’s $120 membership", "수집 일자: 2026-12-16 (밤 · NIGHT BRIEF 2.0) · 원문 코드 NGL-261216-E8D3B0", "카드를 북마크해 두고 핵심 기사 분석 대상으로 승격할 수 있습니다."], "w5h1": {"who": "보도 매체: TheStreet", "when": "2026-12-16", "where": "Gmail 브리핑 아카이브", "what": "Costco promises new benefits to answer Walmart’s $120 membership", "why": "리테일·비즈니스 영역의 주요 동향으로 브리핑에 선정됨", "how": "메일 원문 식별자 NGL-261216-E8D3B0 기준 수록"}, "star": {"applicable": false, "note": "해당 없음 — 원문 헤드라인 기반 아카이브 항목입니다. 원문 열람 후 STAR 사례로 확장하세요."}, "counterargument": "아카이브 요약 항목이므로 원문 보도 시각과 이해관계자별 반론을 함께 대조하는 것을 권장합니다.", "takeawayPrep": "지원 직무와 연결되는 리테일·비즈니스 최신 동향 키워드(\"코스트코\")로 면접 답변 소재를 메모해 두세요.", "takeawayWork": "리테일·비즈니스 영역의 변화 신호로 기록하고, 팀의 의사결정·리스크 점검 체크리스트와 연결해 보세요.", "sources": [{"title": "TheStreet (2026-12-16) · 메일 아카이브 NGL-261216-E8D3B0", "url": ""}], "linkedExprIds": [], "tier": "compressed", "score": 75, "priority": "MEDIUM", "author": "확인 불가 (기사 원문/매체 기준)", "url": "", "sourceDisplay": "TheStreet (2026-12-16) · 메일 아카이브 NGL-261216-E8D3B0", "receivedDate": "2026-12-16", "categoryTag": "PART19 · 리테일·비즈니스", "summary4": ["[TheStreet] Costco promises new benefits to answer Walmart’s $120 membership", "수집 일자: 2026-12-16 (밤 · NIGHT BRIEF 2.0) · 원문 코드 NGL-261216-E8D3B0", "카드를 북마크해 두고 핵심 기사 분석 대상으로 승격할 수 있습니다.", "원문 수신일(2026-12-16) 기준 검증 대기·후속 추적 권장."], "summary2to3": ["[TheStreet] Costco promises new benefits to answer Walmart’s $120 membership", "수집 일자: 2026-12-16 (밤 · NIGHT BRIEF 2.0) · 원문 코드 NGL-261216-E8D3B0", "카드를 북마크해 두고 핵심 기사 분석 대상으로 승격할 수 있습니다."], "stakeholders": ["해당 산업 기업", "소비자·이용자", "규제 당국·연구계"], "coreClaim": "[TheStreet] Costco promises new benefits to answer Walmart’s $120 membership", "keyMetrics": ["코스트코", "월마트"], "followUpChecks": ["원문 링크에서 최신 정정 여부 확인", "타 매체 공식 수치 교차 대조"], "sourceLogs": [{"briefingKey": "night", "briefingLabel": "밤 · NIGHT BRIEF 2.0", "codeId": "NGL-261216-E8D3B0", "receivedDate": "2026-12-16"}]}, {"id": "a16-n4", "archiveDate": "2026-12-16", "codeId": "NKR-261216-56D5B0", "briefingKey": "night", "briefingLabel": "밤 · NIGHT BRIEF 2.0", "date": "2026-12-16", "category": "리테일·비즈니스", "isCore": false, "isCompact": true, "title": "무신사, 중국 진출 1년 성과…오프라인 매출 50% 증가", "subtitle": "연합인포맥스 · NKR-261216-56D5B0", "tags": ["무신사", "중국"], "factBadges": [{"label": "FACT", "text": "Gmail 브리핑(밤 · NIGHT BRIEF 2.0, 2026-12-16)에 수록된 실제 기사입니다. 출처: 연합인포맥스 (2026-12-16), 식별자: NKR-261216-56D5B0."}, {"label": "UNCERTAIN", "text": "상세 본문 분석(5W1H·STAR·반론)은 원문 확인 또는 Phase 2 자동 요약 연동 후 확장됩니다."}], "summary3": ["[연합인포맥스] 무신사, 중국 진출 1년 성과…오프라인 매출 50% 증가", "수집 일자: 2026-12-16 (밤 · NIGHT BRIEF 2.0) · 원문 코드 NKR-261216-56D5B0", "카드를 북마크해 두고 핵심 기사 분석 대상으로 승격할 수 있습니다."], "w5h1": {"who": "보도 매체: 연합인포맥스", "when": "2026-12-16", "where": "Gmail 브리핑 아카이브", "what": "무신사, 중국 진출 1년 성과…오프라인 매출 50% 증가", "why": "리테일·비즈니스 영역의 주요 동향으로 브리핑에 선정됨", "how": "메일 원문 식별자 NKR-261216-56D5B0 기준 수록"}, "star": {"applicable": false, "note": "해당 없음 — 원문 헤드라인 기반 아카이브 항목입니다. 원문 열람 후 STAR 사례로 확장하세요."}, "counterargument": "아카이브 요약 항목이므로 원문 보도 시각과 이해관계자별 반론을 함께 대조하는 것을 권장합니다.", "takeawayPrep": "지원 직무와 연결되는 리테일·비즈니스 최신 동향 키워드(\"무신사\")로 면접 답변 소재를 메모해 두세요.", "takeawayWork": "리테일·비즈니스 영역의 변화 신호로 기록하고, 팀의 의사결정·리스크 점검 체크리스트와 연결해 보세요.", "sources": [{"title": "연합인포맥스 (2026-12-16) · 메일 아카이브 NKR-261216-56D5B0", "url": ""}], "linkedExprIds": [], "tier": "compressed", "score": 75, "priority": "MEDIUM", "author": "확인 불가 (기사 원문/매체 기준)", "url": "", "sourceDisplay": "연합인포맥스 (2026-12-16) · 메일 아카이브 NKR-261216-56D5B0", "receivedDate": "2026-12-16", "categoryTag": "PART19 · 리테일·비즈니스", "summary4": ["[연합인포맥스] 무신사, 중국 진출 1년 성과…오프라인 매출 50% 증가", "수집 일자: 2026-12-16 (밤 · NIGHT BRIEF 2.0) · 원문 코드 NKR-261216-56D5B0", "카드를 북마크해 두고 핵심 기사 분석 대상으로 승격할 수 있습니다.", "원문 수신일(2026-12-16) 기준 검증 대기·후속 추적 권장."], "summary2to3": ["[연합인포맥스] 무신사, 중국 진출 1년 성과…오프라인 매출 50% 증가", "수집 일자: 2026-12-16 (밤 · NIGHT BRIEF 2.0) · 원문 코드 NKR-261216-56D5B0", "카드를 북마크해 두고 핵심 기사 분석 대상으로 승격할 수 있습니다."], "stakeholders": ["해당 산업 기업", "소비자·이용자", "규제 당국·연구계"], "coreClaim": "[연합인포맥스] 무신사, 중국 진출 1년 성과…오프라인 매출 50% 증가", "keyMetrics": ["무신사", "중국"], "followUpChecks": ["원문 링크에서 최신 정정 여부 확인", "타 매체 공식 수치 교차 대조"], "sourceLogs": [{"briefingKey": "night", "briefingLabel": "밤 · NIGHT BRIEF 2.0", "codeId": "NKR-261216-56D5B0", "receivedDate": "2026-12-16"}]}, {"id": "a15-l1", "archiveDate": "2026-12-15", "codeId": "LG-261215-048C16", "briefingKey": "lunch", "briefingLabel": "점심 · LUNCH EXPLORE 2.0", "date": "2026-12-14", "category": "AI·과학", "isCore": false, "isCompact": true, "title": "When will AI start improving itself recursively?", "subtitle": "The Economist · LG-261215-048C16", "tags": ["재귀적 자기개선", "AI"], "factBadges": [{"label": "FACT", "text": "Gmail 브리핑(점심 · LUNCH EXPLORE 2.0, 2026-12-15)에 수록된 실제 기사입니다. 출처: The Economist (2026-12-14), 식별자: LG-261215-048C16."}, {"label": "UNCERTAIN", "text": "상세 본문 분석(5W1H·STAR·반론)은 원문 확인 또는 Phase 2 자동 요약 연동 후 확장됩니다."}], "summary3": ["[The Economist] When will AI start improving itself recursively?", "수집 일자: 2026-12-15 (점심 · LUNCH EXPLORE 2.0) · 원문 코드 LG-261215-048C16", "카드를 북마크해 두고 핵심 기사 분석 대상으로 승격할 수 있습니다."], "w5h1": {"who": "보도 매체: The Economist", "when": "2026-12-14", "where": "Gmail 브리핑 아카이브", "what": "When will AI start improving itself recursively?", "why": "AI·과학 영역의 주요 동향으로 브리핑에 선정됨", "how": "메일 원문 식별자 LG-261215-048C16 기준 수록"}, "star": {"applicable": false, "note": "해당 없음 — 원문 헤드라인 기반 아카이브 항목입니다. 원문 열람 후 STAR 사례로 확장하세요."}, "counterargument": "아카이브 요약 항목이므로 원문 보도 시각과 이해관계자별 반론을 함께 대조하는 것을 권장합니다.", "takeawayPrep": "지원 직무와 연결되는 AI·과학 최신 동향 키워드(\"재귀적 자기개선\")로 면접 답변 소재를 메모해 두세요.", "takeawayWork": "AI·과학 영역의 변화 신호로 기록하고, 팀의 의사결정·리스크 점검 체크리스트와 연결해 보세요.", "sources": [{"title": "The Economist (2026-12-14)", "url": "https://www.economist.com/science-and-technology/2026/12/13/when-will-ai-start-improving-itself-recursively"}], "linkedExprIds": [], "tier": "compressed", "score": 87, "priority": "HIGH", "author": "확인 불가 (기사 원문/매체 기준)", "url": "https://www.economist.com/science-and-technology/2026/12/13/when-will-ai-start-improving-itself-recursively", "sourceDisplay": "The Economist (2026-12-14)", "receivedDate": "2026-12-15", "categoryTag": "PART19 · AI·과학", "summary4": ["[The Economist] When will AI start improving itself recursively?", "수집 일자: 2026-12-15 (점심 · LUNCH EXPLORE 2.0) · 원문 코드 LG-261215-048C16", "카드를 북마크해 두고 핵심 기사 분석 대상으로 승격할 수 있습니다.", "원문 수신일(2026-12-15) 기준 검증 대기·후속 추적 권장."], "summary2to3": ["[The Economist] When will AI start improving itself recursively?", "수집 일자: 2026-12-15 (점심 · LUNCH EXPLORE 2.0) · 원문 코드 LG-261215-048C16", "카드를 북마크해 두고 핵심 기사 분석 대상으로 승격할 수 있습니다."], "stakeholders": ["해당 산업 기업", "소비자·이용자", "규제 당국·연구계"], "coreClaim": "[The Economist] When will AI start improving itself recursively?", "keyMetrics": ["재귀적 자기개선", "AI"], "followUpChecks": ["원문 링크에서 최신 정정 여부 확인", "타 매체 공식 수치 교차 대조"], "sourceLogs": [{"briefingKey": "lunch", "briefingLabel": "점심 · LUNCH EXPLORE 2.0", "codeId": "LG-261215-048C16", "receivedDate": "2026-12-15"}]}, {"id": "a15-l3", "archiveDate": "2026-12-15", "codeId": "LG-261215-6F2CFB", "briefingKey": "lunch", "briefingLabel": "점심 · LUNCH EXPLORE 2.0", "date": "2026-12-15", "category": "AI·과학", "isCore": false, "isCompact": true, "title": "Is mathematics solved? How AI took over a field in four years", "subtitle": "Nature · LG-261215-6F2CFB", "tags": ["AI 수학", "Nature"], "factBadges": [{"label": "FACT", "text": "Gmail 브리핑(점심 · LUNCH EXPLORE 2.0, 2026-12-15)에 수록된 실제 기사입니다. 출처: Nature (2026-12-15), 식별자: LG-261215-6F2CFB."}, {"label": "UNCERTAIN", "text": "상세 본문 분석(5W1H·STAR·반론)은 원문 확인 또는 Phase 2 자동 요약 연동 후 확장됩니다."}], "summary3": ["[Nature] Is mathematics solved? How AI took over a field in four years", "수집 일자: 2026-12-15 (점심 · LUNCH EXPLORE 2.0) · 원문 코드 LG-261215-6F2CFB", "카드를 북마크해 두고 핵심 기사 분석 대상으로 승격할 수 있습니다."], "w5h1": {"who": "보도 매체: Nature", "when": "2026-12-15", "where": "Gmail 브리핑 아카이브", "what": "Is mathematics solved? How AI took over a field in four years", "why": "AI·과학 영역의 주요 동향으로 브리핑에 선정됨", "how": "메일 원문 식별자 LG-261215-6F2CFB 기준 수록"}, "star": {"applicable": false, "note": "해당 없음 — 원문 헤드라인 기반 아카이브 항목입니다. 원문 열람 후 STAR 사례로 확장하세요."}, "counterargument": "아카이브 요약 항목이므로 원문 보도 시각과 이해관계자별 반론을 함께 대조하는 것을 권장합니다.", "takeawayPrep": "지원 직무와 연결되는 AI·과학 최신 동향 키워드(\"AI 수학\")로 면접 답변 소재를 메모해 두세요.", "takeawayWork": "AI·과학 영역의 변화 신호로 기록하고, 팀의 의사결정·리스크 점검 체크리스트와 연결해 보세요.", "sources": [{"title": "Nature (2026-12-15) · 메일 아카이브 LG-261215-6F2CFB", "url": ""}], "linkedExprIds": [], "tier": "compressed", "score": 87, "priority": "HIGH", "author": "확인 불가 (기사 원문/매체 기준)", "url": "", "sourceDisplay": "Nature (2026-12-15) · 메일 아카이브 LG-261215-6F2CFB", "receivedDate": "2026-12-15", "categoryTag": "PART19 · AI·과학", "summary4": ["[Nature] Is mathematics solved? How AI took over a field in four years", "수집 일자: 2026-12-15 (점심 · LUNCH EXPLORE 2.0) · 원문 코드 LG-261215-6F2CFB", "카드를 북마크해 두고 핵심 기사 분석 대상으로 승격할 수 있습니다.", "원문 수신일(2026-12-15) 기준 검증 대기·후속 추적 권장."], "summary2to3": ["[Nature] Is mathematics solved? How AI took over a field in four years", "수집 일자: 2026-12-15 (점심 · LUNCH EXPLORE 2.0) · 원문 코드 LG-261215-6F2CFB", "카드를 북마크해 두고 핵심 기사 분석 대상으로 승격할 수 있습니다."], "stakeholders": ["해당 산업 기업", "소비자·이용자", "규제 당국·연구계"], "coreClaim": "[Nature] Is mathematics solved? How AI took over a field in four years", "keyMetrics": ["AI 수학", "Nature"], "followUpChecks": ["원문 링크에서 최신 정정 여부 확인", "타 매체 공식 수치 교차 대조"], "sourceLogs": [{"briefingKey": "lunch", "briefingLabel": "점심 · LUNCH EXPLORE 2.0", "codeId": "LG-261215-6F2CFB", "receivedDate": "2026-12-15"}]}, {"id": "a15-m1", "archiveDate": "2026-12-15", "codeId": "ECO-261215-289405", "briefingKey": "morning", "briefingLabel": "아침 · SHINSEGAE BRIEF", "date": "2026-12-15", "category": "보안·신뢰", "isCore": true, "isCompact": true, "title": "The era of internet anonymity is over", "subtitle": "The Economist · ECO-261215-289405", "tags": ["인터넷 익명성", "신원인증"], "factBadges": [{"label": "FACT", "text": "Gmail 브리핑(아침 · SHINSEGAE BRIEF, 2026-12-15)에 수록된 실제 기사입니다. 출처: The Economist (2026-12-15), 식별자: ECO-261215-289405."}, {"label": "UNCERTAIN", "text": "상세 본문 분석(5W1H·STAR·반론)은 원문 확인 또는 Phase 2 자동 요약 연동 후 확장됩니다."}], "summary3": ["[The Economist] The era of internet anonymity is over", "수집 일자: 2026-12-15 (아침 · SHINSEGAE BRIEF) · 원문 코드 ECO-261215-289405", "카드를 북마크해 두고 핵심 기사 분석 대상으로 승격할 수 있습니다."], "w5h1": {"who": "보도 매체: The Economist", "when": "2026-12-15", "where": "Gmail 브리핑 아카이브", "what": "The era of internet anonymity is over", "why": "보안·신뢰 영역의 주요 동향으로 브리핑에 선정됨", "how": "메일 원문 식별자 ECO-261215-289405 기준 수록"}, "star": {"applicable": false, "note": "해당 없음 — 원문 헤드라인 기반 아카이브 항목입니다. 원문 열람 후 STAR 사례로 확장하세요."}, "counterargument": "아카이브 요약 항목이므로 원문 보도 시각과 이해관계자별 반론을 함께 대조하는 것을 권장합니다.", "takeawayPrep": "지원 직무와 연결되는 보안·신뢰 최신 동향 키워드(\"인터넷 익명성\")로 면접 답변 소재를 메모해 두세요.", "takeawayWork": "보안·신뢰 영역의 변화 신호로 기록하고, 팀의 의사결정·리스크 점검 체크리스트와 연결해 보세요.", "sources": [{"title": "The Economist (2026-12-15)", "url": "https://www.economist.com/business/2026/12/14/the-era-of-internet-anonymity-is-over"}], "linkedExprIds": [], "tier": "deep", "score": 85, "priority": "HIGH", "author": "확인 불가 (기사 원문/매체 기준)", "url": "https://www.economist.com/business/2026/12/14/the-era-of-internet-anonymity-is-over", "sourceDisplay": "The Economist (2026-12-15)", "receivedDate": "2026-12-15", "categoryTag": "PART19 · 보안·신뢰", "summary4": ["[The Economist] The era of internet anonymity is over", "수집 일자: 2026-12-15 (아침 · SHINSEGAE BRIEF) · 원문 코드 ECO-261215-289405", "카드를 북마크해 두고 핵심 기사 분석 대상으로 승격할 수 있습니다.", "원문 수신일(2026-12-15) 기준 검증 대기·후속 추적 권장."], "summary2to3": ["[The Economist] The era of internet anonymity is over", "수집 일자: 2026-12-15 (아침 · SHINSEGAE BRIEF) · 원문 코드 ECO-261215-289405", "카드를 북마크해 두고 핵심 기사 분석 대상으로 승격할 수 있습니다."], "stakeholders": ["해당 산업 기업", "소비자·이용자", "규제 당국·연구계"], "coreClaim": "[The Economist] The era of internet anonymity is over", "keyMetrics": ["인터넷 익명성", "신원인증"], "followUpChecks": ["원문 링크에서 최신 정정 여부 확인", "타 매체 공식 수치 교차 대조"], "sourceLogs": [{"briefingKey": "morning", "briefingLabel": "아침 · SHINSEGAE BRIEF", "codeId": "ECO-261215-289405", "receivedDate": "2026-12-15"}]}, {"id": "a15-l2", "archiveDate": "2026-12-15", "codeId": "LG-261215-BBD63E", "briefingKey": "lunch", "briefingLabel": "점심 · LUNCH EXPLORE 2.0", "date": "2026-12-10", "category": "보안·신뢰", "isCore": false, "isCompact": true, "title": "AI has weakened the cryptography underpinning the digital economy", "subtitle": "The Economist · LG-261215-BBD63E", "tags": ["암호학", "보안"], "factBadges": [{"label": "FACT", "text": "Gmail 브리핑(점심 · LUNCH EXPLORE 2.0, 2026-12-15)에 수록된 실제 기사입니다. 출처: The Economist (2026-12-10), 식별자: LG-261215-BBD63E."}, {"label": "UNCERTAIN", "text": "상세 본문 분석(5W1H·STAR·반론)은 원문 확인 또는 Phase 2 자동 요약 연동 후 확장됩니다."}], "summary3": ["[The Economist] AI has weakened the cryptography underpinning the digital economy", "수집 일자: 2026-12-15 (점심 · LUNCH EXPLORE 2.0) · 원문 코드 LG-261215-BBD63E", "카드를 북마크해 두고 핵심 기사 분석 대상으로 승격할 수 있습니다."], "w5h1": {"who": "보도 매체: The Economist", "when": "2026-12-10", "where": "Gmail 브리핑 아카이브", "what": "AI has weakened the cryptography underpinning the digital economy", "why": "보안·신뢰 영역의 주요 동향으로 브리핑에 선정됨", "how": "메일 원문 식별자 LG-261215-BBD63E 기준 수록"}, "star": {"applicable": false, "note": "해당 없음 — 원문 헤드라인 기반 아카이브 항목입니다. 원문 열람 후 STAR 사례로 확장하세요."}, "counterargument": "아카이브 요약 항목이므로 원문 보도 시각과 이해관계자별 반론을 함께 대조하는 것을 권장합니다.", "takeawayPrep": "지원 직무와 연결되는 보안·신뢰 최신 동향 키워드(\"암호학\")로 면접 답변 소재를 메모해 두세요.", "takeawayWork": "보안·신뢰 영역의 변화 신호로 기록하고, 팀의 의사결정·리스크 점검 체크리스트와 연결해 보세요.", "sources": [{"title": "The Economist (2026-12-10)", "url": "https://www.economist.com/science-and-technology/2026/12/10/ai-has-weakened-the-cryptography-underpinning-the-digital-economy"}], "linkedExprIds": [], "tier": "compressed", "score": 83, "priority": "HIGH", "author": "확인 불가 (기사 원문/매체 기준)", "url": "https://www.economist.com/science-and-technology/2026/12/10/ai-has-weakened-the-cryptography-underpinning-the-digital-economy", "sourceDisplay": "The Economist (2026-12-10)", "receivedDate": "2026-12-15", "categoryTag": "PART19 · 보안·신뢰", "summary4": ["[The Economist] AI has weakened the cryptography underpinning the digital economy", "수집 일자: 2026-12-15 (점심 · LUNCH EXPLORE 2.0) · 원문 코드 LG-261215-BBD63E", "카드를 북마크해 두고 핵심 기사 분석 대상으로 승격할 수 있습니다.", "원문 수신일(2026-12-15) 기준 검증 대기·후속 추적 권장."], "summary2to3": ["[The Economist] AI has weakened the cryptography underpinning the digital economy", "수집 일자: 2026-12-15 (점심 · LUNCH EXPLORE 2.0) · 원문 코드 LG-261215-BBD63E", "카드를 북마크해 두고 핵심 기사 분석 대상으로 승격할 수 있습니다."], "stakeholders": ["해당 산업 기업", "소비자·이용자", "규제 당국·연구계"], "coreClaim": "[The Economist] AI has weakened the cryptography underpinning the digital economy", "keyMetrics": ["암호학", "보안"], "followUpChecks": ["원문 링크에서 최신 정정 여부 확인", "타 매체 공식 수치 교차 대조"], "sourceLogs": [{"briefingKey": "lunch", "briefingLabel": "점심 · LUNCH EXPLORE 2.0", "codeId": "LG-261215-BBD63E", "receivedDate": "2026-12-15"}]}, {"id": "a15-l5", "archiveDate": "2026-12-15", "codeId": "LK-261215-90FB89", "briefingKey": "lunch", "briefingLabel": "점심 · LUNCH EXPLORE 2.0", "date": "2026-12-15", "category": "거시·경제", "isCore": false, "isCompact": true, "title": "AI 반도체 담보 대출 2320억 달러 돌파…AI 투자 확대 속 금융 리스크 부상", "subtitle": "더구루 · LK-261215-90FB89", "tags": ["AI 금융", "반도체 대출"], "factBadges": [{"label": "FACT", "text": "Gmail 브리핑(점심 · LUNCH EXPLORE 2.0, 2026-12-15)에 수록된 실제 기사입니다. 출처: 더구루 (2026-12-15), 식별자: LK-261215-90FB89."}, {"label": "UNCERTAIN", "text": "상세 본문 분석(5W1H·STAR·반론)은 원문 확인 또는 Phase 2 자동 요약 연동 후 확장됩니다."}], "summary3": ["[더구루] AI 반도체 담보 대출 2320억 달러 돌파…AI 투자 확대 속 금융 리스크 부상", "수집 일자: 2026-12-15 (점심 · LUNCH EXPLORE 2.0) · 원문 코드 LK-261215-90FB89", "카드를 북마크해 두고 핵심 기사 분석 대상으로 승격할 수 있습니다."], "w5h1": {"who": "보도 매체: 더구루", "when": "2026-12-15", "where": "Gmail 브리핑 아카이브", "what": "AI 반도체 담보 대출 2320억 달러 돌파…AI 투자 확대 속 금융 리스크 부상", "why": "거시·경제 영역의 주요 동향으로 브리핑에 선정됨", "how": "메일 원문 식별자 LK-261215-90FB89 기준 수록"}, "star": {"applicable": false, "note": "해당 없음 — 원문 헤드라인 기반 아카이브 항목입니다. 원문 열람 후 STAR 사례로 확장하세요."}, "counterargument": "아카이브 요약 항목이므로 원문 보도 시각과 이해관계자별 반론을 함께 대조하는 것을 권장합니다.", "takeawayPrep": "지원 직무와 연결되는 거시·경제 최신 동향 키워드(\"AI 금융\")로 면접 답변 소재를 메모해 두세요.", "takeawayWork": "거시·경제 영역의 변화 신호로 기록하고, 팀의 의사결정·리스크 점검 체크리스트와 연결해 보세요.", "sources": [{"title": "더구루 (2026-12-15) · 메일 아카이브 LK-261215-90FB89", "url": ""}], "linkedExprIds": [], "tier": "compressed", "score": 83, "priority": "HIGH", "author": "확인 불가 (기사 원문/매체 기준)", "url": "", "sourceDisplay": "더구루 (2026-12-15) · 메일 아카이브 LK-261215-90FB89", "receivedDate": "2026-12-15", "categoryTag": "PART19 · 거시·경제", "summary4": ["[더구루] AI 반도체 담보 대출 2320억 달러 돌파…AI 투자 확대 속 금융 리스크 부상", "수집 일자: 2026-12-15 (점심 · LUNCH EXPLORE 2.0) · 원문 코드 LK-261215-90FB89", "카드를 북마크해 두고 핵심 기사 분석 대상으로 승격할 수 있습니다.", "원문 수신일(2026-12-15) 기준 검증 대기·후속 추적 권장."], "summary2to3": ["[더구루] AI 반도체 담보 대출 2320억 달러 돌파…AI 투자 확대 속 금융 리스크 부상", "수집 일자: 2026-12-15 (점심 · LUNCH EXPLORE 2.0) · 원문 코드 LK-261215-90FB89", "카드를 북마크해 두고 핵심 기사 분석 대상으로 승격할 수 있습니다."], "stakeholders": ["해당 산업 기업", "소비자·이용자", "규제 당국·연구계"], "coreClaim": "[더구루] AI 반도체 담보 대출 2320억 달러 돌파…AI 투자 확대 속 금융 리스크 부상", "keyMetrics": ["AI 금융", "반도체 대출"], "followUpChecks": ["원문 링크에서 최신 정정 여부 확인", "타 매체 공식 수치 교차 대조"], "sourceLogs": [{"briefingKey": "lunch", "briefingLabel": "점심 · LUNCH EXPLORE 2.0", "codeId": "LK-261215-90FB89", "receivedDate": "2026-12-15"}]}, {"id": "a15-n1", "archiveDate": "2026-12-15", "codeId": "NGL-261215-0A5D64", "briefingKey": "night", "briefingLabel": "밤 · NIGHT BRIEF 2.0", "date": "2026-12-15", "category": "산업·반도체", "isCore": false, "isCompact": true, "title": "China’s DeepSeek Releases AI Model Upgrade Trained on Nvidia, Huawei Chips", "subtitle": "WSJ · NGL-261215-0A5D64", "tags": ["DeepSeek", "화웨이"], "factBadges": [{"label": "FACT", "text": "Gmail 브리핑(밤 · NIGHT BRIEF 2.0, 2026-12-15)에 수록된 실제 기사입니다. 출처: WSJ (2026-12-15), 식별자: NGL-261215-0A5D64."}, {"label": "UNCERTAIN", "text": "상세 본문 분석(5W1H·STAR·반론)은 원문 확인 또는 Phase 2 자동 요약 연동 후 확장됩니다."}], "summary3": ["[WSJ] China’s DeepSeek Releases AI Model Upgrade Trained on Nvidia, Huawei Chips", "수집 일자: 2026-12-15 (밤 · NIGHT BRIEF 2.0) · 원문 코드 NGL-261215-0A5D64", "카드를 북마크해 두고 핵심 기사 분석 대상으로 승격할 수 있습니다."], "w5h1": {"who": "보도 매체: WSJ", "when": "2026-12-15", "where": "Gmail 브리핑 아카이브", "what": "China’s DeepSeek Releases AI Model Upgrade Trained on Nvidia, Huawei Chips", "why": "산업·반도체 영역의 주요 동향으로 브리핑에 선정됨", "how": "메일 원문 식별자 NGL-261215-0A5D64 기준 수록"}, "star": {"applicable": false, "note": "해당 없음 — 원문 헤드라인 기반 아카이브 항목입니다. 원문 열람 후 STAR 사례로 확장하세요."}, "counterargument": "아카이브 요약 항목이므로 원문 보도 시각과 이해관계자별 반론을 함께 대조하는 것을 권장합니다.", "takeawayPrep": "지원 직무와 연결되는 산업·반도체 최신 동향 키워드(\"DeepSeek\")로 면접 답변 소재를 메모해 두세요.", "takeawayWork": "산업·반도체 영역의 변화 신호로 기록하고, 팀의 의사결정·리스크 점검 체크리스트와 연결해 보세요.", "sources": [{"title": "WSJ (2026-12-15) · 메일 아카이브 NGL-261215-0A5D64", "url": ""}], "linkedExprIds": [], "tier": "compressed", "score": 83, "priority": "HIGH", "author": "확인 불가 (기사 원문/매체 기준)", "url": "", "sourceDisplay": "WSJ (2026-12-15) · 메일 아카이브 NGL-261215-0A5D64", "receivedDate": "2026-12-15", "categoryTag": "PART19 · 산업·반도체", "summary4": ["[WSJ] China’s DeepSeek Releases AI Model Upgrade Trained on Nvidia, Huawei Chips", "수집 일자: 2026-12-15 (밤 · NIGHT BRIEF 2.0) · 원문 코드 NGL-261215-0A5D64", "카드를 북마크해 두고 핵심 기사 분석 대상으로 승격할 수 있습니다.", "원문 수신일(2026-12-15) 기준 검증 대기·후속 추적 권장."], "summary2to3": ["[WSJ] China’s DeepSeek Releases AI Model Upgrade Trained on Nvidia, Huawei Chips", "수집 일자: 2026-12-15 (밤 · NIGHT BRIEF 2.0) · 원문 코드 NGL-261215-0A5D64", "카드를 북마크해 두고 핵심 기사 분석 대상으로 승격할 수 있습니다."], "stakeholders": ["해당 산업 기업", "소비자·이용자", "규제 당국·연구계"], "coreClaim": "[WSJ] China’s DeepSeek Releases AI Model Upgrade Trained on Nvidia, Huawei Chips", "keyMetrics": ["DeepSeek", "화웨이"], "followUpChecks": ["원문 링크에서 최신 정정 여부 확인", "타 매체 공식 수치 교차 대조"], "sourceLogs": [{"briefingKey": "night", "briefingLabel": "밤 · NIGHT BRIEF 2.0", "codeId": "NGL-261215-0A5D64", "receivedDate": "2026-12-15"}]}, {"id": "a15-n2", "archiveDate": "2026-12-15", "codeId": "NGL-261215-DA63EB", "briefingKey": "night", "briefingLabel": "밤 · NIGHT BRIEF 2.0", "date": "2026-12-15", "category": "산업·반도체", "isCore": false, "isCompact": true, "title": "EXCLUSIVE: Nvidia halts China shipments of several AI chips that meet US export rules, sources say", "subtitle": "Reuters · NGL-261215-DA63EB", "tags": ["엔비디아", "대중수출"], "factBadges": [{"label": "FACT", "text": "Gmail 브리핑(밤 · NIGHT BRIEF 2.0, 2026-12-15)에 수록된 실제 기사입니다. 출처: Reuters (2026-12-15), 식별자: NGL-261215-DA63EB."}, {"label": "UNCERTAIN", "text": "상세 본문 분석(5W1H·STAR·반론)은 원문 확인 또는 Phase 2 자동 요약 연동 후 확장됩니다."}], "summary3": ["[Reuters] EXCLUSIVE: Nvidia halts China shipments of several AI chips that meet US export rules, sources say", "수집 일자: 2026-12-15 (밤 · NIGHT BRIEF 2.0) · 원문 코드 NGL-261215-DA63EB", "카드를 북마크해 두고 핵심 기사 분석 대상으로 승격할 수 있습니다."], "w5h1": {"who": "보도 매체: Reuters", "when": "2026-12-15", "where": "Gmail 브리핑 아카이브", "what": "EXCLUSIVE: Nvidia halts China shipments of several AI chips that meet US export rules, sources say", "why": "산업·반도체 영역의 주요 동향으로 브리핑에 선정됨", "how": "메일 원문 식별자 NGL-261215-DA63EB 기준 수록"}, "star": {"applicable": false, "note": "해당 없음 — 원문 헤드라인 기반 아카이브 항목입니다. 원문 열람 후 STAR 사례로 확장하세요."}, "counterargument": "아카이브 요약 항목이므로 원문 보도 시각과 이해관계자별 반론을 함께 대조하는 것을 권장합니다.", "takeawayPrep": "지원 직무와 연결되는 산업·반도체 최신 동향 키워드(\"엔비디아\")로 면접 답변 소재를 메모해 두세요.", "takeawayWork": "산업·반도체 영역의 변화 신호로 기록하고, 팀의 의사결정·리스크 점검 체크리스트와 연결해 보세요.", "sources": [{"title": "Reuters (2026-12-15) · 메일 아카이브 NGL-261215-DA63EB", "url": ""}], "linkedExprIds": [], "tier": "compressed", "score": 83, "priority": "HIGH", "author": "확인 불가 (기사 원문/매체 기준)", "url": "", "sourceDisplay": "Reuters (2026-12-15) · 메일 아카이브 NGL-261215-DA63EB", "receivedDate": "2026-12-15", "categoryTag": "PART19 · 산업·반도체", "summary4": ["[Reuters] EXCLUSIVE: Nvidia halts China shipments of several AI chips that meet US export rules, sources say", "수집 일자: 2026-12-15 (밤 · NIGHT BRIEF 2.0) · 원문 코드 NGL-261215-DA63EB", "카드를 북마크해 두고 핵심 기사 분석 대상으로 승격할 수 있습니다.", "원문 수신일(2026-12-15) 기준 검증 대기·후속 추적 권장."], "summary2to3": ["[Reuters] EXCLUSIVE: Nvidia halts China shipments of several AI chips that meet US export rules, sources say", "수집 일자: 2026-12-15 (밤 · NIGHT BRIEF 2.0) · 원문 코드 NGL-261215-DA63EB", "카드를 북마크해 두고 핵심 기사 분석 대상으로 승격할 수 있습니다."], "stakeholders": ["해당 산업 기업", "소비자·이용자", "규제 당국·연구계"], "coreClaim": "[Reuters] EXCLUSIVE: Nvidia halts China shipments of several AI chips that meet US export rules, sources say", "keyMetrics": ["엔비디아", "대중수출"], "followUpChecks": ["원문 링크에서 최신 정정 여부 확인", "타 매체 공식 수치 교차 대조"], "sourceLogs": [{"briefingKey": "night", "briefingLabel": "밤 · NIGHT BRIEF 2.0", "codeId": "NGL-261215-DA63EB", "receivedDate": "2026-12-15"}]}, {"id": "a15-ni1", "archiveDate": "2026-12-15", "codeId": "NGL-261215-3EBD09", "briefingKey": "night", "briefingLabel": "밤초기 · NIGHT BRIEF (41건)", "date": "2026-12-15", "category": "거시·경제", "isCore": false, "isCompact": true, "title": "AI Boom Turns the US Currency Into ‘Technodollar’ With New Risks", "subtitle": "Bloomberg · NGL-261215-3EBD09", "tags": ["달러", "AI 붐"], "factBadges": [{"label": "FACT", "text": "Gmail 브리핑(밤초기 · NIGHT BRIEF (41건), 2026-12-15)에 수록된 실제 기사입니다. 출처: Bloomberg (2026-12-15), 식별자: NGL-261215-3EBD09."}, {"label": "UNCERTAIN", "text": "상세 본문 분석(5W1H·STAR·반론)은 원문 확인 또는 Phase 2 자동 요약 연동 후 확장됩니다."}], "summary3": ["[Bloomberg] AI Boom Turns the US Currency Into ‘Technodollar’ With New Risks", "수집 일자: 2026-12-15 (밤초기 · NIGHT BRIEF (41건)) · 원문 코드 NGL-261215-3EBD09", "카드를 북마크해 두고 핵심 기사 분석 대상으로 승격할 수 있습니다."], "w5h1": {"who": "보도 매체: Bloomberg", "when": "2026-12-15", "where": "Gmail 브리핑 아카이브", "what": "AI Boom Turns the US Currency Into ‘Technodollar’ With New Risks", "why": "거시·경제 영역의 주요 동향으로 브리핑에 선정됨", "how": "메일 원문 식별자 NGL-261215-3EBD09 기준 수록"}, "star": {"applicable": false, "note": "해당 없음 — 원문 헤드라인 기반 아카이브 항목입니다. 원문 열람 후 STAR 사례로 확장하세요."}, "counterargument": "아카이브 요약 항목이므로 원문 보도 시각과 이해관계자별 반론을 함께 대조하는 것을 권장합니다.", "takeawayPrep": "지원 직무와 연결되는 거시·경제 최신 동향 키워드(\"달러\")로 면접 답변 소재를 메모해 두세요.", "takeawayWork": "거시·경제 영역의 변화 신호로 기록하고, 팀의 의사결정·리스크 점검 체크리스트와 연결해 보세요.", "sources": [{"title": "Bloomberg (2026-12-15) · 메일 아카이브 NGL-261215-3EBD09", "url": ""}], "linkedExprIds": [], "tier": "compressed", "score": 83, "priority": "HIGH", "author": "확인 불가 (기사 원문/매체 기준)", "url": "", "sourceDisplay": "Bloomberg (2026-12-15) · 메일 아카이브 NGL-261215-3EBD09", "receivedDate": "2026-12-15", "categoryTag": "PART19 · 거시·경제", "summary4": ["[Bloomberg] AI Boom Turns the US Currency Into ‘Technodollar’ With New Risks", "수집 일자: 2026-12-15 (밤초기 · NIGHT BRIEF (41건)) · 원문 코드 NGL-261215-3EBD09", "카드를 북마크해 두고 핵심 기사 분석 대상으로 승격할 수 있습니다.", "원문 수신일(2026-12-15) 기준 검증 대기·후속 추적 권장."], "summary2to3": ["[Bloomberg] AI Boom Turns the US Currency Into ‘Technodollar’ With New Risks", "수집 일자: 2026-12-15 (밤초기 · NIGHT BRIEF (41건)) · 원문 코드 NGL-261215-3EBD09", "카드를 북마크해 두고 핵심 기사 분석 대상으로 승격할 수 있습니다."], "stakeholders": ["해당 산업 기업", "소비자·이용자", "규제 당국·연구계"], "coreClaim": "[Bloomberg] AI Boom Turns the US Currency Into ‘Technodollar’ With New Risks", "keyMetrics": ["달러", "AI 붐"], "followUpChecks": ["원문 링크에서 최신 정정 여부 확인", "타 매체 공식 수치 교차 대조"], "sourceLogs": [{"briefingKey": "night", "briefingLabel": "밤초기 · NIGHT BRIEF (41건)", "codeId": "NGL-261215-3EBD09", "receivedDate": "2026-12-15"}]}, {"id": "a15-m2", "archiveDate": "2026-12-15", "codeId": "GLOBAL-261215-4549CD", "briefingKey": "morning", "briefingLabel": "아침 · SHINSEGAE BRIEF", "date": "2026-12-15", "category": "국제·안보", "isCore": false, "isCompact": true, "title": "Trump signs trade deal with India, tariff details pending", "subtitle": "Reuters · GLOBAL-261215-4549CD", "tags": ["미국·인도", "관세"], "factBadges": [{"label": "FACT", "text": "Gmail 브리핑(아침 · SHINSEGAE BRIEF, 2026-12-15)에 수록된 실제 기사입니다. 출처: Reuters (2026-12-15), 식별자: GLOBAL-261215-4549CD."}, {"label": "UNCERTAIN", "text": "상세 본문 분석(5W1H·STAR·반론)은 원문 확인 또는 Phase 2 자동 요약 연동 후 확장됩니다."}], "summary3": ["[Reuters] Trump signs trade deal with India, tariff details pending", "수집 일자: 2026-12-15 (아침 · SHINSEGAE BRIEF) · 원문 코드 GLOBAL-261215-4549CD", "카드를 북마크해 두고 핵심 기사 분석 대상으로 승격할 수 있습니다."], "w5h1": {"who": "보도 매체: Reuters", "when": "2026-12-15", "where": "Gmail 브리핑 아카이브", "what": "Trump signs trade deal with India, tariff details pending", "why": "국제·안보 영역의 주요 동향으로 브리핑에 선정됨", "how": "메일 원문 식별자 GLOBAL-261215-4549CD 기준 수록"}, "star": {"applicable": false, "note": "해당 없음 — 원문 헤드라인 기반 아카이브 항목입니다. 원문 열람 후 STAR 사례로 확장하세요."}, "counterargument": "아카이브 요약 항목이므로 원문 보도 시각과 이해관계자별 반론을 함께 대조하는 것을 권장합니다.", "takeawayPrep": "지원 직무와 연결되는 국제·안보 최신 동향 키워드(\"미국·인도\")로 면접 답변 소재를 메모해 두세요.", "takeawayWork": "국제·안보 영역의 변화 신호로 기록하고, 팀의 의사결정·리스크 점검 체크리스트와 연결해 보세요.", "sources": [{"title": "Reuters (2026-12-15) · 메일 아카이브 GLOBAL-261215-4549CD", "url": ""}], "linkedExprIds": [], "tier": "compressed", "score": 79, "priority": "MEDIUM", "author": "확인 불가 (기사 원문/매체 기준)", "url": "", "sourceDisplay": "Reuters (2026-12-15) · 메일 아카이브 GLOBAL-261215-4549CD", "receivedDate": "2026-12-15", "categoryTag": "PART19 · 국제·안보", "summary4": ["[Reuters] Trump signs trade deal with India, tariff details pending", "수집 일자: 2026-12-15 (아침 · SHINSEGAE BRIEF) · 원문 코드 GLOBAL-261215-4549CD", "카드를 북마크해 두고 핵심 기사 분석 대상으로 승격할 수 있습니다.", "원문 수신일(2026-12-15) 기준 검증 대기·후속 추적 권장."], "summary2to3": ["[Reuters] Trump signs trade deal with India, tariff details pending", "수집 일자: 2026-12-15 (아침 · SHINSEGAE BRIEF) · 원문 코드 GLOBAL-261215-4549CD", "카드를 북마크해 두고 핵심 기사 분석 대상으로 승격할 수 있습니다."], "stakeholders": ["해당 산업 기업", "소비자·이용자", "규제 당국·연구계"], "coreClaim": "[Reuters] Trump signs trade deal with India, tariff details pending", "keyMetrics": ["미국·인도", "관세"], "followUpChecks": ["원문 링크에서 최신 정정 여부 확인", "타 매체 공식 수치 교차 대조"], "sourceLogs": [{"briefingKey": "morning", "briefingLabel": "아침 · SHINSEGAE BRIEF", "codeId": "GLOBAL-261215-4549CD", "receivedDate": "2026-12-15"}]}, {"id": "a15-n3", "archiveDate": "2026-12-15", "codeId": "NKR-261215-56A34D", "briefingKey": "night", "briefingLabel": "밤 · NIGHT BRIEF 2.0", "date": "2026-12-14", "category": "보안·신뢰", "isCore": false, "isCompact": true, "title": "롯데온 개인정보 714만 명 유출, 공동소송 참여자 모집 시작", "subtitle": "뉴닉 · NKR-261215-56A34D", "tags": ["롯데온", "개인정보"], "factBadges": [{"label": "FACT", "text": "Gmail 브리핑(밤 · NIGHT BRIEF 2.0, 2026-12-15)에 수록된 실제 기사입니다. 출처: 뉴닉 (2026-12-14), 식별자: NKR-261215-56A34D."}, {"label": "UNCERTAIN", "text": "상세 본문 분석(5W1H·STAR·반론)은 원문 확인 또는 Phase 2 자동 요약 연동 후 확장됩니다."}], "summary3": ["[뉴닉] 롯데온 개인정보 714만 명 유출, 공동소송 참여자 모집 시작", "수집 일자: 2026-12-15 (밤 · NIGHT BRIEF 2.0) · 원문 코드 NKR-261215-56A34D", "카드를 북마크해 두고 핵심 기사 분석 대상으로 승격할 수 있습니다."], "w5h1": {"who": "보도 매체: 뉴닉", "when": "2026-12-14", "where": "Gmail 브리핑 아카이브", "what": "롯데온 개인정보 714만 명 유출, 공동소송 참여자 모집 시작", "why": "보안·신뢰 영역의 주요 동향으로 브리핑에 선정됨", "how": "메일 원문 식별자 NKR-261215-56A34D 기준 수록"}, "star": {"applicable": false, "note": "해당 없음 — 원문 헤드라인 기반 아카이브 항목입니다. 원문 열람 후 STAR 사례로 확장하세요."}, "counterargument": "아카이브 요약 항목이므로 원문 보도 시각과 이해관계자별 반론을 함께 대조하는 것을 권장합니다.", "takeawayPrep": "지원 직무와 연결되는 보안·신뢰 최신 동향 키워드(\"롯데온\")로 면접 답변 소재를 메모해 두세요.", "takeawayWork": "보안·신뢰 영역의 변화 신호로 기록하고, 팀의 의사결정·리스크 점검 체크리스트와 연결해 보세요.", "sources": [{"title": "뉴닉 (2026-12-14) · 메일 아카이브 NKR-261215-56A34D", "url": ""}], "linkedExprIds": [], "tier": "compressed", "score": 78, "priority": "MEDIUM", "author": "확인 불가 (기사 원문/매체 기준)", "url": "", "sourceDisplay": "뉴닉 (2026-12-14) · 메일 아카이브 NKR-261215-56A34D", "receivedDate": "2026-12-15", "categoryTag": "PART19 · 보안·신뢰", "summary4": ["[뉴닉] 롯데온 개인정보 714만 명 유출, 공동소송 참여자 모집 시작", "수집 일자: 2026-12-15 (밤 · NIGHT BRIEF 2.0) · 원문 코드 NKR-261215-56A34D", "카드를 북마크해 두고 핵심 기사 분석 대상으로 승격할 수 있습니다.", "원문 수신일(2026-12-15) 기준 검증 대기·후속 추적 권장."], "summary2to3": ["[뉴닉] 롯데온 개인정보 714만 명 유출, 공동소송 참여자 모집 시작", "수집 일자: 2026-12-15 (밤 · NIGHT BRIEF 2.0) · 원문 코드 NKR-261215-56A34D", "카드를 북마크해 두고 핵심 기사 분석 대상으로 승격할 수 있습니다."], "stakeholders": ["해당 산업 기업", "소비자·이용자", "규제 당국·연구계"], "coreClaim": "[뉴닉] 롯데온 개인정보 714만 명 유출, 공동소송 참여자 모집 시작", "keyMetrics": ["롯데온", "개인정보"], "followUpChecks": ["원문 링크에서 최신 정정 여부 확인", "타 매체 공식 수치 교차 대조"], "sourceLogs": [{"briefingKey": "night", "briefingLabel": "밤 · NIGHT BRIEF 2.0", "codeId": "NKR-261215-56A34D", "receivedDate": "2026-12-15"}]}, {"id": "a15-ni2", "archiveDate": "2026-12-15", "codeId": "NGL-261215-482ED2", "briefingKey": "night", "briefingLabel": "밤초기 · NIGHT BRIEF (41건)", "date": "2026-12-15", "category": "리테일·비즈니스", "isCore": false, "isCompact": true, "title": "Costco’s AI-Originated Traffic “Grew Triple Digits,” Says Its CFO.", "subtitle": "TIKR.com · NGL-261215-482ED2", "tags": ["코스트코", "AI 트래픽"], "factBadges": [{"label": "FACT", "text": "Gmail 브리핑(밤초기 · NIGHT BRIEF (41건), 2026-12-15)에 수록된 실제 기사입니다. 출처: TIKR.com (2026-12-15), 식별자: NGL-261215-482ED2."}, {"label": "UNCERTAIN", "text": "상세 본문 분석(5W1H·STAR·반론)은 원문 확인 또는 Phase 2 자동 요약 연동 후 확장됩니다."}], "summary3": ["[TIKR.com] Costco’s AI-Originated Traffic “Grew Triple Digits,” Says Its CFO.", "수집 일자: 2026-12-15 (밤초기 · NIGHT BRIEF (41건)) · 원문 코드 NGL-261215-482ED2", "카드를 북마크해 두고 핵심 기사 분석 대상으로 승격할 수 있습니다."], "w5h1": {"who": "보도 매체: TIKR.com", "when": "2026-12-15", "where": "Gmail 브리핑 아카이브", "what": "Costco’s AI-Originated Traffic “Grew Triple Digits,” Says Its CFO.", "why": "리테일·비즈니스 영역의 주요 동향으로 브리핑에 선정됨", "how": "메일 원문 식별자 NGL-261215-482ED2 기준 수록"}, "star": {"applicable": false, "note": "해당 없음 — 원문 헤드라인 기반 아카이브 항목입니다. 원문 열람 후 STAR 사례로 확장하세요."}, "counterargument": "아카이브 요약 항목이므로 원문 보도 시각과 이해관계자별 반론을 함께 대조하는 것을 권장합니다.", "takeawayPrep": "지원 직무와 연결되는 리테일·비즈니스 최신 동향 키워드(\"코스트코\")로 면접 답변 소재를 메모해 두세요.", "takeawayWork": "리테일·비즈니스 영역의 변화 신호로 기록하고, 팀의 의사결정·리스크 점검 체크리스트와 연결해 보세요.", "sources": [{"title": "TIKR.com (2026-12-15) · 메일 아카이브 NGL-261215-482ED2", "url": ""}], "linkedExprIds": [], "tier": "compressed", "score": 78, "priority": "MEDIUM", "author": "확인 불가 (기사 원문/매체 기준)", "url": "", "sourceDisplay": "TIKR.com (2026-12-15) · 메일 아카이브 NGL-261215-482ED2", "receivedDate": "2026-12-15", "categoryTag": "PART19 · 리테일·비즈니스", "summary4": ["[TIKR.com] Costco’s AI-Originated Traffic “Grew Triple Digits,” Says Its CFO.", "수집 일자: 2026-12-15 (밤초기 · NIGHT BRIEF (41건)) · 원문 코드 NGL-261215-482ED2", "카드를 북마크해 두고 핵심 기사 분석 대상으로 승격할 수 있습니다.", "원문 수신일(2026-12-15) 기준 검증 대기·후속 추적 권장."], "summary2to3": ["[TIKR.com] Costco’s AI-Originated Traffic “Grew Triple Digits,” Says Its CFO.", "수집 일자: 2026-12-15 (밤초기 · NIGHT BRIEF (41건)) · 원문 코드 NGL-261215-482ED2", "카드를 북마크해 두고 핵심 기사 분석 대상으로 승격할 수 있습니다."], "stakeholders": ["해당 산업 기업", "소비자·이용자", "규제 당국·연구계"], "coreClaim": "[TIKR.com] Costco’s AI-Originated Traffic “Grew Triple Digits,” Says Its CFO.", "keyMetrics": ["코스트코", "AI 트래픽"], "followUpChecks": ["원문 링크에서 최신 정정 여부 확인", "타 매체 공식 수치 교차 대조"], "sourceLogs": [{"briefingKey": "night", "briefingLabel": "밤초기 · NIGHT BRIEF (41건)", "codeId": "NGL-261215-482ED2", "receivedDate": "2026-12-15"}]}, {"id": "a15-m3", "archiveDate": "2026-12-15", "codeId": "A-261215-E42025", "briefingKey": "morning", "briefingLabel": "아침 · SHINSEGAE BRIEF", "date": "2026-12-15", "category": "리테일·비즈니스", "isCore": false, "isCompact": true, "title": "이마트 트레이더스 의정부점, 외부 고객 44%…광역상권 공략 통해", "subtitle": "파이낸셜포스트 · A-261215-E42025", "tags": ["트레이더스", "광역상권"], "factBadges": [{"label": "FACT", "text": "Gmail 브리핑(아침 · SHINSEGAE BRIEF, 2026-12-15)에 수록된 실제 기사입니다. 출처: 파이낸셜포스트 (2026-12-15), 식별자: A-261215-E42025."}, {"label": "UNCERTAIN", "text": "상세 본문 분석(5W1H·STAR·반론)은 원문 확인 또는 Phase 2 자동 요약 연동 후 확장됩니다."}], "summary3": ["[파이낸셜포스트] 이마트 트레이더스 의정부점, 외부 고객 44%…광역상권 공략 통해", "수집 일자: 2026-12-15 (아침 · SHINSEGAE BRIEF) · 원문 코드 A-261215-E42025", "카드를 북마크해 두고 핵심 기사 분석 대상으로 승격할 수 있습니다."], "w5h1": {"who": "보도 매체: 파이낸셜포스트", "when": "2026-12-15", "where": "Gmail 브리핑 아카이브", "what": "이마트 트레이더스 의정부점, 외부 고객 44%…광역상권 공략 통해", "why": "리테일·비즈니스 영역의 주요 동향으로 브리핑에 선정됨", "how": "메일 원문 식별자 A-261215-E42025 기준 수록"}, "star": {"applicable": false, "note": "해당 없음 — 원문 헤드라인 기반 아카이브 항목입니다. 원문 열람 후 STAR 사례로 확장하세요."}, "counterargument": "아카이브 요약 항목이므로 원문 보도 시각과 이해관계자별 반론을 함께 대조하는 것을 권장합니다.", "takeawayPrep": "지원 직무와 연결되는 리테일·비즈니스 최신 동향 키워드(\"트레이더스\")로 면접 답변 소재를 메모해 두세요.", "takeawayWork": "리테일·비즈니스 영역의 변화 신호로 기록하고, 팀의 의사결정·리스크 점검 체크리스트와 연결해 보세요.", "sources": [{"title": "파이낸셜포스트 (2026-12-15) · 메일 아카이브 A-261215-E42025", "url": ""}], "linkedExprIds": [], "tier": "compressed", "score": 75, "priority": "MEDIUM", "author": "확인 불가 (기사 원문/매체 기준)", "url": "", "sourceDisplay": "파이낸셜포스트 (2026-12-15) · 메일 아카이브 A-261215-E42025", "receivedDate": "2026-12-15", "categoryTag": "PART19 · 리테일·비즈니스", "summary4": ["[파이낸셜포스트] 이마트 트레이더스 의정부점, 외부 고객 44%…광역상권 공략 통해", "수집 일자: 2026-12-15 (아침 · SHINSEGAE BRIEF) · 원문 코드 A-261215-E42025", "카드를 북마크해 두고 핵심 기사 분석 대상으로 승격할 수 있습니다.", "원문 수신일(2026-12-15) 기준 검증 대기·후속 추적 권장."], "summary2to3": ["[파이낸셜포스트] 이마트 트레이더스 의정부점, 외부 고객 44%…광역상권 공략 통해", "수집 일자: 2026-12-15 (아침 · SHINSEGAE BRIEF) · 원문 코드 A-261215-E42025", "카드를 북마크해 두고 핵심 기사 분석 대상으로 승격할 수 있습니다."], "stakeholders": ["해당 산업 기업", "소비자·이용자", "규제 당국·연구계"], "coreClaim": "[파이낸셜포스트] 이마트 트레이더스 의정부점, 외부 고객 44%…광역상권 공략 통해", "keyMetrics": ["트레이더스", "광역상권"], "followUpChecks": ["원문 링크에서 최신 정정 여부 확인", "타 매체 공식 수치 교차 대조"], "sourceLogs": [{"briefingKey": "morning", "briefingLabel": "아침 · SHINSEGAE BRIEF", "codeId": "A-261215-E42025", "receivedDate": "2026-12-15"}]}, {"id": "a15-m4", "archiveDate": "2026-12-15", "codeId": "A-261215-6AEE47", "briefingKey": "morning", "briefingLabel": "아침 · SHINSEGAE BRIEF", "date": "2026-12-15", "category": "리테일·비즈니스", "isCore": false, "isCompact": true, "title": "\"OTT 보면서 쇼핑\" G마켓, 티빙서 라이브방송 론칭", "subtitle": "아시아경제 · A-261215-6AEE47", "tags": ["G마켓", "티빙"], "factBadges": [{"label": "FACT", "text": "Gmail 브리핑(아침 · SHINSEGAE BRIEF, 2026-12-15)에 수록된 실제 기사입니다. 출처: 아시아경제 (2026-12-15), 식별자: A-261215-6AEE47."}, {"label": "UNCERTAIN", "text": "상세 본문 분석(5W1H·STAR·반론)은 원문 확인 또는 Phase 2 자동 요약 연동 후 확장됩니다."}], "summary3": ["[아시아경제] \"OTT 보면서 쇼핑\" G마켓, 티빙서 라이브방송 론칭", "수집 일자: 2026-12-15 (아침 · SHINSEGAE BRIEF) · 원문 코드 A-261215-6AEE47", "카드를 북마크해 두고 핵심 기사 분석 대상으로 승격할 수 있습니다."], "w5h1": {"who": "보도 매체: 아시아경제", "when": "2026-12-15", "where": "Gmail 브리핑 아카이브", "what": "\"OTT 보면서 쇼핑\" G마켓, 티빙서 라이브방송 론칭", "why": "리테일·비즈니스 영역의 주요 동향으로 브리핑에 선정됨", "how": "메일 원문 식별자 A-261215-6AEE47 기준 수록"}, "star": {"applicable": false, "note": "해당 없음 — 원문 헤드라인 기반 아카이브 항목입니다. 원문 열람 후 STAR 사례로 확장하세요."}, "counterargument": "아카이브 요약 항목이므로 원문 보도 시각과 이해관계자별 반론을 함께 대조하는 것을 권장합니다.", "takeawayPrep": "지원 직무와 연결되는 리테일·비즈니스 최신 동향 키워드(\"G마켓\")로 면접 답변 소재를 메모해 두세요.", "takeawayWork": "리테일·비즈니스 영역의 변화 신호로 기록하고, 팀의 의사결정·리스크 점검 체크리스트와 연결해 보세요.", "sources": [{"title": "아시아경제 (2026-12-15) · 메일 아카이브 A-261215-6AEE47", "url": ""}], "linkedExprIds": [], "tier": "compressed", "score": 75, "priority": "MEDIUM", "author": "확인 불가 (기사 원문/매체 기준)", "url": "", "sourceDisplay": "아시아경제 (2026-12-15) · 메일 아카이브 A-261215-6AEE47", "receivedDate": "2026-12-15", "categoryTag": "PART19 · 리테일·비즈니스", "summary4": ["[아시아경제] \"OTT 보면서 쇼핑\" G마켓, 티빙서 라이브방송 론칭", "수집 일자: 2026-12-15 (아침 · SHINSEGAE BRIEF) · 원문 코드 A-261215-6AEE47", "카드를 북마크해 두고 핵심 기사 분석 대상으로 승격할 수 있습니다.", "원문 수신일(2026-12-15) 기준 검증 대기·후속 추적 권장."], "summary2to3": ["[아시아경제] \"OTT 보면서 쇼핑\" G마켓, 티빙서 라이브방송 론칭", "수집 일자: 2026-12-15 (아침 · SHINSEGAE BRIEF) · 원문 코드 A-261215-6AEE47", "카드를 북마크해 두고 핵심 기사 분석 대상으로 승격할 수 있습니다."], "stakeholders": ["해당 산업 기업", "소비자·이용자", "규제 당국·연구계"], "coreClaim": "[아시아경제] \"OTT 보면서 쇼핑\" G마켓, 티빙서 라이브방송 론칭", "keyMetrics": ["G마켓", "티빙"], "followUpChecks": ["원문 링크에서 최신 정정 여부 확인", "타 매체 공식 수치 교차 대조"], "sourceLogs": [{"briefingKey": "morning", "briefingLabel": "아침 · SHINSEGAE BRIEF", "codeId": "A-261215-6AEE47", "receivedDate": "2026-12-15"}]}, {"id": "a15-n4", "archiveDate": "2026-12-15", "codeId": "NKR-261215-C37C01", "briefingKey": "night", "briefingLabel": "밤 · NIGHT BRIEF 2.0", "date": "2026-12-15", "category": "리테일·비즈니스", "isCore": false, "isCompact": true, "title": "현대백화점, 식품관 2030 매출 21.8%↑…“제철·간편 먹거리 찾아”", "subtitle": "파이낸셜투데이 · NKR-261215-C37C01", "tags": ["현대백화점", "2030 소비"], "factBadges": [{"label": "FACT", "text": "Gmail 브리핑(밤 · NIGHT BRIEF 2.0, 2026-12-15)에 수록된 실제 기사입니다. 출처: 파이낸셜투데이 (2026-12-15), 식별자: NKR-261215-C37C01."}, {"label": "UNCERTAIN", "text": "상세 본문 분석(5W1H·STAR·반론)은 원문 확인 또는 Phase 2 자동 요약 연동 후 확장됩니다."}], "summary3": ["[파이낸셜투데이] 현대백화점, 식품관 2030 매출 21.8%↑…“제철·간편 먹거리 찾아”", "수집 일자: 2026-12-15 (밤 · NIGHT BRIEF 2.0) · 원문 코드 NKR-261215-C37C01", "카드를 북마크해 두고 핵심 기사 분석 대상으로 승격할 수 있습니다."], "w5h1": {"who": "보도 매체: 파이낸셜투데이", "when": "2026-12-15", "where": "Gmail 브리핑 아카이브", "what": "현대백화점, 식품관 2030 매출 21.8%↑…“제철·간편 먹거리 찾아”", "why": "리테일·비즈니스 영역의 주요 동향으로 브리핑에 선정됨", "how": "메일 원문 식별자 NKR-261215-C37C01 기준 수록"}, "star": {"applicable": false, "note": "해당 없음 — 원문 헤드라인 기반 아카이브 항목입니다. 원문 열람 후 STAR 사례로 확장하세요."}, "counterargument": "아카이브 요약 항목이므로 원문 보도 시각과 이해관계자별 반론을 함께 대조하는 것을 권장합니다.", "takeawayPrep": "지원 직무와 연결되는 리테일·비즈니스 최신 동향 키워드(\"현대백화점\")로 면접 답변 소재를 메모해 두세요.", "takeawayWork": "리테일·비즈니스 영역의 변화 신호로 기록하고, 팀의 의사결정·리스크 점검 체크리스트와 연결해 보세요.", "sources": [{"title": "파이낸셜투데이 (2026-12-15) · 메일 아카이브 NKR-261215-C37C01", "url": ""}], "linkedExprIds": [], "tier": "compressed", "score": 75, "priority": "MEDIUM", "author": "확인 불가 (기사 원문/매체 기준)", "url": "", "sourceDisplay": "파이낸셜투데이 (2026-12-15) · 메일 아카이브 NKR-261215-C37C01", "receivedDate": "2026-12-15", "categoryTag": "PART19 · 리테일·비즈니스", "summary4": ["[파이낸셜투데이] 현대백화점, 식품관 2030 매출 21.8%↑…“제철·간편 먹거리 찾아”", "수집 일자: 2026-12-15 (밤 · NIGHT BRIEF 2.0) · 원문 코드 NKR-261215-C37C01", "카드를 북마크해 두고 핵심 기사 분석 대상으로 승격할 수 있습니다.", "원문 수신일(2026-12-15) 기준 검증 대기·후속 추적 권장."], "summary2to3": ["[파이낸셜투데이] 현대백화점, 식품관 2030 매출 21.8%↑…“제철·간편 먹거리 찾아”", "수집 일자: 2026-12-15 (밤 · NIGHT BRIEF 2.0) · 원문 코드 NKR-261215-C37C01", "카드를 북마크해 두고 핵심 기사 분석 대상으로 승격할 수 있습니다."], "stakeholders": ["해당 산업 기업", "소비자·이용자", "규제 당국·연구계"], "coreClaim": "[파이낸셜투데이] 현대백화점, 식품관 2030 매출 21.8%↑…“제철·간편 먹거리 찾아”", "keyMetrics": ["현대백화점", "2030 소비"], "followUpChecks": ["원문 링크에서 최신 정정 여부 확인", "타 매체 공식 수치 교차 대조"], "sourceLogs": [{"briefingKey": "night", "briefingLabel": "밤 · NIGHT BRIEF 2.0", "codeId": "NKR-261215-C37C01", "receivedDate": "2026-12-15"}]}, {"id": "a15-ni3", "archiveDate": "2026-12-15", "codeId": "NKR-261215-55C799", "briefingKey": "night", "briefingLabel": "밤초기 · NIGHT BRIEF (41건)", "date": "2026-12-15", "category": "리테일·비즈니스", "isCore": false, "isCompact": true, "title": "신선특화 매출 1조 넘어선 GS25…편의점 장보기 전쟁 가속", "subtitle": "아주경제 · NKR-261215-55C799", "tags": ["GS25", "신선식품"], "factBadges": [{"label": "FACT", "text": "Gmail 브리핑(밤초기 · NIGHT BRIEF (41건), 2026-12-15)에 수록된 실제 기사입니다. 출처: 아주경제 (2026-12-15), 식별자: NKR-261215-55C799."}, {"label": "UNCERTAIN", "text": "상세 본문 분석(5W1H·STAR·반론)은 원문 확인 또는 Phase 2 자동 요약 연동 후 확장됩니다."}], "summary3": ["[아주경제] 신선특화 매출 1조 넘어선 GS25…편의점 장보기 전쟁 가속", "수집 일자: 2026-12-15 (밤초기 · NIGHT BRIEF (41건)) · 원문 코드 NKR-261215-55C799", "카드를 북마크해 두고 핵심 기사 분석 대상으로 승격할 수 있습니다."], "w5h1": {"who": "보도 매체: 아주경제", "when": "2026-12-15", "where": "Gmail 브리핑 아카이브", "what": "신선특화 매출 1조 넘어선 GS25…편의점 장보기 전쟁 가속", "why": "리테일·비즈니스 영역의 주요 동향으로 브리핑에 선정됨", "how": "메일 원문 식별자 NKR-261215-55C799 기준 수록"}, "star": {"applicable": false, "note": "해당 없음 — 원문 헤드라인 기반 아카이브 항목입니다. 원문 열람 후 STAR 사례로 확장하세요."}, "counterargument": "아카이브 요약 항목이므로 원문 보도 시각과 이해관계자별 반론을 함께 대조하는 것을 권장합니다.", "takeawayPrep": "지원 직무와 연결되는 리테일·비즈니스 최신 동향 키워드(\"GS25\")로 면접 답변 소재를 메모해 두세요.", "takeawayWork": "리테일·비즈니스 영역의 변화 신호로 기록하고, 팀의 의사결정·리스크 점검 체크리스트와 연결해 보세요.", "sources": [{"title": "아주경제 (2026-12-15) · 메일 아카이브 NKR-261215-55C799", "url": ""}], "linkedExprIds": [], "tier": "compressed", "score": 75, "priority": "MEDIUM", "author": "확인 불가 (기사 원문/매체 기준)", "url": "", "sourceDisplay": "아주경제 (2026-12-15) · 메일 아카이브 NKR-261215-55C799", "receivedDate": "2026-12-15", "categoryTag": "PART19 · 리테일·비즈니스", "summary4": ["[아주경제] 신선특화 매출 1조 넘어선 GS25…편의점 장보기 전쟁 가속", "수집 일자: 2026-12-15 (밤초기 · NIGHT BRIEF (41건)) · 원문 코드 NKR-261215-55C799", "카드를 북마크해 두고 핵심 기사 분석 대상으로 승격할 수 있습니다.", "원문 수신일(2026-12-15) 기준 검증 대기·후속 추적 권장."], "summary2to3": ["[아주경제] 신선특화 매출 1조 넘어선 GS25…편의점 장보기 전쟁 가속", "수집 일자: 2026-12-15 (밤초기 · NIGHT BRIEF (41건)) · 원문 코드 NKR-261215-55C799", "카드를 북마크해 두고 핵심 기사 분석 대상으로 승격할 수 있습니다."], "stakeholders": ["해당 산업 기업", "소비자·이용자", "규제 당국·연구계"], "coreClaim": "[아주경제] 신선특화 매출 1조 넘어선 GS25…편의점 장보기 전쟁 가속", "keyMetrics": ["GS25", "신선식품"], "followUpChecks": ["원문 링크에서 최신 정정 여부 확인", "타 매체 공식 수치 교차 대조"], "sourceLogs": [{"briefingKey": "night", "briefingLabel": "밤초기 · NIGHT BRIEF (41건)", "codeId": "NKR-261215-55C799", "receivedDate": "2026-12-15"}]}, {"id": "a15-ni4", "archiveDate": "2026-12-15", "codeId": "NKR-261215-BD2B1C", "briefingKey": "night", "briefingLabel": "밤초기 · NIGHT BRIEF (41건)", "date": "2026-12-15", "category": "리테일·비즈니스", "isCore": false, "isCompact": true, "title": "네이버, '1조 물류 승부수'로 쿠팡 추격…IBK \"단기간엔 역부족\"", "subtitle": "조세일보 · NKR-261215-BD2B1C", "tags": ["네이버", "물류"], "factBadges": [{"label": "FACT", "text": "Gmail 브리핑(밤초기 · NIGHT BRIEF (41건), 2026-12-15)에 수록된 실제 기사입니다. 출처: 조세일보 (2026-12-15), 식별자: NKR-261215-BD2B1C."}, {"label": "UNCERTAIN", "text": "상세 본문 분석(5W1H·STAR·반론)은 원문 확인 또는 Phase 2 자동 요약 연동 후 확장됩니다."}], "summary3": ["[조세일보] 네이버, '1조 물류 승부수'로 쿠팡 추격…IBK \"단기간엔 역부족\"", "수집 일자: 2026-12-15 (밤초기 · NIGHT BRIEF (41건)) · 원문 코드 NKR-261215-BD2B1C", "카드를 북마크해 두고 핵심 기사 분석 대상으로 승격할 수 있습니다."], "w5h1": {"who": "보도 매체: 조세일보", "when": "2026-12-15", "where": "Gmail 브리핑 아카이브", "what": "네이버, '1조 물류 승부수'로 쿠팡 추격…IBK \"단기간엔 역부족\"", "why": "리테일·비즈니스 영역의 주요 동향으로 브리핑에 선정됨", "how": "메일 원문 식별자 NKR-261215-BD2B1C 기준 수록"}, "star": {"applicable": false, "note": "해당 없음 — 원문 헤드라인 기반 아카이브 항목입니다. 원문 열람 후 STAR 사례로 확장하세요."}, "counterargument": "아카이브 요약 항목이므로 원문 보도 시각과 이해관계자별 반론을 함께 대조하는 것을 권장합니다.", "takeawayPrep": "지원 직무와 연결되는 리테일·비즈니스 최신 동향 키워드(\"네이버\")로 면접 답변 소재를 메모해 두세요.", "takeawayWork": "리테일·비즈니스 영역의 변화 신호로 기록하고, 팀의 의사결정·리스크 점검 체크리스트와 연결해 보세요.", "sources": [{"title": "조세일보 (2026-12-15) · 메일 아카이브 NKR-261215-BD2B1C", "url": ""}], "linkedExprIds": [], "tier": "compressed", "score": 75, "priority": "MEDIUM", "author": "확인 불가 (기사 원문/매체 기준)", "url": "", "sourceDisplay": "조세일보 (2026-12-15) · 메일 아카이브 NKR-261215-BD2B1C", "receivedDate": "2026-12-15", "categoryTag": "PART19 · 리테일·비즈니스", "summary4": ["[조세일보] 네이버, '1조 물류 승부수'로 쿠팡 추격…IBK \"단기간엔 역부족\"", "수집 일자: 2026-12-15 (밤초기 · NIGHT BRIEF (41건)) · 원문 코드 NKR-261215-BD2B1C", "카드를 북마크해 두고 핵심 기사 분석 대상으로 승격할 수 있습니다.", "원문 수신일(2026-12-15) 기준 검증 대기·후속 추적 권장."], "summary2to3": ["[조세일보] 네이버, '1조 물류 승부수'로 쿠팡 추격…IBK \"단기간엔 역부족\"", "수집 일자: 2026-12-15 (밤초기 · NIGHT BRIEF (41건)) · 원문 코드 NKR-261215-BD2B1C", "카드를 북마크해 두고 핵심 기사 분석 대상으로 승격할 수 있습니다."], "stakeholders": ["해당 산업 기업", "소비자·이용자", "규제 당국·연구계"], "coreClaim": "[조세일보] 네이버, '1조 물류 승부수'로 쿠팡 추격…IBK \"단기간엔 역부족\"", "keyMetrics": ["네이버", "물류"], "followUpChecks": ["원문 링크에서 최신 정정 여부 확인", "타 매체 공식 수치 교차 대조"], "sourceLogs": [{"briefingKey": "night", "briefingLabel": "밤초기 · NIGHT BRIEF (41건)", "codeId": "NKR-261215-BD2B1C", "receivedDate": "2026-12-15"}]}, {"id": "a15-m5", "archiveDate": "2026-12-15", "codeId": "F-261215-CBD972", "briefingKey": "morning", "briefingLabel": "아침 · SHINSEGAE BRIEF", "date": "2026-12-15", "category": "사회·인구", "isCore": false, "isCompact": true, "title": "[2026 결산] 외국인 관광객 2000만명 시대 … 새 역사 쓴 관광산업", "subtitle": "뉴데일리 경제 · F-261215-CBD972", "tags": ["관광산업", "방한객"], "factBadges": [{"label": "FACT", "text": "Gmail 브리핑(아침 · SHINSEGAE BRIEF, 2026-12-15)에 수록된 실제 기사입니다. 출처: 뉴데일리 경제 (2026-12-15), 식별자: F-261215-CBD972."}, {"label": "UNCERTAIN", "text": "상세 본문 분석(5W1H·STAR·반론)은 원문 확인 또는 Phase 2 자동 요약 연동 후 확장됩니다."}], "summary3": ["[뉴데일리 경제] [2026 결산] 외국인 관광객 2000만명 시대 … 새 역사 쓴 관광산업", "수집 일자: 2026-12-15 (아침 · SHINSEGAE BRIEF) · 원문 코드 F-261215-CBD972", "카드를 북마크해 두고 핵심 기사 분석 대상으로 승격할 수 있습니다."], "w5h1": {"who": "보도 매체: 뉴데일리 경제", "when": "2026-12-15", "where": "Gmail 브리핑 아카이브", "what": "[2026 결산] 외국인 관광객 2000만명 시대 … 새 역사 쓴 관광산업", "why": "사회·인구 영역의 주요 동향으로 브리핑에 선정됨", "how": "메일 원문 식별자 F-261215-CBD972 기준 수록"}, "star": {"applicable": false, "note": "해당 없음 — 원문 헤드라인 기반 아카이브 항목입니다. 원문 열람 후 STAR 사례로 확장하세요."}, "counterargument": "아카이브 요약 항목이므로 원문 보도 시각과 이해관계자별 반론을 함께 대조하는 것을 권장합니다.", "takeawayPrep": "지원 직무와 연결되는 사회·인구 최신 동향 키워드(\"관광산업\")로 면접 답변 소재를 메모해 두세요.", "takeawayWork": "사회·인구 영역의 변화 신호로 기록하고, 팀의 의사결정·리스크 점검 체크리스트와 연결해 보세요.", "sources": [{"title": "뉴데일리 경제 (2026-12-15) · 메일 아카이브 F-261215-CBD972", "url": ""}], "linkedExprIds": [], "tier": "compressed", "score": 71, "priority": "MEDIUM", "author": "확인 불가 (기사 원문/매체 기준)", "url": "", "sourceDisplay": "뉴데일리 경제 (2026-12-15) · 메일 아카이브 F-261215-CBD972", "receivedDate": "2026-12-15", "categoryTag": "PART19 · 사회·인구", "summary4": ["[뉴데일리 경제] [2026 결산] 외국인 관광객 2000만명 시대 … 새 역사 쓴 관광산업", "수집 일자: 2026-12-15 (아침 · SHINSEGAE BRIEF) · 원문 코드 F-261215-CBD972", "카드를 북마크해 두고 핵심 기사 분석 대상으로 승격할 수 있습니다.", "원문 수신일(2026-12-15) 기준 검증 대기·후속 추적 권장."], "summary2to3": ["[뉴데일리 경제] [2026 결산] 외국인 관광객 2000만명 시대 … 새 역사 쓴 관광산업", "수집 일자: 2026-12-15 (아침 · SHINSEGAE BRIEF) · 원문 코드 F-261215-CBD972", "카드를 북마크해 두고 핵심 기사 분석 대상으로 승격할 수 있습니다."], "stakeholders": ["해당 산업 기업", "소비자·이용자", "규제 당국·연구계"], "coreClaim": "[뉴데일리 경제] [2026 결산] 외국인 관광객 2000만명 시대 … 새 역사 쓴 관광산업", "keyMetrics": ["관광산업", "방한객"], "followUpChecks": ["원문 링크에서 최신 정정 여부 확인", "타 매체 공식 수치 교차 대조"], "sourceLogs": [{"briefingKey": "morning", "briefingLabel": "아침 · SHINSEGAE BRIEF", "codeId": "F-261215-CBD972", "receivedDate": "2026-12-15"}]}, {"id": "a15-l4", "archiveDate": "2026-12-15", "codeId": "LK-261215-CE4C3E", "briefingKey": "lunch", "briefingLabel": "점심 · LUNCH EXPLORE 2.0", "date": "2026-12-15", "category": "과학·교양", "isCore": false, "isCompact": true, "title": "KIST, 광자 양자컴퓨터 상용화 기반 마련했다...국산 '광양자칩' 개발", "subtitle": "전자신문 · LK-261215-CE4C3E", "tags": ["양자컴퓨터", "KIST"], "factBadges": [{"label": "FACT", "text": "Gmail 브리핑(점심 · LUNCH EXPLORE 2.0, 2026-12-15)에 수록된 실제 기사입니다. 출처: 전자신문 (2026-12-15), 식별자: LK-261215-CE4C3E."}, {"label": "UNCERTAIN", "text": "상세 본문 분석(5W1H·STAR·반론)은 원문 확인 또는 Phase 2 자동 요약 연동 후 확장됩니다."}], "summary3": ["[전자신문] KIST, 광자 양자컴퓨터 상용화 기반 마련했다...국산 '광양자칩' 개발", "수집 일자: 2026-12-15 (점심 · LUNCH EXPLORE 2.0) · 원문 코드 LK-261215-CE4C3E", "카드를 북마크해 두고 핵심 기사 분석 대상으로 승격할 수 있습니다."], "w5h1": {"who": "보도 매체: 전자신문", "when": "2026-12-15", "where": "Gmail 브리핑 아카이브", "what": "KIST, 광자 양자컴퓨터 상용화 기반 마련했다...국산 '광양자칩' 개발", "why": "과학·교양 영역의 주요 동향으로 브리핑에 선정됨", "how": "메일 원문 식별자 LK-261215-CE4C3E 기준 수록"}, "star": {"applicable": false, "note": "해당 없음 — 원문 헤드라인 기반 아카이브 항목입니다. 원문 열람 후 STAR 사례로 확장하세요."}, "counterargument": "아카이브 요약 항목이므로 원문 보도 시각과 이해관계자별 반론을 함께 대조하는 것을 권장합니다.", "takeawayPrep": "지원 직무와 연결되는 과학·교양 최신 동향 키워드(\"양자컴퓨터\")로 면접 답변 소재를 메모해 두세요.", "takeawayWork": "과학·교양 영역의 변화 신호로 기록하고, 팀의 의사결정·리스크 점검 체크리스트와 연결해 보세요.", "sources": [{"title": "전자신문 (2026-12-15) · 메일 아카이브 LK-261215-CE4C3E", "url": ""}], "linkedExprIds": [], "tier": "compressed", "score": 71, "priority": "MEDIUM", "author": "확인 불가 (기사 원문/매체 기준)", "url": "", "sourceDisplay": "전자신문 (2026-12-15) · 메일 아카이브 LK-261215-CE4C3E", "receivedDate": "2026-12-15", "categoryTag": "PART19 · 과학·교양", "summary4": ["[전자신문] KIST, 광자 양자컴퓨터 상용화 기반 마련했다...국산 '광양자칩' 개발", "수집 일자: 2026-12-15 (점심 · LUNCH EXPLORE 2.0) · 원문 코드 LK-261215-CE4C3E", "카드를 북마크해 두고 핵심 기사 분석 대상으로 승격할 수 있습니다.", "원문 수신일(2026-12-15) 기준 검증 대기·후속 추적 권장."], "summary2to3": ["[전자신문] KIST, 광자 양자컴퓨터 상용화 기반 마련했다...국산 '광양자칩' 개발", "수집 일자: 2026-12-15 (점심 · LUNCH EXPLORE 2.0) · 원문 코드 LK-261215-CE4C3E", "카드를 북마크해 두고 핵심 기사 분석 대상으로 승격할 수 있습니다."], "stakeholders": ["해당 산업 기업", "소비자·이용자", "규제 당국·연구계"], "coreClaim": "[전자신문] KIST, 광자 양자컴퓨터 상용화 기반 마련했다...국산 '광양자칩' 개발", "keyMetrics": ["양자컴퓨터", "KIST"], "followUpChecks": ["원문 링크에서 최신 정정 여부 확인", "타 매체 공식 수치 교차 대조"], "sourceLogs": [{"briefingKey": "lunch", "briefingLabel": "점심 · LUNCH EXPLORE 2.0", "codeId": "LK-261215-CE4C3E", "receivedDate": "2026-12-15"}]}], "expressionSets": [{"setId": "set-1", "setNumber": 1, "theme": "최고 기록과 사전 대비의 균형", "date": "2026-12-19", "status": "new", "linkedArticleId": "art-1", "linkedArticleLabel": "신세계 강남점 4조 원 돌파", "whyFit": "단일 점포 연매출 4조 원이라는 최고 성과 이면에는 VIP 의존도와 소비 변동성이라는 리스크가 함께 존재합니다. 잘나갈 때일수록 다음 국면의 방어선을 미리 긋는 태도가 오늘의 핵심 리테일 이슈와 정확히 맞닿아 있습니다.", "lesson": "가장 안정적인 시기가 곧 다음 침체를 준비해야 할 가장 안전한 시기입니다.", "dailyExample": "“이번 프로젝트 반응이 좋았지만, 다음 분기 변동성을 고려해 거안사위의 태도로 백업 채널을 미리 열어두려 합니다.”", "items": [{"kind": "한국 사자성어", "title": "居安思危", "reading": "거안사위", "meaning": "편안할 때 위기를 생각하며 미리 대비한다.", "origin": "《춘추좌씨전(春秋左氏傳)》 양공 11년편", "extra": "현대 활용: 기업·조직의 사상 최대 실적 발표나 개인의 커리어 호황기에 리스크 관리를 강조할 때 쓰기 좋습니다."}, {"kind": "중국 成语", "title": "居安思危", "reading": "jū ān sī wēi", "meaning": "평온할 때도 위기의식을 잃지 않고 미리 준비한다.", "origin": "《左传·襄公十一年》 (중국 현지 상용 성어)", "example": "公司业绩创了新高，但团队依然居安思危，提前布局新业务。", "examplePinyin": "gōngsī yèjì chuàng le xīn gāo, dàn tuánduì yīrán jū ān sī wēi, tíqián bùjú xīn yèwù.", "exampleKo": "회사 실적이 사상 최고를 기록했지만, 팀은 여전히 위기를 염두에 두고 신사업을 미리 배치했다.", "footnote": "危(wēi)는 단순한 걱정이 아니라 무너질 위험을 가리키며, 신중한 전략적 대비의 뉘앙스를 담습니다."}, {"kind": "영어 속담/숙어", "title": "Don't rest on your laurels", "reading": "관용 표현 · 과거 성과 안주 경계", "meaning": "과거의 성공에 만족해서 노력을 멈추지 마라.", "origin": "고대 그리스 승리자의 월계관(laurel) 풍습에서 유래", "example": "\"Our school team won last year, so the coach told us not to rest on our laurels.\"", "exampleKo": "작년에 우리 학교 팀이 우승했지만, 코치님은 지난 성과에 안주하지 말라고 하셨다.", "footnote": "면접이나 회고에서 “성과 이후에도 다음 개선을 이어갔다”는 맥락에 자연스럽게 씁니다."}, {"kind": "한국 전통 속담", "title": "호미로 막을 것을 가래로 막는다", "reading": "구전 전통 속담", "meaning": "초기에 작게 손보면 될 일을 미루다 큰 비용과 수고가 들게 된다.", "origin": "구전 (농경 생활에서 유래, 원전 특정 불가)", "extra": "현대 의미: 작은 오류·누수·리스크 신호를 초기에 점검하는 것이 장기적으로 가장 저렴합니다."}, {"kind": "해외 명언", "title": "Success is a lousy teacher. It seduces smart people into thinking they can't lose.", "reading": "빌 게이츠 (Bill Gates)", "meaning": "성공은 형편없는 스승이다. 똑똑한 사람들로 하여금 결코 지지 않을 거라 믿게 만들기 때문이다.", "origin": "《The Road Ahead》 (1995)", "attributionBadge": "검증 완료 · 원저 확인", "attributionNote": "빌 게이츠의 저서 《미래로 가는 길(The Road Ahead, 1995)》에 수록된 공식 문장입니다."}]}, {"setId": "set-2", "setNumber": 2, "theme": "AI 가설 생성과 실험 검증", "date": "2026-12-19", "status": "new", "linkedArticleId": "art-2", "linkedArticleLabel": "Anthropic Claude Conjectures", "whyFit": "270개의 생물학 가설은 출발점일 뿐, 최대 1억 달러의 실험 검증 자금이 투입되어야 비로소 과학적 자산이 됩니다. 그럴듯한 아이디어를 실제 검증으로 완성해야 한다는 맥락과 잘 어울립니다.", "lesson": "가설을 많이 내는 능력보다, 검증 가능한 형태로 엮어내는 힘이 결과를 바꿉니다.", "dailyExample": "“아이디어가 많아도 실행해 보지 않으면 종이 위 계획에 불과하죠. 구슬이 서 말이라도 꿰어야 보배니까 작은 실험부터 돌려보겠습니다.”", "items": [{"kind": "한국 사자성어", "title": "實事求是", "reading": "실사구시", "meaning": "사실에 토대를 두어 진리와 해답을 탐구한다.", "origin": "《한서(漢書)》 하간헌왕전(河間獻王傳)", "extra": "현대 활용: 데이터 기반 의사결정과 가설-검증 사이클을 설명할 때 핵심 가치로 쓰기 좋습니다."}, {"kind": "중국 成语", "title": "纸上谈兵", "reading": "zhǐ shàng tán bīng", "meaning": "종이 위에서 병법을 논한다는 뜻으로, 현실 검증 없는 탁상공론을 이른다.", "origin": "《史记·廉颇蔺相如列传》 조괄(赵括)의 장평대전 고사", "example": "提出再多假设，如果不做实验验证，也只是纸上谈兵。", "examplePinyin": "tíchū zài duō jiǎshè, rúguǒ bù zuò shíyàn yànzhèng, yě zhǐshì zhǐ shàng tán bīng.", "exampleKo": "가설을 아무리 많이 내놓아도 실험으로 검증하지 않으면 탁상공론에 불과하다.", "footnote": "긍정적 태도인 实事求是의 반대편, 즉 실행·검증이 빠진 계획을 날카롭게 꼬집을 때 씁니다."}, {"kind": "영어 속담/숙어", "title": "The proof is in the pudding", "reading": "관용 표현 · 결과 검증 강조", "meaning": "진짜 가치는 직접 해 보고 결과로 확인해야 알 수 있다.", "origin": "영국 속담 \"The proof of the pudding is in the eating\"의 축약형", "example": "\"This robot sounds amazing on paper, but the proof is in the pudding when we test it in class.\"", "exampleKo": "이 로봇은 설명서로는 대단해 보이지만, 교실에서 직접 시험해 봐야 진짜 실력을 안다.", "footnote": "여기서 proof는 수학적 증명이 아니라 시험·검증(test)이라는 옛 의미로 쓰였습니다."}, {"kind": "한국 전통 속담", "title": "구슬이 서 말이라도 꿰어야 보배", "reading": "구전 전통 속담", "meaning": "아무리 좋은 재료와 아이디어도 다듬고 엮어 완성하지 않으면 쓸모가 없다.", "origin": "구전 (정확한 문헌 출전 미상)", "extra": "현대 의미: AI가 쏟아낸 초안·가설·정보를 검증하고 나만의 기준으로 엮어낼 때 비로소 가치가 됩니다."}, {"kind": "해외 명언", "title": "It doesn't matter how beautiful your theory is... If it doesn't agree with experiment, it's wrong.", "reading": "리처드 파인만 (Richard Feynman)", "meaning": "당신의 이론이 아무리 아름답더라도 실험과 맞지 않으면 틀린 것이다.", "origin": "코넬대 강의 《The Character of Physical Law》 (1964)", "attributionBadge": "검증 완료 · 강의 원문 확인", "attributionNote": "물리학자 리처드 파인만의 1964년 코넬대학교 메신저 강연에서 확인되는 문장입니다."}]}, {"setId": "set-3", "setNumber": 3, "theme": "형식 검증과 꾸준한 연마", "date": "2026-12-19", "status": "review", "linkedArticleId": "art-3", "linkedArticleLabel": "Science 2026 AI 수학 혁명", "whyFit": "1,700만 줄 규모의 Lean 형식 검증은 AI 시대의 기술 발전이 결국 정교한 검증 습관 위에 서 있음을 보여줍니다. 빠른 산출물보다 두 번 확인하고 다듬는 태도를 다잡기에 알맞습니다.", "lesson": "탁월함은 한 번의 번뜩임이 아니라, 오류를 잡아내고 다시 다듬는 반복 습관입니다.", "dailyExample": "“최종 제출 전에 근거 수치와 링크를 한 번 더 대조했습니다. 돌다리도 두들겨 보고 건너자는 마음으로 검증 루틴을 고정해 두었습니다.”", "items": [{"kind": "한국 사자성어", "title": "切磋琢磨", "reading": "절차탁마", "meaning": "옥과 뼈를 깎고 갈듯 학문과 역량을 끊임없이 갈고닦는다.", "origin": "《시경(詩經)》 위풍(衛風) 기욱(淇奧)편", "extra": "현대 활용: 취업 준비·직무 역량 개발 과정에서 피드백을 수용하며 완성도를 높이는 태도에 어울립니다."}, {"kind": "중국 成语", "title": "精益求精", "reading": "jīng yì qiú jīng", "meaning": "이미 잘된 것을 더욱 정교하고 완벽하게 다듬는다.", "origin": "주희 《论语集注》에서 정형화된 표현", "example": "工程师们精益求精，把每一行验证代码都检查了一遍。", "examplePinyin": "gōngchéngshīmen jīng yì qiú jīng, bǎ měi yī xíng yànzhèng dàimǎ dōu jiǎnchá le yī biàn.", "exampleKo": "엔지니어들은 완성도를 더 높이기 위해 검증 코드를 한 줄씩 다시 점검했다.", "footnote": "단순 반복이 아니라 기준치를 한 단계 더 끌어올릴 때 사용하는 긍정적 성어입니다."}, {"kind": "영어 속담/숙어", "title": "Measure twice, cut once", "reading": "속담 · 사전 검증 원칙", "meaning": "실행하기 전에 두 번 확인하고, 한 번에 정확하게 처리하라.", "origin": "18세기 스코틀랜드·영국 목공·재단 전통에서 유래", "example": "\"Before you trust the AI's math proof, remember to measure twice, cut once.\"", "exampleKo": "AI의 수학 증명을 믿기 전에 두 번 재고 한 번 자르는 신중함을 잊지 마.", "footnote": "데이터 분석·코딩·문서 발송 등 되돌리기 어려운 작업 앞에서 쓰면 딱 맞습니다."}, {"kind": "한국 전통 속담", "title": "돌다리도 두들겨 보고 건너라", "reading": "구전 전통 속담", "meaning": "확실하고 튼튼해 보이는 일이라도 다시 한 번 확인하고 실행하라.", "origin": "구전 (정확한 문헌 출전 미상)", "extra": "현대 의미: AI가 생성한 자연스러운 문장이나 숫자도 원전과 교차 확인하는 습관이 필수입니다."}, {"kind": "해외 명언", "title": "We are what we repeatedly do. Excellence, then, is not an act, but a habit.", "reading": "윌 듀런트 (Will Durant) · 아리스토텔레스 의역", "meaning": "우리는 반복해서 하는 행동의 결과다. 그러므로 탁월함은 단일한 행동이 아니라 습관이다.", "origin": "《The Story of Philosophy》 (1926)", "attributionBadge": "귀속 정정 · 윌 듀런트 의역", "attributionNote": "흔히 아리스토텔레스 원문으로 알려졌으나, 실제로는 윌 듀런트가 《니코마코스 윤리학》을 요약·의역한 문장입니다."}]}, {"setId": "set-4", "setNumber": 4, "theme": "조직 재편과 차근차근 성장", "date": "2026-12-19", "status": "new", "linkedArticleId": "art-18-eco1", "linkedArticleLabel": "Economist: AI와 기업 경계", "whyFit": "AI 확산으로 기업의 경계와 채용 지형이 흔들릴수록 조급함 대신 기본기를 축적하는 순서가 중요합니다. 휴식기·전환기를 보내는 시점에 호흡을 고르기 좋은 표현 세트입니다.", "lesson": "큰 전환일수록 속도보다 순서가 먼저입니다. 오늘의 작은 루틴이 내일의 경계를 넓힙니다.", "dailyExample": "“환경 변화가 빠를수록 온고지신하며 기본을 먼저 다지고, 새 도구는 순차적으로 내 업무 흐름에 붙이려 합니다.”", "items": [{"kind": "한국 사자성어", "title": "溫故知新", "reading": "온고지신", "meaning": "옛것을 익혀 그것을 통해 새로운 앎에 이른다.", "origin": "《논어(論語)》 위정(爲政)편", "extra": "현대 활용: 기존 경험과 기본기를 정리해 신기술(AI)과 결합하는 커리어 전환 스토리에 적합합니다."}, {"kind": "중국 成语", "title": "循序渐进", "reading": "xún xù jiàn jìn", "meaning": "정해진 순서를 따라 차근차근 앞으로 나아간다.", "origin": "주희 《读书之要》 (학습 원칙으로 널리 정착)", "example": "学习新工具要循序渐进，不能只追求速度而忽略基础。", "examplePinyin": "xuéxí xīn gōngjù yào xún xù jiàn jìn, bùnéng zhǐ zhuīqiú sùdù ér hūlüè jīchǔ.", "exampleKo": "새 도구를 배울 때는 속도만 쫓아 기초를 놓치지 말고 차근차근 익혀야 한다.", "footnote": "단기간 벼락치기보다 지속 가능한 루틴으로 성장할 때 즐겨 쓰는 표현입니다."}, {"kind": "영어 속담/숙어", "title": "Rome wasn't built in a day", "reading": "속담 · 장기 축적 강조", "meaning": "크고 가치 있는 일은 하루아침에 이루어지지 않는다.", "origin": "12세기 프랑스 시구에서 유래해 영어권에 정착", "example": "\"Learning to code takes patience, because Rome wasn't built in a day.\"", "exampleKo": "코딩을 배우려면 인내심이 필요해. 로마는 하루아침에 지어지지 않았으니까.", "footnote": "새로운 습관이나 포트폴리오를 쌓으며 스스로를 다독일 때 자연스럽게 쓸 수 있습니다."}, {"kind": "한국 전통 속담", "title": "천 리 길도 한 걸음부터", "reading": "구전 속담 (노자 64장 계통)", "meaning": "아무리 멀고 큰 목표도 눈앞의 첫 걸음에서 시작된다.", "origin": "구전 및 《노자》 64장 “千里之行, 始於足下”와 통함", "extra": "현대 의미: 45분 완독이 부담스러운 날엔 핵심 20분 체크리스트 1개부터 시작하면 됩니다."}, {"kind": "해외 명언", "title": "Plans are nothing; planning is everything.", "reading": "드와이트 D. 아이젠하워 (Dwight D. Eisenhower)", "meaning": "계획서 자체는 무력할지 모르지만, 계획을 세우는 과정이 전부다.", "origin": "1957년 11월 14일 국방 방어 콘퍼런스 연설", "attributionBadge": "검증 완료 · 공식 연설 기록", "attributionNote": "아이젠하워 전 대통령이 군 복무 시절 겪은 교훈으로 1957년 공식 연설에서 인용한 문장입니다."}]}, {"setId": "set-5", "setNumber": 5, "theme": "보안·신뢰와 AI 안전장치", "date": "2026-12-19", "status": "new", "linkedArticleId": "a19-m4", "linkedArticleLabel": "FAA AI 안전성 내부고발 · 유통 보안", "whyFit": "항공 안전 AI 내부고발과 유통사 개인정보 유출·양자암호 전환 이슈는 신뢰가 무너지기 전 사전 방어가 얼마나 중요한지 보여줍니다. 안전망과 백업의 가치를 상기하는 세트입니다.", "lesson": "신뢰는 사고가 터진 뒤에 고치는 비용보다, 미리 지켜내는 비용이 훨씬 적게 듭니다.", "dailyExample": "“API 키를 코드에 직접 넣지 않고 Script Properties로 분리해 둔 것처럼, 유비무환의 마음으로 보안 기본기를 챙깁니다.”", "items": [{"kind": "한국 사자성어", "title": "有備無患", "reading": "유비무환", "meaning": "미리 준비가 되어 있으면 근심할 일이 없다.", "origin": "《서경(書經)》 열명(說命)편", "extra": "현대 활용: 보안 점검, 데이터 백업, 면접 예상 질문 준비 등 사전 대비 태도를 표현할 때 적합합니다."}, {"kind": "중국 成语", "title": "未雨绸缪", "reading": "wèi yǔ chóu móu", "meaning": "비가 오기 전에 미리 집(둥지)을 손보아 둔다는 뜻으로, 선제적 대비를 이른다.", "origin": "《诗经·豳风·鸱鸮》", "example": "面对网络安全风险，企业必须未雨绸缪，提前加固系统。", "examplePinyin": "miànduì wǎngluò ānquán fēngxiǎn, qǐyè bìxū wèi yǔ chóu móu, tíqián jiāgù xìtǒng.", "exampleKo": "사이버 보안 위험 앞에서 기업은 비가 오기 전에 시스템을 미리 보강해야 한다.", "footnote": "새가 비가 내리기 전에 뽕나무 껍질로 둥지를 엮는 모습에서 유래한 문학적이고 세련된 성어입니다."}, {"kind": "영어 속담/숙어", "title": "Better safe than sorry", "reading": "속담 · 안전 우선", "meaning": "나중에 후회하는 것보다 미리 조심하는 편이 낫다.", "origin": "19세기 영어권에서 정착한 일상 속담", "example": "\"I backed up my science slides before presenting—better safe than sorry!\"", "exampleKo": "발표 전에 과학 발표 자료를 백업해 뒀어. 후회하는 것보다 조심하는 게 낫잖아!", "footnote": "보안·백업·사전 확인을 가볍고 설득력 있게 권할 때 가장 자주 쓰입니다."}, {"kind": "한국 전통 속담", "title": "소 잃고 외양간 고친다", "reading": "구전 전통 속담", "meaning": "일이 잘못된 뒤에야 뒤늦게 대비책을 세우는 어리석음을 경계한다.", "origin": "구전 (농경 생활에서 유래, 문헌 특정 불가)", "extra": "현대 의미: 개인정보 유출이나 시스템 장애처럼 신뢰가 깎인 뒤에는 복구 비용이 기하급수적으로 커집니다."}, {"kind": "해외 명언", "title": "Trust takes years to build, seconds to break, and forever to repair.", "reading": "작자 미상 (유통 격언)", "meaning": "신뢰를 쌓는 데는 수년이 걸리지만, 무너지는 데는 몇 초, 복구하는 데는 영원이 걸린다.", "origin": "1차 원전 미확인 (현대 경영·커뮤니케이션 격언)", "attributionBadge": "귀속 미확인 · 원전 주의", "attributionNote": "흔히 워런 버핏의 말로 인용되지만 1차 공식 출처가 확인되지 않으므로 특정인에게 단정 귀속하지 않습니다."}]}], "opinions": [{"id": "op-1", "date": "2026-12-14", "author": "David Autor (MIT 경제학 교수)", "source": "Tufts Now", "title": "How AI Could Create Jobs and Raise Incomes", "url": "https://now.tufts.edu/2026/12/14/how-ai-could-create-jobs-and-raise-incomes", "coreClaim": "AI는 기존 업무를 대체하는 동시에, 이전에는 전문성이 부족해 접근하지 못했던 고부가가치 과업을 더 많은 사람이 수행하도록 도우며 새로운 일자리와 소득을 만들 수 있다.", "grounds": "과거 기술 전환(예: 의료·엔지니어링·제조) 사례와 노동경제학의 과업(Task) 기반 분석 틀을 인용.", "takeaway": "취업 준비 관점에서 AI와 경쟁하기보다 AI를 지렛대 삼아 판단·검증·조율 영역으로 역할을 넓히는 전략이 유리하다.", "counterargument": "신규 일자리 창출 속도보다 기존 직무 대체 속도가 더 빠르거나, 재교육 비용이 개인에게 전가될 위험이 존재한다.", "evidenceStrength": "중상 (학계 전문가 강연·인터뷰 기반 이론적 해석)", "applicability": "높음 (직무 선택·포트폴리오·면접 답변 설계에 직접 활용 가능)", "easyEn": "AI can take away some old jobs, but it can also help more workers do smarter tasks and earn better pay—if we train people well.", "koTrans": "AI는 오래된 일자리를 일부 없앨 수도 있지만, 우리가 사람들을 잘 교육한다면 더 많은 노동자가 더 수준 높은 일을 하며 더 나은 소득을 얻게 도울 수도 있다."}, {"id": "op-2", "date": "2026-12-18", "author": "Varsha Bansal", "source": "The Guardian", "title": "Doctors fear AI could hurt patients, but they're still training it", "url": "https://www.theguardian.com/technology/2026/dec/18/doctors-training-ai", "coreClaim": "의료 AI의 안전성과 환자 피해를 우려하면서도, 많은 의사들이 보상·업무 구조·부채 등 현실적 이유로 AI 데이터 학습(라벨링·평가) 작업에 계속 참여하고 있다.", "grounds": "실제 의료 AI 학습 업무에 참여한 의사들의 증언과 현장 인터뷰 보도.", "takeaway": "기술의 신뢰성은 알고리즘 성능만이 아니라, 그 기술을 만들고 검수하는 인간의 유인 구조와 근무 환경에 좌우된다.", "counterargument": "현직 전문의가 학습에 직접 참여하면 오히려 의료 AI의 오류를 초기에 줄이는 긍정적 효과가 있다는 반론도 가능하다.", "evidenceStrength": "중상 (탐사·현장 인터뷰 기반 저널리즘 보도)", "applicability": "높음 (AI 윤리·검수 품질·전문직 노동 변화 사례로 면접 인용 가능)", "easyEn": "Many doctors worry that AI could make mistakes with patients, yet they still help teach AI because they need the extra work and pay.", "koTrans": "많은 의사가 AI가 환자에게 실수를 일으킬 수 있다고 걱정하지만, 추가 일거리와 보수가 필요하기 때문에 여전히 AI를 가르치는 일에 참여하고 있다."}, {"id": "op-3", "date": "2026-12-13", "author": "The Economist / YouGov Poll", "source": "YouGov (조사: 12/4~7, 미국 성인 n=1,574)", "title": "Americans are using AI more often — and are more negative about its effects on society", "url": "https://yougov.com/en-us/articles/56157-americans-are-using-ai-more-often-and-are-more-negative-about-its-effects-on-society", "coreClaim": "미국인의 AI 일상 사용 빈도는 2023년 이후 두 배로 늘었지만, AI가 사회에 미칠 영향에 대한 우려(통제 불능 우려 54%, 매일 사용자 중 일자리 감소 전망 47% vs 증가 16%)는 오히려 더 부정적으로 변했다.", "grounds": "2026년 12월 4~7일 실시한 미국 성인 1,574명 대상 여론조사 수치.", "takeaway": "기술 채택률과 사회적 신뢰는 같은 방향으로 움직이지 않는다. 실제 사용 경험이 늘수록 검증·안전장치 요구도 커진다.", "counterargument": "특정 시점의 미국 여론조사 결과이므로 한국이나 타 연령층의 인식과 단순 동일시하기는 어렵다.", "evidenceStrength": "상 (표본 n=1,574 공개 여론조사 데이터)", "applicability": "높음 (AI 서비스 기획·신뢰 설계·시장 인식 분석의 근거 수치)", "easyEn": "More Americans use AI every day than before, but over half worry it could get out of control or take away jobs.", "koTrans": "이전보다 더 많은 미국인이 매일 AI를 쓰고 있지만, 절반 이상은 AI가 통제 불능이 되거나 일자리를 빼앗을 수 있다고 걱정한다."}], "historyCases": [{"id": "his-1", "title": "백화점 랜드마크화: 파리 봉마르셰 → 이세탄 신주쿠 → 신세계 강남점 4조 원", "era": "19세기 후반 ~ 2026년", "linkedArticleId": "art-1", "background": "19세기 파리에서 탄생한 백화점은 정찰제·자유 관람·도시 관광지라는 새로운 소비 문법을 열었다. 온라인 쇼핑이 일상이 된 21세기에는 단순 상품 판매보다 \"반드시 방문해야 할 목적지(Destination)\"로서의 상징성이 생존 조건이 되었다.", "events": ["1852년 파리 봉마르셰 개점으로 근대 백화점 모델 정착", "일본 이세탄 신주쿠점의 럭셔리·문화 큐레이션 결합", "2026년 12월 신세계 강남점 국내 단일 점포 최초 연매출 4조 원 돌파"], "actors": "아리스티드 부시코(봉마르셰 창업자), 글로벌 럭셔리 하우스, 신세계백화점, VIP 및 비서울권 고객", "causal": "[사실·인과] 온라인 전환으로 오프라인 매장 전체가 위축될수록, 초고액 럭셔리·팝업 경험이 집중된 1등 점포로 수요가 쏠리는 현상이 강화됨.", "inferred": "[추론] 향후 중소형 점포의 역할 축소와 지역 양극화가 더 뚜렷해질 가능성이 있음.", "similarity": "과거와 현재 모두 \"물건이 아니라 신뢰와 경험(구경하는 즐거움)\"이 사람을 공간으로 부른다.", "difference": "과거는 지역 상권 독점이 중심이었다면, 현재는 비서울권(50.1%)·글로벌 방문객과 SNS 화제성(팝업 신규 20%+)이 결합된다.", "futureImpact": "오프라인 공간은 재고 창고에서 \"브랜드 경험·VIP 관계·팝업 실험실\"로 재편될 전망이다.", "balance": "성공: 단일 점포 매출 신기록과 글로벌 위상 확보 / 한계·리스크: 경기 둔화 시 VIP 집중도 변동성과 중소 점포 양극화."}, {"id": "his-2", "title": "기계적 검증의 계보: 유클리드 공리계 → 러셀·괴델 → Lean 형식 검증", "era": "고대 그리스 ~ 2026년", "linkedArticleId": "art-3", "background": "수학은 오랫동안 인간의 논리적 직관과 동료 심사로 진위를 가려왔다. 하지만 증명이 지나치게 길고 복잡해지거나 AI가 대량의 증명을 생성하게 되면서, 컴퓨터가 단계별로 검증하는 형식 증명 언어(Lean 등)가 핵심 도구로 부상했다.", "events": ["고대 그리스 유클리드 《원론》 공리·연역 체계 확립", "20세기 초 힐베르트 프로그램과 괴델의 불완전성 정리", "2026년 Science 선정 AI 수학 혁명 및 1,700만 줄 Lean 형식 검증"], "actors": "유클리드, 쿠르트 괴델, Lean 오픈소스 커뮤니티, 현대 AI 연구진", "causal": "[사실·인과] 생성되는 증명의 속도와 길이가 인간 검토 한계를 넘어서면서 형식 검증 수요가 급증함.", "inferred": "[추론] 소프트웨어·법률·금융 검증 분야로도 형식 검증 접근이 점차 확산될 수 있음.", "similarity": "모호한 주장을 단계별 규칙으로 쪼개어 누구든 다시 확인할 수 있게 만들려는 목표는 같다.", "difference": "과거는 인간이 처음부터 끝까지 검수했지만, 현재는 AI가 초안을 만들고 기계 검증기가 논리 오류를 걸러낸다.", "futureImpact": "인간의 가치는 단순 계산보다 \"올바른 문제 정의와 전제(공리) 선택\"으로 이동한다.", "balance": "성공: 복잡한 난제의 검증 신뢰도 향상 / 한계·리스크: 잘못 설정된 전제는 형식 검증도 잡아내지 못함."}, {"id": "his-3", "title": "기술 혁명과 일자리 재편: 방직기·컴퓨터 → AI 에이전트", "era": "18세기 후반 ~ 2026년", "linkedArticleId": "art-18-eco1", "background": "큰 기술 변화가 올 때마다 \"인간 일자리가 사라질 것인가\"라는 질문이 반복됐다. 단기적으로는 기존 숙련이 흔들리는 마찰이 발생하지만, 장기적으로는 어떤 제도와 재교육을 갖추느냐에 따라 소득 분배가 크게 달라졌다.", "events": ["18~19세기 산업혁명과 러다이트 운동", "20세기 말 개인용 컴퓨터·스프레드시트 보급", "2026년 AI 에이전트 확산·고용 한파 보도 및 David Autor의 과업 재설계 분석"], "actors": "제조·사무 노동자, 기업 경영진, 정책 당국, David Autor 등 노동경제학자", "causal": "[사실·인과] 반복 처리 비용이 급감하면 기업의 조직 경계와 채용 구조가 재편된다.", "inferred": "[추론] AI가 만든 효율이 노동자 소득으로 이어질지는 교육·노사·규제 설계에 달려 있음.", "similarity": "사용 빈도가 늘수록 기대와 함께 통제 불능·실직 우려도 동시에 커진다(Economist/YouGov 조사).", "difference": "과거 자동화가 주로 육체·정형 계산에 집중됐다면, AI는 언어·가설·의사결정 보조까지 파고든다.", "futureImpact": "단순 실행자보다 문제를 구조화하고 최종 책임을 지는 역량의 중요성이 커진다.", "balance": "성공: 생산성 및 접근성 확대 / 한계·리스크: 전환기 신규채용 위축 및 숙련 격차 확대."}, {"id": "his-4", "title": "암호와 신뢰의 방어선: 고전 암호 → 공개키 → 양자내성 보안", "era": "고대 ~ 2026년", "linkedArticleId": "a19-m4", "background": "정보를 지키는 기술과 이를 뚫는 기술은 늘 쫓고 쫓기는 관계였다. 디지털 결제·플랫폼이 일상이 된 지금, 유출 사고와 AI 기반 사기·양자 위협이 겹치며 사전 방어가 핵심 경쟁력이 됐다.", "events": ["고전 치환 암호와 2차 세계대전 에니그마 해독", "현대 인터넷 공개키 암호(RSA 등) 정착", "2026년 블록체인 양자내성 키 전환 시도 및 국내외 유통 보안 사고 부각"], "actors": "보안 연구자, 플랫폼·유통 기업, 금융 인프라, 일반 이용자", "causal": "[사실·인과] 공격 자동화 비용이 낮아지면서 기존 단일 방어선만으로는 유출·사기를 막기 어려워짐.", "inferred": "[추론] 개인정보·인증 관리 수준 자체가 브랜드 신뢰와 직결되는 시대가 됨.", "similarity": "비밀을 지키는 쪽보다 먼저 약점을 찾아 막는 예방(유비무환)이 훨씬 저렴하다.", "difference": "과거에는 국가·군사 중심이었으나 현재는 일상 쇼핑·의료·개인 데이터 전체가 대상이다.", "futureImpact": "보안 기본기(비밀값 분리·백업·양자내성 준비)가 선택이 아닌 필수 인프라가 된다.", "balance": "성공: 선제적 키 레지스트리·암호 전환 착수 / 한계·리스크: 사고 발생 후 뒤늦은 수습 비용 급증."}], "knowledgeDomains": [{"id": "dom-retail", "name": "PART19 · 리테일·비즈니스", "level": 3, "target": 7, "quizPrompt": "신세계 강남점 4조 원 사례에서 핵심 고객(VIP)과 신규 고객(팝업) 전략을 한 문장으로 설명해 보세요."}, {"id": "dom-ai", "name": "PART19 · AI·과학·검증", "level": 3, "target": 7, "quizPrompt": "AI가 가설과 증명을 빠르게 만드는 시대에 왜 실험 검증과 Lean 형식 검증이 더 중요해졌는지 설명해 보세요."}, {"id": "dom-macro", "name": "PART19 · 거시·경제·금융", "level": 2, "target": 7, "quizPrompt": "기업 실적 개선과 신규 채용 둔화가 동시에 나타날 수 있는 이유를 1~2문장으로 정리해 보세요."}, {"id": "dom-sec", "name": "PART19 · 보안·신뢰·윤리", "level": 2, "target": 7, "quizPrompt": "공개 정적 호스팅(GitHub Pages)과 Apps Script Script Properties를 분리해야 하는 이유를 설명해 보세요."}, {"id": "dom-ind", "name": "PART19 · 산업·반도체·에너지", "level": 2, "target": 7, "quizPrompt": "AI 데이터센터 확대가 지역 산단·전력망·ESS 수요와 어떻게 이어지는지 한 문장으로 적어 보세요."}, {"id": "dom-global", "name": "PART19 · 국제·안보·무역", "level": 1, "target": 7, "quizPrompt": "EU·인도 FTA나 미중 관세 갈등이 한국 수출·물류(부산항 등)에 미치는 영향을 요약해 보세요."}, {"id": "dom-edu", "name": "PART19 · 사회·인구·교육", "level": 1, "target": 7, "quizPrompt": "AI 부정행위 논란 이후 구술·서술형 평가가 다시 주목받는 이유를 적어 보세요."}], "srsCards": [{"id": "srs-1", "question": "신세계백화점 강남점(1~11월)에서 VIP 매출 비중과 비서울권 고객 비중은 각각 약 몇 %였나요?", "answer": "VIP 매출 비중 52%, 비서울권 고객 비중 50.1% (팝업 신규 고객 전년 동기 대비 20%+ 증가).", "intervalIndex": 0, "intervalDays": 1, "dueDate": "2026-12-19", "lastRating": "미복습"}, {"id": "srs-2", "question": "Anthropic의 \"Claude Conjectures\"는 몇 건의 생물학 가설을 공개했고, 검증 보조금은 최대 얼마인가요?", "answer": "공공 유전체 데이터 기반 270건의 가설 공개, 최대 1억 달러(과제당 현금 $120K + Claude 크레딧 $100K) 지원.", "intervalIndex": 0, "intervalDays": 1, "dueDate": "2026-12-19", "lastRating": "미복습"}, {"id": "srs-3", "question": "흔히 아리스토텔레스의 말로 알려진 \"We are what we repeatedly do...\"는 실제로 누구의 저작에서 유래했나요?", "answer": "윌 듀런트(Will Durant)가 1926년 《철학 이야기(The Story of Philosophy)》에서 아리스토텔레스의 《니코마코스 윤리학》을 요약·의역한 문장입니다.", "intervalIndex": 1, "intervalDays": 3, "dueDate": "2026-12-19", "lastRating": "미복습"}, {"id": "srs-4", "question": "중국 성어 纸上谈兵(zhǐ shàng tán bīng)의 뜻과, 오늘 기사와 연결되는 핵심 교훈은 무엇인가요?", "answer": "종이 위에서 병법을 논한다는 뜻(탁상공론). AI 가설을 아무리 많이 생성해도 실험·검증이 없으면 실제 가치가 되지 않는다는 교훈입니다.", "intervalIndex": 0, "intervalDays": 1, "dueDate": "2026-12-19", "lastRating": "미복습"}, {"id": "srs-5", "question": "The Economist / YouGov(2026-12-13) 조사에서 AI가 통제 불능이 될 수 있다고 우려한 미국 성인 비율은 몇 %인가요?", "answer": "54% (매일 AI를 사용하는 응답자 중 일자리 감소 전망 47% vs 증가 전망 16%).", "intervalIndex": 0, "intervalDays": 1, "dueDate": "2026-12-19", "lastRating": "미복습"}], "knowledgeLinks": [{"id": "link-seed-1", "articleId": "art-1", "articleTitle": "신세계백화점 강남점, 국내 단일 점포 최초 연매출 4조 원 돌파", "knowledgeB": "거안사위(居安思危) · 기존 핵심 기반과 신규 실험의 분리 운영 원칙", "insightC": "성숙 시장에서도 핵심 고객군(VIP 52%) 방어와 저비용 실험 채널(팝업 20%+)을 병행하면 성장 상한을 넘을 수 있다.", "tags": ["리테일전략", "양손잡이", "거안사위"], "createdAt": "2026-12-19"}, {"id": "link-seed-2", "articleId": "art-2", "articleTitle": "Anthropic, AI 생물학 가설 카탈로그 \"Claude Conjectures\" 공개", "knowledgeB": "구슬이 서 말이라도 꿰어야 보배 · 리처드 파인만 \"실험과 맞지 않으면 틀리다\"", "insightC": "AI가 가설을 싸게 쏟아내는 시대일수록 희소한 가치는 아이디어의 양이 아니라 직접 검증할 작은 실험 설계와 실행력이다.", "tags": ["AI검증", "가설실험", "포트폴리오"], "createdAt": "2026-12-19"}, {"id": "link-seed-3", "articleId": "art-3", "articleTitle": "Science지, 2026년 올해의 과학 돌파구로 \"AI의 수학 혁명\" 선정", "knowledgeB": "Measure twice, cut once · 윌 듀런트 \"탁월함은 행동이 아니라 습관이다\"", "insightC": "1,700만 줄 규모의 Lean 형식 검증처럼, 속도가 높아질수록 오류가 통과하지 못하게 막는 체크리스트(QA) 습관이 경쟁력이 된다.", "tags": ["형식검증", "QA습관", "AI수학"], "createdAt": "2026-12-19"}], "checklist": [{"id": "c1", "label": "오늘 날짜(12/19) 핵심 3기사 4줄 요약 & 사실/의견 구분 확인", "core": true}, {"id": "c2", "label": "기사 1건으로 A→B→C 지식 연결 메모 1개 남기기", "core": true}, {"id": "c3", "label": "복습·퀴즈 탭에서 오늘의 간격 반복 카드 1장 회상 테스트", "core": true}, {"id": "c4", "label": "OPINION 3선 중 1편 쉬운 영어 버전 소리 내어 읽기", "core": false}, {"id": "c5", "label": "사자성어·표현 5세트 중 1세트 복습 표시하기", "core": false}, {"id": "c6", "label": "My_Growth_OS v3.2 맞춤 Obsidian 마크다운 내보내기 점검", "core": false}]};

  /* ---------- Utilities ---------- */
  function esc(v) {
    return String(v == null ? '' : v)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  }

  function showToast(msg) {
    const el = document.getElementById('toast');
    if (!el) return;
    el.textContent = msg;
    el.classList.add('show');
    clearTimeout(showToast._t);
    showToast._t = setTimeout(() => el.classList.remove('show'), 2400);
  }

  function copyText(text, okMsg) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(() => showToast(okMsg || '복사되었습니다.')).catch(() => fallbackCopy(text, okMsg));
    } else {
      fallbackCopy(text, okMsg);
    }
  }

  function fallbackCopy(text, okMsg) {
    const ta = document.createElement('textarea');
    ta.value = text; ta.style.position = 'fixed'; ta.style.opacity = '0';
    document.body.appendChild(ta); ta.select();
    try { document.execCommand('copy'); showToast(okMsg || '복사되었습니다.'); }
    catch (e) { showToast('복사에 실패했습니다.'); }
    document.body.removeChild(ta);
  }

  function downloadFile(filename, content, mime) {
    const blob = new Blob([content], { type: mime });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url; a.download = filename;
    document.body.appendChild(a); a.click(); document.body.removeChild(a);
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    showToast(filename + ' 다운로드 완료');
  }

  function safeFilename(str) {
    return String(str || 'note').replace(/[\\/:*?"<>|]/g, '_').slice(0, 48).trim();
  }

  function addDays(dateStr, days) {
    const d = new Date(dateStr + 'T00:00:00+09:00');
    d.setDate(d.getDate() + days);
    return d.toISOString().slice(0, 10);
  }

  function normalizeUrl(rawUrl) {
    if (!rawUrl) return '';
    return rawUrl.trim().replace(/^https?:\/\/(www\.)?/i, '').replace(/#.*$/, '').replace(/\/+$/, '').toLowerCase();
  }

  /* ---------- State ---------- */
  function createDefaultState() {
    const domainLevels = {};
    SEED_DATA.knowledgeDomains.forEach(d => { domainLevels[d.id] = { level: d.level, note: '' }; });
    return {
      activeTab: 'home',
      pace: CFG.DEFAULT_PACE || 'core',
      mode: CFG.DEFAULT_MODE || 'prep',
      selectedDate: CFG.DEFAULT_DATE || '2026-12-19',
      selectedArticleId: 'art-1',
      reportPeriod: 'weekly',
      dataSourceStatus: 'snapshot',
      dataSourceNote: '초기화 중...',
      readIds: {},
      savedArticleIds: { 'art-1': true, 'art-2': true },
      savedExprSetIds: { 'set-1': true },
      exprReviewStatus: { 'set-1': 'new', 'set-2': 'new', 'set-3': 'review', 'set-4': 'new', 'set-5': 'new' },
      checklistDone: {},
      filters: { search: '', source: 'all', category: 'all', tier: 'all', priority: 'all', status: 'all' },
      activeExprSet: 'all',
      instaSourceType: 'article',
      instaSourceId: 'art-1',
      knowledgeLinks: JSON.parse(JSON.stringify(SEED_DATA.knowledgeLinks)),
      editingLinkId: null,
      domainLevels: domainLevels,
      srsCards: JSON.parse(JSON.stringify(SEED_DATA.srsCards)),
      srsRevealed: {},
      exportTargetArtId: 'art-1',
      // Phase 3 state (all localStorage-persisted)
      debateSessions: [
        {
          id: 'deb-seed-1',
          topic: '신세계 강남점 연매출 4조 원 성과는 온라인 중심 시대에도 지속 가능할까?',
          articleId: 'art-1',
          createdAt: '2026-12-19',
          steps: {
            0: '초고소득 VIP와 목적지(팝업·공간) 전략 덕분에 단기 방어력은 높지만, 비서울권·VIP 집중도가 높은 만큼 경기 둔화 시 변동성 대비가 필수다.',
            1: '오프라인 백화점의 경쟁력은 단순 상품 가격이 아니라 대체 불가능한 경험·희소성에 있다.'
          },
          coachLog: []
        }
      ],
      activeDebateId: 'deb-seed-1',
      activeDebateStep: 0,
      fusionLogs: [],
      activeThinkingId: 'tm-1',
      thinkingLogs: {},
      thinkingRevealed: {},
      expressTargetArtId: 'art-1',
      expressLogs: {},
      expressRevealed: {},
      langStudied: {},
      activeGrowthTopicId: 'gr-1',
      growthLogs: [],
      contextGoal: '취업 준비(쉬었음 청년 전환기) — 실무 감각 회복, 논리적 말하기·글쓰기, AI 활용 생산성 강화',
      contextPrefTone: '결론 먼저, 과장 없이 [사실]/[해석]/[추론] 구분, 실생활·면접 적용 예시 포함',
      graphFilter: 'all',
      graphSelectedId: ''
    };
  }

  function loadState() {
    const def = createDefaultState();
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return def;
      const p = JSON.parse(raw);
      const merged = Object.assign(def, p, {
        filters: Object.assign(def.filters, p.filters || {}),
        domainLevels: Object.assign(def.domainLevels, p.domainLevels || {}),
        thinkingLogs: Object.assign({}, def.thinkingLogs, p.thinkingLogs || {}),
        thinkingRevealed: Object.assign({}, def.thinkingRevealed, p.thinkingRevealed || {}),
        expressLogs: Object.assign({}, def.expressLogs, p.expressLogs || {}),
        expressRevealed: Object.assign({}, def.expressRevealed, p.expressRevealed || {}),
        langStudied: Object.assign({}, def.langStudied, p.langStudied || {})
      });
      // Always re-evaluate runtime config URL & status on page load
      merged.dataSourceStatus = 'snapshot';
      merged.dataSourceNote = '초기화 중...';
      return merged;
    } catch (e) {
      return def;
    }
  }

  function saveState() {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); } catch (e) {}
  }

  let data = JSON.parse(JSON.stringify(SEED_DATA));
  let state = loadState();

  function getDayInfo(dateStr) {
    return data.archiveDays.find(d => d.date === dateStr) || data.archiveDays[0];
  }
  function getArticle(id) {
    return data.articles.find(a => a.id === id) || data.articles[0];
  }
  function countBy(arr, fn) {
    const m = {}; arr.forEach(x => { const k = fn(x); m[k] = (m[k] || 0) + 1; }); return m;
  }

  /* ---------- Exact My_Growth_OS v3.2 Obsidian Builders ---------- */
  function buildObsidianArticleNote(a) {
    // Matches 04_Insights/ + 99_Templates/TPL_05_기사브리핑.md verbatim!
    const date = a.archiveDate || a.date || '2026-12-19';
    const src = (a.sourceDisplay || '출처 미기재').replace(/\n/g, ' ');
    const facts = (a.factBadges || []).filter(b => b.label === 'FACT').map(b => `- ${b.text}`).join('\n') || `- ${a.title} (출처: ${src})`;
    const why = (a.w5h1 && a.w5h1.why) || '추가 확인 필요';
    const links = state.knowledgeLinks.filter(l => l.articleId === a.id).map(l => `[[${l.knowledgeB}]]`).join(', ') || '[[00_평생성장시스템_MOC]]';
    return [
      '---',
      `date: ${date}`,
      'tags: [뉴스, 인사이트]',
      `article_id: ${a.codeId || a.id}`,
      `source: "${src}"`,
      '---',
      '',
      `# 📰 ${date} ${a.title}`,
      '',
      '## 1. [확인된 사실] (주체 · 시점 · 검증된 수치 / 따옴표 의견 제외)',
      facts,
      '',
      '## 2. [원인 & 과거 비교]',
      `- **직접 원인 + 구조적 배경:** ${why}`,
      '- **과거 유사 사례와 달라진 점:** 역사·맥락 탭(나비효과 DB)과 함께 비교 검토 권장',
      '',
      '## 3. [이해관계자 & 균형 시각]',
      `- **찬성 / 수혜 측:** ${(a.stakeholders || []).slice(0, 2).join(', ') || '추가 확인 필요'}`,
      `- **반대 / 리스크 측:** ${a.counterargument || '추가 확인 필요'}`,
      '',
      '## 4. [해석·전망 & 소크라테스 Why 3회]',
      `- **목표 산업·기업(신세계 등)에 미칠 영향:** ${state.mode === 'prep' ? a.takeawayPrep : a.takeawayWork}`,
      `- **기존 옵시디언 개념 연결:** ${links}, [[원리02_학습과_사고력엔진]]`,
      `- **나의 한 줄 의견 (보통명사·짧은 문장):** ${(a.summary4 && a.summary4[0]) || a.title}`,
      '',
      '## 5. [영어 3문장 요약 & 출력]',
      `1. Source: ${src} (${a.url || 'archive'})`,
      '2. Core event: ' + a.title,
      '3. Key takeaway: Verify the facts first, then connect them to a small real-world test.'
    ].join('\n');
  }

  function buildObsidianInsightNote(link) {
    // Matches 04_Insights/ + 99_Templates/TPL_06_인사이트_이종병렬.md verbatim!
    return [
      '---',
      `date: ${link.createdAt || '2026-12-19'}`,
      'tags: [인사이트, 다빈치, 정신모형]',
      '---',
      '',
      `# 💡 ${link.knowledgeB}`,
      '',
      '## 1. 관찰한 현상 (오늘 눈에 걸린 것)',
      `- [[${link.articleTitle}]]`,
      '',
      '## 2. 풀리지 않은 질문 (Why 3번 파고들기)',
      '- Why 1: 이 현상이 지금 유독 도드라지는 이유는 무엇인가?',
      '- Why 2: 내가 이미 아는 개념과 겹치는 구조는 무엇인가?',
      '- Why 3: 내 취업 준비·실무 선택에서 어떤 행동으로 바꿔야 하는가?',
      '',
      '## 3. 이종 병렬 충돌 연결 (서로 다른 분야 2개)',
      `- **분야 A:** ${link.articleTitle}`,
      `- **분야 B:** ${link.knowledgeB}`,
      `- **둘 사이에 공통으로 작동하는 보편 원리:** ${link.insightC}`,
      '',
      '## 4. 한 줄 원칙 (프로의 언어 · 40자 이내)',
      `> ${link.insightC.slice(0, 40)}`,
      '',
      `- **연결 링크:** [[${link.articleTitle}]], [[00_평생성장시스템_MOC]]`
    ].join('\n');
  }

  function buildObsidianDailyNote(dateStr) {
    // Matches 05_Daily/YYYY-MM-DD.md + TPL_01_일일체크리스트.md verbatim!
    const dayArts = data.articles.filter(a => a.archiveDate === dateStr).slice(0, 3);
    return [
      '---',
      `date: ${dateStr}`,
      'tags: [daily, 루틴]',
      'mode: 기본',
      'pages_total: 0',
      '---',
      '',
      `# 📅 ${dateStr} (모드: ${state.pace === 'core' ? '최소' : '기본'})`,
      '',
      '> 관제탑: [[01_하루루틴_05시_OS]] | [[00_성장시스템_공간지도.canvas]] | [[00_평생성장시스템_MOC]]',
      '',
      '## 오늘의 개인 지식 OS 핵심 기사 3건',
      ...dayArts.map((a, i) => `${i + 1}. [[${a.title}]] (${a.category} · ${a.priority} ${a.score}점)`),
      '',
      '## 체크리스트 진행',
      ...data.checklist.map(c => `- [${state.checklistDone[c.id] ? 'x' : ' '}] ${c.label}`),
      '',
      '## 오늘 만든 A→B→C 인사이트',
      ...state.knowledgeLinks.slice(0, 3).map(l => `- **B:** [[${l.knowledgeB}]] → **C:** ${l.insightC}`)
    ].join('\n');
  }

  function buildObsidianWeeklyReport() {
    // Matches TPL_02_주간리뷰.md verbatim!
    const readCnt = Object.keys(state.readIds).filter(k => state.readIds[k]).length;
    const savedCnt = Object.keys(state.savedArticleIds).filter(k => state.savedArticleIds[k]).length;
    return [
      '---',
      `date: ${state.selectedDate}`,
      'tags: [weekly, 리뷰, 충돌세션]',
      '---',
      '',
      '# 📊 주간 리뷰 (2026-W51)',
      '',
      '## 1. 이번 주 완성한 결과물 (객관적 숫자·링크)',
      `- **수집 브리핑:** 12/15~19 총 16통 (원문 표기 744건, 대표 적재 ${data.articles.length}건)`,
      `- **인사이트·글쓰기:** 완독 ${readCnt}건 / 저장 ${savedCnt}건 / A→B→C 연결 ${state.knowledgeLinks.length}건`,
      `- **사자성어·표현:** 5세트(25개) 아카이브 확인`,
      '',
      '## 2. 다빈치 주간 충돌 세션 (일요일 30분)',
      `- 이번 주 서로 다른 노트 [[${(state.knowledgeLinks[0] && state.knowledgeLinks[0].articleTitle) || '신세계 강남점 4조 원'}]] 와 [[${(state.knowledgeLinks[1] && state.knowledgeLinks[1].knowledgeB) || '구슬이 서 말이라도 꿰어야 보배'}]] 의 공통 원리:`,
      '  - 속도와 규모가 커질수록 결국 "검증 체계와 기본기"가 성과를 지킨다.'
    ].join('\n');
  }

  function buildObsidianEnglishVocab() {
    // Matches 03_English/단어장_영어_능동어휘.md verbatim!
    const lines = [
      '---',
      'title: 영어 능동 어휘 수집장',
      'tags: [영어, 단어장, 능동어휘]',
      '---',
      '',
      '# 🇬🇧 영어 능동 어휘 수집장 (개인 지식 OS 연동 내보내기)',
      ''
    ];
    data.expressionSets.forEach(s => {
      const en = s.items[2];
      lines.push(`- **단어/표현:** ${en.title}`);
      lines.push(`  - 쉬운 1줄 뜻: ${en.meaning}`);
      lines.push(`  - 내 실전 문장: ${en.example || ''}`);
      lines.push('  - [ ] 48시간 내 출력 완료 (사용처: 글쓰기 / OPIc / 면접)');
    });
    return lines.join('\n');
  }

  function buildObsidianKoreanVocab() {
    // Matches 04_Insights/단어장_한국어_능동어휘.md verbatim!
    const lines = [
      '---',
      'title: 한국어 능동 어휘 수집장',
      'tags: [독서, 단어장, 능동어휘]',
      '---',
      '',
      '# 📖 한국어 능동 어휘 수집장 (개인 지식 OS 연동 내보내기)',
      ''
    ];
    data.expressionSets.forEach(s => {
      const kr = s.items[0];
      lines.push(`- **단어/표현 (${kr.title}):** ${kr.reading}`);
      lines.push(`  - 쉬운 1줄 뜻: ${kr.meaning}`);
      lines.push(`  - 내 실전 문장: ${s.dailyExample}`);
      lines.push('  - [ ] 48시간 내 출력 완료 (사용처: 글쓰기 / OPIc / 면접)');
    });
    return lines.join('\n');
  }

  /* ---------- Views ---------- */
  function renderSourceBanner() {
    const st = state.dataSourceStatus;
    const isWarn = st === 'fallback' || st === 'error';
    const badgeLabel = st === 'remote' ? '실시간 연동됨' : (st === 'connecting' ? '연결 시도 중' : (isWarn ? '오류 폴백' : '스냅샷'));
    const badgeClass = st === 'remote' ? 'badge-green' : (st === 'connecting' ? 'badge-blue' : (isWarn ? 'badge-amber' : 'badge-gray'));
    return `<div class="status-banner ${isWarn ? 'fallback' : ''}">
      <span><strong>데이터 상태:</strong> ${esc(state.dataSourceNote)}</span>
      <div class="row">
        <span class="badge ${badgeClass}">${badgeLabel}</span>
        <button type="button" class="btn btn-sm" id="syncRemoteBtn">${st === 'connecting' ? '연결 중...' : '연동 점검'}</button>
      </div>
    </div>`;
  }

  function renderDateSwitcher() {
    return `<div class="card card-sm stack-sm">
      <div class="row-between">
        <h2 class="h3">Gmail 날짜별 브리핑 아카이브 (12/15~12/19 · 일요일 슬롯)</h2>
        <span class="meta">수신 16통 · 원문 표기 744건 · 대표 적재 ${data.articles.length}건</span>
      </div>
      <div class="date-strip">
        ${data.archiveDays.map(d => {
          const active = state.selectedDate === d.date;
          const summary = d.slots.filter(s => s.status === 'received').map(s => s.label + ' ' + s.count).join(' · ');
          return `<button type="button" class="date-pill ${active ? 'active' : ''}" data-select-date="${esc(d.date)}">
            <div class="row-between" style="gap:6px;"><strong style="font-size:12px;">${esc(d.date.slice(5))} (${esc(d.weekday)})</strong><span class="badge ${active ? 'badge-green' : 'badge-gray'}" style="font-size:10px;padding:2px 6px;">${d.totalReported}건</span></div>
            <div class="meta" style="margin-top:4px;">${esc(summary)}</div>
          </button>`;
        }).join('')}
        <div class="date-pill pending">
          <div class="row-between" style="gap:6px;"><strong style="font-size:12px;">12-20 (일)</strong><span class="badge badge-gray" style="font-size:10px;padding:2px 6px;">예정</span></div>
          <div class="meta" style="margin-top:4px;">SUNDAY_NEWS_DATA 슬롯</div>
        </div>
      </div>
    </div>`;
  }

  function viewHome() {
    const day = getDayInfo(state.selectedDate);
    const dayArts = data.articles.filter(a => a.archiveDate === state.selectedDate).sort((a, b) => b.score - a.score);
    const topArts = dayArts.slice(0, state.pace === 'core' ? 3 : 6);
    const checklist = state.pace === 'core' ? data.checklist.filter(c => c.core) : data.checklist;
    const doneCnt = checklist.filter(c => state.checklistDone[c.id]).length;
    const pct = checklist.length ? Math.round(doneCnt / checklist.length * 100) : 0;
    const dueSrs = state.srsCards.filter(c => c.dueDate <= '2026-12-19').length;

    return `<div class="stack fade-in">
      ${renderSourceBanner()}
      ${renderDateSwitcher()}

      <section class="card stack-sm">
        <div class="row-between">
          <div class="stack-sm" style="gap:6px;max-width:680px;">
            <div class="row">
              <span class="badge badge-green">${esc(day.date)} (${esc(day.weekday)}) · Phase 2</span>
              <span class="badge badge-mint">${state.pace === 'core' ? '핵심 20분' : '전체 45~60분'}</span>
              <span class="badge badge-gray">${state.mode === 'prep' ? '취업 준비 모드' : '재직자 전환 모드'}</span>
            </div>
            <h1 class="h1">수집을 넘어 축적과 복습까지,<br />My_Growth_OS v3.2와 그대로 이어지는 지식 OS</h1>
            <p class="p">오늘 복습할 능동 회상 카드 <strong>${dueSrs}건</strong> · 저장된 A→B→C 연결 <strong>${state.knowledgeLinks.length}건</strong> · 검증 표현 <strong>5세트(25개)</strong>가 준비되어 있습니다.</p>
          </div>
          <div class="grid-4" style="min-width:250px;">
            <button type="button" class="subcard" style="text-align:center;border:1px solid var(--border-hairline);" data-nav="reports"><div class="meta">동향 리포트</div><strong style="font-size:15px;">일·주·월</strong></button>
            <button type="button" class="subcard" style="text-align:center;border:1px solid var(--border-hairline);" data-nav="opinions"><div class="meta">OPINION</div><strong style="font-size:15px;">3선</strong></button>
            <button type="button" class="subcard" style="text-align:center;border:1px solid var(--border-hairline);" data-nav="review"><div class="meta">오늘 복습</div><strong style="font-size:15px;color:var(--naver-dark);">${dueSrs}장</strong></button>
            <button type="button" class="subcard" style="text-align:center;border:1px solid var(--border-hairline);" data-nav="export"><div class="meta">Obsidian</div><strong style="font-size:15px;color:var(--mint-dark);">v3.2</strong></button>
          </div>
        </div>
      </section>

      <div class="grid-home">
        <section class="card stack-sm">
          <div class="row-between">
            <h2 class="h2">${state.pace === 'core' ? '핵심 20분 체크리스트' : '전체 45~60분 체크리스트'}</h2>
            <strong style="color:var(--naver-dark);">${pct}%</strong>
          </div>
          <div class="bar-track"><div class="bar-fill" style="width:${pct}%;background:var(--naver);"></div></div>
          <div class="stack-sm" style="gap:8px;">
            ${checklist.map(c => `<label class="check-item ${state.checklistDone[c.id] ? 'done' : ''}"><input type="checkbox" data-check="${esc(c.id)}" ${state.checklistDone[c.id] ? 'checked' : ''} /><span>${esc(c.label)}</span></label>`).join('')}
          </div>
        </section>

        <section class="card hanji-card stack-sm" style="justify-content:space-between;">
          <div class="stack-sm">
            <span class="badge" style="background:rgba(255,255,255,0.16);color:#7CE8E4;align-self:flex-start;">My_Growth_OS v3.2 완벽 호환</span>
            <h2 class="h2" style="color:#fff;font-size:18px;">보관함 폴더·YAML·위키링크 그대로 내보내기</h2>
            <p class="p" style="color:rgba(255,255,255,0.82);">기사 브리핑(<code>TPL_05</code>)과 A→B→C 인사이트(<code>TPL_06</code>)는 <code>04_Insights/</code>, 일일 노트는 <code>05_Daily/</code>, 영어 표현은 <code>03_English/단어장_영어_능동어휘.md</code> 형식에 맞춰 바로 내려받을 수 있습니다.</p>
          </div>
          <button type="button" class="btn btn-primary btn-sm" style="align-self:flex-start;" data-nav="export">Obsidian 내보내기 열기 →</button>
        </section>
      </div>

      <section class="stack-sm">
        <div class="row-between"><h2 class="h2">${esc(day.date)} 우선순위 상위 기사</h2><button type="button" class="btn btn-sm" data-nav="news">전체 (${dayArts.length}건) →</button></div>
        <div class="grid-3">
          ${topArts.map(a => `<button type="button" class="card card-sm card-hover" style="text-align:left;display:flex;flex-direction:column;justify-content:space-between;gap:8px;" data-open-detail="${esc(a.id)}">
            <div class="stack-sm" style="gap:6px;">
              <div class="row-between"><span class="badge ${a.tier === 'deep' ? 'badge-green' : 'badge-gray'}">${a.tier === 'deep' ? '심층 18' : '압축'}</span><span class="badge ${a.priority === 'HIGH' ? 'badge-red' : 'badge-amber'}">${a.score}점</span></div>
              <h3 class="h3">${esc(a.title)}</h3>
              <p class="meta">${esc(a.category)}</p>
            </div>
            <div class="meta" style="color:var(--naver-dark);font-weight:700;">상세·A→B→C 열기 →</div>
          </button>`).join('')}
        </div>
      </section>
    </div>`;
  }

  function viewNews() {
    const f = state.filters;
    const q = f.search.trim().toLowerCase();
    const day = getDayInfo(state.selectedDate);
    const cats = ['all'].concat(Array.from(new Set(data.articles.map(a => a.category))));
    const filtered = data.articles.filter(a => {
      if (a.archiveDate !== state.selectedDate) return false;
      if (f.source !== 'all' && a.briefingKey !== f.source) return false;
      if (f.category !== 'all' && a.category !== f.category) return false;
      if (f.tier !== 'all' && a.tier !== f.tier) return false;
      if (f.priority !== 'all' && a.priority !== f.priority) return false;
      if (f.status === 'read' && !state.readIds[a.id]) return false;
      if (f.status === 'saved' && !state.savedArticleIds[a.id]) return false;
      if (q && ![a.title, a.subtitle, a.category, a.codeId || '', (a.tags || []).join(' ')].join(' ').toLowerCase().includes(q)) return false;
      return true;
    });

    return `<div class="stack fade-in">
      ${renderDateSwitcher()}
      <section class="card stack-sm">
        <div class="row-between">
          <div><h1 class="h2">${esc(day.date)} (${esc(day.weekday)}) 뉴스레터 (${filtered.length}건)</h1><p class="meta">원본 메일 수록 ${day.totalReported}건 · URL 정규화 중복 제거 및 출처 로그 보존</p></div>
          <input type="search" id="newsSearch" class="input" style="max-width:250px;" value="${esc(f.search)}" placeholder="제목, 코드, 태그 검색" />
        </div>
        <div class="grid-4" style="gap:8px;">
          <select id="filterSource" class="select"><option value="all" ${f.source==='all'?'selected':''}>브리핑 전체</option><option value="morning" ${f.source==='morning'?'selected':''}>아침</option><option value="lunch" ${f.source==='lunch'?'selected':''}>점심</option><option value="night" ${f.source==='night'?'selected':''}>밤</option><option value="sat" ${f.source==='sat'?'selected':''}>토요일</option><option value="sun" ${f.source==='sun'?'selected':''}>일요일 예정</option></select>
          <select id="filterCat" class="select">${cats.map(c => `<option value="${esc(c)}" ${f.category===c?'selected':''}>${c==='all'?'카테고리 전체':esc(c)}</option>`).join('')}</select>
          <select id="filterTier" class="select"><option value="all" ${f.tier==='all'?'selected':''}>분석 단계 전체</option><option value="deep" ${f.tier==='deep'?'selected':''}>심층(18항목)</option><option value="compressed" ${f.tier==='compressed'?'selected':''}>압축 분석</option></select>
          <select id="filterStatus" class="select"><option value="all" ${f.status==='all'?'selected':''}>상태 전체</option><option value="saved" ${f.status==='saved'?'selected':''}>저장됨</option><option value="read" ${f.status==='read'?'selected':''}>읽음</option></select>
        </div>
      </section>
      <div class="stack-sm">
        ${filtered.length === 0 ? `<div class="card" style="text-align:center;padding:36px;"><p class="p">조건에 맞는 기사가 없습니다.</p></div>` : filtered.map(a => `
          <article class="card card-sm card-hover stack-sm">
            <div class="row-between">
              <div class="row"><span class="badge ${a.tier==='deep'?'badge-green':'badge-gray'}">${a.tier==='deep'?'심층 18':'압축'}</span><span class="badge ${a.priority==='HIGH'?'badge-red':'badge-amber'}">${a.score}점</span><span class="badge badge-mint">${esc(a.category)}</span><span class="meta mono">${esc(a.codeId||'')}</span></div>
              <div class="row">
                <button type="button" class="btn btn-sm ${state.readIds[a.id]?'btn-mint':''}" data-toggle-read="${esc(a.id)}">${state.readIds[a.id]?'읽음 ✓':'안읽음'}</button>
                <button type="button" class="btn btn-sm ${state.savedArticleIds[a.id]?'btn-primary':''}" data-toggle-save-art="${esc(a.id)}">${state.savedArticleIds[a.id]?'저장됨 ★':'저장'}</button>
              </div>
            </div>
            <button type="button" style="background:none;border:0;text-align:left;padding:0;" data-open-detail="${esc(a.id)}"><h3 class="h3" style="font-size:15px;">${esc(a.title)}</h3><p class="meta">${esc(a.sourceDisplay)} · ${esc(a.date)}</p></button>
          </article>`).join('')}
      </div>
    </div>`;
  }

  function viewDetail() {
    const a = getArticle(state.selectedArticleId);
    const linksForArt = state.knowledgeLinks.filter(l => l.articleId === a.id);
    const editLink = state.editingLinkId ? state.knowledgeLinks.find(l => l.id === state.editingLinkId) : null;
    const myWhy = state.mode === 'prep' ? a.takeawayPrep : a.takeawayWork;

    return `<div class="stack fade-in">
      <div class="card card-sm row-between">
        <div class="row"><button type="button" class="btn btn-sm" data-nav="news">← 목록</button><select id="detailArticlePicker" class="select" style="width:auto;max-width:340px;">${data.articles.slice(0, 35).map(x => `<option value="${esc(x.id)}" ${x.id===a.id?'selected':''}>[${x.tier==='deep'?'심층':'압축'}] ${esc(x.title.slice(0,36))}</option>`).join('')}</select></div>
        <div class="row">
          <button type="button" class="btn btn-sm ${state.readIds[a.id]?'btn-mint':''}" data-toggle-read="${esc(a.id)}">${state.readIds[a.id]?'읽음 ✓':'읽음'}</button>
          <button type="button" class="btn btn-sm ${state.savedArticleIds[a.id]?'btn-primary':''}" data-toggle-save-art="${esc(a.id)}">${state.savedArticleIds[a.id]?'저장됨 ★':'저장'}</button>
          <button type="button" class="btn btn-sm" data-dl-obs-art="${esc(a.id)}">TPL_05 .md 저장</button>
        </div>
      </div>

      <article class="card stack">
        <div class="stack-sm">
          <div class="row"><span class="badge ${a.tier==='deep'?'badge-green':'badge-gray'}">${a.tier==='deep'?'심층 18항목':'압축 분석'}</span><span class="badge badge-amber">${a.score}점 · ${a.priority}</span><span class="badge badge-mint">${esc(a.categoryTag)}</span></div>
          <h1 class="h1">${esc(a.title)}</h1>
          <p class="meta">출처: ${esc(a.sourceDisplay)} · 저자: ${esc(a.author)} · 발행일: ${esc(a.date)} · 정규화 URL: <span class="mono">${esc(normalizeUrl(a.url)||'링크 없음')}</span></p>
          ${a.url ? `<a href="${esc(a.url)}" target="_blank" rel="noopener noreferrer" class="btn btn-primary btn-sm" style="align-self:flex-start;">원문 열기 ↗</a>` : ''}
        </div>

        <section class="subcard stack-sm"><h2 class="h3">핵심 요약</h2><ul class="p" style="margin:0;padding-left:18px;">${(a.tier==='deep'?a.summary4:a.summary2to3).map(l=>`<li>${esc(l)}</li>`).join('')}</ul></section>

        ${a.tier==='deep' ? `
          <div class="grid-2">
            <section class="subcard stack-sm"><h2 class="h3">육하원칙 (5W1H)</h2><div class="p" style="font-size:12px;"><div><strong>누가:</strong> ${esc(a.w5h1.who)}</div><div><strong>언제:</strong> ${esc(a.w5h1.when)}</div><div><strong>어디서:</strong> ${esc(a.w5h1.where)}</div><div><strong>무엇을:</strong> ${esc(a.w5h1.what)}</div><div><strong>왜:</strong> ${esc(a.w5h1.why)}</div><div><strong>어떻게:</strong> ${esc(a.w5h1.how)}</div></div></section>
            <section class="subcard stack-sm"><h2 class="h3">STAR 분석</h2>${a.star && a.star.applicable ? `<div class="p" style="font-size:12px;"><div><strong>S:</strong> ${esc(a.star.S)}</div><div><strong>T:</strong> ${esc(a.star.T)}</div><div><strong>A:</strong> ${esc(a.star.A)}</div><div><strong>R:</strong> ${esc(a.star.R)}</div></div>` : `<p class="p" style="font-size:12px;">${esc((a.star&&a.star.note)||'재해석 필요')}</p>`}</section>
          </div>
          <section class="subcard stack-sm"><h2 class="h3">사실·의견 구분</h2>${(a.factBadges||[]).map(b=>`<div class="row" style="align-items:flex-start;"><span class="ep-tag ep-${esc(b.label)}">[${esc(b.label)}]</span><span class="p" style="flex:1;font-size:12.5px;">${esc(b.text)}</span></div>`).join('')}</section>
          <section class="subcard stack-sm"><h2 class="h3">나에게 중요한 이유 &amp; 반론</h2><p class="p">${esc(myWhy)}</p><p class="meta"><strong>반론:</strong> ${esc(a.counterargument)}</p></section>
        ` : `<section class="subcard"><p class="p"><strong>중요한 이유:</strong> ${esc(myWhy)}</p></section>`}
      </article>

      <section class="card stack-sm">
        <div class="row-between"><h2 class="h2">기사 A → 기존 지식 B → 새로운 인사이트 C</h2><span class="badge badge-mint">연결 ${linksForArt.length}건</span></div>
        <form id="abcForm" class="stack-sm">
          <div class="subcard" style="font-size:12px;"><strong>A:</strong> ${esc(a.title)}</div>
          <input type="text" id="abcInputB" class="input" required value="${esc(editLink?editLink.knowledgeB:'')}" placeholder="B (연결할 기존 지식·표현·개념)" />
          <textarea id="abcInputC" class="textarea" required placeholder="C (새로운 인사이트)">${esc(editLink?editLink.insightC:'')}</textarea>
          <input type="text" id="abcInputTags" class="input" value="${esc(editLink?(editLink.tags||[]).join(', '):'')}" placeholder="태그 (쉼표 구분)" />
          <div class="row"><button type="submit" class="btn btn-primary">${editLink?'수정 저장':'A→B→C 저장'}</button>${editLink?'<button type="button" class="btn" id="cancelEditLinkBtn">취소</button>':''}</div>
        </form>
        ${linksForArt.map(l=>`<div class="subcard stack-sm" style="gap:4px;"><div class="row-between"><strong style="color:var(--mint-dark);font-size:12.5px;">B: ${esc(l.knowledgeB)}</strong><div class="row"><button type="button" class="btn btn-sm" data-dl-obs-link="${esc(l.id)}">TPL_06 .md</button><button type="button" class="btn btn-sm" data-edit-link="${esc(l.id)}">수정</button><button type="button" class="btn btn-sm btn-danger" data-del-link="${esc(l.id)}">삭제</button></div></div><p class="p" style="color:var(--text-ink);"><strong>C:</strong> ${esc(l.insightC)}</p></div>`).join('')}
      </section>
    </div>`;
  }

  const TREND_DATA = {
    megaTrends: [
      {
        id: 'mt-1',
        title: 'AI의 무게중심이 “생성 속도”에서 “검증·안전·통제”로 이동',
        categories: ['AI·과학', '보안·신뢰', '교육·평가'],
        tag: 'FACT',
        body: 'Anthropic이 생물학 가설 270건과 함께 최대 1억 달러 실험 검증 보조금을 내놨고(12/18), Science지가 올해의 돌파구로 AI 수학 혁명을 꼽으면서 1,700만 줄 Lean 형식 검증과 원고 철회 문제를 동시에 짚었습니다(12/18). 동시에 영국 연구비 지원기관의 인간 심사 복귀(12/16), FAA AI 도구 안전성 내부고발(12/19), AI 부정행위 여파로 인한 구술·서술형 평가 논의(12/19)가 같은 주에 몰렸습니다.',
        interpretation: '[INTERPRETATION] 그럴듯한 답변을 많이 만드는 단계는 이미 보편화됐고, 이제 시장·학계·규제 모두 “누가 어떻게 오류를 걸러낼 것인가”에 비용을 지불하기 시작했습니다.',
        links: [
          { id: 'art-2', label: 'Claude Conjectures ($100M)' },
          { id: 'art-3', label: 'Science AI 수학 혁명' },
          { id: 'a19-m4', label: 'FAA AI 안전 내부고발' },
          { id: 'a19-s13', label: 'AI 부정행위·서술형 논의' }
        ]
      },
      {
        id: 'mt-2',
        title: '유통·소비재의 양극화: 오프라인 “목적지 집객” vs 이커머스 “비용·보안·AI 선택”',
        categories: ['리테일·비즈니스', '플랫폼', '보안·신뢰'],
        tag: 'FACT',
        body: '신세계백화점 강남점이 VIP 52%·비서울권 50.1%·팝업 신규 20%+로 국내 단일 점포 최초 연매출 4조 원을 돌파한 반면(12/17), 온라인·플랫폼 진영에서는 새벽배송 규제와 네이버 물류 참전으로 경쟁 축이 속도에서 비용으로 이동하고(12/19), 쿠팡의 1.2조 과징금·과세 적자 예고(12/17)와 롯데온 714만 명 개인정보 유출·유통가 14곳 보안 사고(12/15~16)가 겹쳤습니다.',
        interpretation: '[INTERPRETATION] 소비자는 “굳이 갈 이유(경험·럭셔리)”가 확실한 공간이나 압도적 가성비·신뢰가 입증된 채널로만 몰리며, 중간 지대의 수익성·보안 비용 압박이 커지고 있습니다.',
        links: [
          { id: 'art-1', label: '신세계 강남점 4조 원' },
          { id: 'a19-m16', label: '새벽배송 규제·네이버 참전' },
          { id: 'a17-n3', label: '쿠팡 1.2조 과징금' },
          { id: 'a15-n3', label: '롯데온 714만 유출' }
        ]
      },
      {
        id: 'mt-3',
        title: 'AI 인프라 투자 과열 경계와 “피지컬 AI·지역 전력 거점”으로의 분산',
        categories: ['산업·반도체', '거시·경제', 'ESG·에너지'],
        tag: 'INTERPRETATION',
        body: '해외에서는 WSJ의 “AI 지출 폭주 역풍”(12/16), 글로벌 증시 AI 트레이드 흔들림(12/16), AI 반도체 담보 대출 2,320억 달러 돌파(12/15), 엔비디아 대중 수출 중단(12/15) 등 자본·수익성 경계음이 커졌습니다. 반면 국내 산업 현장에서는 여수국가산단 대전환(12/18), 당진 100MW급 1호 AI 데이터센터 착공(12/18), 새만금 6조 원대 투자협약(12/18)처럼 전력·부지 기반의 물리적 인프라 투자가 활발합니다.',
        interpretation: '[INFERENCE] 소프트웨어 모델 경쟁이 성숙하면서 전력·냉각·반도체 후공정(앰코 송도)·로보틱스 등 실물 제약 조건이 다음 병목으로 부상하고 있습니다.',
        links: [
          { id: 'a16-m3', label: 'WSJ AI 지출 역풍' },
          { id: 'a15-l5', label: 'AI 반도체 담보대출 2320억$' },
          { id: 'a18-l4', label: '새만금 AI 데이터센터 6조' },
          { id: 'a19-s3', label: '당진 100MW 데이터센터' }
        ]
      },
      {
        id: 'mt-4',
        title: '실적 개선과 고용·신뢰의 엇박자, 선제적 리스크 관리의 부상',
        categories: ['거시·경제', '사회·인구', '보안·신뢰'],
        tag: 'FACT',
        body: '국내에서 기업 실적 개선에도 신규 채용이 70만 개 줄었다는 고용 한파 보도(12/17)와 주민등록 인구 1년 새 6만 4,075명 감소(12/19)가 동시에 나왔습니다. 글로벌에서도 미·중 무역휴전 연장 논의 속 EU·인도 FTA 체결(12/17), ECB 금리 0.25%p 인상(12/17), 뉴욕 연은 총재의 “AI발 수요 충격” 발언(12/19) 등 거시 불확실성이 이어졌습니다.',
        interpretation: '[UNCERTAIN] AI 생산성 향상이 실제 고용 회복으로 이어지는 시점과 속도는 금리·무역질서·교육 개편 결과에 따라 크게 달라질 수 있어 추가 추적이 필요합니다.',
        links: [
          { id: 'a18-m7', label: '신규채용 70만 개 감소' },
          { id: 'a19-l13', label: '인구 6만4075명 감소' },
          { id: 'a17-m3', label: 'EU·인도 FTA' },
          { id: 'a19-m14', label: '뉴욕 연은 AI 수요 발언' }
        ]
      }
    ],
    domesticVsGlobal: {
      domestic: [
        '유통·플랫폼: 신세계 강남점 4조 원 돌파, 이마트 점포 3곳 신규 개점 등 오프라인 집객 강화와 함께 G마켓·SSG닷컴 초저가 연계, GS25 커피 300원 인하 등 가격·수익성 방어가 동시에 진행됩니다.',
        'AI·플랫폼: 네이버 “버드”, 카카오 “Kanana Business Connect” 등 국내 에이전트 출시와 동시에, 소버린 AI보다 안방 수성(오픈AI 이미지 연동)을 택하는 실리 전략이 보입니다.',
        '제조·인프라: 새만금 6조 원, 당진 100MW AI 데이터센터, 여수산단 전환, 앰코 송도 테스트동 준공 등 비수도권 산단 중심의 AI·전력·후공정 거점화가 뚜렷합니다.',
        '사회·신뢰: 롯데온 714만 명 유출·쿠팡 과징금 이슈, 신규 채용 70만 개 감소, 인구 6.4만 명 감소 등 신뢰·고용·지역 구조 과제가 전면에 놓였습니다.'
      ],
      global: [
        '자본·시장: 미국 개인투자자의 AI 주식 비중이 1/3을 넘고 AI 반도체 담보대출이 2,320억 달러를 돌파하면서 “AI 투자 회수 가능성”을 따지는 경계심이 급증했습니다(Bloomberg·WSJ).',
        '과학·안전: Anthropic의 생물학 가설+1억 달러 검증 보조금, Science 올해의 돌파구(AI 수학·Lean), Microsoft·Amazon의 AI 협약 참여 등 거대 기술과 안전·검증 제도가 함께 움직입니다.',
        '무역·거시: 미·중 반도체·관세 갈등 속에서 EU·인도가 역사적 FTA를 체결해 미국 의존을 분산하고 있으며, ECB 금리 인상(연 2.75%)과 러시아 14% 동결 등 통화정책은 여전히 팽팽합니다.',
        '소비·브랜드: Inditex(Zara 모회사)가 2017년 이후 처음으로 LVMH 시가총액을 앞지르는 등 명품 둔화·가성비 강세와 Walmart·Costco의 멤버십·리모델링 경쟁이 전개됩니다.'
      ],
      leadLag: '국내 유통(신세계 4조 원·팝업 경험)과 비수도권 데이터센터·후공정 투자는 글로벌 랜드마크·AI 인프라 흐름을 빠르게 추종하거나 일부 선도하고 있으나, AI 에이전트 상용화 속도와 개인정보·보안 거버넌스 및 AI 금융 리스크 대응은 해외 규제·자본시장 움직임을 후행하는 구간입니다.'
    },
    categories: [
      {
        name: '유통·백화점·소비재',
        flow: '오프라인은 신세계 강남점 4조 원(VIP 52%·비서울 50.1%)과 이마트 신규 출점처럼 “찾아가는 경험형·집객력”으로 돌파구를 찾고, 편의점·패션은 GS25 커피 300원 인하·무신사 IPO 수익성 점검·중국 오프라인 매출 50% 증가처럼 수익성과 해외 확장을 병행합니다. 글로벌에서도 Zara(Inditex)가 LVMH 시총을 추월하며 명품 둔화 대비 실용·속도형 패션의 강세가 확인됐습니다.',
        watchpoint: 'VIP·비서울권 방문 탄력이 2027년 내수 둔화 속에서도 유지되는지, 그리고 유통가 연쇄 보안 사고 이후 소비자 신뢰 회복 비용이 실적에 얼마나 반영되는지.',
        links: [{ id: 'art-1', label: '신세계 4조 원' }, { id: 'a17-n2', label: 'Inditex>LVMH' }, { id: 'a18-n4', label: 'GS25 커피 인하' }, { id: 'a18-n6', label: '무신사 IPO' }]
      },
      {
        name: 'AI·빅테크·과학',
        flow: '단순 LLM 모델 경쟁에서 벗어나 ① 에이전트 연동(카카오 Kanana, 네이버 버드, MS 하루 100만 샌드박스), ② 과학·수학 검증(Anthropic 270건 가설+$100M, Science AI 수학·Lean 1,700만 줄), ③ 안전 통제(Anthropic 사전학습 연구 차단 계획, FAA 내부고발)로 전선이 세분화됐습니다. 반면 엔터프라이즈 실제 도입률은 아직 초기라는 진단(Kong CEO)도 병존합니다.',
        watchpoint: 'AI 에이전트가 실제 업무 생산성 격차로 이어지는 속도, 그리고 “가설 생성 → 실험/형식 검증” 파이프라인의 첫 성과 발표.',
        links: [{ id: 'art-2', label: 'Claude Conjectures' }, { id: 'art-3', label: 'AI 수학 혁명' }, { id: 'a19-l8', label: 'MS 샌드박스 100만' }, { id: 'a19-s6', label: '네이버 버드' }]
      },
      {
        name: '반도체·제조·기간산업',
        flow: '엔비디아의 대중 수출 규칙 충족 칩 선적 중단 보도와 DeepSeek의 엔비디아·화웨이 칩 병행 학습 소식이 맞물리며 공급망 다극화가 가속되고 있습니다. 국내는 삼성의 미국 AI 반도체 턴키 거점 추진, 앰코 송도 테스트동 준공, KIST 광양자칩 개발 등 후공정·차세대 소자 경쟁과 함께 여수·당진·새만금 등 지방 산단의 AI 데이터센터 전환이 동시 진행 중입니다.',
        watchpoint: '대중 수출 규제의 추가 확대 여부와 국내 AI 데이터센터 착공 계획의 실제 전력·가동률 전환 속도.',
        links: [{ id: 'a15-n1', label: 'DeepSeek·화웨이' }, { id: 'a15-n2', label: '엔비디아 선적 중단' }, { id: 'a17-m7', label: '삼성 美 턴키' }, { id: 'a19-s2', label: '여수산단 대전환' }]
      },
      {
        name: '플랫폼·모빌리티·에너지·방산',
        flow: '배민(우아한형제들 16년 만의 사명 변경)과 네이버 1조 물류 승부수·G마켓배송 오픈 등 국내 플랫폼은 브랜드 재정비와 배송 비용 효율화에 집중하고 있습니다. 모빌리티·에너지·방산에서는 현대차 피지컬 AI 전략 전환, 테슬라 Cybercab 텍사스 충돌(안전 쟁점), 동화일렉트로라이트 미국 ESS 전해액 3만t 수주, 호르무즈 위기에 따른 석탄 수요 반등, HD현대 페루 조선·방산 협력이 눈에 띕니다.',
        watchpoint: '자율주행 로보택시·피지컬 AI의 상용 안전 기준과, 지정학 변수(호르무즈 등)가 전력·에너지 가격에 미치는 파급.',
        links: [{ id: 'a19-s7', label: '우아한형제들→배민' }, { id: 'a19-s9', label: 'Cybercab 충돌' }, { id: 'a19-s1', label: '동화 ESS 3만t' }, { id: 'a19-s5', label: 'HD현대 페루' }]
      },
      {
        name: '금융·자본·거시경제',
        flow: 'AI 투자 붐이 금융 구조 깊숙이 들어오며 AI 반도체 담보대출 2,320억 달러, 미국 개인투자자 AI 주식 비중 1/3 초과, “테크노달러” 리스크 등 자산 편중 경고음이 커졌습니다. 거시 지표에서는 ECB 금리 인상(2.75%), 미국 12월 소비자심리지수 56.4(예상 상회), 한국 가계부채 GDP 비중 10년 만의 최저(반도체 호황 기여)처럼 호조와 긴축 경계가 엇갈립니다.',
        watchpoint: 'AI 설비투자 수익화 지연 시 기술주·사모대출 변동성이 실물 소비로 번질 가능성, 연준·한은의 2027년 통화정책 경로.',
        links: [{ id: 'a16-n1', label: 'AI 트레이드 흔들림' }, { id: 'a15-ni1', label: '테크노달러 리스크' }, { id: 'a18-m6', label: 'ECB 2.75% 인상' }, { id: 'a16-m5', label: '가계부채 10년 최저' }]
      },
      {
        name: '노동·규제·보안·교육·사회',
        flow: '보안·규제 측면에서 롯데온 714만 명 유출, 유통가 14곳 해킹, 인터넷 익명성 종말, 양자 위협 대응 암호 전환 등 “신뢰 인프라 재구축”이 급선무로 떠올랐습니다. 사회·교육 영역에서는 신규 채용 70만 개 감소, 전국 인구 6만 4,075명 감소, AI 부정행위 여파에 따른 수능 절대평가·서술형/구술 평가 복귀 논의 등 제도 재설계 이슈가 집중됐습니다.',
        watchpoint: 'AI 확산기 채용 축소에 대한 정책·교육 대응과, 개인정보 유출·양자내성 보안 의무화 규제 강도.',
        links: [{ id: 'a16-n3', label: '유통가 14곳 보안' }, { id: 'a15-m1', label: '인터넷 익명성 종말' }, { id: 'a18-m7', label: '채용 70만 감소' }, { id: 'a19-s12', label: '구술 평가 확산' }]
      }
    ],
    dailyTimeline: {
      '2026-12-19': {
        headline: '“성과와 검증·제도의 재편” — 토요일 산업·교육 브리핑 결합일',
        shift: '12/18의 AI 수학·생물학 돌파구 화제에서 한 발 더 나아가, 오늘은 FAA AI 안전 내부고발·MS 100만 샌드박스·구술/서술형 평가 논의처럼 “실제 현장에서 AI를 통제하고 검증하는 운영 문제”로 초점이 옮겨갔습니다. 국내에서는 새벽배송 규제와 네이버 참전, 인구 6.4만 명 감소, 여수·당진 데이터센터 전환이 부각됐습니다.',
        links: [{ id: 'a19-m4', label: 'FAA AI 안전' }, { id: 'a19-s13', label: '수능 서술형 논의' }, { id: 'a19-m16', label: '새벽배송 규제' }]
      },
      '2026-12-18': {
        headline: '“AI 과학 돌파구와 국내 대규모 인프라·고용 한파의 교차”',
        shift: 'Anthropic Claude Conjectures($100M)와 Science 올해의 돌파구(AI 수학)가 동시에 터지며 과학·기술 기대가 정점을 찍은 날입니다. 같은 날 국내에서는 새만금 6조 원 투자협약과 대조적으로 신규 채용 70만 개 감소 보도가 나왔고, 밤 브리핑에서는 GS25 가격 인하·무신사 IPO 수익성 점검·쿠팡 대구/경북 2,500명 채용이 대비됐습니다.',
        links: [{ id: 'art-2', label: 'Claude Conjectures' }, { id: 'art-3', label: 'AI 수학 혁명' }, { id: 'a18-m7', label: '고용한파' }]
      },
      '2026-12-17': {
        headline: '“글로벌 무역 다극화와 유통·럭셔리 지형 재편”',
        shift: 'EU·인도의 역사적 FTA 체결과 부산항 물동량 2,500만 TEU 돌파가 공급망 재편을 선명히 드러낸 날입니다. 소비재에서는 Zara 모회사(Inditex)의 LVMH 시총 추월과 럭셔리 주가 부진이 이어졌고, 국내 밤 브리핑에서는 쿠팡 1.2조 과징금·롯데온 유출 손배소 리스크가 부각됐습니다.',
        links: [{ id: 'a17-m3', label: 'EU·인도 FTA' }, { id: 'a17-n2', label: 'Inditex>LVMH' }, { id: 'a17-n3', label: '쿠팡 과징금' }]
      },
      '2026-12-16': {
        headline: '“AI 과잉투자 경고음과 국내 플랫폼 에이전트 상용화”',
        shift: '전일(12/15) 반도체 수출·대출 경고에 이어 글로벌 증시 AI 트레이드 흔들림과 WSJ의 AI 지출 역풍 분석이 겹치며 자본시장의 경계심이 뚜렷해졌습니다. 국내에서는 카카오 Kanana와 네이버 버드 출시로 에이전트 경쟁이 개막됐고, 유통가 14곳 보안 사고가 연속 보도됐습니다.',
        links: [{ id: 'a16-m3', label: 'WSJ AI 지출 역풍' }, { id: 'a16-l3', label: '카카오 Kanana' }, { id: 'a16-n3', label: '유통가 14곳 보안' }]
      },
      '2026-12-15': {
        headline: '“주간 출발선: AI 금융·보안 리스크와 반도체 공급망 긴장”',
        shift: '엔비디아의 대중 선적 중단과 DeepSeek의 화웨이 칩 병행 학습, AI 반도체 담보대출 2,320억 달러, 테크노달러 리스크, 인터넷 익명성 종말, 롯데온 714만 명 유출이 한꺼번에 부각되며 이번 주 전체의 핵심 화두(AI 수익성·보안·공급망)를 설정한 하루였습니다.',
        links: [{ id: 'a15-n2', label: '엔비디아 선적 중단' }, { id: 'a15-l5', label: '반도체 담보대출' }, { id: 'a15-n3', label: '롯데온 유출' }]
      }
    }
  };

  function viewReports() {
    const p = state.reportPeriod;
    const t = TREND_DATA;
    const daily = t.dailyTimeline[state.selectedDate] || t.dailyTimeline['2026-12-19'];
    const byCat = Object.entries(countBy(data.articles, a => a.category)).sort((a, b) => b[1] - a[1]);

    const linkBtns = (arr) => (arr || []).map(l => `<button type="button" class="btn btn-sm" style="background:#fff;" data-open-detail="${esc(l.id)}">📄 ${esc(l.label)} →</button>`).join('');

    return `<div class="stack fade-in">
      <section class="card stack-sm">
        <div class="row-between">
          <div>
            <h1 class="h2">시장 흐름 · 동향 리포트 (2026-12-15 ~ 12-19)</h1>
            <p class="meta">단순 키워드 개수가 아니라, 수신된 Gmail 브리핑 16통(원문 표기 744건, 대표 121건)을 바탕으로 국내외 시장 흐름과 분야 간 공통 방향성을 서술형으로 종합했습니다.</p>
          </div>
          <div class="seg-group">
            <button type="button" class="seg-btn ${p==='daily'?'active':''}" data-rep-period="daily">일간</button>
            <button type="button" class="seg-btn ${p==='weekly'?'active':''}" data-rep-period="weekly">주간 (전체 종합)</button>
            <button type="button" class="seg-btn ${p==='monthly'?'active':''}" data-rep-period="monthly">월간 (누적 스냅샷)</button>
          </div>
        </div>
      </section>

      ${p === 'daily' ? `
        ${renderDateSwitcher()}
        <section class="card stack-sm">
          <div class="row-between">
            <h2 class="h2">${esc(state.selectedDate)} 전일 대비 핵심 흐름 변화</h2>
            <span class="ep-tag ep-FACT">[FACT + INTERPRETATION]</span>
          </div>
          <h3 class="h3" style="color:var(--naver-dark);font-size:16px;">${esc(daily.headline)}</h3>
          <p class="p" style="color:var(--text-ink);font-size:13.5px;line-height:1.65;">${esc(daily.shift)}</p>
          <div class="row">${linkBtns(daily.links)}</div>
        </section>
        <section class="card stack-sm">
          <h2 class="h3">5일간 흐름 전개 요약 (12/15 → 12/19)</h2>
          <div class="stack-sm" style="gap:8px;">
            ${Object.entries(t.dailyTimeline).map(([d, info]) => `
              <button type="button" class="subcard" style="text-align:left;cursor:pointer;${d===state.selectedDate?'border-color:var(--naver);background:var(--naver-soft);':''}" data-select-date="${esc(d)}">
                <div class="row-between"><strong style="font-size:12.5px;">${esc(d)}</strong><span class="meta">${d===state.selectedDate?'현재 선택':'클릭해 보기 →'}</span></div>
                <div class="p" style="font-size:12px;margin-top:2px;">${esc(info.headline)}</div>
              </button>`).join('')}
          </div>
        </section>` : ''}

      ${p === 'weekly' ? `
        <!-- 1. 한눈에 보는 공통 방향성 (교차 시그널 / 메가트렌드) -->
        <section class="card stack-sm">
          <div class="row-between">
            <div>
              <h2 class="h2">1. 한눈에 보는 공통 방향성 (분야 간 교차 시그널)</h2>
              <p class="meta">서로 다른 카테고리의 기사들이 동시에 가리키는 4가지 구조적 방향성입니다.</p>
            </div>
            <span class="badge badge-green">메가트렌드 4축</span>
          </div>
          <div class="grid-2">
            ${t.megaTrends.map((mt, idx) => `
              <article class="subcard stack-sm" style="gap:8px;justify-content:space-between;">
                <div class="stack-sm" style="gap:6px;">
                  <div class="row-between">
                    <span class="badge badge-dark">시그널 0${idx+1}</span>
                    <span class="ep-tag ep-${esc(mt.tag)}">[${esc(mt.tag)}]</span>
                  </div>
                  <h3 class="h3" style="font-size:14.5px;">${esc(mt.title)}</h3>
                  <div class="row">${mt.categories.map(c => `<span class="badge badge-mint" style="font-size:10px;">${esc(c)}</span>`).join('')}</div>
                  <p class="p" style="font-size:12.5px;color:var(--text-ink);">${esc(mt.body)}</p>
                  <p class="p" style="font-size:12px;border-left:2px solid var(--mint);padding-left:8px;">${esc(mt.interpretation)}</p>
                </div>
                <div class="row">${linkBtns(mt.links)}</div>
              </article>`).join('')}
          </div>
        </section>

        <!-- 2. 국내 vs 해외 시장 흐름 비교 -->
        <section class="card stack-sm">
          <h2 class="h2">2. 국내 vs 해외(글로벌) 시장 흐름 비교</h2>
          <div class="grid-2">
            <div class="subcard stack-sm" style="background:#F7FCF9;border-color:rgba(3,199,90,0.28);">
              <div class="row-between"><h3 class="h3" style="color:var(--naver-dark);">🇰🇷 국내 시장 흐름</h3><span class="badge badge-green">실리·집객·인프라</span></div>
              <ul class="p" style="margin:0;padding-left:16px;display:flex;flex-direction:column;gap:6px;font-size:12.5px;color:var(--text-ink);">
                ${t.domesticVsGlobal.domestic.map(x => `<li>${esc(x)}</li>`).join('')}
              </ul>
            </div>
            <div class="subcard stack-sm" style="background:#F5FAFA;border-color:rgba(42,193,188,0.32);">
              <div class="row-between"><h3 class="h3" style="color:var(--mint-dark);">🌐 해외(글로벌) 시장 흐름</h3><span class="badge badge-mint">수익성·검증·다극화</span></div>
              <ul class="p" style="margin:0;padding-left:16px;display:flex;flex-direction:column;gap:6px;font-size:12.5px;color:var(--text-ink);">
                ${t.domesticVsGlobal.global.map(x => `<li>${esc(x)}</li>`).join('')}
              </ul>
            </div>
          </div>
          <div class="subcard" style="font-size:12.5px;">
            <span class="ep-tag ep-INFERENCE">[INFERENCE]</span> <strong>선행·후행 관계:</strong> ${esc(t.domesticVsGlobal.leadLag)}
          </div>
        </section>

        <!-- 3. 카테고리(주제·장르)별 구체적 동향 카드 -->
        <section class="card stack-sm">
          <div class="row-between">
            <div>
              <h2 class="h2">3. 카테고리(주제·장르)별 구체적 시장 동향</h2>
              <p class="meta">각 영역에서 지금 실제로 돌아가는 흐름과 관전 포인트, 대표 기사를 묶었습니다.</p>
            </div>
            <button type="button" class="btn btn-sm" id="dlObsWeeklyBtn">TPL_02 주간리뷰 .md 저장</button>
          </div>
          <div class="grid-2">
            ${t.categories.map(cat => `
              <article class="subcard stack-sm" style="gap:8px;justify-content:space-between;">
                <div class="stack-sm" style="gap:6px;">
                  <h3 class="h3" style="font-size:14.5px;color:var(--text-ink);">${esc(cat.name)}</h3>
                  <p class="p" style="font-size:12.5px;color:var(--text-ink);line-height:1.6;">${esc(cat.flow)}</p>
                  <p class="meta" style="background:#fff;border:1px solid var(--border-hairline);border-radius:8px;padding:8px;"><strong>핵심 변수·관전 포인트:</strong> ${esc(cat.watchpoint)}</p>
                </div>
                <div class="row">${linkBtns(cat.links)}</div>
              </article>`).join('')}
          </div>
        </section>` : ''}

      ${p === 'monthly' ? `
        <section class="card stack-sm">
          <div class="row-between">
            <h2 class="h2">월간 누적 거시 개요 (현재 5일치: 2026-12-15 ~ 12-19)</h2>
            <span class="ep-tag ep-UNCERTAIN">[UNCERTAIN · 누적 진행 중]</span>
          </div>
          <p class="p">아직 한 달(30일) 데이터가 모두 쌓이지 않았으므로, <strong>지어낸 월간 추세를 넣지 않고 현재 확보된 5일치 누적 사실만 투명하게 표시</strong>합니다. 일요일·다음 주 브리핑이 쌓이면 아래 구조에 자동으로 합산됩니다.</p>
          <div class="subcard stack-sm" style="gap:6px;">
            <div><span class="ep-tag ep-FACT">[FACT]</span> 현재 누적: 16통 브리핑, 원문 표기 744건, 대표 기사 ${data.articles.length}건 적재.</div>
            <div><span class="ep-tag ep-INFERENCE">[INFERENCE]</span> 연말 국면의 4대 교차 시그널(AI 검증·안전 / 유통 양극화 / AI 자본 경계·지방 인프라 / 고용·신뢰 과제)이 2027년 1월 월간 리포트의 출발 가설이 됩니다.</div>
          </div>
          <div class="grid-3">
            ${byCat.slice(0,6).map(([k,v]) => `<div class="subcard row-between"><strong style="font-size:12px;">${esc(k)}</strong><span class="meta">${v}건 (${Math.round(v/data.articles.length*100)}%)</span></div>`).join('')}
          </div>
        </section>` : ''}
    </div>`;
  }

  function viewOpinions() {
    return `<div class="stack fade-in">
      <section class="card stack-sm">
        <h1 class="h2">OPINION · 전문 콘텐츠 3선 (2026-12-19 검증 완료)</h1>
        <p class="meta">실제 확인된 전문가 칼럼·조사만 수록합니다. 해외 원문은 12세 수준의 쉬운 영어 요약과 자연스러운 한국어 번역을 함께 제공합니다.</p>
      </section>
      ${data.opinions.map((op, i) => `
        <article class="card stack-sm">
          <div class="row-between">
            <div class="row"><span class="badge badge-dark">OPINION 0${i+1}</span><span class="badge badge-mint">${esc(op.source)}</span><span class="meta">${esc(op.date)}</span></div>
            <a href="${esc(op.url)}" target="_blank" rel="noopener noreferrer" class="btn btn-primary btn-sm">원문 열기 ↗</a>
          </div>
          <h2 class="h2">${esc(op.title)}</h2>
          <p class="meta">저자: ${esc(op.author)} · 근거 강도: ${esc(op.evidenceStrength)} · 활용도: ${esc(op.applicability)}</p>
          <div class="grid-2">
            <div class="subcard stack-sm" style="gap:6px;"><strong style="font-size:12px;">핵심 주장 · 근거 · 시사점</strong><p class="p" style="font-size:12.5px;">${esc(op.coreClaim)}</p><p class="meta">근거: ${esc(op.grounds)}</p><p class="meta" style="color:var(--naver-dark);">시사점: ${esc(op.takeaway)}</p></div>
            <div class="subcard stack-sm" style="gap:6px;"><strong style="font-size:12px;">반론 &amp; 균형 시각</strong><p class="p" style="font-size:12.5px;">${esc(op.counterargument)}</p></div>
          </div>
          <div class="subcard" style="background:var(--mint-soft);border-color:rgba(42,193,188,0.3);">
            <div class="row-between" style="margin-bottom:4px;"><strong style="font-size:12px;color:var(--mint-dark);">쉬운 영어 버전 (12세 원어민 수준) &amp; 자연스러운 한국어 의역</strong><button type="button" class="btn btn-sm" data-copy="${esc(op.easyEn + '\n' + op.koTrans)}">복사</button></div>
            <p class="p" style="color:var(--text-ink);font-weight:600;">"${esc(op.easyEn)}"</p>
            <p class="p" style="margin-top:4px;">${esc(op.koTrans)}</p>
          </div>
        </article>`).join('')}
    </div>`;
  }

  function viewHistory() {
    return `<div class="stack fade-in">
      <section class="card stack-sm">
        <h1 class="h2">역사적 맥락(나비효과) &amp; 역사·인물 DB</h1>
        <p class="meta">오늘의 주요 뉴스가 어떤 역사적 흐름 위에서 반복·변형되는지 인과와 추론을 분리해 정리했습니다.</p>
      </section>
      ${data.historyCases.map(h => `
        <article class="card stack-sm">
          <div class="row-between">
            <div><span class="badge badge-mint">${esc(h.era)}</span><h2 class="h2" style="margin-top:6px;">${esc(h.title)}</h2></div>
            <button type="button" class="btn btn-sm" data-open-detail="${esc(h.linkedArticleId)}">연결 기사 보기 →</button>
          </div>
          <p class="p">${esc(h.background)}</p>
          <div class="grid-2">
            <div class="subcard stack-sm" style="gap:4px;"><strong style="font-size:12px;">핵심 사건 &amp; 인물</strong><ul class="p" style="margin:0;padding-left:16px;font-size:12px;">${h.events.map(e=>`<li>${esc(e)}</li>`).join('')}</ul><p class="meta">주요 인물·주체: ${esc(h.actors)}</p></div>
            <div class="subcard stack-sm" style="gap:4px;"><strong style="font-size:12px;">인과 vs 추론</strong><p class="p" style="font-size:12px;">${esc(h.causal)}</p><p class="p" style="font-size:12px;">${esc(h.inferred)}</p></div>
          </div>
          <div class="grid-2">
            <div class="subcard" style="font-size:12px;"><strong>과거·현재 공통점:</strong> ${esc(h.similarity)}<br /><strong>달라진 점:</strong> ${esc(h.difference)}</div>
            <div class="subcard" style="font-size:12px;"><strong>미래 영향:</strong> ${esc(h.futureImpact)}<br /><strong>균형 평가:</strong> ${esc(h.balance)}</div>
          </div>
        </article>`).join('')}
    </div>`;
  }

  function viewExpressions() {
    const sets = data.expressionSets || [];
    const shown = state.activeExprSet === 'all' ? sets : sets.filter(s => s.setId === state.activeExprSet);
    return `<div class="stack fade-in">
      <section class="card stack-sm">
        <div class="row-between">
          <div><h1 class="h2">사자성어·속담·명언 (5세트 × 5개 = 총 ${sets.length*5}개)</h1><p class="meta">중국 성어는 현지 상용 成语, 해외 명언은 귀속 검증 및 오귀속 경고를 포함합니다.</p></div>
          <div class="row">
            <button type="button" class="btn btn-sm ${state.activeExprSet==='all'?'btn-dark':''}" data-expr-filter="all">전체</button>
            ${sets.map(s=>`<button type="button" class="btn btn-sm ${state.activeExprSet===s.setId?'btn-dark':''}" data-expr-filter="${esc(s.setId)}">세트 ${s.setNumber}</button>`).join('')}
            <button type="button" class="btn btn-sm btn-mint" id="dlObsEnVocab">영어 단어장 .md</button>
            <button type="button" class="btn btn-sm btn-mint" id="dlObsKoVocab">한국어 단어장 .md</button>
          </div>
        </div>
      </section>
      ${shown.map(s => `<section class="card stack-sm">
        <div class="row-between" style="border-bottom:1px solid var(--border-hairline);padding-bottom:10px;">
          <div><span class="badge badge-dark">SET 0${s.setNumber}</span> <span class="badge badge-mint">${esc(s.theme)}</span><p class="p" style="margin-top:4px;font-size:12px;">${esc(s.whyFit)}</p></div>
          <div class="row"><button type="button" class="btn btn-sm ${state.savedExprSetIds[s.setId]?'btn-primary':''}" data-toggle-save-expr="${esc(s.setId)}">${state.savedExprSetIds[s.setId]?'저장됨 ★':'저장'}</button></div>
        </div>
        <div class="grid-3">${s.items.map((it,i)=>`<div class="subcard stack-sm" style="gap:5px;"><div class="row-between"><span style="font-size:10px;font-weight:800;color:var(--mint-dark);">${i+1}. ${esc(it.kind)}</span>${it.attributionBadge?`<span class="badge ${it.attributionBadge.includes('미확인')||it.attributionBadge.includes('정정')?'badge-amber':'badge-green'}" style="font-size:9.5px;">${esc(it.attributionBadge)}</span>`:''}</div><h3 class="h3">${esc(it.title)}</h3><div class="meta">${esc(it.reading)}</div><p class="p" style="font-size:12px;color:var(--text-ink);">${esc(it.meaning)}</p>${it.example?`<div style="background:#fff;border:1px solid var(--border-hairline);border-radius:8px;padding:7px;font-size:11px;">${esc(it.example)}${it.exampleKo?`<div class="meta">${esc(it.exampleKo)}</div>`:''}</div>`:''}<p class="meta" style="border-left:2px solid var(--mint);padding-left:6px;">${esc(it.footnote||it.attributionNote||it.extra||it.origin)}</p></div>`).join('')}</div>
      </section>`).join('')}
    </div>`;
  }

  function viewMap() {
    return `<div class="stack fade-in">
      <section class="card stack-sm">
        <h1 class="h2">분야별 지식 지도 (PART 19 · LEVEL 1~7)</h1>
        <p class="p"><strong>원칙: 읽음 ≠ 숙달.</strong> 레벨을 올리려면 아래 핵심 질문에 대해 본인만의 설명(최소 15자)을 직접 작성하고 확인을 통과해야 합니다.</p>
      </section>
      <div class="grid-2">
        ${data.knowledgeDomains.map(d => {
          const st = state.domainLevels[d.id] || { level: d.level, note: '' };
          const pct = Math.round(st.level / 7 * 100);
          return `<article class="card stack-sm">
            <div class="row-between"><h2 class="h3">${esc(d.name)}</h2><span class="badge badge-green">LEVEL ${st.level} / 7</span></div>
            <div class="bar-track"><div class="bar-fill" style="width:${pct}%;background:var(--mint);"></div></div>
            <p class="p" style="font-size:12px;"><strong>승급 자가 점검 질문:</strong> ${esc(d.quizPrompt)}</p>
            <textarea class="textarea" style="min-height:60px;" id="mapNote-${esc(d.id)}" placeholder="내 언어로 짧게 설명해 보세요 (15자 이상 작성 시 다음 레벨 승급 가능)">${esc(st.note || '')}</textarea>
            <div class="row-between">
              <span class="meta">${st.level >= 7 ? '최고 레벨 도달!' : '자가 설명 확인 후 +1 레벨'}</span>
              <button type="button" class="btn btn-primary btn-sm" data-level-up="${esc(d.id)}" ${st.level>=7?'disabled':''}>설명 확인 · 레벨 업</button>
            </div>
          </article>`;
        }).join('')}
      </div>
    </div>`;
  }

  function viewReview() {
    return `<div class="stack fade-in">
      <section class="card stack-sm">
        <h1 class="h2">간격 반복 복습 (1·3·7·14·30·60·90일) &amp; 능동 회상 퀴즈</h1>
        <p class="meta">정답을 먼저 보지 말고 머릿속으로 떠올린 뒤 확인하세요. 난이도 평가에 따라 다음 복습일이 자동 계산됩니다.</p>
      </section>
      <div class="stack-sm">
        ${state.srsCards.map(c => {
          const rev = !!state.srsRevealed[c.id];
          return `<article class="card stack-sm">
            <div class="row-between">
              <div class="row"><span class="badge badge-mint">주기 ${c.intervalDays}일</span><span class="badge badge-gray">다음 복습 ${esc(c.dueDate)}</span><span class="meta">최근: ${esc(c.lastRating)}</span></div>
              ${!rev ? `<button type="button" class="btn btn-primary btn-sm" data-srs-reveal="${esc(c.id)}">정답 확인</button>` : ''}
            </div>
            <h2 class="h3" style="font-size:15px;">Q. ${esc(c.question)}</h2>
            ${rev ? `
              <div class="subcard" style="background:var(--naver-soft);border-color:rgba(3,199,90,0.25);"><strong style="font-size:12px;color:var(--naver-dark);">A.</strong> <span class="p" style="color:var(--text-ink);">${esc(c.answer)}</span></div>
              <div class="row">
                <button type="button" class="btn btn-sm btn-danger" data-srs-rate="${esc(c.id)}" data-rating="again">다시 (1일)</button>
                <button type="button" class="btn btn-sm" data-srs-rate="${esc(c.id)}" data-rating="hard">어려움 (유지)</button>
                <button type="button" class="btn btn-sm btn-mint" data-srs-rate="${esc(c.id)}" data-rating="good">알맞음 (다음 주기)</button>
                <button type="button" class="btn btn-sm btn-primary" data-srs-rate="${esc(c.id)}" data-rating="easy">쉬움 (2단계)</button>
              </div>` : `<p class="meta">먼저 스스로 답을 떠올려 본 뒤 [정답 확인]을 눌러 주세요.</p>`}
          </article>`;
        }).join('')}
      </div>
    </div>`;
  }

  function viewInsta() {
    const isArt = state.instaSourceType === 'article';
    const art = isArt ? getArticle(state.instaSourceId) : getArticle('art-1');
    const expr = !isArt ? (data.expressionSets.find(s => s.setId === state.instaSourceId) || data.expressionSets[0]) : data.expressionSets[0];
    const headline = isArt ? art.title : (expr.items[0].reading + ' — ' + expr.theme);
    const caption = isArt ? `${headline}\n\n${(art.summary3&&art.summary3[0])||art.title}\n\n속도가 빨라질수록 중요한 건 무엇을 믿고 남길지 고르는 기준입니다.` : `${expr.items[0].title} (${expr.items[0].reading})\n\n${expr.lesson}\n${expr.dailyExample}`;
    const promptKo = `미니멀 한국 현대 에디토리얼 일러스트, 4:5 비율. 딥 네이비 한지 질감 배경 위 유리 구슬과 붉은 비단실이 주제("${headline}")를 상징. 텍스트 없음.`;
    return `<div class="stack fade-in">
      <section class="card stack-sm"><h1 class="h2">인스타그램 콘텐츠 작업실</h1><div class="grid-2"><select id="instaTypeSelect" class="select"><option value="article" ${isArt?'selected':''}>기사 기반</option><option value="expr" ${!isArt?'selected':''}>표현 세트 기반</option></select><select id="instaItemSelect" class="select">${isArt?data.articles.slice(0,20).map(a=>`<option value="${esc(a.id)}" ${a.id===art.id?'selected':''}>${esc(a.title.slice(0,40))}</option>`).join(''):data.expressionSets.map(s=>`<option value="${esc(s.setId)}" ${s.setId===expr.setId?'selected':''}>SET ${s.setNumber} · ${esc(s.theme)}</option>`).join('')}</select></div></section>
      <div class="grid-2">
        <section class="card stack-sm"><div class="row-between"><h2 class="h3">캡션 초안</h2><button type="button" class="btn btn-primary btn-sm" data-copy="${esc(caption)}">복사</button></div><pre class="subcard" style="white-space:pre-wrap;font-family:inherit;margin:0;font-size:12.5px;">${esc(caption)}</pre></section>
        <section class="card stack-sm"><div class="row-between"><h2 class="h3">4:5 이미지 프롬프트</h2><button type="button" class="btn btn-sm" data-copy="${esc(promptKo)}">복사</button></div><p class="subcard p">${esc(promptKo)}</p></section>
      </div>
    </div>`;
  }

  function viewVault() {
    const savedArts = data.articles.filter(a => state.savedArticleIds[a.id]);
    return `<div class="stack fade-in">
      <section class="card stack-sm"><h1 class="h2">저장한 콘텐츠 및 개인 지식 보관함</h1><p class="meta">저장 기사 ${savedArts.length}건 · A→B→C 연결 ${state.knowledgeLinks.length}건 · localStorage 영구 보관</p></section>
      <section class="card stack-sm"><h2 class="h2">A→B→C 지식 연결망</h2>${state.knowledgeLinks.map(l=>`<div class="subcard stack-sm" style="gap:4px;"><div class="row-between"><span class="badge badge-green">${esc(l.createdAt)}</span><button type="button" class="btn btn-sm" data-dl-obs-link="${esc(l.id)}">TPL_06 .md</button></div><div style="font-size:12px;"><strong>A:</strong> ${esc(l.articleTitle)}</div><div style="font-size:12px;color:var(--mint-dark);"><strong>B:</strong> ${esc(l.knowledgeB)}</div><div style="font-size:12.5px;"><strong>C:</strong> ${esc(l.insightC)}</div></div>`).join('')}</section>
      <section class="card stack-sm"><h2 class="h3">저장한 기사 (${savedArts.length}건)</h2>${savedArts.map(a=>`<div class="subcard row-between"><button type="button" style="background:none;border:0;text-align:left;padding:0;" data-open-detail="${esc(a.id)}"><strong>${esc(a.title)}</strong></button><button type="button" class="btn btn-sm" data-toggle-save-art="${esc(a.id)}">해제</button></div>`).join('')}</section>
    </div>`;
  }

  function viewDashboard() {
    const byCat = Object.entries(countBy(data.articles, a => a.category)).sort((a, b) => b[1] - a[1]);
    const maxCat = Math.max(1, byCat[0] ? byCat[0][1] : 1);
    const wordCounts = {};
    data.articles.forEach(a => {
      (a.title.match(/[가-힣A-Za-z]{2,}/g) || []).forEach(w => {
        const lw = w.toLowerCase();
        if (['the','and','for','with','from','that','this','are','its','into','over','more'].includes(lw)) return;
        wordCounts[w] = (wordCounts[w] || 0) + 1;
      });
    });
    const topWords = Object.entries(wordCounts).sort((a, b) => b[1] - a[1]).slice(0, 10);
    const weakDomains = data.knowledgeDomains.filter(d => (state.domainLevels[d.id] || {level:d.level}).level <= 2);

    return `<div class="stack fade-in">
      ${renderSourceBanner()}
      <div class="grid-4">
        <div class="card card-sm"><div class="meta">적재 기사</div><div class="h1">${data.articles.length}건</div></div>
        <div class="card card-sm"><div class="meta">심층(18항목)</div><div class="h1">${data.articles.filter(a=>a.tier==='deep').length}건</div></div>
        <div class="card card-sm"><div class="meta">A→B→C 연결</div><div class="h1" style="color:var(--mint-dark);">${state.knowledgeLinks.length}건</div></div>
        <div class="card card-sm"><div class="meta">취약 분야</div><div class="h1" style="color:var(--amber-tx);">${weakDomains.length}개</div></div>
      </div>
      <div class="grid-2">
        <section class="card stack-sm"><h2 class="h2">카테고리 분포</h2>${byCat.map(([c,v])=>`<div><div class="row-between" style="font-size:12px;"><strong>${esc(c)}</strong><span class="meta">${v}건</span></div><div class="bar-track"><div class="bar-fill" style="width:${Math.round(v/maxCat*100)}%;background:var(--naver);"></div></div></div>`).join('')}</section>
        <section class="card stack-sm"><h2 class="h2">반복 등장 키워드 (실제 기사 제목 집계)</h2><div class="row">${topWords.map(([w,n])=>`<span class="badge badge-mint">${esc(w)} · ${n}</span>`).join('')}</div><h3 class="h3" style="margin-top:8px;">보완이 필요한 지식 영역 (LEVEL ≤ 2)</h3><div class="row">${weakDomains.map(d=>`<span class="badge badge-amber">${esc(d.name.replace('PART19 · ',''))}</span>`).join('')}</div></section>
      </div>
      <section class="card stack-sm">
        <div class="row-between"><h2 class="h2">GitHub Pages 배포 파일 · 단일 진실 원천</h2><a href="README.md" target="_blank" class="btn btn-sm">README.md ↗</a></div>
        <div class="grid-3">${data.meta.singleSourceFiles.map(fn=>`<div class="subcard row-between" style="padding:10px 12px;"><span class="mono" style="font-size:12px;font-weight:700;">${esc(fn)}</span><span class="badge badge-green">SSOT</span></div>`).join('')}</div>
      </section>
    </div>`;
  }

  function viewExport() {
    const art = getArticle(state.exportTargetArtId);
    const previewMd = buildObsidianArticleNote(art);
    return `<div class="stack fade-in">
      <section class="card stack-sm">
        <h1 class="h2">My_Growth_OS v3.2 맞춤 Obsidian 내보내기 &amp; 백업</h1>
        <p class="p">첨부해 주신 <code>My_Growth_OS_v3.2.zip</code>의 실제 폴더명과 템플릿 Frontmatter(<code>date</code>, <code>tags</code>, <code>article_id</code>, <code>source</code>) 및 <code>[[위키링크]]</code> 규칙에 정확히 맞춰 생성합니다.</p>
        <div class="table-wrap"><table class="table">
          <thead><tr><th>내보낼 내용</th><th>보관함 저장 폴더</th><th>적용 템플릿</th><th>다운로드</th></tr></thead>
          <tbody>
            <tr><td><strong>선택 기사 브리핑 노트</strong></td><td><span class="mono">04_Insights/</span></td><td><code>TPL_05_기사브리핑.md</code></td><td><button type="button" class="btn btn-primary btn-sm" data-dl-obs-art="${esc(art.id)}">.md 저장</button></td></tr>
            <tr><td><strong>A→B→C 인사이트 노트 (전체)</strong></td><td><span class="mono">04_Insights/</span></td><td><code>TPL_06_인사이트_이종병렬.md</code></td><td><button type="button" class="btn btn-mint btn-sm" id="btnExpAllLinksMd">통합 .md</button></td></tr>
            <tr><td><strong>오늘의 일일 노트</strong></td><td><span class="mono">05_Daily/${esc(state.selectedDate)}.md</span></td><td><code>TPL_01_일일체크리스트.md</code></td><td><button type="button" class="btn btn-sm" id="btnExpDailyMd">.md 저장</button></td></tr>
            <tr><td><strong>주간 동향 리뷰</strong></td><td><span class="mono">04_Insights/</span></td><td><code>TPL_02_주간리뷰.md</code></td><td><button type="button" class="btn btn-sm" id="dlObsWeeklyBtn">.md 저장</button></td></tr>
            <tr><td><strong>영어 속담·숙어 단어장</strong></td><td><span class="mono">03_English/단어장_영어_능동어휘.md</span></td><td>기존 단어장 형식</td><td><button type="button" class="btn btn-sm" id="dlObsEnVocab">.md 저장</button></td></tr>
            <tr><td><strong>한국어 사자성어 단어장</strong></td><td><span class="mono">04_Insights/단어장_한국어_능동어휘.md</span></td><td>기존 단어장 형식</td><td><button type="button" class="btn btn-sm" id="dlObsKoVocab">.md 저장</button></td></tr>
          </tbody>
        </table></div>
      </section>

      <div class="grid-2">
        <section class="card stack-sm">
          <h2 class="h3">범용 백업 내보내기 &amp; JSON 복원</h2>
          <div class="grid-3"><button type="button" class="btn btn-primary btn-sm" id="btnExpJson">JSON 백업</button><button type="button" class="btn btn-sm" id="btnExpCsv">CSV 저장</button><button type="button" class="btn btn-sm" id="btnExpTxt">TXT 저장</button></div>
          <input type="file" id="importJsonInput" accept="application/json,.json" class="input" />
        </section>
        <section class="card stack-sm">
          <h2 class="h3">미리보기 대상 기사 선택</h2>
          <select id="exportArtPicker" class="select">${data.articles.slice(0,25).map(x=>`<option value="${esc(x.id)}" ${x.id===art.id?'selected':''}>${esc(x.title.slice(0,44))}</option>`).join('')}</select>
          <p class="meta">저장 위치 안내: <code>My_Growth_OS/04_Insights/${esc(state.selectedDate)}_${esc(safeFilename(art.title))}.md</code></p>
        </section>
      </div>

      <section class="card stack-sm">
        <div class="row-between"><h2 class="h3">TPL_05_기사브리핑.md 생성 미리보기</h2><button type="button" class="btn btn-sm" data-copy="${esc(previewMd)}">전체 복사</button></div>
        <pre class="code-box mono">${esc(previewMd)}</pre>
      </section>
    </div>`;
  }


  /* =========================================================
   * Phase 3: Navigation Groups, Verified Data, Global Search & 8 Modules
   * ========================================================= */
  const NAV_GROUPS = [
    {
      id: 'brief',
      label: '핵심 브리핑',
      tabs: [
        { id: 'home', label: '오늘의 브리핑' },
        { id: 'news', label: '뉴스레터' },
        { id: 'detail', label: '상세·A→B→C' },
        { id: 'reports', label: '동향 리포트' },
        { id: 'opinions', label: 'OPINION 3선' },
        { id: 'history', label: '역사·맥락' }
      ]
    },
    {
      id: 'p3',
      label: '사고·융합 P3',
      tabs: [
        { id: 'debate', label: '토론 채팅', p3: true },
        { id: 'fusion', label: '융합·전이', p3: true },
        { id: 'thinking', label: '사고력 훈련', p3: true },
        { id: 'graph', label: '지식 그래프', p3: true },
        { id: 'growth', label: '성장 기록', p3: true }
      ]
    },
    {
      id: 'learn',
      label: '언어·표현',
      tabs: [
        { id: 'expr', label: '사자성어·표현' },
        { id: 'expressLab', label: '표현력 훈련', p3: true },
        { id: 'lang', label: '언어 학습실', p3: true },
        { id: 'map', label: '지식 지도' },
        { id: 'review', label: '복습·퀴즈' }
      ]
    },
    {
      id: 'tools',
      label: '도구·저장',
      tabs: [
        { id: 'contextGen', label: 'AI 컨텍스트', p3: true },
        { id: 'insta', label: '인스타 작업실' },
        { id: 'vault', label: '보관함' },
        { id: 'dashboard', label: '관심사 대시보드' },
        { id: 'export', label: 'Obsidian·내보내기' }
      ]
    }
  ];

  function getGroupForTab(tabId) {
    for (let i = 0; i < NAV_GROUPS.length; i++) {
      if (NAV_GROUPS[i].tabs.some(t => t.id === tabId)) return NAV_GROUPS[i].id;
    }
    return 'brief';
  }

  const PHASE3_DATA = {
    debateSteps: [
      { key: 0, label: '내 주장 요약', prompt: '이 주제에 대한 현재 내 입장을 한 문장으로 명확히 적어보세요.', coachHint: '찬성/반대/조건부 중 하나로 선명하게 시작하고 모호한 표현("글쎄요", "어느 정도")을 줄여보세요.' },
      { key: 1, label: '핵심 전제', prompt: '내 주장이 참이 되기 위해 반드시 깔려 있는 가정 1~2가지는 무엇인가요?', coachHint: '전제가 틀리면 결론 전체가 흔들립니다. "소비 패턴이 유지된다", "기술 검증이 끝났다" 같은 숨은 가정을 찾아보세요.' },
      { key: 2, label: '논리적 강점', prompt: '내 주장에서 가장 설득력 있는 이유나 구조적 연결고리는 무엇인가요?', coachHint: '단순 감정이나 호불호보다 비용·인센티브·시간 축에서 설명하면 강점이 선명해집니다.' },
      { key: 3, label: '논리적 약점·맹점', prompt: '상대방이 가장 먼저 공격할 만한 취약점이나 빠뜨린 변수는 무엇인가요?', coachHint: '샘플 편향, 단기 성과 과대평가, 예외 사례 누락 여부를 스스로 점검해 보세요.' },
      { key: 4, label: '찬성 근거', prompt: '내 주장을 뒷받침하는 검증된 기사 사실([FACT])이나 사례를 적어보세요.', coachHint: '12/15~19 브리핑의 수치나 출처가 있는 사실 1~2개를 직접 연결해 보세요.' },
      { key: 5, label: '반대 근거', prompt: '내 입장과 충돌하는 유력한 반론이나 데이터는 무엇인가요?', coachHint: '상대방 입장을 가장 강한 버전(Steelman)으로 대신 써 보면 논리가 단단해집니다.' },
      { key: 6, label: '다른 관점', prompt: '기업·소비자·노동자·규제당국 등 다른 이해관계자는 이 문제를 어떻게 볼까요?', coachHint: '같은 사건도 위치에 따라 기회로도, 비용으로도 보입니다. 2개 이상의 시선을 적어보세요.' },
      { key: 7, label: '실제 사례', prompt: '최근 브리핑이나 역사적 사례에서 유사한 패턴을 하나 연결해 보세요.', coachHint: '비슷한 점과 다른 점을 한 줄씩 비교하면 단순 유추 오류를 피할 수 있습니다.' },
      { key: 8, label: '사실 vs 추정 구분', prompt: '지금까지 적은 내용 중 확인된 [FACT]와 내 해석·추정([INFERENCE]/[UNCERTAIN])을 분리해 보세요.', coachHint: '아직 확인되지 않은 미래 예측은 단정 대신 조건문("~라면")으로 바꿔 써 보세요.' },
      { key: 9, label: '최종 판단 & 실행', prompt: '모든 검토를 마친 뒤 수정된 최종 결론과 앞으로 확인할 체크포인트 1가지를 적으세요.', coachHint: '좋은 토론은 이기는 것이 아니라 더 정교한 판단 기준으로 업데이트하는 과정입니다.' }
    ],
    debateTopics: [
      { id: 'dt-1', articleId: 'art-1', title: '신세계 강남점 연매출 4조 원 성과는 온라인 중심 시대에도 지속 가능할까?' },
      { id: 'dt-2', articleId: 'art-2', title: 'Anthropic "Claude Conjectures" 같은 AI 가설 대량 생성은 과학 발전을 가속할까, 검증 병목을 키울까?' },
      { id: 'dt-3', articleId: 'art-2', title: 'AI 확산은 일자리 대체 위험보다 역량 증강·신규 소득 기회가 더 클까?' },
      { id: 'dt-4', articleId: 'art-1', title: '의료·법률 등 고위험 분야에서 AI 학습·보조의 최종 책임은 누구에게 있어야 할까?' }
    ],
    fusionCards: [
      {
        id: 'fus-1',
        title: 'AI × 노동경제 × 조직문화',
        domains: ['AI·과학', '노동경제', '조직문화'],
        commonPrinciple: '도구가 생산 비용을 급감시키면 핵심 가치는 "직접 실행"에서 "무엇을 묻고 검증할 것인가(문제 정의·판단)"로 이동합니다.',
        differences: '과학 연구(Claude Conjectures)에서는 검증 병목이, 노동시장(David Autor)에서는 중숙련 보완 여부가, 일반 대중 인식(YouGov)에서는 통제 상실 불안이 가장 먼저 드러납니다.',
        evidence: [
          { label: 'Anthropic Claude Conjectures (270개 가설)', tab: 'detail', id: 'art-2' },
          { label: 'David Autor: AI와 일자리·소득 (OPINION)', tab: 'opinions', id: 'op-1' },
          { label: 'YouGov AI 사회 인식 조사 (OPINION)', tab: 'opinions', id: 'op-3' }
        ],
        application: '취업·이직 준비 시 "AI를 쓸 줄 안다"가 아니라 "AI가 만든 초안의 오류를 검증하고 실무 기준에 맞게 다듬은 경험"으로 포트폴리오를 재구성하세요.'
      },
      {
        id: 'fus-2',
        title: '유통·리테일 × 공간심리 × 지역경제',
        domains: ['리테일·비즈니스', '공간심리', '지역경제'],
        commonPrinciple: '디지털이 탐색 비용을 0에 가깝게 만들수록, 오프라인 공간은 "구매 장소"가 아닌 "경험·신뢰·상징적 목적지"일 때만 선택받습니다.',
        differences: '온라인은 효율·최저가 중심의 거래 공간이고, 초대형 랜드마크 백화점은 체류·발견·사회적 증명을 판매하는 목적지입니다.',
        evidence: [
          { label: '신세계 강남점 국내 최초 연매출 4조 원 돌파', tab: 'detail', id: 'art-1' },
          { label: '역사적 맥락: 파리 봉마르셰 → 신세계 강남점', tab: 'history', id: 'his-1' }
        ],
        application: '내 강점이나 콘텐츠도 "범용 정보 모음"이 아니라 "특정 독자가 일부러 다시 찾는 목적지(명확한 관점·정리 포맷)"로 설계할 때 재방문율이 올라갑니다.'
      },
      {
        id: 'fus-3',
        title: '역사 × 과학방법론 × AI 검증',
        domains: ['역사·맥락', '과학방법론', '형식 검증'],
        commonPrinciple: '대규모 생성 능력의 폭발 뒤에는 반드시 "신뢰할 수 있는 검증 인프라"가 병목이자 승부처가 됩니다.',
        differences: '과거 인쇄술·계산혁명은 인간 동료평가 중심의 느린 검증이 가능했지만, AI 시대에는 Lean 같은 기계적 형식 검증·재현성 기준이 필수로 떠오릅니다.',
        evidence: [
          { label: 'Science 2026: AI 수학·Lean 1,700만 줄 형식 증명', tab: 'reports', id: 'reports' },
          { label: '사자성어 세트 2: 실사구시 · The proof is in the pudding', tab: 'expr', id: 'set-2' }
        ],
        application: '학습·글쓰기에서도 "많이 모으기(수집)"보다 "원문 출처 확인·수치 검증·[FACT]/[INFERENCE] 분리" 루틴이 신뢰도를 만듭니다.'
      },
      {
        id: 'fus-4',
        title: '의료·보안 × 신뢰 거버넌스 × 교육',
        domains: ['보안·신뢰', '거버넌스', '교육'],
        commonPrinciple: '불확실성이 큰 영역일수록 기술 정확도만큼이나 "책임 소재의 명확성"과 "초보자 교육 설계"가 도입 속도를 결정합니다.',
        differences: '단순 생산성 도구는 오류를 즉시 고치면 되지만, 의료·보안에서는 1%의 오판이 치명적 비용과 신뢰 붕괴로 이어집니다.',
        evidence: [
          { label: 'The Guardian: AI를 학습시키는 의사들 (OPINION)', tab: 'opinions', id: 'op-2' },
          { label: '사자성어 세트 5: 유비무환 · 신뢰 구축 원칙', tab: 'expr', id: 'set-5' }
        ],
        application: '조직이나 팀 프로젝트에서 AI 결과를 공유할 때 "어디까지 확인했고 어디가 불확실한지" 한 줄 표시하는 습관만으로도 실무 신뢰도가 크게 높아집니다.'
      }
    ],
    thinkingModels: [
      { id: 'tm-1', name: '제1원칙 사고', en: 'First Principles', caseArtId: 'art-1', problem: '오프라인 백화점이 온라인 쇼핑에 밀려 쇠퇴한다는 통념 속에서, 신세계 강남점은 왜 단일 점포 연매출 4조 원을 달성했을까?', questions: ['사람들이 "물건을 사는 이유"와 "매장에 직접 가는 이유"를 끝까지 쪼개면 무엇이 남는가?', '온라인이 절대 복제하기 어려운 물리적·심리적 요소는 무엇인가?'], approach: '관성("백화점=물건 파는 곳")을 해체해 희소 럭셔리 접근권·직접 체험·목적지형 팝업이라는 근본 요소로 재조립하면, 왜 비서울권 방문객 비중이 절반을 넘는지 구조적으로 보입니다.' },
      { id: 'tm-2', name: '시스템 사고', en: 'Systems Thinking', caseArtId: 'art-2', problem: 'AI가 연구 가설을 270개 단위로 대량 생산하기 시작하면 전체 과학 생태계에서는 어떤 지연 효과와 병목이 생길까?', questions: ['가설 생성 속도가 빨라질 때 다음 단계(실험·동료평가·재현성)는 어떤 피드백 루프를 겪는가?', '양의 폭발이 오히려 전체 신뢰를 떨어뜨릴 수 있는 조건은?'], approach: '부분 최적화(생성 속도↑)가 전체 병목(검증 용량 한계)을 악화시키는 전형적 시스템 지연입니다. 보상·검증 인프라가 함께 커져야 순기능이 유지됩니다.' },
      { id: 'tm-3', name: '비판적 사고', en: 'Critical Thinking', caseArtId: 'art-1', problem: '"단일 점포 4조 원 돌파"라는 헤드라인만 보고 투자나 커리어 판단을 내릴 때 놓치기 쉬운 맹점은?', questions: ['이 수치에서 VIP 의존도와 외부 변수(환율·관광객·소비양극화)를 빼면 기초체력은 얼마인가?', '확인된 사실과 홍보성 해석이 섞여 있지는 않은가?'], approach: '화려한 총량(매출)을 비중·집중도(VIP 52%, 비서울 50.1%)와 지속 가능성으로 분해해 읽어야 과장이나 착시를 피할 수 있습니다.' },
      { id: 'tm-4', name: '역발상 사고', en: 'Inversion', caseArtId: 'art-1', problem: '성공 전략을 찾는 대신, "어떻게 하면 최고 랜드마크 점포가 3년 안에 경쟁력을 잃을까?"를 거꾸로 생각해 보자.', questions: ['핵심 VIP와 팝업 화제성을 가장 빠르게 망가뜨리는 선택은 무엇인가?', '그 실패 조건을 막는 최소 방어선은?'], approach: '성공 공식을 나열하기보다 실패 요인(대기 피로·차별화 상실·운영 품질 저하·경기 급랭 시 고정비 부담)을 제거하는 쪽이 실행 가능한 리스크 관리로 이어집니다.' },
      { id: 'tm-5', name: '확률적 사고', en: 'Probabilistic', caseArtId: 'art-2', problem: 'AI 일자리 영향에 대해 "다 사라진다"와 "오히려 는다"가 팽팽히 맞설 때, 불확실성 속에서 어떻게 판단해야 할까?', questions: ['극단적 이분법 대신 3가지 시나리오(고용 감소 / 역할 전환 / 수요 확대)의 가능성과 조건은?', '어떤 선행 지표가 바뀌면 내 확률 추정을 업데이트해야 하는가?'], approach: '100% 예언을 포기하고 시나리오별 조건부 확률과 트리거 지표(실제 채용 공고 요건, 초임 직무 비중 등)를 추적하는 것이 합리적입니다.' },
      { id: 'tm-6', name: '귀납·연역 사고', en: 'Inductive & Deductive', caseArtId: 'art-2', problem: '개별 AI 성공 사례 몇 건(귀납)만으로 "우리 팀도 즉시 효과가 난다"고 결론 내리기 위험한 이유는?', questions: ['그 사례의 전제 조건(데이터 품질·예산·규제)이 우리 상황에 성립하는가?', '반례 1개가 나오면 일반화 주장은 어떻게 수정되는가?'], approach: '사례(귀납)는 가설을 세우는 데 쓰고, 실제 적용 전에는 전제 조건과 제약(연역)을 점검해야 성급한 일반화를 피할 수 있습니다.' },
      { id: 'tm-7', name: '역사적 사고', en: 'Historical Thinking', caseArtId: 'art-1', problem: '19세기 파리 봉마르셰 백화점 탄생과 2026년 신세계 강남점 4조 원 돌파 사이에서 변하지 않은 것과 완전히 달라진 것은?', questions: ['도시 랜드마크로서의 역할은 어떻게 이어졌는가?', '디지털·SNS·글로벌 관광 환경이 바꾼 결정적 차이는 무엇인가?'], approach: '과거를 그대로 복제(단순 비유)하는 대신 "연속된 원리(목적지·신뢰)"와 "단절된 변수(디지털 대체재·글로벌 유동성)"를 분리해 보아야 합니다.' },
      { id: 'tm-8', name: '전략적 사고', en: 'Strategic Thinking', caseArtId: 'art-1', problem: '취업 준비생·주니어 입장에서 AI·리테일 변화 속에 "남들이 쉽게 따라 하지 못하는 나만의 포지션"은 어디일까?', questions: ['단순 반복 작업 영역과 교차 판단 영역 중 내 시간의 80%를 어디에 투자할 것인가?', '단기 성과와 장기 자산이 동시에 쌓이는 행동은?'], approach: '경쟁이 몰리는 "도구 단순 사용" 대신, 도메인 맥락 + 검증 습관 + 글쓰기·말하기 통합 역량처럼 복리로 쌓이는 희소 조합을 택하는 것이 전략적입니다.' },
      { id: 'tm-9', name: '디자인 씽킹', en: 'Design Thinking', caseArtId: 'art-2', problem: '일반 사용자가 AI에 대해 "자주 쓰지만 통제 불능이 걱정된다"고 답할 때(YouGov 조사), 제품을 어떻게 다시 설계해야 할까?', questions: ['사용자가 불안을 느끼는 정확한 순간(근거 불명, 오류 책임, 변화 속도)은 언제인가?', '작고 안전한 실험으로 신뢰를 회복하는 UX는?'], approach: '기능을 더 넣는 대신 [출처 표시], [확실/불확실 구분], [사용자 승인 단계]처럼 사용자가 통제감을 회복하는 인터페이스부터 설계하는 것이 핵심입니다.' },
      { id: 'tm-10', name: '게임 이론', en: 'Game Theory', caseArtId: 'art-2', problem: 'AI 기업들이 안전 검증을 천천히 하고 싶어도 속도 경쟁을 멈추기 어려운 구조적 이유는 무엇일까?', questions: ['선발 주자 이득(네트워크·데이터)과 후발 불이익이 플레이어 행동을 어떻게 밀어붙이는가?', '개별 기업이 아닌 공동 규칙이 작동하는 조건은?'], approach: '선의나 호소만으로는 죄수의 딜레마가 풀리지 않습니다. 검증 인센티브·공개 평가·책임 구조 같은 게임의 규칙을 설계해야 균형점이 이동합니다.' },
      { id: 'tm-11', name: '인과적 사고', en: 'Causal Thinking', caseArtId: 'art-1', problem: '"팝업스토어를 많이 열어서 매출이 올랐다"는 문장에서 상관관계와 인과관계를 어떻게 구분할 수 있을까?', questions: ['원래 유동인구가 많은 핵심 점포라서 팝업도 잘된 것(역인과/교란변수)은 아닐까?', '팝업이 없는 대조군 기간과 비교할 수 있는가?'], approach: '두 지표가 함께 움직인다고 원인-결과는 아닙니다. 시간 순서·교란변수(입지·경기·VIP 마케팅)·대조군을 따져야 진짜 레버를 찾을 수 있습니다.' },
      { id: 'tm-12', name: '메타인지', en: 'Metacognition', caseArtId: 'art-2', problem: '오늘 기사를 읽고 고개를 끄덕였을 때, "정말 내가 이해한 것"과 "이해한 것 같은 착각"을 어떻게 구분할까?', questions: ['자료를 덮고 12세 아이에게 30초 안에 설명할 수 있는가?', '내가 아직 모르는 핵심 빈칸 1개는 무엇인가?'], approach: '읽기(입력)와 이해(출력)는 다릅니다. 백지에 A→B→C를 써 보고, 막히는 지점·질문하지 못하는 지점을 찾는 것이 가장 빠른 메타인지 훈련입니다.' }
    ],
    expressChecklists: [
      { id: 'ec-1', name: '말하기 (PREP)', items: ['결론(Point)을 첫 문장에 말했는가?', '이유(Reason)를 1~2개로 압축했는가?', '구체적 사례·수치(Example)를 1개 넣었는가?', '다시 결론과 행동(Point)으로 닫았는가?'] },
      { id: 'ec-2', name: '글쓰기 (두괄식 3단)', items: ['제목만 보고 핵심 주장이 보이는가?', '[사실]과 [내 생각]이 문장상 구분되는가?', '한 문장이 60자를 넘어 늘어지지 않는가?'] },
      { id: 'ec-3', name: '발표·면접 (1분 피치)', items: ['듣는 사람의 관심사(문제)로 시작했는가?', '내 역할·검증 과정·배운 점이 드러나는가?', '예상 반론 1개에 대비한 한 줄 답변이 있는가?'] },
      { id: 'ec-4', name: '토론 (균형·존중)', items: ['상대방 핵심 주장을 왜곡 없이 요약했는가?', '사람이 아닌 전제와 근거를 반박했는가?', '불확실한 지점을 솔직히 인정했는가?'] }
    ],
    langCards: [
      {
        id: 'lc-1',
        theme: '성공할 때의 대비 (거안사위 · art-1 연계)',
        ko: '호황일 때일수록 다음 위기와 변동성을 미리 준비한다.',
        enNatural: "Success breeds complacency, so we should prepare for the downturn while things are still going well.",
        enSimple: "Even when we are winning today, we should save energy and get ready for hard days.",
        enLiteral: "성공은 안주함을 낳으므로, 일이 아직 잘될 때 침체기에 대비해야 한다.",
        enFree: "잘나갈 때 방심하지 말고 미리 대비해야 합니다.",
        enNuance: "'breed complacency(안주를 낳다)'는 비즈니스 리포트·면접에서 매우 자연스럽고 절제된 표현입니다.",
        enContext: "분기 회고, 프로젝트 리스크 점검, 면접에서 '위기관리 태도' 설명 시",
        zhText: '居安思危 (jū ān sī wēi)',
        zhPinyin: 'jū ān sī wēi',
        zhMeaning: '편안한 곳에 있을 때도 위험을 생각한다.',
        zhExample: '公司业绩虽然很好，但我们要居安思危，提前做好风险准备。',
        zhCulture: '《춘추좌씨전》에서 유래한 고전 표현으로, 오늘날 중국 비즈니스 회의·연설에서도 리스크 관리의 핵심 사자성어로 자주 쓰입니다.'
      },
      {
        id: 'lc-2',
        theme: '말보다 검증된 결과 (실사구시 · art-2 연계)',
        ko: '그럴듯한 가설이나 계획보다 실제 데이터와 검증된 결과가 진실을 증명한다.',
        enNatural: "Ideas are cheap; the proof is in the pudding when it comes to real-world verification.",
        enSimple: "Anyone can talk about a cool idea, but you only know if it works when you test it.",
        enLiteral: "아이디어는 싸다. 현실 검증에 있어 증명은 푸딩 속에 들어 있다.",
        enFree: "말로 하는 계획보다 직접 검증된 결과가 답입니다.",
        enNuance: "'The proof is in the pudding'은 구어·에세이에서 '결과를 봐야 안다'는 뜻으로 쓰이며, 격식 있는 문서에서는 'empirical evidence speaks for itself'로 바꿔 씁니다.",
        enContext: "AI 결과물 검증, 포트폴리오 성과 강조, 실험 문화 설명 시",
        zhText: '纸上谈兵 (zhǐ shàng tán bīng)',
        zhPinyin: 'zhǐ shàng tán bīng',
        zhMeaning: '종이 위에서만 병법을 논한다(실전 없는 탁상공론).',
        zhExample: '光有理论不够，我们要避免纸上谈兵，必须通过实验来验证。',
        zhCulture: '중국 조나라 장군 조괄의 고사에서 유래했으며, 현대에도 실행·검증 없는 기획안을 경계할 때 널리 쓰입니다.'
      },
      {
        id: 'lc-3',
        theme: 'AI와 인간의 역할·불안 (OPINION 3선 연계)',
        ko: '사람들은 AI를 더 자주 쓰지만, 통제력 상실과 일자리 변화에 대한 우려도 함께 커지고 있다.',
        enNatural: "People are adopting AI more frequently, yet concerns over losing control and job displacement are growing.",
        enSimple: "More people use AI every day, but many still worry it could change too fast or take away jobs.",
        enLiteral: "사람들은 AI를 더 자주 도입하고 있지만, 통제 상실과 일자리 대체에 대한 우려가 커지고 있다.",
        enFree: "AI 활용은 늘지만 불안감도 동시에 확대되고 있습니다.",
        enNuance: "'job displacement'는 단순 해고(layoff)보다 기술 변화에 따른 '직무 대체·이동'을 중립적으로 가리키는 경제 용어입니다.",
        enContext: "시장 동향 요약, AI 도입 윤리 토론, 영어 자기소개/인터뷰",
        zhText: '未雨绸缪 (wèi yǔ chóu móu)',
        zhPinyin: 'wèi yǔ chóu móu',
        zhMeaning: '비가 오기 전에 뽕나무 뿌리 껍질로 둥지를 엮는다(유비무환).',
        zhExample: '面对AI带来的变化，我们应该未雨绸缪，持续提升自己的核心能力。',
        zhCulture: '《시경》에서 유래한 표현으로, 한국의 "유비무환"과 가장 결이 가까운 중국어 상용 성어입니다.'
      }
    ],
    growthTopics: [
      { id: 'gr-1', week: '1주차', title: '신념 vs 고집', desc: '끝까지 지켜야 할 원칙과, 새로운 사실 앞에서 기꺼이 수정해야 할 아집의 경계를 점검합니다.', prompt: '최근 내 생각이 틀렸을 수 있다는 신호를 보았을 때, 나는 방어적으로 반응했나요 아니면 호기심으로 확인했나요?' },
      { id: 'gr-2', week: '2주차', title: '친절 vs 자기희생', desc: '타인을 돕는 따뜻함과, 내 에너지를 소진시키지 않는 건강한 경계선의 균형을 돌아봅니다.', prompt: '거절하고 싶었지만 미안해서 받아들였던 순간이 있었나요? 다음에는 어떻게 정중하게 경계를 세울까요?' },
      { id: 'gr-3', week: '3주차', title: '겸손과 자신감의 균형', desc: '모르는 것은 솔직히 인정하면서도, 내가 쌓아온 경험과 가능성을 스스로 깎아내리지 않는 태도.', prompt: '최근 스스로를 지나치게 낮춰 말하거나, 반대로 잘 모르는 것을 아는 척했던 순간은?' },
      { id: 'gr-4', week: '4주차', title: '갈등 조정과 경청', desc: '상대방의 말을 반박 준비가 아닌 이해의 목적으로 듣는 연습.', prompt: '의견이 달랐던 대화에서 상대방이 진짜로 걱정하거나 지키고 싶어 했던 핵심은 무엇이었을까요?' },
      { id: 'gr-5', week: '5주차', title: '실패 수용과 회복탄력성', desc: '결과에 내 전체 가치를 묶지 않고, 다음 실험을 위한 데이터로 분리해서 받아들이기.', prompt: '아쉬웠던 경험 하나를 "내 부족함"이 아니라 "다음 번에 바꿀 수 있는 조건" 한 줄로 바꿔 적는다면?' },
      { id: 'gr-6', week: '6주차', title: '비교 심리와 나만의 속도', desc: '전환기(쉬었음·취업 준비)에 타인의 타임라인과 나를 비교하며 흔들릴 때 중심을 잡는 기록.', prompt: '오늘 내가 남과 비교하느라 놓친, 작지만 분명히 나아진 나만의 한 걸음은 무엇인가요?' }
    ]
  };

  /* ---------- Global Unified Search Engine ---------- */
  function highlightText(text, query) {
    const raw = String(text || '');
    if (!query) return esc(raw);
    const safeQ = query.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    try {
      const re = new RegExp('(' + safeQ + ')', 'gi');
      return raw.split(re).map((part, i) => i % 2 === 1 ? '<mark class="search-hl">' + esc(part) + '</mark>' : esc(part)).join('');
    } catch (e) {
      return esc(raw);
    }
  }

  function trimSnippet(text, query, maxLen) {
    const raw = String(text || '').replace(/\s+/g, ' ').trim();
    const limit = maxLen || 96;
    if (!query) return raw.slice(0, limit) + (raw.length > limit ? '…' : '');
    const idx = raw.toLowerCase().indexOf(query.toLowerCase());
    if (idx === -1) return raw.slice(0, limit) + (raw.length > limit ? '…' : '');
    const start = Math.max(0, idx - 28);
    const end = Math.min(raw.length, idx + query.length + 62);
    return (start > 0 ? '…' : '') + raw.slice(start, end) + (end < raw.length ? '…' : '');
  }

  function buildSearchIndex() {
    const docs = [];
    // 1. 기사
    data.articles.forEach(a => {
      docs.push({
        type: '기사',
        badge: 'badge-green',
        tab: 'detail',
        targetId: a.id,
        title: a.title,
        subtitle: (a.archiveDate || '') + ' · ' + (a.category || '') + ' · ' + (a.sourceDisplay || a.source || ''),
        haystack: [a.title, a.subtitle, a.category, a.sourceDisplay, a.source, a.codeId, (a.tags || []).join(' '), (a.summary3 || []).join(' '), (a.summary4 || []).join(' '), a.coreClaim].join(' ')
      });
    });
    // 2. A→B→C 지식 연결 메모
    state.knowledgeLinks.forEach(l => {
      docs.push({
        type: 'A→B→C',
        badge: 'badge-mint',
        tab: 'detail',
        targetId: l.articleId || 'art-1',
        title: (l.articleTitle || '지식 연결') + ' → ' + (l.insightC || '').slice(0, 28),
        subtitle: '내 지식 연결 메모 · ' + (l.createdAt || ''),
        haystack: [l.articleTitle, l.knowledgeB, l.insightC, (l.tags || []).join(' ')].join(' ')
      });
    });
    // 3. 표현 5세트
    data.expressionSets.forEach(s => {
      const itemsText = (s.items || []).map(it => [it.kind, it.title, it.reading, it.meaning, it.example, it.source].join(' ')).join(' ');
      docs.push({
        type: '표현',
        badge: 'badge-amber',
        tab: 'expr',
        targetId: s.setId,
        title: '세트 ' + s.setNumber + ' · ' + s.theme,
        subtitle: s.linkedArticleLabel || s.date,
        haystack: [s.theme, s.whyFit, s.lesson, s.dailyExample, itemsText].join(' ')
      });
    });
    // 4. OPINION 3선
    data.opinions.forEach(op => {
      docs.push({
        type: 'OPINION',
        badge: 'badge-blue',
        tab: 'opinions',
        targetId: op.id,
        title: op.title,
        subtitle: op.author + ' · ' + op.source,
        haystack: [op.title, op.author, op.source, op.coreClaim, op.grounds, op.takeaway, op.counterargument, op.easyEn, op.koTrans].join(' ')
      });
    });
    // 5. 역사적 맥락 DB
    data.historyCases.forEach(h => {
      docs.push({
        type: '역사·맥락',
        badge: 'badge-gray',
        tab: 'history',
        targetId: h.id,
        title: h.title,
        subtitle: h.era,
        haystack: [h.title, h.era, h.background, (h.events || []).join(' '), h.actors, h.causal, h.similarity, h.difference, h.futureImpact].join(' ')
      });
    });
    // 6. 동향 리포트
    if (typeof TREND_DATA !== 'undefined' && TREND_DATA) {
      (TREND_DATA.megaTrends || []).forEach((m, i) => {
        docs.push({
          type: '동향 리포트',
          badge: 'badge-green',
          tab: 'reports',
          targetId: 'mega-' + i,
          title: m.title,
          subtitle: '공통 방향성 · ' + (m.categories || []).join(', '),
          haystack: [m.title, m.body, m.interpretation, (m.categories || []).join(' ')].join(' ')
        });
      });
      (TREND_DATA.categories || []).forEach(c => {
        docs.push({
          type: '동향 리포트',
          badge: 'badge-green',
          tab: 'reports',
          targetId: 'cat-' + c.name,
          title: '[카테고리 동향] ' + c.name,
          subtitle: '서술형 시장 흐름 분석',
          haystack: [c.name, c.flow, c.watchpoint].join(' ')
        });
      });
    }
    // 7. Phase 3 융합·사고법·언어·성장 기록
    PHASE3_DATA.fusionCards.forEach(f => {
      docs.push({
        type: '융합·전이',
        badge: 'badge-mint',
        tab: 'fusion',
        targetId: f.id,
        title: f.title,
        subtitle: (f.domains || []).join(' · '),
        haystack: [f.title, (f.domains || []).join(' '), f.commonPrinciple, f.differences, f.application].join(' ')
      });
    });
    (state.fusionLogs || []).forEach(f => {
      docs.push({
        type: '융합·전이',
        badge: 'badge-mint',
        tab: 'fusion',
        targetId: f.id,
        title: '[내 융합] ' + (f.domains || []).join(' × '),
        subtitle: f.createdAt || '',
        haystack: [(f.domains || []).join(' '), f.commonPrinciple, f.differences, f.application].join(' ')
      });
    });
    PHASE3_DATA.thinkingModels.forEach(m => {
      docs.push({
        type: '사고법',
        badge: 'badge-amber',
        tab: 'thinking',
        targetId: m.id,
        title: m.name + ' (' + m.en + ')',
        subtitle: '12대 사고력 훈련실',
        haystack: [m.name, m.en, m.problem, (m.questions || []).join(' '), m.approach].join(' ')
      });
    });
    PHASE3_DATA.langCards.forEach(c => {
      docs.push({
        type: '언어 학습',
        badge: 'badge-blue',
        tab: 'lang',
        targetId: c.id,
        title: c.theme,
        subtitle: '한·영·중 3개 언어 표현 비교',
        haystack: [c.theme, c.ko, c.enNatural, c.enSimple, c.zhText, c.zhMeaning, c.zhCulture].join(' ')
      });
    });
    PHASE3_DATA.growthTopics.forEach(g => {
      docs.push({
        type: '성장 기록',
        badge: 'badge-gray',
        tab: 'growth',
        targetId: g.id,
        title: g.week + ' · ' + g.title,
        subtitle: '인격·신념·인간관계 성장 기록',
        haystack: [g.title, g.desc, g.prompt].join(' ')
      });
    });
    (state.growthLogs || []).forEach(g => {
      docs.push({
        type: '성장 기록',
        badge: 'badge-gray',
        tab: 'growth',
        targetId: g.id,
        title: '[내 기록] ' + (g.topic || '성찰 메모'),
        subtitle: g.createdAt || '',
        haystack: [g.topic, g.situation, g.reaction, g.nextChoice, g.principle].join(' ')
      });
    });
    return docs;
  }

  function renderGlobalSearchDropdown(query) {
    const dd = document.getElementById('globalSearchDropdown');
    const inp = document.getElementById('globalSearchInput');
    const clearBtn = document.getElementById('globalSearchClear');
    if (!dd || !inp) return;
    const q = String(query || '').trim();
    if (clearBtn) clearBtn.classList.toggle('show', q.length > 0);
    if (!q) {
      dd.classList.remove('open');
      inp.setAttribute('aria-expanded', 'false');
      dd.innerHTML = '';
      return;
    }

    const qLower = q.toLowerCase();
    const matches = buildSearchIndex().filter(doc =>
      doc.haystack.toLowerCase().includes(qLower) || doc.title.toLowerCase().includes(qLower)
    );

    dd.classList.add('open');
    inp.setAttribute('aria-expanded', 'true');

    if (matches.length === 0) {
      dd.innerHTML = '<div class="search-dd-empty">"' + esc(q) + '"에 일치하는 지식이 없습니다. 다른 키워드(예: 신세계, AI, 거안사위, 제1원칙)로 검색해 보세요.</div>';
      return;
    }

    // Group by type, preserving clean order
    const order = ['기사', 'A→B→C', '동향 리포트', 'OPINION', '역사·맥락', '표현', '융합·전이', '사고법', '언어 학습', '성장 기록'];
    const grouped = {};
    matches.forEach(m => {
      if (!grouped[m.type]) grouped[m.type] = [];
      grouped[m.type].push(m);
    });

    let html = '<div class="search-dd-head"><span>"' + esc(q) + '" 검색 결과</span><span>총 ' + matches.length + '건 (클릭 시 이동)</span></div>';
    order.forEach(type => {
      const list = grouped[type];
      if (!list || !list.length) return;
      const shown = list.slice(0, 5);
      html += '<div class="search-group-title"><span>' + esc(type) + '</span><span>' + list.length + '건</span></div>';
      shown.forEach(item => {
        const snip = trimSnippet(item.haystack, q, 92);
        html += '<button type="button" class="search-item" data-search-tab="' + esc(item.tab) + '" data-search-id="' + esc(item.targetId) + '">' +
          '<span class="search-item-title"><span class="badge ' + item.badge + '">' + esc(item.type) + '</span>' + highlightText(item.title, q) + '</span>' +
          '<span class="search-item-snippet">' + highlightText(snip, q) + '</span>' +
        '</button>';
      });
      if (list.length > 5) {
        html += '<div class="meta" style="padding:2px 10px 6px;">외 ' + (list.length - 5) + '건 더 있음</div>';
      }
    });
    dd.innerHTML = html;

    dd.querySelectorAll('[data-search-tab]').forEach(btn => {
      btn.addEventListener('click', () => {
        jumpToSearchResult(btn.dataset.searchTab, btn.dataset.searchId);
      });
    });
  }

  function jumpToSearchResult(tab, targetId) {
    const dd = document.getElementById('globalSearchDropdown');
    const inp = document.getElementById('globalSearchInput');
    if (dd) dd.classList.remove('open');
    if (inp) inp.setAttribute('aria-expanded', 'false');

    state.activeTab = tab;
    if (tab === 'detail' && targetId) state.selectedArticleId = targetId;
    if (tab === 'expr' && targetId && targetId.startsWith('set-')) state.activeExprSet = targetId;
    if (tab === 'thinking' && targetId) state.activeThinkingId = targetId;
    if (tab === 'growth' && targetId && targetId.startsWith('gr-')) state.activeGrowthTopicId = targetId;
    if (tab === 'reports') state.reportPeriod = 'weekly';

    saveState();
    render();
    window.scrollTo({ top: 0, behavior: 'smooth' });
    setTimeout(() => {
      const targetEl = document.getElementById('target-' + targetId) || document.querySelector('.card');
      if (targetEl) {
        targetEl.classList.remove('pkos-flash');
        void targetEl.offsetWidth;
        targetEl.classList.add('pkos-flash');
      }
    }, 120);
  }

  /* ---------- Phase 3 View 1: 토론 채팅 (PART 17 · 10단계) ---------- */
  function viewDebate() {
    const session = (state.debateSessions || []).find(s => s.id === state.activeDebateId) || state.debateSessions[0];
    const stepIdx = Math.max(0, Math.min(9, Number(state.activeDebateStep) || 0));
    const stepObj = PHASE3_DATA.debateSteps[stepIdx];
    const filledCount = PHASE3_DATA.debateSteps.filter(s => (session.steps[s.key] || '').trim().length > 0).length;
    const hasRemote = !!getConfiguredWebAppUrl();

    return `<div class="stack fade-in">
      ${renderSourceBanner()}
      <section class="card stack">
        <div class="row-between">
          <div>
            <span class="badge badge-mint">Phase 3 · PART 17</span>
            <h1 class="h1" style="margin-top:6px;">토론 채팅 — 10단계 구조화 사고 워크벤치</h1>
            <p class="p">오프라인 자기 토론 모드로 즉시 동작하며, Apps Script가 연결된 경우 선택적으로 Gemini 실시간 코칭(<code>action=debate</code>)을 호출합니다.</p>
          </div>
          <span class="badge ${hasRemote ? 'badge-green' : 'badge-gray'}">${hasRemote ? '라이브 코칭 선택 가능' : '오프라인 코칭 모드'}</span>
        </div>

        <div class="row-wrap">
          <select id="debateSessionSelect" class="select" style="flex:1 1 260px;">
            ${(state.debateSessions || []).map(s => `<option value="${esc(s.id)}" ${s.id === session.id ? 'selected' : ''}>${esc(s.topic)} (${s.createdAt})</option>`).join('')}
          </select>
          <button type="button" class="btn btn-sm" id="exportDebateMdBtn">토론 기록 MD 복사</button>
        </div>

        <div class="subcard stack-sm">
          <div class="meta" style="font-weight:700;">새 토론 주제 시작 (기사 연동 또는 자유 입력)</div>
          <div class="row-wrap">
            <select id="debatePresetTopic" class="select" style="flex:1 1 240px;">
              ${PHASE3_DATA.debateTopics.map(t => `<option value="${esc(t.title)}">${esc(t.title)}</option>`).join('')}
            </select>
            <button type="button" class="btn btn-sm" id="startPresetDebateBtn">추천 주제 시작</button>
          </div>
          <div class="row-wrap">
            <input type="text" id="debateCustomTopic" class="input" placeholder="직접 토론 주제를 입력해 새 세션을 만드세요…" style="flex:1 1 240px;" />
            <button type="button" class="btn btn-sm btn-primary" id="startCustomDebateBtn">직접 시작</button>
          </div>
        </div>
      </section>

      <section class="card stack">
        <div class="row-between">
          <div>
            <h2 class="h2">${esc(session.topic)}</h2>
            <p class="meta">진행률: ${filledCount}/10 단계 완료</p>
          </div>
          <div style="width:160px;">
            <div class="progress-track"><div class="progress-fill" style="width:${filledCount * 10}%;"></div></div>
          </div>
        </div>

        <div class="step-grid">
          ${PHASE3_DATA.debateSteps.map(s => {
            const done = (session.steps[s.key] || '').trim().length > 0;
            const active = s.key === stepIdx;
            return `<button type="button" class="step-pill ${active ? 'active' : (done ? 'done' : '')}" data-debate-step="${s.key}">
              <span class="step-num">${done && !active ? '✓' : (s.key + 1)}</span>
              <span>${esc(s.label)}</span>
            </button>`;
          }).join('')}
        </div>

        <div class="subcard stack">
          <div class="row-between">
            <h3 class="h3">Step ${stepIdx + 1}. ${esc(stepObj.label)}</h3>
            <span class="badge badge-green">오프라인 가이드 내장</span>
          </div>
          <p class="p" style="font-weight:600; color:var(--text-ink);">${esc(stepObj.prompt)}</p>
          <p class="meta">💡 코칭 포인트: ${esc(stepObj.coachHint)}</p>
          <textarea id="debateStepInput" class="textarea" rows="4" placeholder="여기에 생각을 자유롭게 적어보세요…">${esc(session.steps[stepIdx] || '')}</textarea>
          <div class="row-wrap">
            <button type="button" class="btn btn-primary" id="saveDebateStepBtn">단계 저장</button>
            <button type="button" class="btn" id="askDebateCoachBtn">${hasRemote ? '코치 피드백 받기 (Apps Script/폴백)' : '오프라인 코치 질문 생성'}</button>
            ${stepIdx > 0 ? `<button type="button" class="btn btn-sm" data-debate-step="${stepIdx - 1}">← 이전</button>` : ''}
            ${stepIdx < 9 ? `<button type="button" class="btn btn-sm" data-debate-step="${stepIdx + 1}">다음 →</button>` : ''}
          </div>
        </div>

        <div class="stack-sm">
          <h3 class="h3">토론 코치 대화 로그</h3>
          ${(session.coachLog && session.coachLog.length)
            ? `<div class="stack-sm">${session.coachLog.slice().reverse().map(msg => `
                <div class="chat-bubble ${msg.role === 'user' ? 'user' : 'coach'}">
                  <div class="meta" style="margin-bottom:4px; font-weight:700;">${esc(msg.label)}</div>
                  <div>${esc(msg.text)}</div>
                </div>`).join('')}</div>`
            : `<p class="meta">아직 코치 로그가 없습니다. 답변을 저장하고 "코치 피드백 받기"를 눌러보세요.</p>`}
        </div>
      </section>
    </div>`;
  }

  /* ---------- Phase 3 View 2: 분야 간 융합 & 지식 전이 (PART 9-3, 9-4) ---------- */
  function viewFusion() {
    return `<div class="stack fade-in">
      ${renderSourceBanner()}
      <section class="card stack-sm">
        <span class="badge badge-mint">Phase 3 · PART 9-3, 9-4</span>
        <h1 class="h1">분야 간 융합 & 지식 전이 훈련</h1>
        <p class="p">서로 다른 3개 이상의 분야를 실제 12/15~19 브리핑 기사와 연결해 공통 원리·차이점·실생활 적용을 뽑아봅니다.</p>
      </section>

      <div class="grid-2">
        ${PHASE3_DATA.fusionCards.map(c => `
          <article class="card stack-sm" id="target-${esc(c.id)}">
            <div class="row-wrap">
              ${c.domains.map(d => `<span class="badge badge-mint">${esc(d)}</span>`).join('')}
            </div>
            <h2 class="h2">${esc(c.title)}</h2>
            <div class="subcard stack-sm">
              <div class="meta" style="font-weight:700; color:var(--naver-dark);">공통 원리</div>
              <p class="p">${esc(c.commonPrinciple)}</p>
              <div class="meta" style="font-weight:700;">영역 간 차이</div>
              <p class="p">${esc(c.differences)}</p>
            </div>
            <div class="stack-sm">
              <div class="meta" style="font-weight:700;">실제 사례 연결 (클릭 시 이동)</div>
              <div class="row-wrap">
                ${c.evidence.map(ev => `<button type="button" class="btn btn-sm" data-fusion-jump-tab="${esc(ev.tab)}" data-fusion-jump-id="${esc(ev.id)}">↗ ${esc(ev.label)}</button>`).join('')}
              </div>
            </div>
            <div class="subcard" style="background:var(--naver-soft); border-color:rgba(3,199,90,0.2);">
              <div class="meta" style="font-weight:700; color:var(--naver-dark);">실생활·면접 적용</div>
              <p class="p" style="margin-top:4px;">${esc(c.application)}</p>
            </div>
          </article>`).join('')}
      </div>

      <section class="card stack">
        <h2 class="h2">나만의 융합·전이 카드 만들기 (localStorage 저장)</h2>
        <div class="grid-3">
          <input type="text" id="fusDom1" class="input" placeholder="분야 1 (예: 마케팅)" />
          <input type="text" id="fusDom2" class="input" placeholder="분야 2 (예: 심리학)" />
          <input type="text" id="fusDom3" class="input" placeholder="분야 3 (예: AI 도구)" />
        </div>
        <textarea id="fusCommon" class="textarea" rows="2" placeholder="공통 원리: 세 분야를 관통하는 하나의 법칙은?"></textarea>
        <textarea id="fusDiff" class="textarea" rows="2" placeholder="차이점: 적용할 때 조심해야 할 맥락 차이는?"></textarea>
        <textarea id="fusApply" class="textarea" rows="2" placeholder="실생활 적용: 내 일·취업 준비·습관에 어떻게 써먹을까?"></textarea>
        <div><button type="button" class="btn btn-primary" id="saveFusionBtn">융합 카드 저장</button></div>

        ${(state.fusionLogs && state.fusionLogs.length) ? `
          <div class="stack-sm" style="margin-top:8px;">
            <h3 class="h3">내가 만든 융합 기록 (${state.fusionLogs.length}건)</h3>
            ${state.fusionLogs.slice().reverse().map(f => `
              <div class="subcard stack-sm" id="target-${esc(f.id)}">
                <div class="row-between">
                  <div class="row-wrap">${f.domains.map(d => `<span class="badge badge-green">${esc(d)}</span>`).join('')}</div>
                  <button type="button" class="btn btn-sm" data-del-fusion="${esc(f.id)}">삭제</button>
                </div>
                <p class="p"><strong>공통 원리:</strong> ${esc(f.commonPrinciple)}</p>
                ${f.differences ? `<p class="p"><strong>차이점:</strong> ${esc(f.differences)}</p>` : ''}
                ${f.application ? `<p class="p"><strong>적용:</strong> ${esc(f.application)}</p>` : ''}
              </div>`).join('')}
          </div>` : ''}
      </section>
    </div>`;
  }

  /* ---------- Phase 3 View 3: 사고력 훈련실 (PART 10 · 12대 사고 모델) ---------- */
  function viewThinking() {
    const models = PHASE3_DATA.thinkingModels;
    const active = models.find(m => m.id === state.activeThinkingId) || models[0];
    const log = state.thinkingLogs[active.id] || { draft: '', mastered: false };
    const revealed = !!state.thinkingRevealed[active.id];
    const doneCount = models.filter(m => state.thinkingLogs[m.id] && (state.thinkingLogs[m.id].draft || '').trim().length > 0).length;
    const masterCount = models.filter(m => state.thinkingLogs[m.id] && state.thinkingLogs[m.id].mastered).length;
    const linkedArt = getArticle(active.caseArtId);

    return `<div class="stack fade-in">
      ${renderSourceBanner()}
      <section class="card stack">
        <div class="row-between">
          <div>
            <span class="badge badge-amber">Phase 3 · PART 10</span>
            <h1 class="h1" style="margin-top:6px;">사고력 훈련실 — 12대 사고 모델 블라인드 훈련</h1>
            <p class="p">모델의 해법을 먼저 보지 않고, 실제 문제와 질문만 보고 내 생각을 먼저 적은 뒤 해법을 열어보세요.</p>
          </div>
          <div style="text-align:right;">
            <div class="meta" style="font-weight:700;">작성 ${doneCount}/12 · 체득 ${masterCount}/12</div>
            <div class="progress-track" style="width:160px; margin-top:6px;"><div class="progress-fill" style="width:${Math.round(doneCount / 12 * 100)}%;"></div></div>
          </div>
        </div>

        <div class="model-grid">
          ${models.map(m => {
            const st = state.thinkingLogs[m.id];
            const isDone = st && (st.draft || '').trim().length > 0;
            return `<button type="button" class="model-tile ${m.id === active.id ? 'active' : (isDone ? 'done' : '')}" data-think-select="${esc(m.id)}">
              <div class="row-between">
                <strong style="font-size:12.5px;">${esc(m.name)}</strong>
                ${st && st.mastered ? '<span class="badge badge-green">체득</span>' : (isDone ? '<span class="badge badge-mint">작성</span>' : '')}
              </div>
              <span class="meta">${esc(m.en)}</span>
            </button>`;
          }).join('')}
        </div>
      </section>

      <section class="card stack" id="target-${esc(active.id)}">
        <div class="row-between">
          <div>
            <h2 class="h2">${esc(active.name)} <span class="meta">(${esc(active.en)})</span></h2>
            <p class="meta">연결 기사: <button type="button" class="btn btn-sm" data-open-detail="${esc(linkedArt.id)}">${esc(linkedArt.title.slice(0, 38))}…</button></p>
          </div>
          <label class="badge ${log.mastered ? 'badge-green' : 'badge-gray'}" style="cursor:pointer;">
            <input type="checkbox" id="thinkMasteredChk" ${log.mastered ? 'checked' : ''} style="margin-right:4px;" /> 체득 완료
          </label>
        </div>

        <div class="subcard stack-sm">
          <div class="meta" style="font-weight:700; color:var(--text-ink);">실제 문제 상황</div>
          <p class="p" style="font-weight:600; color:var(--text-ink);">${esc(active.problem)}</p>
          <div class="meta" style="font-weight:700; margin-top:4px;">스스로에게 던질 질문</div>
          <ul class="p" style="margin:0; padding-left:18px; display:flex; flex-direction:column; gap:4px;">
            ${active.questions.map(q => `<li>${esc(q)}</li>`).join('')}
          </ul>
        </div>

        <div class="stack-sm">
          <label class="meta" style="font-weight:700;" for="thinkDraftInput">내 생각 먼저 적기 (블라인드 단계)</label>
          <textarea id="thinkDraftInput" class="textarea" rows="4" placeholder="해법을 보기 전에 나만의 논리를 먼저 써 보세요…">${esc(log.draft || '')}</textarea>
          <div class="row-wrap">
            <button type="button" class="btn btn-primary" id="saveThinkBtn">내 생각 저장</button>
            <button type="button" class="btn" id="toggleThinkRevealBtn">${revealed ? '모델 해법 숨기기' : '모델 해법 보기'}</button>
          </div>
        </div>

        ${revealed ? `
          <div class="subcard" style="background:var(--mint-soft); border-color:rgba(42,193,188,0.35);">
            <div class="meta" style="font-weight:700; color:var(--mint-dark);">모델 관점 해법</div>
            <p class="p" style="margin-top:6px;">${esc(active.approach)}</p>
          </div>` : `<div class="subcard"><p class="meta">🔒 내 생각을 먼저 적은 뒤 <strong>"모델 해법 보기"</strong> 버튼을 눌러 비교해 보세요.</p></div>`}
      </section>
    </div>`;
  }

  /* ---------- Phase 3 View 4: 표현력 훈련실 (PART 11) ---------- */
  function viewExpressLab() {
    const coreArts = data.articles.filter(a => a.isCore).slice(0, 12);
    const art = getArticle(state.expressTargetArtId || (coreArts[0] && coreArts[0].id) || 'art-1');
    const saved = state.expressLogs[art.id] || { kid: '', adult: '', pro: '' };
    const rev = !!state.expressRevealed[art.id];
    const refSummary = (art.summary3 && art.summary3[0]) || (art.summary4 && art.summary4[0]) || art.subtitle || art.title;

    return `<div class="stack fade-in">
      ${renderSourceBanner()}
      <section class="card stack">
        <span class="badge badge-mint">Phase 3 · PART 11</span>
        <h1 class="h1">표현력 훈련실 — 말하기·글쓰기·발표·토론</h1>
        <p class="p">같은 기사를 <strong>12세 어린이 / 일반 성인 / 실무자·면접관</strong> 3단계로 바꿔 써 보며 설명력과 구조화 감각을 훈련합니다.</p>
        <div class="row-wrap">
          <select id="expressArtSelect" class="select" style="flex:1 1 300px;">
            ${coreArts.map(a => `<option value="${esc(a.id)}" ${a.id === art.id ? 'selected' : ''}>[${esc(a.category)}] ${esc(a.title)}</option>`).join('')}
          </select>
          <button type="button" class="btn btn-sm" data-open-detail="${esc(art.id)}">원문 분석 보기</button>
        </div>
      </section>

      <section class="card stack">
        <div class="grid-3">
          <div class="stack-sm">
            <label class="meta" style="font-weight:700; color:var(--naver-dark);">1단계 · 12세 어린이에게 (쉬운 비유)</label>
            <textarea id="expKid" class="textarea" rows="5" placeholder="어려운 용어 없이 비유와 짧은 문장으로 설명해 보세요…">${esc(saved.kid || '')}</textarea>
          </div>
          <div class="stack-sm">
            <label class="meta" style="font-weight:700; color:var(--mint-dark);">2단계 · 일반 성인에게 (일상 맥락)</label>
            <textarea id="expAdult" class="textarea" rows="5" placeholder="우리 생활이나 뉴스 맥락에서 핵심만 2~3문장으로…">${esc(saved.adult || '')}</textarea>
          </div>
          <div class="stack-sm">
            <label class="meta" style="font-weight:700; color:var(--text-ink);">3단계 · 실무자·면접관에게 (수치·함의)</label>
            <textarea id="expPro" class="textarea" rows="5" placeholder="수치·전제·리스크·의사결정 함의를 담아…">${esc(saved.pro || '')}</textarea>
          </div>
        </div>
        <div class="row-wrap">
          <button type="button" class="btn btn-primary" id="saveExpressBtn">3단계 초안 저장</button>
          <button type="button" class="btn" id="toggleExpressRevealBtn">${rev ? '기사 참고 요약 숨기기' : '기사 참고 요약 비교'}</button>
        </div>
        ${rev ? `<div class="subcard" style="background:var(--naver-soft);">
          <div class="meta" style="font-weight:700; color:var(--naver-dark);">참고 요약 (비교용)</div>
          <p class="p" style="margin-top:4px;">${esc(refSummary)}</p>
        </div>` : ''}
      </section>

      <section class="card stack">
        <h2 class="h2">말하기 · 글쓰기 · 발표 · 토론 구조 체크리스트</h2>
        <div class="grid-2">
          ${PHASE3_DATA.expressChecklists.map(cl => `
            <div class="subcard stack-sm">
              <h3 class="h3">${esc(cl.name)}</h3>
              <ul class="p" style="margin:0; padding-left:18px; display:flex; flex-direction:column; gap:5px;">
                ${cl.items.map(it => `<li>${esc(it)}</li>`).join('')}
              </ul>
            </div>`).join('')}
        </div>
      </section>
    </div>`;
  }

  /* ---------- Phase 3 View 5: 언어 학습실 — 영어·중국어 (PART 12) ---------- */
  function viewLangLab() {
    const studiedCount = PHASE3_DATA.langCards.filter(c => state.langStudied[c.id]).length;
    return `<div class="stack fade-in">
      ${renderSourceBanner()}
      <section class="card stack-sm">
        <div class="row-between">
          <div>
            <span class="badge badge-blue">Phase 3 · PART 12</span>
            <h1 class="h1" style="margin-top:6px;">언어 학습실 — 영어·중국어 & 한·영·중 비교</h1>
            <p class="p">오늘의 검증된 기사·표현 5세트와 연결해 자연스러운 원어민 표현, 12세 쉬운 영어, 직역·의역·뉘앙스, 중국어 병음·문화적 배경을 함께 익힙니다.</p>
          </div>
          <span class="badge badge-green">학습 완료 ${studiedCount}/${PHASE3_DATA.langCards.length}</span>
        </div>
      </section>

      ${PHASE3_DATA.langCards.map(c => {
        const done = !!state.langStudied[c.id];
        return `<article class="card stack" id="target-${esc(c.id)}">
          <div class="row-between">
            <h2 class="h2">${esc(c.theme)}</h2>
            <button type="button" class="btn btn-sm ${done ? 'btn-primary' : ''}" data-lang-toggle="${esc(c.id)}">${done ? '학습 완료 ✓' : '학습 완료 표시'}</button>
          </div>

          <div class="lang-compare-grid">
            <div class="lang-card ko">
              <span class="badge badge-green" style="align-self:flex-start;">한국어 핵심</span>
              <p class="p" style="font-weight:600; color:var(--text-ink);">${esc(c.ko)}</p>
            </div>
            <div class="lang-card en">
              <span class="badge badge-mint" style="align-self:flex-start;">English (자연 vs 12세)</span>
              <p class="p" style="font-weight:700; color:var(--text-ink);">${esc(c.enNatural)}</p>
              <p class="meta">🧒 12세 버전: ${esc(c.enSimple)}</p>
            </div>
            <div class="lang-card zh">
              <span class="badge badge-amber" style="align-self:flex-start;">中文 (${esc(c.zhPinyin)})</span>
              <p class="p" style="font-weight:700; font-size:15px; color:var(--text-ink);">${esc(c.zhText)}</p>
              <p class="meta">뜻: ${esc(c.zhMeaning)}</p>
            </div>
          </div>

          <div class="grid-2">
            <div class="subcard stack-sm">
              <div class="meta" style="font-weight:700;">영어 상세 (직역 · 의역 · 뉘앙스 · 상황)</div>
              <p class="p"><strong>직역:</strong> ${esc(c.enLiteral)}</p>
              <p class="p"><strong>의역:</strong> ${esc(c.enFree)}</p>
              <p class="p"><strong>뉘앙스:</strong> ${esc(c.enNuance)}</p>
              <p class="meta">사용 상황: ${esc(c.enContext)}</p>
            </div>
            <div class="subcard stack-sm">
              <div class="meta" style="font-weight:700;">중국어 상세 (예문 · 문화적 배경)</div>
              <p class="p"><strong>예문:</strong> ${esc(c.zhExample)}</p>
              <p class="p"><strong>문화적 배경:</strong> ${esc(c.zhCulture)}</p>
              <div class="row-wrap" style="margin-top:4px;">
                <button type="button" class="btn btn-sm" data-copy="${esc(c.enNatural)}">영어 복사</button>
                <button type="button" class="btn btn-sm" data-copy="${esc(c.zhText + ' - ' + c.zhMeaning)}">중국어 복사</button>
              </div>
            </div>
          </div>
        </article>`;
      }).join('')}
    </div>`;
  }

  /* ---------- Phase 3 View 6: 인격·신념·인간관계 성장 기록 (PART 16) ---------- */
  function viewGrowth() {
    const active = PHASE3_DATA.growthTopics.find(g => g.id === state.activeGrowthTopicId) || PHASE3_DATA.growthTopics[0];
    return `<div class="stack fade-in">
      ${renderSourceBanner()}
      <section class="card stack">
        <span class="badge badge-gray">Phase 3 · PART 16</span>
        <h1 class="h1">인격·신념·인간관계 성장 기록</h1>
        <p class="p">속도보다 방향을 점검하는 조용한 주간 성찰 공간입니다. 모든 기록은 내 브라우저(<code>localStorage</code>)에만 안전하게 저장됩니다.</p>
        <div class="row-wrap">
          ${PHASE3_DATA.growthTopics.map(g => `<button type="button" class="btn btn-sm ${g.id === active.id ? 'btn-primary' : ''}" data-growth-topic="${esc(g.id)}">${esc(g.week)} · ${esc(g.title)}</button>`).join('')}
        </div>
      </section>

      <section class="card stack" id="target-${esc(active.id)}">
        <h2 class="h2">${esc(active.week)} 주제: ${esc(active.title)}</h2>
        <p class="p">${esc(active.desc)}</p>
        <div class="subcard" style="background:var(--naver-soft); border-color:rgba(3,199,90,0.2);">
          <div class="meta" style="font-weight:700; color:var(--naver-dark);">이번 주 성찰 질문</div>
          <p class="p" style="font-weight:600; color:var(--text-ink); margin-top:4px;">${esc(active.prompt)}</p>
        </div>
        <textarea id="grSituation" class="textarea" rows="2" placeholder="상황: 어떤 일이 있었나요?"></textarea>
        <textarea id="grReaction" class="textarea" rows="2" placeholder="내 반응: 그때 나는 어떻게 생각하고 반응했나요?"></textarea>
        <textarea id="grNext" class="textarea" rows="2" placeholder="다시 선택한다면: 다음에는 어떤 태도로 대응하고 싶나요?"></textarea>
        <input type="text" id="grPrinciple" class="input" placeholder="한 줄 원칙: 앞으로 기억하고 싶은 나만의 기준 한 줄" />
        <div><button type="button" class="btn btn-primary" id="saveGrowthBtn">성찰 기록 저장</button></div>
      </section>

      <section class="card stack">
        <div class="row-between">
          <h2 class="h2">누적 성장 기록 (${(state.growthLogs || []).length}건)</h2>
          ${(state.growthLogs || []).length ? `<button type="button" class="btn btn-sm" id="exportGrowthMdBtn">기록 MD 복사</button>` : ''}
        </div>
        ${(state.growthLogs && state.growthLogs.length) ? state.growthLogs.slice().reverse().map(g => `
          <div class="subcard stack-sm" id="target-${esc(g.id)}">
            <div class="row-between">
              <div><span class="badge badge-mint">${esc(g.topic)}</span> <span class="meta">${esc(g.createdAt)}</span></div>
              <button type="button" class="btn btn-sm" data-del-growth="${esc(g.id)}">삭제</button>
            </div>
            ${g.situation ? `<p class="p"><strong>상황:</strong> ${esc(g.situation)}</p>` : ''}
            ${g.reaction ? `<p class="p"><strong>내 반응:</strong> ${esc(g.reaction)}</p>` : ''}
            ${g.nextChoice ? `<p class="p"><strong>다음 선택:</strong> ${esc(g.nextChoice)}</p>` : ''}
            ${g.principle ? `<p class="p" style="color:var(--naver-dark); font-weight:700;">원칙: "${esc(g.principle)}"</p>` : ''}
          </div>`).join('') : `<p class="meta">아직 저장된 성찰 기록이 없습니다. 오늘 마음을 스친 짧은 장면 하나부터 적어보세요.</p>`}
      </section>
    </div>`;
  }

  /* ---------- Phase 3 View 7: 다중 AI 호환 컨텍스트 생성기 (PART 14-3) ---------- */
  function buildPersonalContextObj() {
    const catCounts = countBy(data.articles, a => a.category || '기타');
    const topCats = Object.entries(catCounts).sort((a, b) => b[1] - a[1]).slice(0, 5).map(([k, v]) => k + '(' + v + '건)');
    const weakDomains = data.knowledgeDomains.filter(d => ((state.domainLevels[d.id] && state.domainLevels[d.id].level) || d.level) <= 2).map(d => d.name);
    const strongDomains = data.knowledgeDomains.filter(d => ((state.domainLevels[d.id] && state.domainLevels[d.id].level) || d.level) >= 4).map(d => d.name);
    const thinkingDone = PHASE3_DATA.thinkingModels.filter(m => state.thinkingLogs[m.id] && (state.thinkingLogs[m.id].draft || '').trim()).map(m => m.name);
    return {
      generatedAt: new Date().toISOString().slice(0, 16).replace('T', ' '),
      profile: {
        mode: state.mode === 'prep' ? '취업 준비 모드' : '재직자 전환 모드',
        pace: state.pace === 'core' ? '핵심 20분' : '전체 45~60분',
        goal: state.contextGoal || '',
        preferredAnswerStyle: state.contextPrefTone || ''
      },
      knowledgeStatus: {
        topCategories: topCats,
        strongDomains: strongDomains,
        weakDomains: weakDomains,
        totalArticlesLoaded: data.articles.length,
        knowledgeLinksCount: state.knowledgeLinks.length,
        fusionLogsCount: (state.fusionLogs || []).length,
        thinkingModelsPracticed: thinkingDone,
        debateSessionsCount: (state.debateSessions || []).length,
        growthJournalCount: (state.growthLogs || []).length
      },
      recentLinks: state.knowledgeLinks.slice(-5).map(l => ({
        article: l.articleTitle,
        knowledgeB: l.knowledgeB,
        insightC: l.insightC
      }))
    };
  }

  function formatContextText(fmt) {
    const c = buildPersonalContextObj();
    if (fmt === 'json') return JSON.stringify(c, null, 2);
    if (fmt === 'txt') {
      return [
        '[개인 지식 OS 컨텍스트 요약] (' + c.generatedAt + ')',
        '모드: ' + c.profile.mode + ' / ' + c.profile.pace,
        '목표: ' + c.profile.goal,
        '선호 답변 방식: ' + c.profile.preferredAnswerStyle,
        '관심 분야(상위): ' + c.knowledgeStatus.topCategories.join(', '),
        '보완 필요(LEVEL<=2): ' + (c.knowledgeStatus.weakDomains.join(', ') || '없음'),
        '훈련한 사고 모델: ' + (c.knowledgeStatus.thinkingModelsPracticed.join(', ') || '아직 없음'),
        '최근 A→B→C 연결 (' + c.recentLinks.length + '건):',
        ...c.recentLinks.map(l => '- ' + l.article + ' | B: ' + l.knowledgeB + ' | C: ' + l.insightC)
      ].join('\n');
    }
    return [
      '# 개인 지식 OS 컨텍스트 요약 (Gemini · Claude · ChatGPT 공용)',
      '- 생성 시각: ' + c.generatedAt,
      '- 커리어 모드: ' + c.profile.mode + ' · 학습 페이스: ' + c.profile.pace,
      '- 현재 목표: ' + c.profile.goal,
      '- 선호 답변 방식: ' + c.profile.preferredAnswerStyle,
      '',
      '## 관심 분야 및 학습 현황',
      '- 주요 카테고리: ' + c.knowledgeStatus.topCategories.join(', '),
      '- 보완 필요 영역(LEVEL ≤ 2): ' + (c.knowledgeStatus.weakDomains.join(', ') || '없음'),
      '- 강점 영역(LEVEL ≥ 4): ' + (c.knowledgeStatus.strongDomains.join(', ') || '진행 중'),
      '- 누적 기사 ' + c.knowledgeStatus.totalArticlesLoaded + '건 · A→B→C ' + c.knowledgeStatus.knowledgeLinksCount + '건 · 융합 ' + c.knowledgeStatus.fusionLogsCount + '건 · 토론 ' + c.knowledgeStatus.debateSessionsCount + '건 · 성장 기록 ' + c.knowledgeStatus.growthJournalCount + '건',
      '- 작성한 사고 모델: ' + (c.knowledgeStatus.thinkingModelsPracticed.join(', ') || '없음'),
      '',
      '## 최근 A→B→C 지식 연결',
      ...c.recentLinks.map(l => '- **' + l.article + '** → B: ' + l.knowledgeB + ' → C: ' + l.insightC),
      '',
      '> 위 컨텍스트를 참고해 과장 없이 간결하게, [사실]/[해석]/[추론]을 구분하여 답변해 주세요.'
    ].join('\n');
  }

  function viewContextGen() {
    const md = formatContextText('md');
    return `<div class="stack fade-in">
      ${renderSourceBanner()}
      <section class="card stack">
        <span class="badge badge-mint">Phase 3 · PART 14-3</span>
        <h1 class="h1">다중 AI 호환 컨텍스트 생성기</h1>
        <p class="p">현재 앱의 실제 학습 현황(관심 분야·취약 영역·A→B→C·사고 모델·토론)을 자동 집계해 Gemini·Claude·ChatGPT 어디서나 붙여넣을 수 있는 개인 컨텍스트 요약을 만듭니다. (비밀값·API 키 미포함)</p>
        <div class="stack-sm">
          <label class="meta" style="font-weight:700;">현재 목표</label>
          <input type="text" id="ctxGoalInput" class="input" value="${esc(state.contextGoal || '')}" />
        </div>
        <div class="stack-sm">
          <label class="meta" style="font-weight:700;">선호 답변 방식</label>
          <input type="text" id="ctxToneInput" class="input" value="${esc(state.contextPrefTone || '')}" />
        </div>
        <div class="row-wrap">
          <button type="button" class="btn btn-primary" id="saveCtxPrefsBtn">설정 반영 및 새로고침</button>
          <button type="button" class="btn" id="copyCtxMdBtn">Markdown 복사</button>
          <button type="button" class="btn" id="copyCtxJsonBtn">JSON 복사</button>
          <button type="button" class="btn" id="copyCtxTxtBtn">TXT 복사</button>
          <button type="button" class="btn btn-sm" id="dlCtxMdBtn">MD 다운로드</button>
        </div>
      </section>

      <section class="card stack-sm">
        <div class="row-between">
          <h2 class="h2">미리보기 (Markdown)</h2>
          <span class="badge badge-green">자동 생성</span>
        </div>
        <pre class="code-box mono">${esc(md)}</pre>
      </section>
    </div>`;
  }

  /* ---------- Phase 3 View 8: 장기 지식 연결 그래프 (SVG 시각화) ---------- */
  function viewGraph() {
    const filter = state.graphFilter || 'all';
    const W = 960, H = 520, CX = 480, CY = 260;
    const nodes = [];
    const edges = [];
    const nodeMap = {};

    function addNode(n) {
      if (nodeMap[n.id]) return nodeMap[n.id];
      nodes.push(n);
      nodeMap[n.id] = n;
      return n;
    }

    // Center hub
    addNode({ id: 'hub', label: '내 지식 OS', type: 'hub', x: CX, y: CY, r: 26, tab: 'home', targetId: '' });

    // Top categories from loaded articles
    const catEntries = Object.entries(countBy(data.articles, a => a.category || '기타'))
      .sort((a, b) => b[1] - a[1]).slice(0, 6);
    catEntries.forEach(([cat, cnt], idx) => {
      const ang = (Math.PI * 2 * idx) / catEntries.length - Math.PI / 2;
      const x = Math.round(CX + Math.cos(ang) * 140);
      const y = Math.round(CY + Math.sin(ang) * 115);
      const cid = 'cat-' + idx;
      addNode({ id: cid, label: cat + ' (' + cnt + ')', type: 'cat', x, y, r: 19, tab: 'news', targetId: cat });
      edges.push({ from: 'hub', to: cid, color: '#03C75A' });
    });

    // Core articles (up to 6 representative)
    const coreArts = data.articles.filter(a => a.isCore).slice(0, 6);
    coreArts.forEach((a, idx) => {
      const ang = (Math.PI * 2 * idx) / Math.max(1, coreArts.length) - Math.PI / 2 + 0.28;
      const x = Math.round(CX + Math.cos(ang) * 285);
      const y = Math.round(CY + Math.sin(ang) * 190);
      const nid = 'artnode-' + a.id;
      addNode({ id: nid, label: a.title.slice(0, 14) + '…', full: a.title, type: 'art', x, y, r: 14, tab: 'detail', targetId: a.id });
      const catIdx = catEntries.findIndex(([c]) => c === a.category);
      edges.push({ from: catIdx >= 0 ? 'cat-' + catIdx : 'hub', to: nid, color: '#94A3B8' });
    });

    // A→B→C knowledge links
    if (filter === 'all' || filter === 'abc') {
      state.knowledgeLinks.slice(0, 6).forEach((l, idx) => {
        const ang = (Math.PI * 2 * idx) / Math.max(1, Math.min(6, state.knowledgeLinks.length)) + 0.55;
        const x = Math.round(CX + Math.cos(ang) * 380);
        const y = Math.round(CY + Math.sin(ang) * 215);
        const lid = 'link-' + l.id;
        addNode({ id: lid, label: 'C: ' + (l.insightC || '인사이트').slice(0, 12) + '…', full: (l.articleTitle || '') + ' → ' + (l.insightC || ''), type: 'link', x, y, r: 13, tab: 'detail', targetId: l.articleId || 'art-1' });
        const artNodeId = 'artnode-' + (l.articleId || '');
        edges.push({ from: nodeMap[artNodeId] ? artNodeId : 'hub', to: lid, color: '#2AC1BC' });
      });
    }

    // Expressions & History cases
    if (filter === 'all' || filter === 'expr') {
      data.expressionSets.slice(0, 3).forEach((s, idx) => {
        const x = 135 + idx * 140;
        const y = 472;
        const sid = 'expnode-' + s.setId;
        addNode({ id: sid, label: '세트 ' + s.setNumber + ': ' + s.theme.slice(0, 7), full: s.theme, type: 'expr', x, y, r: 11, tab: 'expr', targetId: s.setId });
        const artNodeId = 'artnode-' + s.linkedArticleId;
        if (nodeMap[artNodeId]) edges.push({ from: artNodeId, to: sid, color: '#D97706' });
      });
      data.historyCases.slice(0, 3).forEach((h, idx) => {
        const x = 600 + idx * 140;
        const y = 472;
        const hid = 'hisnode-' + h.id;
        addNode({ id: hid, label: h.title.slice(0, 10) + '…', full: h.title, type: 'hist', x, y, r: 11, tab: 'history', targetId: h.id });
        const artNodeId = 'artnode-' + h.linkedArticleId;
        if (nodeMap[artNodeId]) edges.push({ from: artNodeId, to: hid, color: '#3B82F6' });
      });
    }

    const typeColors = {
      hub: { fill: '#191F28', stroke: '#03C75A', text: '#fff' },
      cat: { fill: '#E8F9EF', stroke: '#03C75A', text: '#027A37' },
      art: { fill: '#FFFFFF', stroke: '#4E5968', text: '#191F28' },
      link: { fill: '#E9F8F7', stroke: '#2AC1BC', text: '#0F6F6C' },
      expr: { fill: '#FFFBEB', stroke: '#D97706', text: '#92400E' },
      hist: { fill: '#EFF6FF', stroke: '#3B82F6', text: '#1E40AF' }
    };

    const sel = nodeMap[state.graphSelectedId] || null;

    return `<div class="stack fade-in">
      ${renderSourceBanner()}
      <section class="card stack">
        <div class="row-between">
          <div>
            <span class="badge badge-mint">Phase 3 · SVG 시각화</span>
            <h1 class="h1" style="margin-top:6px;">장기 지식 연결 그래프</h1>
            <p class="p">실제 적재된 카테고리·핵심 기사(A)·내 인사이트(C)·표현·역사 사례의 연결 구조입니다. 노드를 클릭하면 해당 탭·항목으로 바로 이동합니다.</p>
          </div>
          <div class="row-wrap">
            <button type="button" class="btn btn-sm ${filter === 'all' ? 'btn-primary' : ''}" data-graph-filter="all">전체 보기</button>
            <button type="button" class="btn btn-sm ${filter === 'abc' ? 'btn-primary' : ''}" data-graph-filter="abc">A→B→C 집중</button>
            <button type="button" class="btn btn-sm ${filter === 'expr' ? 'btn-primary' : ''}" data-graph-filter="expr">표현·역사 연결</button>
          </div>
        </div>

        <div class="graph-legend">
          <span><i class="graph-dot" style="background:#03C75A;"></i>카테고리 허브</span>
          <span><i class="graph-dot" style="background:#4E5968;"></i>핵심 기사 (A)</span>
          <span><i class="graph-dot" style="background:#2AC1BC;"></i>A→B→C 인사이트 (C)</span>
          <span><i class="graph-dot" style="background:#D97706;"></i>표현 세트</span>
          <span><i class="graph-dot" style="background:#3B82F6;"></i>역사 사례</span>
        </div>

        <div class="graph-canvas-wrap">
          <svg viewBox="0 0 ${W} ${H}" class="graph-svg" role="img" aria-label="개인 지식 OS 연결 그래프">
            ${edges.map(e => {
              const a = nodeMap[e.from], b = nodeMap[e.to];
              if (!a || !b) return '';
              return `<line class="graph-edge" x1="${a.x}" y1="${a.y}" x2="${b.x}" y2="${b.y}" stroke="${e.color}" stroke-opacity="0.5" stroke-width="1.8" />`;
            }).join('')}
            ${nodes.map(n => {
              const st = typeColors[n.type] || typeColors.art;
              return `<g class="graph-node" data-graph-tab="${esc(n.tab)}" data-graph-id="${esc(n.targetId)}" data-graph-nid="${esc(n.id)}">
                <title>${esc(n.full || n.label)}</title>
                <circle cx="${n.x}" cy="${n.y}" r="${n.r}" fill="${st.fill}" stroke="${st.stroke}" stroke-width="2" />
                <text x="${n.x}" y="${n.y + n.r + 14}" text-anchor="middle" font-size="${n.type === 'hub' ? 12 : 10.5}" font-weight="${n.type === 'hub' || n.type === 'cat' ? 700 : 600}" fill="#191F28">${esc(n.label)}</text>
              </g>`;
            }).join('')}
          </svg>
        </div>

        <div class="subcard row-between">
          <span class="meta">노드 ${nodes.length}개 · 연결선 ${edges.length}개 — 아무 노드나 클릭하면 해당 항목으로 이동합니다.</span>
          ${sel ? `<span class="badge badge-green">선택됨: ${esc(sel.full || sel.label)}</span>` : ''}
        </div>
      </section>
    </div>`;
  }


  /* ---------- Render & Binding ---------- */
  function syncShell() {
    const activeGroup = getGroupForTab(state.activeTab);
    document.querySelectorAll('[data-nav]').forEach(el => el.classList.toggle('active', el.dataset.nav === state.activeTab));
    document.querySelectorAll('[data-pace]').forEach(el => el.classList.toggle('active', el.dataset.pace === state.pace));
    document.querySelectorAll('[data-mode]').forEach(el => el.classList.toggle('active-green', el.dataset.mode === state.mode));
    document.querySelectorAll('[data-group]').forEach(el => el.classList.toggle('active', el.dataset.group === activeGroup));

    const subnav = document.getElementById('desktopSubnav');
    if (subnav) {
      const grp = NAV_GROUPS.find(g => g.id === activeGroup) || NAV_GROUPS[0];
      subnav.innerHTML = grp.tabs.map(t =>
        `<button type="button" class="nav-subtab ${t.id === state.activeTab ? 'active' : ''} ${t.p3 ? 'p3-tag' : ''}" data-subnav="${esc(t.id)}">${esc(t.label)}</button>`
      ).join('');
      subnav.querySelectorAll('[data-subnav]').forEach(b => b.addEventListener('click', () => {
        state.activeTab = b.dataset.subnav;
        saveState();
        render();
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }));
    }

    const mobBody = document.getElementById('mobileMenuBody');
    if (mobBody) {
      mobBody.innerHTML = NAV_GROUPS.map(g => `
        <section class="mob-menu-section">
          <div class="meta" style="font-weight:700;">${esc(g.label)}</div>
          <div class="mob-menu-grid">
            ${g.tabs.map(t => `<button type="button" class="mob-menu-btn ${t.id === state.activeTab ? 'active' : ''}" data-mobnav="${esc(t.id)}">${esc(t.label)}${t.p3 ? ' · P3' : ''}</button>`).join('')}
          </div>
        </section>`).join('');
      mobBody.querySelectorAll('[data-mobnav]').forEach(b => b.addEventListener('click', () => {
        state.activeTab = b.dataset.mobnav;
        const mov = document.getElementById('mobileMenuOverlay');
        if (mov) { mov.classList.remove('open'); mov.setAttribute('aria-hidden', 'true'); }
        saveState();
        render();
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }));
    }
  }

  function render() {
    syncShell();
    const main = document.getElementById('appMain');
    if (!main) return;
    const views = {
      home: viewHome, news: viewNews, detail: viewDetail, reports: viewReports,
      opinions: viewOpinions, history: viewHistory, expr: viewExpressions,
      map: viewMap, review: viewReview, insta: viewInsta, vault: viewVault,
      dashboard: viewDashboard, export: viewExport,
      // Phase 3 views
      debate: viewDebate, fusion: viewFusion, thinking: viewThinking,
      expressLab: viewExpressLab, lang: viewLangLab, growth: viewGrowth,
      contextGen: viewContextGen, graph: viewGraph
    };
    main.innerHTML = (views[state.activeTab] || viewHome)();
    bindViewEvents();
  }

  function bindGlobalEvents() {
    document.querySelectorAll('[data-nav]').forEach(b => b.addEventListener('click', () => {
      state.activeTab = b.dataset.nav; saveState(); render(); window.scrollTo({ top: 0, behavior: 'smooth' });
    }));
    document.querySelectorAll('[data-group]').forEach(b => b.addEventListener('click', () => {
      const grp = NAV_GROUPS.find(g => g.id === b.dataset.group);
      if (grp && grp.tabs[0]) {
        state.activeTab = grp.tabs[0].id;
        saveState();
        render();
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
    }));
    document.querySelectorAll('[data-pace]').forEach(b => b.addEventListener('click', () => { state.pace = b.dataset.pace; saveState(); render(); }));
    document.querySelectorAll('[data-mode]').forEach(b => b.addEventListener('click', () => { state.mode = b.dataset.mode; saveState(); render(); }));

    // Roadmap / Deploy guide drawer
    const ov = document.getElementById('roadmapOverlay');
    const ob = document.getElementById('openRoadmapBtn');
    const cb = document.getElementById('closeRoadmapBtn');
    if (ob && ov) ob.addEventListener('click', () => { ov.classList.add('open'); ov.setAttribute('aria-hidden', 'false'); });
    if (cb && ov) cb.addEventListener('click', () => { ov.classList.remove('open'); ov.setAttribute('aria-hidden', 'true'); });
    if (ov) ov.addEventListener('click', e => { if (e.target === ov) { ov.classList.remove('open'); ov.setAttribute('aria-hidden', 'true'); } });

    // Mobile all-tabs drawer
    const mov = document.getElementById('mobileMenuOverlay');
    const mobOpen = document.getElementById('openMobileMenuBtn');
    const mobClose = document.getElementById('closeMobileMenuBtn');
    if (mobOpen && mov) mobOpen.addEventListener('click', () => { mov.classList.add('open'); mov.setAttribute('aria-hidden', 'false'); });
    if (mobClose && mov) mobClose.addEventListener('click', () => { mov.classList.remove('open'); mov.setAttribute('aria-hidden', 'true'); });
    if (mov) mov.addEventListener('click', e => { if (e.target === mov) { mov.classList.remove('open'); mov.setAttribute('aria-hidden', 'true'); } });

    // Global Unified Search Bar
    const gsInput = document.getElementById('globalSearchInput');
    const gsClear = document.getElementById('globalSearchClear');
    const gsDrop = document.getElementById('globalSearchDropdown');
    if (gsInput) {
      gsInput.addEventListener('input', () => renderGlobalSearchDropdown(gsInput.value));
      gsInput.addEventListener('focus', () => { if (gsInput.value.trim()) renderGlobalSearchDropdown(gsInput.value); });
    }
    if (gsClear && gsInput) {
      gsClear.addEventListener('click', () => { gsInput.value = ''; renderGlobalSearchDropdown(''); gsInput.focus(); });
    }
    document.addEventListener('click', e => {
      if (!gsDrop || !gsInput) return;
      if (!e.target.closest('.global-search-wrap')) {
        gsDrop.classList.remove('open');
        gsInput.setAttribute('aria-expanded', 'false');
      }
    });
    document.addEventListener('keydown', e => {
      if (!gsInput) return;
      const tag = (e.target && e.target.tagName || '').toLowerCase();
      const isTyping = tag === 'input' || tag === 'textarea' || tag === 'select';
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        gsInput.focus();
        gsInput.select();
      } else if (e.key === '/' && !isTyping) {
        e.preventDefault();
        gsInput.focus();
      } else if (e.key === 'Escape' && gsDrop) {
        gsDrop.classList.remove('open');
        gsInput.setAttribute('aria-expanded', 'false');
        gsInput.blur();
      }
    });
  }

  function bindViewEvents() {
    const main = document.getElementById('appMain');
    if (!main) return;
    main.querySelectorAll('[data-nav]').forEach(el => el.addEventListener('click', () => { state.activeTab = el.dataset.nav; saveState(); render(); window.scrollTo({top:0,behavior:'smooth'}); }));
    main.querySelectorAll('[data-select-date]').forEach(el => el.addEventListener('click', () => { state.selectedDate = el.dataset.selectDate; saveState(); render(); }));
    main.querySelectorAll('[data-open-detail]').forEach(el => el.addEventListener('click', () => { state.selectedArticleId = el.dataset.openDetail; state.activeTab = 'detail'; saveState(); render(); window.scrollTo({top:0,behavior:'smooth'}); }));
    main.querySelectorAll('[data-check]').forEach(cb => cb.addEventListener('change', () => { state.checklistDone[cb.dataset.check] = cb.checked; saveState(); render(); }));
    main.querySelectorAll('[data-toggle-read]').forEach(b => b.addEventListener('click', () => { const id = b.dataset.toggleRead; state.readIds[id] = !state.readIds[id]; saveState(); render(); }));
    main.querySelectorAll('[data-toggle-save-art]').forEach(b => b.addEventListener('click', () => { const id = b.dataset.toggleSaveArt; state.savedArticleIds[id] = !state.savedArticleIds[id]; saveState(); render(); }));
    main.querySelectorAll('[data-toggle-save-expr]').forEach(b => b.addEventListener('click', () => { const id = b.dataset.toggleSaveExpr; state.savedExprSetIds[id] = !state.savedExprSetIds[id]; saveState(); render(); }));
    main.querySelectorAll('[data-expr-filter]').forEach(b => b.addEventListener('click', () => { state.activeExprSet = b.dataset.exprFilter; saveState(); render(); }));
    main.querySelectorAll('[data-rep-period]').forEach(b => b.addEventListener('click', () => { state.reportPeriod = b.dataset.repPeriod; saveState(); render(); }));
    main.querySelectorAll('[data-copy]').forEach(b => b.addEventListener('click', () => copyText(b.dataset.copy, '복사되었습니다.')));

    // News filters
    const s = document.getElementById('newsSearch');
    if (s) s.addEventListener('input', () => { state.filters.search = s.value; saveState(); render(); const n = document.getElementById('newsSearch'); if (n) { n.focus(); try { n.setSelectionRange(s.value.length, s.value.length); } catch(e){} } });
    ['filterSource:source','filterCat:category','filterTier:tier','filterStatus:status'].forEach(pair => {
      const [id, key] = pair.split(':');
      const el = document.getElementById(id);
      if (el) el.addEventListener('change', () => { state.filters[key] = el.value; saveState(); render(); });
    });

    // Detail picker & A->B->C
    const dp = document.getElementById('detailArticlePicker');
    if (dp) dp.addEventListener('change', () => { state.selectedArticleId = dp.value; state.editingLinkId = null; saveState(); render(); });
    const abc = document.getElementById('abcForm');
    if (abc) abc.addEventListener('submit', e => {
      e.preventDefault();
      const a = getArticle(state.selectedArticleId);
      const b = document.getElementById('abcInputB').value.trim();
      const c = document.getElementById('abcInputC').value.trim();
      const tags = document.getElementById('abcInputTags').value.split(',').map(x=>x.trim()).filter(Boolean);
      if (!b || !c) return;
      if (state.editingLinkId) {
        const t = state.knowledgeLinks.find(l => l.id === state.editingLinkId);
        if (t) { t.knowledgeB = b; t.insightC = c; t.tags = tags; }
        state.editingLinkId = null;
      } else {
        state.knowledgeLinks.unshift({ id: 'link-' + Date.now(), articleId: a.id, articleTitle: a.title, knowledgeB: b, insightC: c, tags, createdAt: '2026-12-19' });
      }
      saveState(); render(); showToast('A→B→C 지식 연결이 저장되었습니다.');
    });
    main.querySelectorAll('[data-edit-link]').forEach(b => b.addEventListener('click', () => { state.editingLinkId = b.dataset.editLink; render(); }));
    main.querySelectorAll('[data-del-link]').forEach(b => b.addEventListener('click', () => { state.knowledgeLinks = state.knowledgeLinks.filter(l=>l.id!==b.dataset.delLink); saveState(); render(); }));
    const cel = document.getElementById('cancelEditLinkBtn');
    if (cel) cel.addEventListener('click', () => { state.editingLinkId = null; render(); });

    // Knowledge Map Level-up (Read != Mastered)
    main.querySelectorAll('[data-level-up]').forEach(btn => btn.addEventListener('click', () => {
      const id = btn.dataset.levelUp;
      const ta = document.getElementById('mapNote-' + id);
      const note = ta ? ta.value.trim() : '';
      if (note.length < 15) { showToast('본인만의 설명을 15자 이상 작성해야 레벨이 올라갑니다.'); return; }
      const cur = state.domainLevels[id] || { level: 1, note: '' };
      cur.level = Math.min(7, cur.level + 1);
      cur.note = note;
      state.domainLevels[id] = cur;
      saveState(); render(); showToast('설명 확인 완료! LEVEL ' + cur.level + '로 승급했습니다.');
    }));

    // SRS Active Recall
    main.querySelectorAll('[data-srs-reveal]').forEach(b => b.addEventListener('click', () => { state.srsRevealed[b.dataset.srsReveal] = true; render(); }));
    main.querySelectorAll('[data-srs-rate]').forEach(b => b.addEventListener('click', () => {
      const id = b.dataset.srsRate;
      const rating = b.dataset.rating;
      const card = state.srsCards.find(c => c.id === id);
      if (!card) return;
      if (rating === 'again') card.intervalIndex = 0;
      else if (rating === 'good') card.intervalIndex = Math.min(SRS_DAYS.length - 1, card.intervalIndex + 1);
      else if (rating === 'easy') card.intervalIndex = Math.min(SRS_DAYS.length - 1, card.intervalIndex + 2);
      card.intervalDays = SRS_DAYS[card.intervalIndex];
      card.dueDate = addDays('2026-12-19', card.intervalDays);
      card.lastRating = rating;
      state.srsRevealed[id] = false;
      saveState(); render(); showToast('다음 복습 주기: ' + card.intervalDays + '일 후 (' + card.dueDate + ')');
    }));

    // Insta selectors
    const it = document.getElementById('instaTypeSelect');
    if (it) it.addEventListener('change', () => { state.instaSourceType = it.value; state.instaSourceId = it.value==='article'?data.articles[0].id:data.expressionSets[0].setId; saveState(); render(); });
    const ii = document.getElementById('instaItemSelect');
    if (ii) ii.addEventListener('change', () => { state.instaSourceId = ii.value; saveState(); render(); });

    // Obsidian exports (exact My_Growth_OS v3.2 naming & format)
    main.querySelectorAll('[data-dl-obs-art]').forEach(b => b.addEventListener('click', () => {
      const a = getArticle(b.dataset.dlObsArt);
      downloadFile(`${a.archiveDate||'2026-12-19'}_${safeFilename(a.title)}.md`, buildObsidianArticleNote(a), 'text/markdown;charset=utf-8');
    }));
    main.querySelectorAll('[data-dl-obs-link]').forEach(b => b.addEventListener('click', () => {
      const l = state.knowledgeLinks.find(x => x.id === b.dataset.dlObsLink);
      if (l) downloadFile(`인사이트_${safeFilename(l.knowledgeB)}.md`, buildObsidianInsightNote(l), 'text/markdown;charset=utf-8');
    }));
    const bindId = (id, fn) => { const el = document.getElementById(id); if (el) el.addEventListener('click', fn); };
    bindId('btnExpAllLinksMd', () => downloadFile('04_Insights_AB_C_통합.md', state.knowledgeLinks.map(buildObsidianInsightNote).join('\n\n---\n\n'), 'text/markdown;charset=utf-8'));
    bindId('btnExpDailyMd', () => downloadFile(`${state.selectedDate}.md`, buildObsidianDailyNote(state.selectedDate), 'text/markdown;charset=utf-8'));
    bindId('dlObsWeeklyBtn', () => downloadFile(`주간리뷰_${state.selectedDate}.md`, buildObsidianWeeklyReport(), 'text/markdown;charset=utf-8'));
    bindId('dlObsEnVocab', () => downloadFile('단어장_영어_능동어휘.md', buildObsidianEnglishVocab(), 'text/markdown;charset=utf-8'));
    bindId('dlObsKoVocab', () => downloadFile('단어장_한국어_능동어휘.md', buildObsidianKoreanVocab(), 'text/markdown;charset=utf-8'));
    bindId('btnExpJson', () => downloadFile('personal-knowledge-os-phase2-backup.json', JSON.stringify({ exportedAt: new Date().toISOString(), state }, null, 2), 'application/json'));
    bindId('btnExpCsv', () => {
      const rows = [['id','date','category','tier','score','priority','title','url'].join(',')];
      data.articles.forEach(a => rows.push([a.id,a.date,a.category,a.tier,a.score,a.priority,'"'+(a.title||'').replace(/"/g,'""')+'"',a.url||''].join(',')));
      downloadFile('personal-knowledge-os-articles.csv', '\uFEFF' + rows.join('\n'), 'text/csv;charset=utf-8');
    });
    bindId('btnExpTxt', () => downloadFile('personal-knowledge-os-summary.txt', buildObsidianWeeklyReport(), 'text/plain;charset=utf-8'));
    bindId('syncRemoteBtn', () => tryRemoteSync(true));

    const ep = document.getElementById('exportArtPicker');
    if (ep) ep.addEventListener('change', () => { state.exportTargetArtId = ep.value; saveState(); render(); });
    const imp = document.getElementById('importJsonInput');
    if (imp) imp.addEventListener('change', e => {
      const f = e.target.files && e.target.files[0]; if (!f) return;
      const r = new FileReader();
      r.onload = () => {
        try { const p = JSON.parse(String(r.result)); if (p && p.state) { state = Object.assign(createDefaultState(), p.state); saveState(); render(); showToast('JSON 백업을 복원했습니다.'); } }
        catch (err) { showToast('JSON 복원 실패: ' + err.message); }
      };
      r.readAsText(f);
    });

    /* ---------- Phase 3 View Event Bindings ---------- */
    // 1. Debate workbench (10 steps + optional live Gemini POST action=debate)
    const debSel = document.getElementById('debateSessionSelect');
    if (debSel) debSel.addEventListener('change', () => { state.activeDebateId = debSel.value; state.activeDebateStep = 0; saveState(); render(); });
    main.querySelectorAll('[data-debate-step]').forEach(b => b.addEventListener('click', () => {
      const inp = document.getElementById('debateStepInput');
      const s = (state.debateSessions || []).find(x => x.id === state.activeDebateId);
      if (inp && s) s.steps[state.activeDebateStep] = inp.value;
      state.activeDebateStep = Number(b.dataset.debateStep);
      saveState(); render();
    }));
    const startPresetBtn = document.getElementById('startPresetDebateBtn');
    if (startPresetBtn) startPresetBtn.addEventListener('click', () => {
      const sel = document.getElementById('debatePresetTopic');
      const title = sel ? sel.value : PHASE3_DATA.debateTopics[0].title;
      const id = 'deb-' + Date.now();
      state.debateSessions.push({ id, topic: title, createdAt: '2026-12-19', steps: {}, coachLog: [] });
      state.activeDebateId = id; state.activeDebateStep = 0; saveState(); render();
      showToast('새 토론 세션을 시작했습니다.');
    });
    const startCustomBtn = document.getElementById('startCustomDebateBtn');
    if (startCustomBtn) startCustomBtn.addEventListener('click', () => {
      const inp = document.getElementById('debateCustomTopic');
      const title = (inp ? inp.value : '').trim();
      if (!title) { showToast('토론 주제를 입력해 주세요.'); return; }
      const id = 'deb-' + Date.now();
      state.debateSessions.push({ id, topic: title, createdAt: '2026-12-19', steps: {}, coachLog: [] });
      state.activeDebateId = id; state.activeDebateStep = 0; saveState(); render();
      showToast('직접 만든 주제로 토론을 시작했습니다.');
    });
    const saveDebBtn = document.getElementById('saveDebateStepBtn');
    if (saveDebBtn) saveDebBtn.addEventListener('click', () => {
      const s = (state.debateSessions || []).find(x => x.id === state.activeDebateId);
      const inp = document.getElementById('debateStepInput');
      if (s && inp) {
        s.steps[state.activeDebateStep] = inp.value;
        saveState();
        render();
        showToast('Step ' + (state.activeDebateStep + 1) + ' 저장 완료');
      }
    });
    const askCoachBtn = document.getElementById('askDebateCoachBtn');
    if (askCoachBtn) askCoachBtn.addEventListener('click', async () => {
      const s = (state.debateSessions || []).find(x => x.id === state.activeDebateId);
      const inp = document.getElementById('debateStepInput');
      if (!s || !inp) return;
      const stepObj = PHASE3_DATA.debateSteps[state.activeDebateStep];
      const text = inp.value.trim();
      if (!text) { showToast('내 답변을 한 줄 이상 먼저 적어주세요.'); return; }
      s.steps[state.activeDebateStep] = text;
      s.coachLog = s.coachLog || [];
      s.coachLog.push({ role: 'user', label: '내 답변 · Step ' + (stepObj.key + 1) + ' (' + stepObj.label + ')', text });

      const url = getConfiguredWebAppUrl();
      if (!url) {
        s.coachLog.push({ role: 'coach', label: '오프라인 토론 코치', text: stepObj.coachHint + ' (다음 단계: 반대 근거 1개를 직접 덧붙여 논리를 검증해 보세요.)' });
        saveState(); render(); return;
      }
      try {
        askCoachBtn.disabled = true;
        askCoachBtn.textContent = '코치 응답 대기 중…';
        const res = await fetch(url, {
          method: 'POST',
          headers: { 'Content-Type': 'text/plain;charset=utf-8' },
          body: JSON.stringify({ action: 'debate', topic: s.topic, stepLabel: stepObj.label, userInput: text })
        });
        const j = await res.json();
        s.coachLog.push({ role: 'coach', label: j.mode === 'gemini_live' ? 'Gemini 토론 코치' : '코치 가이드 (폴백)', text: j.reply || stepObj.coachHint });
      } catch (e) {
        s.coachLog.push({ role: 'coach', label: '오프라인 폴백 코치', text: '실시간 호출이 지연되어 오프라인 가이드로 전환합니다: ' + stepObj.coachHint });
      }
      saveState(); render();
    });
    const expDebBtn = document.getElementById('exportDebateMdBtn');
    if (expDebBtn) expDebBtn.addEventListener('click', () => {
      const s = (state.debateSessions || []).find(x => x.id === state.activeDebateId);
      if (!s) return;
      const md = '# 토론 기록: ' + s.topic + '\n- 작성일: ' + s.createdAt + '\n\n' +
        PHASE3_DATA.debateSteps.map(st => '## ' + (st.key + 1) + '. ' + st.label + '\n' + (s.steps[st.key] || '(미작성)')).join('\n\n');
      copyText(md, '토론 기록이 Markdown으로 복사되었습니다.');
    });

    // 2. Fusion builder & jumps
    main.querySelectorAll('[data-fusion-jump-tab]').forEach(b => b.addEventListener('click', () => {
      jumpToSearchResult(b.dataset.fusionJumpTab, b.dataset.fusionJumpId);
    }));
    const saveFusBtn = document.getElementById('saveFusionBtn');
    if (saveFusBtn) saveFusBtn.addEventListener('click', () => {
      const d1 = (document.getElementById('fusDom1')?.value || '').trim();
      const d2 = (document.getElementById('fusDom2')?.value || '').trim();
      const d3 = (document.getElementById('fusDom3')?.value || '').trim();
      const commonPrinciple = (document.getElementById('fusCommon')?.value || '').trim();
      if (!d1 || !d2 || !commonPrinciple) { showToast('최소 2개 분야와 공통 원리를 입력해 주세요.'); return; }
      state.fusionLogs.push({
        id: 'fus-u-' + Date.now(),
        domains: [d1, d2, d3].filter(Boolean),
        commonPrinciple,
        differences: (document.getElementById('fusDiff')?.value || '').trim(),
        application: (document.getElementById('fusApply')?.value || '').trim(),
        createdAt: '2026-12-19'
      });
      saveState(); render(); showToast('나만의 융합 카드를 저장했습니다.');
    });
    main.querySelectorAll('[data-del-fusion]').forEach(b => b.addEventListener('click', () => {
      state.fusionLogs = state.fusionLogs.filter(x => x.id !== b.dataset.delFusion);
      saveState(); render();
    }));

    // 3. Thinking models (12 blind training)
    main.querySelectorAll('[data-think-select]').forEach(b => b.addEventListener('click', () => {
      state.activeThinkingId = b.dataset.thinkSelect; saveState(); render();
    }));
    const saveThinkBtn = document.getElementById('saveThinkBtn');
    if (saveThinkBtn) saveThinkBtn.addEventListener('click', () => {
      const id = state.activeThinkingId;
      const draft = (document.getElementById('thinkDraftInput')?.value || '').trim();
      const mastered = !!document.getElementById('thinkMasteredChk')?.checked;
      state.thinkingLogs[id] = { draft, mastered, updatedAt: '2026-12-19' };
      saveState(); render(); showToast('사고 훈련 답변을 저장했습니다.');
    });
    const revThinkBtn = document.getElementById('toggleThinkRevealBtn');
    if (revThinkBtn) revThinkBtn.addEventListener('click', () => {
      const id = state.activeThinkingId;
      state.thinkingRevealed[id] = !state.thinkingRevealed[id];
      saveState(); render();
    });
    const masterChk = document.getElementById('thinkMasteredChk');
    if (masterChk) masterChk.addEventListener('change', () => {
      const id = state.activeThinkingId;
      const cur = state.thinkingLogs[id] || { draft: '' };
      cur.mastered = masterChk.checked;
      state.thinkingLogs[id] = cur;
      saveState(); render();
    });

    // 4. ExpressLab (3 audiences)
    const expSel = document.getElementById('expressArtSelect');
    if (expSel) expSel.addEventListener('change', () => { state.expressTargetArtId = expSel.value; saveState(); render(); });
    const saveExpBtn = document.getElementById('saveExpressBtn');
    if (saveExpBtn) saveExpBtn.addEventListener('click', () => {
      const id = state.expressTargetArtId || 'art-1';
      state.expressLogs[id] = {
        kid: document.getElementById('expKid')?.value || '',
        adult: document.getElementById('expAdult')?.value || '',
        pro: document.getElementById('expPro')?.value || ''
      };
      saveState(); showToast('3단계 설명 초안을 저장했습니다.');
    });
    const revExpBtn = document.getElementById('toggleExpressRevealBtn');
    if (revExpBtn) revExpBtn.addEventListener('click', () => {
      const id = state.expressTargetArtId || 'art-1';
      state.expressRevealed[id] = !state.expressRevealed[id];
      saveState(); render();
    });

    // 5. Language Lab
    main.querySelectorAll('[data-lang-toggle]').forEach(b => b.addEventListener('click', () => {
      const id = b.dataset.langToggle;
      state.langStudied[id] = !state.langStudied[id];
      saveState(); render();
    }));

    // 6. Growth Journal
    main.querySelectorAll('[data-growth-topic]').forEach(b => b.addEventListener('click', () => {
      state.activeGrowthTopicId = b.dataset.growthTopic; saveState(); render();
    }));
    const saveGrBtn = document.getElementById('saveGrowthBtn');
    if (saveGrBtn) saveGrBtn.addEventListener('click', () => {
      const topicObj = PHASE3_DATA.growthTopics.find(g => g.id === state.activeGrowthTopicId) || PHASE3_DATA.growthTopics[0];
      const situation = (document.getElementById('grSituation')?.value || '').trim();
      const reaction = (document.getElementById('grReaction')?.value || '').trim();
      const nextChoice = (document.getElementById('grNext')?.value || '').trim();
      const principle = (document.getElementById('grPrinciple')?.value || '').trim();
      if (!situation && !reaction && !nextChoice && !principle) { showToast('최소 한 칸 이상 기록을 남겨주세요.'); return; }
      state.growthLogs.push({ id: 'gr-u-' + Date.now(), topic: topicObj.title, situation, reaction, nextChoice, principle, createdAt: '2026-12-19' });
      saveState(); render(); showToast('성장 기록을 저장했습니다.');
    });
    main.querySelectorAll('[data-del-growth]').forEach(b => b.addEventListener('click', () => {
      state.growthLogs = state.growthLogs.filter(x => x.id !== b.dataset.delGrowth);
      saveState(); render();
    }));
    const expGrBtn = document.getElementById('exportGrowthMdBtn');
    if (expGrBtn) expGrBtn.addEventListener('click', () => {
      const md = '# 인격·신념·인간관계 성장 기록\n\n' + state.growthLogs.map(g =>
        '## ' + g.topic + ' (' + g.createdAt + ')\n- 상황: ' + g.situation + '\n- 반응: ' + g.reaction + '\n- 다음 선택: ' + g.nextChoice + '\n- 한 줄 원칙: ' + g.principle
      ).join('\n\n');
      copyText(md, '성장 기록이 Markdown으로 복사되었습니다.');
    });

    // 7. Context Generator
    const saveCtxBtn = document.getElementById('saveCtxPrefsBtn');
    if (saveCtxBtn) saveCtxBtn.addEventListener('click', () => {
      state.contextGoal = document.getElementById('ctxGoalInput')?.value || '';
      state.contextPrefTone = document.getElementById('ctxToneInput')?.value || '';
      saveState(); render(); showToast('컨텍스트 설정을 반영했습니다.');
    });
    document.getElementById('copyCtxMdBtn')?.addEventListener('click', () => copyText(formatContextText('md'), 'Markdown 컨텍스트 복사 완료'));
    document.getElementById('copyCtxJsonBtn')?.addEventListener('click', () => copyText(formatContextText('json'), 'JSON 컨텍스트 복사 완료'));
    document.getElementById('copyCtxTxtBtn')?.addEventListener('click', () => copyText(formatContextText('txt'), 'TXT 컨텍스트 복사 완료'));
    document.getElementById('dlCtxMdBtn')?.addEventListener('click', () => downloadFile('personal-knowledge-context.md', formatContextText('md'), 'text/markdown;charset=utf-8'));

    // 8. Knowledge Graph
    main.querySelectorAll('[data-graph-filter]').forEach(b => b.addEventListener('click', () => {
      state.graphFilter = b.dataset.graphFilter; saveState(); render();
    }));
    main.querySelectorAll('[data-graph-tab]').forEach(g => g.addEventListener('click', () => {
      state.graphSelectedId = g.dataset.graphNid || '';
      jumpToSearchResult(g.dataset.graphTab, g.dataset.graphId);
    }));
  }

  function getConfiguredWebAppUrl() {
    const cfg = window.PKOS_CONFIG || {};
    return String(cfg.APPS_SCRIPT_WEBAPP_URL || '').trim();
  }

  function applyInitialSourceStatus() {
    const url = getConfiguredWebAppUrl();
    if (!url) {
      state.dataSourceStatus = 'snapshot';
      state.dataSourceNote = '내장 검증 스냅샷 사용 중 (Apps Script URL 미설정 — 안전 오프라인 모드)';
      return false;
    }
    state.dataSourceStatus = 'connecting';
    state.dataSourceNote = 'Apps Script 웹 앱 URL 감지됨 — 연결 시도 중...';
    return true;
  }

  async function tryRemoteSync(manual) {
    const url = getConfiguredWebAppUrl();
    if (!url) {
      state.dataSourceStatus = 'snapshot';
      state.dataSourceNote = '내장 검증 스냅샷 사용 중 (Apps Script URL 미설정 — 안전 오프라인 모드)';
      render();
      if (manual) showToast('config.example.js에 APPS_SCRIPT_WEBAPP_URL이 비어 있습니다.');
      return;
    }

    state.dataSourceStatus = 'connecting';
    state.dataSourceNote = 'Apps Script 웹 앱에 연결 시도 중...';
    render();

    const fetchUrl = url + (url.includes('?') ? '&' : '?') + 'fresh=' + (manual ? '1' : '0') + '&t=' + Date.now();
    const controller = typeof AbortController !== 'undefined' ? new AbortController() : null;
    const timer = controller ? setTimeout(() => controller.abort(), 12000) : null;

    try {
      const res = await fetch(fetchUrl, {
        method: 'GET',
        mode: 'cors',
        redirect: 'follow',
        signal: controller ? controller.signal : undefined
      });
      if (timer) clearTimeout(timer);

      if (!res.ok) {
        throw new Error('HTTP ' + res.status + ' 응답 오류');
      }

      const rawText = await res.text();
      let remote;
      try {
        remote = JSON.parse(rawText);
      } catch (parseErr) {
        throw new Error('JSON 파싱 실패 (Apps Script 웹 앱 액세스 권한이 "모든 사용자"인지 확인하세요)');
      }

      if (remote && remote.error) {
        throw new Error('Apps Script 오류: ' + remote.error);
      }

      try {
        localStorage.setItem(CACHE_KEY, JSON.stringify({ savedAt: Date.now(), remote: remote }));
      } catch (e) {}

      const remoteArts = Array.isArray(remote && remote.articles) ? remote.articles.length : 0;
      const remoteLinks = Array.isArray(remote && remote.knowledgeLinks) ? remote.knowledgeLinks.length : 0;
      const updatedLabel = (remote && remote.meta && remote.meta.updatedAt)
        ? String(remote.meta.updatedAt).slice(0, 16).replace('T', ' ')
        : new Date().toISOString().slice(0, 16).replace('T', ' ');

      if (Array.isArray(remote && remote.knowledgeLinks) && remoteLinks > 0) {
        const existingIds = new Set(state.knowledgeLinks.map(l => l.id));
        remote.knowledgeLinks.forEach(l => {
          const lid = l.linkId || l.id;
          if (lid && !existingIds.has(lid)) {
            state.knowledgeLinks.push({
              id: lid,
              articleId: l.articleId || '',
              articleTitle: l.articleTitle || '',
              knowledgeB: l.knowledgeB || '',
              insightC: l.insightC || '',
              tags: String(l.tags || '').split(',').map(x => x.trim()).filter(Boolean),
              createdAt: String(l.createdAt || '').slice(0, 10) || '2026-12-19'
            });
          }
        });
      }

      state.dataSourceStatus = 'remote';
      state.dataSourceNote = remoteArts > 0
        ? 'Google Apps Script 실시간 연동됨 (' + updatedLabel + ' · 시트 기사 ' + remoteArts + '건, 연결 ' + remoteLinks + '건)'
        : 'Google Apps Script 실시간 연동됨 (' + updatedLabel + ' · 현재 시트 기사 0건, 내장 스냅샷 병행 표시)';
      saveState();
      render();
      if (manual) showToast('실시간 연동에 성공했습니다.');
    } catch (err) {
      if (timer) clearTimeout(timer);
      const errMsg = (err && err.name === 'AbortError')
        ? '연결 시간 초과(12초)'
        : (err && err.message ? err.message : 'CORS 또는 네트워크 오류');
      let hasCache = false;
      try { hasCache = !!localStorage.getItem(CACHE_KEY); } catch (e) {}
      state.dataSourceStatus = 'fallback';
      state.dataSourceNote = '연동 실패(' + errMsg + ') → ' + (hasCache ? '이전 캐시' : '내장 검증 스냅샷') + '으로 안전 폴백됨';
      render();
      if (manual) showToast('연동 오류: ' + errMsg);
    }
  }

  // Expose helper only for safe runtime debugging if needed
  window.PKOS_SYNC = { check: function () { return tryRemoteSync(true); } };

  const hasRemoteUrl = applyInitialSourceStatus();
  bindGlobalEvents();
  render();
  if (hasRemoteUrl) {
    tryRemoteSync(false);
  }
})();
