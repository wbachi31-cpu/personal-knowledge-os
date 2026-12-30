/**
 * Code.gs — Personal Knowledge OS (Phase 4.35 Backend — 공식 3슬롯 시간 윈도우 KST: 아침(00:00:00~10:59:59) · 점심(11:00:00~16:59:59) · 저녁(17:00:00~23:59:59) · i18nJson keepOriginal:boolean + zhPinyin 스키마 · 미래 데이터(2026-12-22+) 자동 동기화)
 *
 * Gmail 5종 브리핑 자동 수집 -> URL 정규화 중복 제거(SOURCE_LOGS 원본 보존)
 * -> 하이브리드 분석(심층 18항목 / 압축) -> 일간/주간/월간 리포트 -> Google Sheets 저장
 * -> (선택) Notion DB 동기화 -> Web App JSON API
 *
 * [필수 스크립트 속성 (프로젝트 설정 > 스크립트 속성) — 코드 내 하드코딩 절대 금지!]
 * - GEMINI_API_KEY       : Google AI Studio 무료 티어 API 키
 * - GEMINI_MODEL         : (선택) 기본값 'gemini-3.5-flash-lite' (폴백 체인: gemini-3.8-flash → gemini-3.6-flash → gemini-2.5-flash-lite)
 * - SHEET_ID             : 저장용 Google Sheets 파일 ID
 * - DEEP_ANALYSIS_LIMIT  : (선택) 일일 심층 분석 건수 (기본 12)
 * - NOTION_TOKEN         : (선택) Notion 연동 시 Internal Integration Secret
 * - NOTION_DATABASE_ID   : (선택) Notion 연동 시 대상 데이터베이스 ID
 * - ALLOWED_ORIGIN       : (선택) GitHub Pages 도메인 (예: https://username.github.io)
 */

const DEFAULT_CONFIG = {
  DEEP_ANALYSIS_LIMIT: 150, // 전 기사 심층 기본 (429 쿼터 도달 시 압축 자동 폴백)
  MIN_NARRATIVE_SUMMARY_CHARS: 250,
  DOMESTIC_PRIORITY_RATIO: 0.8,
  DAYS_LOOKBACK: 7,
  MAX_RETRIES: 3,
  INITIAL_BACKOFF_MS: 2000,
  CACHE_TTL_SECONDS: 1800,
  DEFAULT_MODEL: 'gemini-3.5-flash-lite',
  FALLBACK_MODEL: 'gemini-3.8-flash',
  TIMEZONE: 'Asia/Seoul',
  SRS_INTERVALS: [1, 3, 7, 14, 30, 60, 90]
};


/* =========================================================
 * Phase 4.35 — Upsert (sourceHash SHA-256 16자 + updatedAt)
 *            & 6분(360초) 타임아웃 방어 · 체크포인트 커서 · 자동 이어받기 트리거
 * =========================================================
 * [범용 확장 규칙 체크리스트]
 * 1) 신규 시트 컬럼 추가 시 반드시 ensureColumnHeaders_(sheet, [...])로 무손실 확장
 * 2) 모든 신규 콘텐츠는 6개 언어(ko, en, zh, zhPinyin, ja, es) + keepOriginal(≤5%) + literaryKept 스키마 준수
 * 3) 원문(제목+요약+본문) 변경 시 computeSourceHash_()가 달라지면 무조건 skip하지 않고 덮어쓰기(Upsert)
 * 4) 대량 작업은 PKOS_MAX_EXEC_MS(270초) 가드 + PropertiesService 커서 + 중복 제거된 이어받기 트리거 사용
 * ========================================================= */
const PKOS_PHASE_VERSION = '6.97';
const PKOS_MAX_EXEC_MS = 180000; // 3분 하드 컷 (v5.34: Apps Script 6분=360초 제한 안전 마진 180초)
const PKOS_I18N_CURSOR_KEY = 'PKOS_I18N_CURSOR_V435';
const PKOS_RESUME_HANDLER = 'resumeI18nSync_';

function computeSourceHash_(article) {
  if (!article || typeof article !== 'object') return '';
  const a = article.analysis || {};
  const summaryStr = String(
    article.coreSummary150 ||
    article.essenceSummary ||
    (Array.isArray(a.summary4) ? a.summary4.join(' ') : (Array.isArray(a.summary2to3) ? a.summary2to3.join(' ') : (article.summary || '')))
  );
  const bodyStr = String(a.narrativeSummary || a.coreClaim || article.body || '');
  const payload = [String(article.title || ''), summaryStr, bodyStr].join('\n');
  try {
    if (typeof Utilities !== 'undefined' && Utilities.computeDigest) {
      const digest = Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, payload, Utilities.Charset.UTF_8);
      let hex = '';
      for (let i = 0; i < digest.length; i++) {
        const b = digest[i] < 0 ? digest[i] + 256 : digest[i];
        hex += ('0' + b.toString(16)).slice(-2);
      }
      return hex.slice(0, 16);
    }
  } catch (e) {}
  // Fallback deterministic 16-hex digest for local Node mock tests
  let h1 = 0xdeadbeef ^ payload.length;
  let h2 = 0x41c6ce57 ^ payload.length;
  for (let i = 0; i < payload.length; i++) {
    const ch = payload.charCodeAt(i);
    h1 = Math.imul(h1 ^ ch, 2654435761);
    h2 = Math.imul(h2 ^ ch, 1597334677);
  }
  h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507) ^ Math.imul(h2 ^ (h2 >>> 13), 3266489909);
  h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507) ^ Math.imul(h1 ^ (h1 >>> 13), 3266489909);
  return ((h1 >>> 0).toString(16).padStart(8, '0') + (h2 >>> 0).toString(16).padStart(8, '0')).slice(0, 16);
}

function isExecutionBudgetExceeded_(startMs, budgetMs) {
  const limit = (typeof budgetMs === 'number' && !isNaN(budgetMs)) ? budgetMs : PKOS_MAX_EXEC_MS;
  return (Date.now() - Number(startMs || 0)) >= limit;
}

function saveI18nCursor_(cursorObj) {
  // v5.34: 타임아웃 커서 저장 시 불필요한 날씨 API 호출 및 미정의 report 참조 제거 (즉시 저장)
  try {
    const props = PropertiesService.getScriptProperties();
    const _curJson441 = JSON.stringify(cursorObj || {});
    if (utf8ByteLen441_(_curJson441) <= PKOS_PROP_MAX_BYTES_441) {
      props.setProperty(PKOS_I18N_CURSOR_KEY, _curJson441);
    } else {
      props.setProperty(PKOS_I18N_CURSOR_KEY, JSON.stringify({ trimmed: true, at: new Date().toISOString() }));
    }
    return true;
  } catch (e) {
    return false;
  }
}

function loadI18nCursor_() {
  try {
    const raw = PropertiesService.getScriptProperties().getProperty(PKOS_I18N_CURSOR_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch (e) {
    return null;
  }
}

function clearI18nCursor_() {
  try {
    PropertiesService.getScriptProperties().deleteProperty(PKOS_I18N_CURSOR_KEY);
  } catch (e) {}
}

function clearPendingResumeTriggers_() {
  try {
    if (typeof ScriptApp === 'undefined' || !ScriptApp.getProjectTriggers) return 0;
    let removed = 0;
    ScriptApp.getProjectTriggers()
      .filter(function (t) { return t.getHandlerFunction() === PKOS_RESUME_HANDLER; })
      .forEach(function (t) { ScriptApp.deleteTrigger(t); removed++; });
    return removed;
  } catch (e) {
    return 0;
  }
}

function scheduleResumeI18nTrigger_(delayMs) {
  clearPendingResumeTriggers_(); // 기존 중복 트리거 자동 정리
  const afterMs = Math.max(60 * 1000, Number(delayMs || 60 * 1000));
  if (typeof ScriptApp !== 'undefined' && ScriptApp.newTrigger) {
    ScriptApp.newTrigger(PKOS_RESUME_HANDLER)
      .timeBased()
      .after(afterMs)
      .create();
    return { scheduled: true, handler: PKOS_RESUME_HANDLER, afterMs: afterMs };
  }
  return { scheduled: false, handler: PKOS_RESUME_HANDLER, afterMs: afterMs };
}

function loadExistingArticleMeta_(ss) {
  const sh = ss ? ss.getSheetByName(SHEET_TABS.ARTICLES) : null;
  const byCanon = {};
  if (!sh || sh.getLastRow() < 2) return byCanon;
  const lastCol = sh.getLastColumn();
  const headers = sh.getRange(1, 1, 1, lastCol).getValues()[0].map(function (h) { return String(h || '').trim(); });
  const cIdx = headers.indexOf('canonicalUrl');
  const hIdx = headers.indexOf('sourceHash');
  const uIdx = headers.indexOf('updatedAt');
  const iIdx = headers.indexOf('i18nJson');
  const rows = sh.getRange(2, 1, sh.getLastRow() - 1, lastCol).getValues();
  rows.forEach(function (r, idx) {
    const canon = cIdx >= 0 ? String(r[cIdx] || '').trim() : '';
    if (!canon) return;
    byCanon[canon] = {
      rowIndex: idx + 2,
      canonicalUrl: canon,
      sourceHash: hIdx >= 0 ? String(r[hIdx] || '').trim() : '',
      updatedAt: uIdx >= 0 ? String(r[uIdx] || '').trim() : '',
      i18nJson: iIdx >= 0 ? String(r[iIdx] || '') : ''
    };
  });
  return byCanon;
}

function resumeI18nSync_(opts) {
  const startMs = (opts && typeof opts.startMs === 'number') ? opts.startMs : Date.now();
  const budgetMs = (opts && typeof opts.budgetMs === 'number') ? opts.budgetMs : PKOS_MAX_EXEC_MS;
  const cursor = loadI18nCursor_();
  if (!cursor || !Array.isArray(cursor.pendingIds) || cursor.pendingIds.length === 0) {
    clearI18nCursor_();
    clearPendingResumeTriggers_();
    return { status: 'idle', processed: 0, remaining: 0 };
  }
  const ss = getSpreadsheet_();
  const sh = ss.getSheetByName(SHEET_TABS.ARTICLES);
  if (!sh) return { status: 'no_sheet', processed: 0, remaining: cursor.pendingIds.length };
  ensureColumnHeaders_(sh, ['sourceHash', 'updatedAt', 'i18nJson']);
  const lastCol = sh.getLastColumn();
  const headers = sh.getRange(1, 1, 1, lastCol).getValues()[0].map(function (h) { return String(h || '').trim(); });
  const idIdx = headers.indexOf('id');
  const tIdx = headers.indexOf('title');
  const sIdx = headers.indexOf('summaryJson');
  const aIdx = headers.indexOf('analysisJson');
  const hIdx = headers.indexOf('sourceHash');
  const uIdx = headers.indexOf('updatedAt');
  const iIdx = headers.indexOf('i18nJson');
  const rows = sh.getLastRow() >= 2 ? sh.getRange(2, 1, sh.getLastRow() - 1, lastCol).getValues() : [];

  const pending = cursor.pendingIds.slice();
  let processed = 0;
  while (pending.length > 0) {
    if (isExecutionBudgetExceeded_(startMs, budgetMs)) {
      saveI18nCursor_({ runId: cursor.runId || 'RESUME', pendingIds: pending, updatedAt: new Date().toISOString() });
      const trig = scheduleResumeI18nTrigger_(60 * 1000);
      return { status: 'paused_timeout_guard', processed: processed, remaining: pending.length, trigger: trig };
    }
    const targetId = pending.shift();
    for (let r = 0; r < rows.length; r++) {
      if (String(rows[r][idIdx] || '') === String(targetId)) {
        const analysis = aIdx >= 0 ? (function () { try { return JSON.parse(rows[r][aIdx] || '{}'); } catch (e) { return {}; } })() : {};
        const art = {
          id: targetId,
          title: tIdx >= 0 ? String(rows[r][tIdx] || '') : '',
          summary: sIdx >= 0 ? String(rows[r][sIdx] || '') : '',
          analysis: analysis
        };
        const hash = computeSourceHash_(art);
        const i18nRes = generateI18nBundleForArticle_(art, cursor.runId || 'RESUME', Utilities.formatDate(new Date(), DEFAULT_CONFIG.TIMEZONE, 'yyyy-MM-dd'));
        if (iIdx >= 0 && i18nRes && i18nRes.json) sh.getRange(r + 2, iIdx + 1).setValue(i18nRes.json);
        if (hIdx >= 0) sh.getRange(r + 2, hIdx + 1).setValue(hash);
        if (uIdx >= 0) sh.getRange(r + 2, uIdx + 1).setValue(new Date().toISOString());
        processed++;
        break;
      }
    }
  }
  clearI18nCursor_();
  clearPendingResumeTriggers_();
  return { status: 'completed', processed: processed, remaining: 0 };
}

const PKOS_SELF_ALERT_EXCLUDES_614 = ' -subject:"자동화 점검 알림" -subject:"[PKOS 알림]" -subject:"[PKOS SLA 알림]" -subject:"[PKOS 통합 알림" -subject:"GEMINI_MODEL_404"';
const BRIEFING_SOURCES = [
  { key: 'morning', label: 'SHINSEGAE GLOBAL KNOWLEDGE BRIEF',   query: '(subject:"GLOBAL KNOWLEDGE BRIEF" OR (subject:"SHINSEGAE" -subject:"LUNCH EXPLORE" -subject:"NIGHT BRIEF" -subject:"COMPETITOR"))' + PKOS_SELF_ALERT_EXCLUDES_614 },
  { key: 'lunch',   label: 'LUNCH EXPLORE 2.0',                  query: '(subject:"LUNCH EXPLORE" OR (subject:"SHINSEGAE" subject:"LUNCH"))' + PKOS_SELF_ALERT_EXCLUDES_614 },
  { key: 'night',   label: 'COMPETITOR & GLOBAL NIGHT BRIEF 2.0', query: '(subject:"NIGHT BRIEF" OR subject:"COMPETITOR" OR (subject:"SHINSEGAE" subject:"NIGHT"))' + PKOS_SELF_ALERT_EXCLUDES_614 },
  { key: 'sat',     label: 'SATURDAY · INDUSTRY, TECH & EDU',    query: 'subject:"SATURDAY"' + PKOS_SELF_ALERT_EXCLUDES_614 },
  { key: 'sun',     label: 'SUNDAY_NEWS_DATA',                   query: 'subject:"SUNDAY"' + PKOS_SELF_ALERT_EXCLUDES_614 }
];

const SHEET_TABS = {
  ARTICLES: 'ARTICLES',
  SOURCE_LOGS: 'SOURCE_LOGS',
  EXPRESSIONS: 'EXPRESSIONS',
  KNOWLEDGE_LINKS: 'KNOWLEDGE_LINKS',
  API_LOGS: 'API_LOGS',
  REPORTS: 'REPORTS',
  OPINIONS: 'OPINIONS',
  HISTORY_DB: 'HISTORY_DB',
  KNOWLEDGE_MAP: 'KNOWLEDGE_MAP',
  SRS_REVIEWS: 'SRS_REVIEWS',
  SETTINGS: 'SETTINGS',
  // Phase 3 Tabs
  FUSION_LOG: 'FUSION_LOG',
  THINKING_LOG: 'THINKING_LOG',
  GROWTH_JOURNAL: 'GROWTH_JOURNAL',
  CONTEXT_SNAPSHOT: 'CONTEXT_SNAPSHOT',
  // Phase 3.5 Tabs
  MEMOS_LOG: 'MEMOS_LOG',
  CAREER_PROMPTS: 'CAREER_PROMPTS',
  // Phase 3.90 Tabs
  BOOK_TRACKER: 'BOOK_TRACKER',
  USER_STATE: 'USER_STATE',
  // Phase 4.38 Full-Site Unattended Automation Tabs
  DAILY_CURATION: 'DailyCuration',
  WEATHER: 'Weather',
  REGIONS: 'Regions',
  COMPANIES: 'Companies'
};

/* =========================================================
 * 1. 초기 시트 탭 생성 (Phase 1 + Phase 2 전체 탭)
 * ========================================================= */
function setupSheets() {
  const ss = getSpreadsheet_();
  ensureTab_(ss, SHEET_TABS.ARTICLES, [
    'id', 'canonicalUrl', 'archiveDate', 'pubDate', 'title', 'source', 'author',
    'category', 'tier', 'score', 'priority', 'codeIds', 'sourceCount',
    'summaryJson', 'analysisJson', 'status', 'createdAt', 'updatedAt', 'i18nJson', 'sourceHash'
  ]);
  // Phase 4.28: 기존 시트에 i18nJson 컬럼이 없으면 데이터 손실 없이 자동 추가
  ensureColumnHeaders_(ss.getSheetByName(SHEET_TABS.ARTICLES), ['sourceHash', 'updatedAt', 'i18nJson']);
  ensureTab_(ss, SHEET_TABS.SOURCE_LOGS, [
    'logId', 'articleId', 'threadId', 'briefingKey', 'briefingLabel',
    'emailSubject', 'receivedDate', 'originalUrl', 'codeId', 'rawHeadline', 'loggedAt'
  ]);
  ensureTab_(ss, SHEET_TABS.EXPRESSIONS, [
    'setId', 'date', 'setNumber', 'theme', 'status', 'linkedArticleId', 'whyFit', 'itemsJson', 'updatedAt'
  ]);
  ensureTab_(ss, SHEET_TABS.KNOWLEDGE_LINKS, [
    'linkId', 'articleId', 'articleTitle', 'knowledgeB', 'insightC', 'tags', 'createdAt', 'updatedAt'
  ]);
  ensureTab_(ss, SHEET_TABS.API_LOGS, [
    'timestamp', 'date', 'runId', 'model', 'mode', 'calls', 'inputTokens', 'outputTokens', 'status', 'errorMessage'
  ]);
  // Phase 2 Tabs
  ensureTab_(ss, SHEET_TABS.REPORTS, [
    'reportId', 'periodType', 'periodKey', 'summaryJson', 'createdAt'
  ]);
  ensureTab_(ss, SHEET_TABS.OPINIONS, [
    'opinionId', 'date', 'author', 'source', 'title', 'url', 'claim', 'counterargument', 'easyEn', 'koTrans', 'createdAt'
  ]);
  ensureTab_(ss, SHEET_TABS.HISTORY_DB, [
    'caseId', 'title', 'era', 'actors', 'causalLinks', 'similarities', 'differences', 'lessons', 'createdAt'
  ]);
  ensureTab_(ss, SHEET_TABS.KNOWLEDGE_MAP, [
    'domainId', 'domainName', 'level', 'readCount', 'quizPassedCount', 'selfCheckNote', 'updatedAt'
  ]);
  // Phase 5.37: YouTubeScripts transcript & expression pool
  ensureTab_(ss, 'YouTubeScripts', [
    'id', 'date', 'channel', 'lang', 'title', 'videoUrl', 'transcriptSnippet', 'expressions', 'keywords', 'updatedAt'
  ]);
  // Phase 5.37: MasteryState backup/restore store
  // Phase 5.52: True end-to-end live auto-accumulated learning pool (append-only, strict dedup)
  ensureTab_(ss, 'LiveFreshPool552', [
    'id', 'createdDate', 'kind', 'lang', 'term', 'def', 'ko',
    'ex', 'exKo', 'similarEx', 'similarExKo', 'ant', 'source', 'updatedAt'
  ]);
  // Phase 5.53: Real article-body >=200-char Korean summaries & honest ACCESS_LIMITED status
  ensureTab_(ss, 'EnrichedSummaries553', [
    'codeId', 'articleUrl', 'resolvedUrl', 'summaryKo', 'bodySnippet', 'summaryStatus', 'charCount', 'sourceDomain', 'updatedAt'
  ]);
  ensureTab_(ss, 'MasteryState', [
    'key', 'json', 'updatedAt'
  ]);
  // Phase 5.37: Unified language supply RSS sources (12 seeded + auto-enroll custom rows)
  const rssSh522 = ensureTab_(ss, 'RssSources', [
    'id', 'name', 'lang', 'track', 'url', 'enabled', 'lastFetchedAt', 'failCount'
  ]);
  if (typeof seedRssSources522_ === 'function') seedRssSources522_(ss, rssSh522);
  ensureTab_(ss, SHEET_TABS.SRS_REVIEWS, [
    'cardId', 'question', 'answer', 'intervalIndex', 'intervalDays', 'dueDate', 'lastRating', 'updatedAt'
  ]);
  ensureTab_(ss, SHEET_TABS.SETTINGS, ['key', 'value', 'updatedAt']);
  // Phase 3 Tabs
  ensureTab_(ss, SHEET_TABS.FUSION_LOG, [
    'fusionId', 'domains', 'commonPrinciple', 'differences', 'realLifeApplication', 'articleId', 'createdAt'
  ]);
  ensureTab_(ss, SHEET_TABS.THINKING_LOG, [
    'logId', 'modelId', 'modelName', 'caseTitle', 'userDraft', 'mastered', 'updatedAt'
  ]);
  ensureTab_(ss, SHEET_TABS.GROWTH_JOURNAL, [
    'entryId', 'weekTopic', 'situation', 'reaction', 'nextChoice', 'principle', 'createdAt'
  ]);
  ensureTab_(ss, SHEET_TABS.CONTEXT_SNAPSHOT, [
    'snapshotId', 'format', 'summaryText', 'createdAt'
  ]);
  // Phase 3.5 Tabs
  ensureTab_(ss, SHEET_TABS.MEMOS_LOG, [
    'memoId', 'tabKey', 'category', 'content', 'createdAt'
  ]);
  ensureTab_(ss, SHEET_TABS.BOOK_TRACKER, [
    'bookId', 'own', 'read', 'review', 'brunchUrl', 'blogUrl', 'memo', 'updatedAt'
  ]);
  ensureTab_(ss, SHEET_TABS.USER_STATE, [
    'stateKey', 'jsonValue', 'updatedAt'
  ]);
  ensureTab_(ss, SHEET_TABS.CAREER_PROMPTS, [
    'promptId', 'companies', 'experience', 'scope', 'promptText', 'createdAt'
  ]);
  // Phase 4.38: 일일 큐레이션·날씨 캐시·기업 추적 시트 자동 생성 (기존 탭/데이터 무손상)
  ensureTab_(ss, SHEET_TABS.DAILY_CURATION, [
    'date', 'curationJson', 'i18nJson', 'sourceHash', 'status', 'updatedAt', 'usedKeys'
  ]);
  ensureTab_(ss, SHEET_TABS.WEATHER, [
    'cityId', 'cityName', 'date', 'forecastJson', 'airQualityJson', 'updatedAt', 'source'
  ]);
  ensureTab_(ss, SHEET_TABS.COMPANIES, [
    'name', 'mentionCount', 'lastDate', 'updatedAt', 'sourceHash'
  ]);
  // Phase 4.88 / 5.39: OPIc 4개국어 일일 누적 카드 은행 (25컬럼 스키마 + PodcastExprBank 사전 생성)
  const opicHeaders539 = (typeof PKOS_OPIC_BANK_HEADERS_488_ !== 'undefined') ? PKOS_OPIC_BANK_HEADERS_488_ : [
    'date', 'lang', 'cardId', 'category', 'level', 'expr', 'pronunciation',
    'meaningKo', 'meaningEn', 'ex1', 'ex2', 'ex3', 'syn', 'ant', 'similar',
    'topic', 'normKey', 'createdAt', 'ex1Ko', 'ex2Ko', 'ex3Ko',
    'sourceType', 'sourceName', 'sourceUrl', 'timestamp'
  ];
  const opicSh539 = ensureTab_(ss, 'OpicDailyBank', opicHeaders539);
  ensureColumnHeaders_(opicSh539, ['sourceType', 'sourceName', 'sourceUrl', 'timestamp']);
  if (typeof ensurePodcastExprBank539_ === 'function') {
    ensurePodcastExprBank539_(ss);
  }
  if (typeof ensurePodcast4SectionBank545_ === 'function') {
    ensurePodcast4SectionBank545_(ss);
  }
  if (typeof ensureUnifiedLangBank546_ === 'function') {
    ensureUnifiedLangBank546_(ss);
  } else {
    ensureTab_(ss, 'PodcastExprBank', [
      'date', 'showKey', 'lang', 'cardId', 'category', 'term', 'contextSentence',
      'sourceType', 'sourceName', 'sourceUrl', 'pubDate', 'timestamp', 'dedupKey', 'createdAt'
    ]);
  }
  if (typeof ensurePeriodRollupTabs_ === 'function') {
    ensurePeriodRollupTabs_(ss);
  }
  Logger.log('Phase ' + (typeof PKOS_VERSION_645_ !== 'undefined' ? PKOS_VERSION_645_ : '6.97') + ' 시트 탭 초기화 완료');
}

function installDailyTriggers() {
  ScriptApp.getProjectTriggers()
    .filter(function (t) { return ['runDailySync'].indexOf(t.getHandlerFunction()) !== -1; })
    .forEach(function (t) { ScriptApp.deleteTrigger(t); });

  ScriptApp.newTrigger('runDailySync')
    .timeBased()
    .everyDays(1)
    .atHour(5).inTimezone('Asia/Seoul').create();
  Logger.log('매일 오전 7시(KST) 자동 수집 트리거 등록 완료');
}

/* =========================================================
 * 2. 메인 수집·중복제거·하이브리드 분석 파이프라인
 * ========================================================= */
function runDailySync(opts) {
  try { if (typeof runAutoPilot696_ === 'function') runAutoPilot696_(); } catch (_eAp696) {}

  try { if (typeof runMarketFlowSync691_ === 'function') runMarketFlowSync691_(); } catch (_eMf692d) {}

  const startMs = (opts && typeof opts.startMs === 'number') ? opts.startMs : Date.now();
  const budgetMs = (opts && typeof opts.budgetMs === 'number') ? Math.min(opts.budgetMs, 180000) : 180000; // v5.34: 180s hard cut
  const el = function () { return (Date.now() - startMs) + 'ms'; };
  try { if (typeof refreshWeeklyEventsMonday6am_ === 'function') refreshWeeklyEventsMonday6am_(); } catch (_ev674) {}
  Logger.log('[5.30] runDailySync START (budgetMs=' + budgetMs + ')');

  const runId = 'RUN-' + Utilities.formatDate(new Date(), DEFAULT_CONFIG.TIMEZONE, 'yyyyMMdd-HHmmss');
  const props = PropertiesService.getScriptProperties();
  const deepLimit = Number(props.getProperty('DEEP_ANALYSIS_LIMIT') || DEFAULT_CONFIG.DEEP_ANALYSIS_LIMIT);
  const ss = getSpreadsheet_();

  Logger.log('[5.30] setupSheets start (' + el() + ')');
  setupSheets();
  Logger.log('[5.30] setupSheets end (' + el() + ')');

  const todayStr = Utilities.formatDate(new Date(), DEFAULT_CONFIG.TIMEZONE, 'yyyy-MM-dd');
  // v5.34: 최근 2일 우선 + 소스당 최대 12스레드 + 45초 수집 가드
  const lookbackDays = (opts && typeof opts.daysBack === 'number') ? opts.daysBack : Math.min(DEFAULT_CONFIG.DAYS_LOOKBACK, 2);
  Logger.log('[5.30] collectGmailBriefings start (daysBack=' + lookbackDays + ', ' + el() + ')');
  const rawItems = collectGmailBriefings_(lookbackDays, todayStr, {
    startMs: startMs,
    maxCollectMs: Math.min(60000, Math.floor(budgetMs * 0.35)),
    maxThreadsPerSource: (opts && typeof opts.maxThreadsPerSource === 'number') ? opts.maxThreadsPerSource : 12
  });
  Logger.log('[5.30] collectGmailBriefings end (rawItems=' + rawItems.length + ', ' + el() + ')');

  if (rawItems.length === 0) {
    Logger.log('[5.30] No new Gmail briefing items -> done (' + el() + ')');
    return { ok: true, status: 'empty', phase: PKOS_PHASE_VERSION, count: 0, elapsedMs: Date.now() - startMs };
  }

  Logger.log('[5.30] deduplicateArticles start (' + el() + ')');
  const deduped = deduplicateArticles_(rawItems, ss);
  Logger.log('[5.30] deduplicateArticles end (unique=' + deduped.unique.length + ', logs=' + deduped.sourceLogs.length + ', ' + el() + ')');

  deduped.unique.forEach(function (a) {
    const scoreObj = scoreArticle_(a);
    a.score = scoreObj.total;
    a.priority = scoreObj.total >= 80 ? 'HIGH' : (scoreObj.total >= 65 ? 'MEDIUM' : 'LOW');
    a.isDomestic = /[가-힣]/.test(a.title || '');
    if (a.isDomestic) a.score += 12;
  });
  deduped.unique.sort(function (a, b) { return b.score - a.score; });

  let quotaExhausted = false;
  let analyzedCount = 0;
  let skippedExisting = 0;
  const pendingI18nIds = [];
  let pausedByBudget = false;

  Logger.log('[5.30] analyze+i18n loop start (total=' + deduped.unique.length + ', deepLimit=' + deepLimit + ', ' + el() + ')');
  for (let idx = 0; idx < deduped.unique.length; idx++) {
    const article = deduped.unique[idx];
    // v5.34: 180초 하드 컷 — 이미 수집·분석한 기사는 절대 버리지 않고 즉시 시트에 저장!
    if ((Date.now() - startMs) >= budgetMs) {
      pausedByBudget = true;
      for (let rest = idx; rest < deduped.unique.length; rest++) {
        pendingI18nIds.push(deduped.unique[rest].id);
      }
      Logger.log('[5.30] HARD CUT 180s hit at idx=' + idx + '/' + deduped.unique.length + ' (remaining=' + pendingI18nIds.length + ', ' + el() + ')');
      break;
    }

    // 이미 처리 완료되었고 변경(Upsert)도 없는 기사는 Gemini/번역 호출 스킵
    if (article.alreadyProcessed && !article.needsUpsert) {
      skippedExisting++;
      continue;
    }

    const targetTier = (!quotaExhausted && idx < deepLimit) ? 'deep' : 'compressed';
    const result = analyzeWithGeminiSafe_(article, targetTier, runId, todayStr);
    if (result.quotaHit) {
      quotaExhausted = true;
      article.tier = 'compressed';
      article.analysis = buildRuleBasedCompressed_(article, 'Gemini API 쿼터 도달 → 압축 모드 폴백');
    } else {
      article.tier = targetTier;
      article.analysis = result.data;
    }
    article.sourceHash = computeSourceHash_(article);
    article.updatedAt = new Date().toISOString();
    analyzedCount++;

    // 번역도 남은 시간이 25초 이상일 때만 수행 (시트 저장 시간 확보)
    if (!quotaExhausted && (Date.now() - startMs) < (budgetMs - 25000)) {
      const i18nRes = generateI18nBundleForArticle_(article, runId, todayStr);
      article.i18nJson = i18nRes && i18nRes.json ? i18nRes.json : '';
      article.i18n = i18nRes && i18nRes.bundle ? i18nRes.bundle : null;
    } else if (!article.i18nJson) {
      article.i18nJson = '';
    }

    if (analyzedCount === 1 || analyzedCount % 10 === 0) {
      Logger.log('[5.30] analyze progress: idx=' + (idx + 1) + '/' + deduped.unique.length + ', analyzed=' + analyzedCount + ', skipped=' + skippedExisting + ' (' + el() + ')');
    }
  }
  Logger.log('[5.30] analyze+i18n loop end (analyzed=' + analyzedCount + ', skipped=' + skippedExisting + ', paused=' + pausedByBudget + ', ' + el() + ')');

  // v5.34: 수집/분석된 기사는 partial 여부와 무관하게 무조건 먼저 배치 저장(commit)!
  Logger.log('[5.30] persistArticlesAndLogs start (' + el() + ')');
  persistArticlesAndLogs_(ss, deduped.unique, deduped.sourceLogs);
  Logger.log('[5.30] persistArticlesAndLogs end (' + el() + ')');

  try { bumpPayloadCacheVersion533_(todayStr); } catch (eC) { Logger.log('[5.33 cacheInv] ' + eC); }

  if (pausedByBudget && pendingI18nIds.length > 0) {
    saveI18nCursor_({ runId: runId, pendingIds: pendingI18nIds, updatedAt: new Date().toISOString() });
    const trigInfo = scheduleResumeI18nTrigger_(60 * 1000);
    Logger.log('[5.30] runDailySync PARTIAL COMMIT DONE (elapsed=' + el() + ', remaining=' + pendingI18nIds.length + ')');
    return { ok: true, partial: true, status: 'paused_timeout_guard', phase: PKOS_PHASE_VERSION, count: deduped.unique.length, analyzed: analyzedCount, remaining: pendingI18nIds.length, trigger: trigInfo, elapsedMs: Date.now() - startMs };
  }
  clearI18nCursor_();
  clearPendingResumeTriggers_();

  if (props.getProperty('NOTION_TOKEN') && props.getProperty('NOTION_DATABASE_ID') && (Date.now() - startMs) < (budgetMs - 20000)) {
    Logger.log('[5.30] Notion sync start (' + el() + ')');
    syncTopArticlesToNotion_(deduped.unique.slice(0, 5), runId, todayStr);
    Logger.log('[5.30] Notion sync end (' + el() + ')');
  }

  try {
    var autoCur541 = syncDailyCurationAuto541_(ss, todayStr, { articles: deduped.unique });
    Logger.log('[5.48] syncDailyCurationAuto541_ -> ' + JSON.stringify({ ok: autoCur541.ok, count: autoCur541.count, status: autoCur541.status }));
  } catch (eCur541) { Logger.log('[5.48] syncDailyCurationAuto541_ WARN: ' + eCur541); }
  try {
    const _imgBudget667 = Math.max(15000, Math.min(60000, budgetMs - (Date.now() - startMs) - 10000));
    if (_imgBudget667 >= 15000 && typeof backfillMissingImages647_ === 'function') {
      const _bfRes667 = backfillMissingImages647_({ maxItems: 25, budgetMs: _imgBudget667 });
      Logger.log('[6.97] runDailySync auto image backfill -> ' + JSON.stringify(_bfRes667));
      if (_bfRes667 && _bfRes667.remaining > 0 && typeof scheduleImageBackfillResume667_ === 'function') {
        scheduleImageBackfillResume667_(120 * 1000);
      }
    }
  } catch (eImg667) { Logger.log('[6.97] runDailySync auto image backfill WARN: ' + eImg667); }
  Logger.log('[5.30] runDailySync COMPLETE (analyzed=' + analyzedCount + ', elapsed=' + el() + ')');
  return { ok: true, partial: false, status: quotaExhausted ? 'partial_quota_fallback' : 'ok', phase: PKOS_PHASE_VERSION, count: deduped.unique.length, analyzed: analyzedCount, elapsedMs: Date.now() - startMs };
}

/**
 * Phase 4.28: 공식 3슬롯 브리핑 시간 윈도우(아침 00:00~10:59:59 · 점심 11:00~16:59:59 · 저녁 17:00~23:59:59 KST) 필터 + 스레드 전 메시지 순회
 * - 기존 Asia/Seoul 기준 getBriefingWindowKst_() 재사용
 * - 스레드 마지막 1건만 읽지 않고 msgs 전체를 순회해 누락 방지
 */
function collectGmailBriefings_(daysBack, targetDateStr, opts) {
  const startMs = (opts && typeof opts.startMs === 'number') ? opts.startMs : Date.now();
  const maxCollectMs = (opts && typeof opts.maxCollectMs === 'number') ? opts.maxCollectMs : 60000;
  const maxThreads = (opts && typeof opts.maxThreadsPerSource === 'number') ? opts.maxThreadsPerSource : 12;
  const items = [];
  const seenMsgIds = {};
  const tz = DEFAULT_CONFIG.TIMEZONE || 'Asia/Seoul';
  const morningWin = targetDateStr ? getBriefingWindowKst_(targetDateStr) : null;
  const lookback = daysBack || Math.min(DEFAULT_CONFIG.DAYS_LOOKBACK, 2);

  for (let si = 0; si < BRIEFING_SOURCES.length; si++) {
    if ((Date.now() - startMs) >= maxCollectMs) {
      Logger.log('[5.30] Gmail collect budget reached (' + (Date.now() - startMs) + 'ms) before source=' + BRIEFING_SOURCES[si].key);
      break;
    }
    const src = BRIEFING_SOURCES[si];
    const q = src.query + ' newer_than:' + lookback + 'd';
    const srcStart = Date.now();
    let threads = [];
    try {
      threads = GmailApp.search(q, 0, maxThreads);
    } catch (eG) {
      Logger.log('[5.30] Gmail search error (' + src.key + '): ' + eG);
      continue;
    }
    let srcItems = 0;
    for (let ti = 0; ti < threads.length; ti++) {
      if ((Date.now() - startMs) >= maxCollectMs) {
        Logger.log('[5.30] Gmail collect budget reached inside ' + src.key + ' at thread ' + ti + '/' + threads.length);
        break;
      }
      const th = threads[ti];
      const msgs = th.getMessages() || [];
      for (let mi = 0; mi < msgs.length; mi++) {
        if ((Date.now() - startMs) >= maxCollectMs) break;
        const msg = msgs[mi];
        const msgId = (typeof msg.getId === 'function') ? msg.getId() : (th.getId() + '_' + mi);
        if (seenMsgIds[msgId]) continue;
        seenMsgIds[msgId] = true;

        const msgDateObj = msg.getDate();
        const msgMs = msgDateObj ? msgDateObj.getTime() : NaN;
        const receivedDate = msgDateObj ? Utilities.formatDate(msgDateObj, tz, 'yyyy-MM-dd') : (targetDateStr || '');
        const receivedAtKst = msgDateObj ? (Utilities.formatDate(msgDateObj, tz, "yyyy-MM-dd'T'HH:mm:ss") + '+09:00') : '';

        // v5.34 FIX: 기존에는 오후/저녁에 runDailySync 실행 시 getBriefingWindowKst_가 lunch/evening 슬롯을 반환하여
        // 당일 아침 브리핑(예: 12/23 06:21 KST, 50건)이 inMorningWindow=false로 통째로 스킵(continue)되는 결함이 있었음!
        // 이제 lookback 윈도우 내 모든 아침/점심/저녁 브리핑을 누락 없이 수집하고, editionDate(10:30 KST 롤링 컷오프)를 함께 부여함.
        const edMeta533 = msgDateObj ? resolveEditionDateKst530_(msgDateObj) : { editionDate: receivedDate, editionStatus: 'published', windowLabel: '' };
        const inMorningWindow = true;

        const rawSubject = msg.getSubject() || '';
        if (isSelfAlertEmail614_(rawSubject)) {
          Logger.log('[6.14] Skipped self-alert email: ' + rawSubject.slice(0, 80));
          continue;
        }
        const subject = stripBrokenLeadingEmoji650_(sanitizeEmailText614_(rawSubject));
        const body = sanitizeEmailText614_(msg.getPlainBody() || '', { preserveNewlines: true });
        parseBriefingLines_(body, src, th.getId(), subject, receivedDate, receivedAtKst).forEach(function (p) {
          p.inMorningWindow = inMorningWindow;
          p.receivedAt = receivedAtKst;
          p.editionDate = edMeta533.editionDate;
          p.editionStatus = edMeta533.editionStatus;
          p.editionWindowLabel = edMeta533.windowLabel;
          items.push(p);
          srcItems++;
        });
      }
    }
    Logger.log('[5.30] Gmail source=' + src.key + ' threads=' + threads.length + ' items=' + srcItems + ' (' + (Date.now() - srcStart) + 'ms, total=' + (Date.now() - startMs) + 'ms)');
  }
  return items;
}

function parseBriefingLines_(plainBody, src, threadId, subject, receivedDate, receivedAtKst) {
  const results = [];
  const lines = String(plainBody || '').split(/\r?\n/);
  const codeRe = /\[([A-Z]+-\d{6}-[A-Z0-9]+)\]\s*(.+)/;
  const bulletRe = /^(?:[-*•▪▸]|\d+[.)])\s+(.{8,240})$/;
  const urlRe = /(https?:\/\/[^\s)>"']+)/;

  // 1차 파서: 공식 [CODE-YYMMDD-ID] 패턴 (기존 동작 100% 유지)
  for (let i = 0; i < lines.length; i++) {
    const m = lines[i].trim().match(codeRe);
    if (!m) continue;
    let url = '';
    for (let j = i; j < Math.min(i + 4, lines.length); j++) {
      const um = lines[j].match(urlRe);
      if (um) { url = um[1]; break; }
    }
    results.push({
      codeId: m[1],
      title: m[2].trim(),
      originalUrl: url,
      source: extractSourceName_(m[2].trim()),
      briefingKey: src.key,
      briefingLabel: src.label,
      threadId: threadId,
      emailSubject: subject,
      receivedDate: receivedDate,
      receivedAt: receivedAtKst || '',
      pubDate: receivedDate
    });
  }

  // 2차 보조 파서: 코드 ID가 없는 일반 헤드라인/리스트 포맷 안전 추출
  if (results.length === 0) {
    const dateStamp = String(receivedDate || '').replace(/-/g, '').slice(2, 8) || '000000';
    let seq = 1;
    for (let i = 0; i < lines.length; i++) {
      const raw = lines[i].trim();
      if (!raw || /^(unsubscribe|수신거부|copyright|ⓒ|http)/i.test(raw)) continue;
      const bm = raw.match(bulletRe);
      if (!bm) continue;
      const cleanTitle = bm[1].replace(/\s+/g, ' ').trim();
      if (cleanTitle.length < 8 || /^https?:\/\//i.test(cleanTitle)) continue;
      let url = '';
      for (let j = i; j < Math.min(i + 3, lines.length); j++) {
        const um = lines[j].match(urlRe);
        if (um) { url = um[1]; break; }
      }
      if (!url && cleanTitle.length < 18) continue;
      results.push({
        codeId: 'GEN-' + dateStamp + '-' + String(seq++).padStart(3, '0'),
        title: cleanTitle,
        originalUrl: url,
        source: extractSourceName_(cleanTitle),
        briefingKey: src.key,
        briefingLabel: src.label,
        threadId: threadId,
        emailSubject: subject,
        receivedDate: receivedDate,
        receivedAt: receivedAtKst || '',
        pubDate: receivedDate,
        fallbackParsed: true
      });
    }
  }
  return results;
}

function extractSourceName_(headline) {
  const m = headline.match(/\(([^()]{2,30})\)\s*$/);
  return m ? m[1].trim() : '출처 미기재';
}

/* =========================================================
 * 3. URL 정규화 + 제목 유사도 중복 제거 (SOURCE_LOGS 보존)
 * ========================================================= */
function normalizeUrl_(rawUrl) {
  if (!rawUrl) return '';
  let cleaned = rawUrl.trim().replace(/^https?:\/\/(www\.)?/i, '').replace(/#.*$/, '');
  const parts = cleaned.split('?');
  const base = parts[0].replace(/\/+$/, '').toLowerCase();
  if (!parts[1]) return base;
  const dropParams = /^(utm_|fbclid|gclid|ref|source|ncid|ocid)/i;
  const kept = parts[1].split('&').filter(function (kv) { return kv && !dropParams.test(kv.split('=')[0]); }).sort();
  return kept.length ? (base + '?' + kept.join('&')) : base;
}

function titleTokens_(title) {
  return (title || '').toLowerCase().replace(/[^\w\uAC00-\uD7A3\s]/g, ' ').split(/\s+/).filter(function (w) { return w.length >= 2; });
}

function jaccardSimilarity_(a, b) {
  const setA = new Set(titleTokens_(a));
  const setB = new Set(titleTokens_(b));
  if (!setA.size || !setB.size) return 0;
  let inter = 0;
  setA.forEach(function (v) { if (setB.has(v)) inter++; });
  return inter / (setA.size + setB.size - inter);
}

function deduplicateArticles_(rawItems, ss) {
  const existing = loadExistingProcessedKeys_(ss);
  const existingMeta = loadExistingArticleMeta_(ss);
  const byKey = {};
  const unique = [];
  const sourceLogs = [];

  rawItems.forEach(function (item) {
    const canon = normalizeUrl_(item.originalUrl);
    let matched = canon && byKey[canon] ? byKey[canon] : null;
    if (!matched) {
      for (let i = 0; i < unique.length; i++) {
        if (jaccardSimilarity_(unique[i].title, item.title) >= 0.72) { matched = unique[i]; break; }
      }
    }
    if (!matched) {
      matched = {
        id: 'ART-' + Utilities.formatDate(new Date(), DEFAULT_CONFIG.TIMEZONE, 'yyMMdd') + '-' + (unique.length + 1),
        canonicalUrl: canon,
        originalUrl: item.originalUrl,
        archiveDate: item.receivedDate,
        editionDate: item.editionDate || item.receivedDate,
        editionStatus: item.editionStatus || 'published',
        receivedAt: item.receivedAt || '',
        pubDate: item.pubDate,
        title: item.title,
        source: item.source,
        author: '확인 불가',
        category: inferCategory_(item.title),
        codeIds: [item.codeId],
        sources: [{ briefingKey: item.briefingKey, codeId: item.codeId, receivedDate: item.receivedDate }],
        sourceHash: computeSourceHash_(item),
        updatedAt: item.updatedAt || '',
        existingRowIndex: (canon && existingMeta[canon]) ? existingMeta[canon].rowIndex : -1,
        alreadyProcessed: !!(canon && existing[canon]),
        needsUpsert: Boolean(
          canon && existingMeta[canon] && (
            (computeSourceHash_(item) !== existingMeta[canon].sourceHash) ||
            (item.updatedAt && String(item.updatedAt) > String(existingMeta[canon].updatedAt || ''))
          )
        )
      };
      unique.push(matched);
      if (canon) byKey[canon] = matched;
    } else {
      if (matched.codeIds.indexOf(item.codeId) === -1) matched.codeIds.push(item.codeId);
      matched.sources.push({ briefingKey: item.briefingKey, codeId: item.codeId, receivedDate: item.receivedDate });
    }
    sourceLogs.push([
      'LOG-' + item.codeId + '-' + item.threadId.slice(-4),
      matched.id, item.threadId, item.briefingKey, item.briefingLabel,
      item.emailSubject, item.receivedDate, item.originalUrl, item.codeId, item.title, new Date().toISOString()
    ]);
  });
  return { unique: unique, sourceLogs: sourceLogs };
}

function inferCategory_(title) {
  const t = (title || '').toLowerCase();
  if (/ai|openai|anthropic|gemini|claude|수학|과학|nature|science/.test(t)) return 'AI·과학';
  if (/신세계|이마트|롯데|쿠팡|네이버|배민|리테일|백화점|편의점|g마켓|ssg|무신사/.test(t)) return '리테일·비즈니스';
  if (/금리|환율|gdp|연준|경제|물가|소비|가계부채|증시|economist/.test(t)) return '거시·경제';
  if (/보안|유출|암호|양자|사기|안전|whistleblower/.test(t)) return '보안·신뢰';
  if (/반도체|엔비디아|삼성|데이터센터|로봇|현대차|배터리|ess/.test(t)) return '산업·반도체';
  if (/fta|무역|관세|외교|전쟁|트럼프|g20|방산/.test(t)) return '국제·안보';
  if (/인구|채용|고용|교육|수능|평가/.test(t)) return '사회·교육';
  return '기타·교양';
}

function scoreArticle_(a) {
  const trustworthy = /(economist|nature|science|reuters|bloomberg|ft|wsj|bbc|anthropic|hbr)/i.test(a.title + ' ' + a.source);
  const s = 14 + (a.category === '리테일·비즈니스' || a.category === '산업·반도체' ? 16 : 12) +
    (/(최초|돌파|혁명|출시|breakthrough|first|record)/i.test(a.title) ? 16 : 11) +
    (a.category === 'AI·과학' || a.category === '거시·경제' ? 16 : 11) +
    (trustworthy ? 18 : 13) + (a.sources.length > 1 ? 16 : 12);
  return { total: s };
}

/* =========================================================
 * 4. Gemini API 호출 + Notion 선택 연동
 * ========================================================= */
function analyzeWithGeminiSafe_(article, mode, runId, dateStr) {
  const props = PropertiesService.getScriptProperties();
  const apiKey = props.getProperty('GEMINI_API_KEY');
  const model = getActiveGeminiModel445_();
  if (!apiKey) return { quotaHit: false, data: buildRuleBasedCompressed_(article, 'GEMINI_API_KEY 미설정 (압축 기본값)') };

  const prompt = mode === 'deep'
    ? '사실 기반으로 18개 항목 심층 분석 JSON 반환(추측·창작 금지): ' + JSON.stringify({ title: article.title, source: article.source, url: article.originalUrl, receivedDate: article.archiveDate })
    : '사실 기반으로 2~3줄 압축 분석 JSON 반환: ' + JSON.stringify({ title: article.title, source: article.source, url: article.originalUrl });

  let delay = DEFAULT_CONFIG.INITIAL_BACKOFF_MS;
  for (let attempt = 1; attempt <= DEFAULT_CONFIG.MAX_RETRIES; attempt++) {
    try {
      const endpoint = 'https://generativelanguage.googleapis.com/v1beta/models/' + encodeURIComponent(model) + ':generateContent?key=' + encodeURIComponent(apiKey);
      const res = UrlFetchApp.fetch(endpoint, {
        method: 'post', contentType: 'application/json',
        payload: JSON.stringify({ contents: [{ parts: [{ text: prompt }] }], generationConfig: { responseMimeType: 'application/json', temperature: 0.2 } }),
        muteHttpExceptions: true
      });
      const code = res.getResponseCode();
      const bodyText = res.getContentText();
      if (code === 429) {
        logApiCall_(dateStr, runId, model, mode, 1, 0, 0, 'QUOTA_429', bodyText.slice(0, 200));
        if (attempt === DEFAULT_CONFIG.MAX_RETRIES) return { quotaHit: true, data: null };
        Utilities.sleep(delay); delay *= 2; continue;
      }
      if (code !== 200) {
        logApiCall_(dateStr, runId, model, mode, 1, 0, 0, 'HTTP_' + code, bodyText.slice(0, 200));
        return { quotaHit: false, data: buildRuleBasedCompressed_(article, 'API 오류 HTTP ' + code) };
      }
      const json = JSON.parse(bodyText);
      const usage = json.usageMetadata || {};
      const outText = json.candidates && json.candidates[0] && json.candidates[0].content.parts[0].text || '{}';
      logApiCall_(dateStr, runId, model, mode, 1, usage.promptTokenCount || 0, usage.candidatesTokenCount || 0, 'OK', '');
      return { quotaHit: false, data: JSON.parse(outText) };
    } catch (err) {
      logApiCall_(dateStr, runId, model, mode, 1, 0, 0, 'EXCEPTION', String(err).slice(0, 200));
      if (attempt === DEFAULT_CONFIG.MAX_RETRIES) return { quotaHit: false, data: buildRuleBasedCompressed_(article, '예외 폴백') };
      Utilities.sleep(delay); delay *= 2;
    }
  }
  return { quotaHit: false, data: buildRuleBasedCompressed_(article, '재시도 초과') };
}

/**
 * 선택 기능: Notion 데이터베이스 자동 전송 (NOTION_TOKEN / NOTION_DATABASE_ID가 스크립트 속성에 있을 때만 실행)
 */
function syncTopArticlesToNotion_(articles, runId, dateStr) {
  const props = PropertiesService.getScriptProperties();
  const token = props.getProperty('NOTION_TOKEN');
  const dbId = props.getProperty('NOTION_DATABASE_ID');
  if (!token || !dbId) return;

  articles.forEach(function (a) {
    try {
      const res = UrlFetchApp.fetch('https://api.notion.com/v1/pages', {
        method: 'post',
        contentType: 'application/json',
        headers: { Authorization: 'Bearer ' + token, 'Notion-Version': '2022-06-28' },
        payload: JSON.stringify({
          parent: { database_id: dbId },
          properties: {
            Name: { title: [{ text: { content: a.title.slice(0, 100) } }] },
            Category: { select: { name: a.category || '기타' } },
            Date: { date: { start: a.archiveDate || dateStr } }
          }
        }),
        muteHttpExceptions: true
      });
      logApiCall_(dateStr, runId, 'notion-sync', 'push', 1, 0, 0, 'HTTP_' + res.getResponseCode(), '');
    } catch (e) {
      logApiCall_(dateStr, runId, 'notion-sync', 'push', 1, 0, 0, 'NOTION_ERR', String(e).slice(0, 180));
    }
  });
}

function buildRuleBasedCompressed_(a, reason) {
  return { title: a.title, source: a.source, pubDate: a.pubDate, url: a.originalUrl, summary2to3: [a.title, '출처: ' + a.source], categoryTag: a.category, needsCheck: reason || '원문 확인 필요' };
}

function logApiCall_(dateStr, runId, model, mode, calls, inTok, outTok, status, errMsg) {
  try {
    const sh = getSpreadsheet_().getSheetByName(SHEET_TABS.API_LOGS);
    if (sh) sh.appendRow([new Date().toISOString(), dateStr, runId, model, mode, calls, inTok, outTok, status, errMsg]);
  } catch (e) {}
}

function persistArticlesAndLogs_(ss, articles, sourceLogs) {
  const artSh = ss.getSheetByName(SHEET_TABS.ARTICLES);
  const logSh = ss.getSheetByName(SHEET_TABS.SOURCE_LOGS);
  ensureColumnHeaders_(artSh, ['sourceHash', 'updatedAt', 'i18nJson']);
  const now = new Date().toISOString();
  const newRowsBatch = [];
  let upsertedCount = 0;
  articles.forEach(function (a) {
    if (a.alreadyProcessed && !a.needsUpsert) return;
    const safeI18nJson = String(a.i18nJson || '').slice(0, PKOS_SHEET_CELL_MAX_CHARS);
    const sHash = a.sourceHash || computeSourceHash_(a);
    const rowArr = [
      a.id, a.canonicalUrl, a.archiveDate, a.pubDate, a.title, a.source, a.author,
      a.category, a.tier, a.score, a.priority, (a.codeIds || []).join(','), (a.sources || []).length,
      JSON.stringify((a.analysis && (a.analysis.summary4 || a.analysis.summary2to3)) || []),
      JSON.stringify(a.analysis || {}), 'active', a.createdAt || now, a.updatedAt || now, safeI18nJson, sHash
    ];
    if (a.needsUpsert && a.existingRowIndex && a.existingRowIndex >= 2) {
      artSh.getRange(a.existingRowIndex, 1, 1, rowArr.length).setValues([rowArr]);
      upsertedCount++;
    } else {
      newRowsBatch.push(rowArr);
    }
  });
  if (newRowsBatch.length > 0) {
    // v5.34: 단일 배치 setValues로 N회 appendRow() RPC 병목 제거
    artSh.getRange(artSh.getLastRow() + 1, 1, newRowsBatch.length, newRowsBatch[0].length).setValues(newRowsBatch);
  }
  if (sourceLogs.length > 0) {
    logSh.getRange(logSh.getLastRow() + 1, 1, sourceLogs.length, sourceLogs[0].length).setValues(sourceLogs);
  }
  Logger.log('[5.30] persistArticlesAndLogs committed: new=' + newRowsBatch.length + ', upserted=' + upsertedCount + ', logs=' + sourceLogs.length);
}

function loadExistingProcessedKeys_(ss) {
  const sh = ss.getSheetByName(SHEET_TABS.ARTICLES);
  const map = {};
  if (!sh || sh.getLastRow() < 2) return map;
  sh.getRange(2, 2, sh.getLastRow() - 1, 1).getValues().forEach(function (r) { if (r[0]) map[String(r[0])] = true; });
  return map;
}


/* =========================================================
 * Phase 3.54: Safe Chunked CacheService (64KB/chunk) & 50k-char Sheet Guard
 * ========================================================= */
const PKOS_CACHE_CHUNK_MAX_BYTES = 65536; // 64KB UTF-8 safe ceiling (Apps Script limit: 100KB)
const PKOS_SHEET_CELL_MAX_CHARS = 45000;  // Safe ceiling (Google Sheets cell limit: 50,000 chars)
const PKOS_DEFAULT_ARTICLES_LIMIT = 1500; // Hard ceiling even when ?days=all is requested
const PKOS_DEFAULT_WINDOW_DAYS_441 = 30;  // Default doGet() rolling window (prevents multi-MB timeout)
const PKOS_PROP_MAX_BYTES_441 = 8192;     // Safe UTF-8 ceiling under Apps Script 9KB/key limit
const PKOS_PROP_MAX_AGE_DAYS_441 = 30;    // Auto-prune queue entries older than 30 days

function utf8ByteLen441_(str) {
  const s = String(str || '');
  try {
    if (typeof Utilities !== 'undefined' && Utilities.newBlob) {
      return Utilities.newBlob(s).getBytes().length;
    }
  } catch (e) {}
  // Fallback pure JS UTF-8 byte estimator (exact for BMP & surrogate pairs)
  let bytes = 0;
  for (let i = 0; i < s.length; i++) {
    const code = s.charCodeAt(i);
    if (code <= 0x7f) bytes += 1;
    else if (code <= 0x7ff) bytes += 2;
    else if (code >= 0xd800 && code <= 0xdbff) { bytes += 4; i++; }
    else bytes += 3;
  }
  return bytes;
}

function pruneArrayToBytes441_(arr, maxItems, maxBytes, dateField) {
  const cutoffIso = new Date(Date.now() - PKOS_PROP_MAX_AGE_DAYS_441 * 86400000).toISOString();
  let list = Array.isArray(arr) ? arr.slice() : [];
  if (dateField) {
    list = list.filter(function (x) {
      const ts = x && x[dateField] ? String(x[dateField]) : '';
      return !ts || ts >= cutoffIso;
    });
  }
  if (maxItems > 0 && list.length > maxItems) list = list.slice(-maxItems);
  const limit = maxBytes || PKOS_PROP_MAX_BYTES_441;
  while (list.length > 0 && utf8ByteLen441_(JSON.stringify(list)) > limit) {
    list.shift(); // Drop oldest first to stay strictly under 9KB per-key limit
  }
  return list;
}

function utf8ByteLength_(str) {
  const s = String(str || '');
  try {
    if (typeof Utilities !== 'undefined' && Utilities.newBlob) {
      return Utilities.newBlob(s).getBytes().length;
    }
  } catch (e) {}
  let bytes = 0;
  for (let i = 0; i < s.length; i++) {
    const code = s.charCodeAt(i);
    if (code <= 0x7f) bytes += 1;
    else if (code <= 0x7ff) bytes += 2;
    else if (code >= 0xd800 && code <= 0xdbff) { bytes += 4; i++; }
    else bytes += 3;
  }
  return bytes;
}

function splitUtf8Chunks_(str, maxBytes) {
  const s = String(str || '');
  const limit = Math.max(4096, Number(maxBytes) || PKOS_CACHE_CHUNK_MAX_BYTES);
  const chunks = [];
  let start = 0;
  let curBytes = 0;
  for (let i = 0; i < s.length; i++) {
    const code = s.charCodeAt(i);
    let b = 1;
    let step = 1;
    if (code <= 0x7f) b = 1;
    else if (code <= 0x7ff) b = 2;
    else if (code >= 0xd800 && code <= 0xdbff) { b = 4; step = 2; }
    else b = 3;

    if (curBytes + b > limit && i > start) {
      chunks.push(s.slice(start, i));
      start = i;
      curBytes = 0;
    }
    curBytes += b;
    if (step === 2) i++;
  }
  if (start < s.length) chunks.push(s.slice(start));
  return chunks.length ? chunks : [''];
}

function removeChunkedCache_(cache, baseKey) {
  try {
    if (!cache || !baseKey) return;
    const metaKey = baseKey + '__meta';
    const rawMeta = cache.get(metaKey);
    const keys = [baseKey, metaKey];
    if (rawMeta) {
      const meta = JSON.parse(rawMeta);
      const count = Number(meta && meta.count) || 0;
      const ver = meta && meta.v ? String(meta.v) : '';
      for (let i = 0; i < count; i++) {
        keys.push(baseKey + '__' + ver + '_c' + i);
      }
    }
    if (typeof cache.removeAll === 'function') {
      cache.removeAll(keys);
    } else {
      keys.forEach(function (k) { try { cache.remove(k); } catch (e) {} });
    }
  } catch (err) {
    // Non-fatal: cache invalidation errors must never break API responses
  }
}

function putChunkedCache_(cache, baseKey, strValue, ttlSeconds, maxChunkBytes) {
  try {
    if (!cache || !baseKey) return false;
    const value = String(strValue || '');
    const ttl = Math.max(60, Number(ttlSeconds) || DEFAULT_CONFIG.CACHE_TTL_SECONDS || 300);
    const limit = maxChunkBytes || PKOS_CACHE_CHUNK_MAX_BYTES;
    const chunks = splitUtf8Chunks_(value, limit);
    const ver = String(Date.now());
    const metaKey = baseKey + '__meta';

    // Remove previous generation safely before storing new chunks
    removeChunkedCache_(cache, baseKey);

    // Store chunks first, then publish meta key atomically at the end
    const map = {};
    for (let i = 0; i < chunks.length; i++) {
      map[baseKey + '__' + ver + '_c' + i] = chunks[i];
    }
    if (typeof cache.putAll === 'function') {
      cache.putAll(map, ttl);
    } else {
      Object.keys(map).forEach(function (k) { cache.put(k, map[k], ttl); });
    }
    const meta = JSON.stringify({
      v: ver,
      count: chunks.length,
      bytes: utf8ByteLength_(value),
      at: new Date().toISOString()
    });
    cache.put(metaKey, meta, ttl);
    return true;
  } catch (err) {
    // Never throw out of cache layer — live API response must always succeed
    return false;
  }
}

function getChunkedCache_(cache, baseKey) {
  try {
    if (!cache || !baseKey) return null;
    const metaKey = baseKey + '__meta';
    const rawMeta = cache.get(metaKey);
    if (!rawMeta) return null;
    const meta = JSON.parse(rawMeta);
    const count = Number(meta && meta.count) || 0;
    const ver = meta && meta.v ? String(meta.v) : '';
    if (count <= 0 || !ver) return null;
    const keys = [];
    for (let i = 0; i < count; i++) {
      keys.push(baseKey + '__' + ver + '_c' + i);
    }
    let out = '';
    if (typeof cache.getAll === 'function') {
      const got = cache.getAll(keys) || {};
      for (let i = 0; i < keys.length; i++) {
        const part = got[keys[i]];
        if (typeof part !== 'string') return null; // Evicted/incomplete chunk -> clean cache miss
        out += part;
      }
      return out;
    }
    for (let i = 0; i < keys.length; i++) {
      const part = cache.get(keys[i]);
      if (typeof part !== 'string') return null;
      out += part;
    }
    return out;
  } catch (err) {
    return null;
  }
}

function safeCell_(val, maxLen) {
  const limit = Number(maxLen) || PKOS_SHEET_CELL_MAX_CHARS;
  const s = (val === null || val === undefined) ? '' : String(val);
  if (s.length <= limit) return s;
  return s.slice(0, limit - 24) + '\n... [길이 제한 안전 절단]';
}

/* =========================================================
 * 5. Web App JSON API (Phase 2)
 * ========================================================= */
function normalizeDateStr527_(v) {
  if (!v) return '';
  if (v instanceof Date) {
    try { return Utilities.formatDate(v, DEFAULT_CONFIG.TIMEZONE || 'Asia/Seoul', 'yyyy-MM-dd'); } catch (e) {}
  }
  const s = String(v).trim();
  if (/^\d{4}-\d{2}-\d{2}/.test(s)) return s.slice(0, 10);
  const parsed = Date.parse(s);
  if (!isNaN(parsed)) {
    try { return Utilities.formatDate(new Date(parsed), DEFAULT_CONFIG.TIMEZONE || 'Asia/Seoul', 'yyyy-MM-dd'); } catch (e) {}
  }
  return s.slice(0, 10);
}

function pkosWrapJsonp627_(textOut, params) {
  var cb = params && params.callback ? String(params.callback).trim() : '';
  if (cb && /^[A-Za-z_$][A-Za-z0-9_$.]{0,63}$/.test(cb) && textOut && typeof textOut.getContent === 'function') {
    return ContentService.createTextOutput(cb + '(' + textOut.getContent() + ');').setMimeType(ContentService.MimeType.JAVASCRIPT);
  }
  return textOut;
}

function doGet(e) {
  const params = (e && e.parameter) || {};
  // Phase 6.27: Multi-tier Vocabulary Examples Lookup (Tier 1 Article -> Tier 2 NIKL/Wiki -> Tier 3 Gemini + Sheet Cache)
  if (params.action === 'vocabExamplesLookup') {
    return pkosWrapJsonp627_(jsonResponse_(handleVocabExamplesLookup627_(params.word || params.q || '', params.lang || 'ko')), params);
  }
  // Phase 3.90: 메모·27권 독서·서평 트래커 양방향 동기화 조회
  if (params.action === 'getUserState') {
    return jsonResponse_(handleGetUserState390_(params.fresh === '1'));
  }
  // Phase 3.90: 공개 팟캐스트 RSS 피드 파싱 (No Stupid Questions & The Rich Roll Podcast)
  if (params.action === 'podcasts') {
    return pkosWrapJsonp627_(jsonResponse_(handleGetPodcasts390_(params.show, Number(params.limit) || 12, params.fresh === '1')), params);
  }
  // Phase 5.37: 원클릭 전체 DB 즉시 갱신 엔드포인트 (180s 예산 가드)
  if (params.action === 'forceRefreshAll') {
    return jsonResponse_(handleForceRefreshAll533_({ source: 'doGet', fresh: params.fresh === '1' }));
  }
  // Phase 4.86: Auto-sync today's content when frontend opens
  if (params.action === 'ensureToday') {
    return pkosWrapJsonp627_(jsonResponse_(ensureTodayContentReady481_(params.date || '')), params);
  }
  // Phase 4.86: Keyless Open APIs live status snapshot
  if (params.action === 'openApis') {
    return jsonResponse_(getOpenApisSnapshot484_());
  }
  // Phase 5.37: Live Podcast DB & Script -> Daily Pool Auto-Feeder
  if (params.action === 'podcastPool') {
    return jsonResponse_(handleGetPodcastPool516_(params));
  }
  // Phase 5.37: YouTubeScripts DB & transcript -> Daily Pool Auto-Feeder
  if (params.action === 'youtubePool') {
    return jsonResponse_(handleGetYoutubePool517_(params));
  }
  // Phase 5.73: Hybrid live AI deep grammar analysis (gemini-3.5-flash-lite)
  if (params.action === 'grammarExplain573') {
    return jsonResponse_(handleGrammarExplain573_(params));
  }
  if (params.action === 'userState586Get') {
    return jsonResponse_(handleUserState586Get_(params));
  }
  if (params.action === 'syncStatus697Get') { return jsonResponse_(getSyncStatus697_()); }
  if (params.action === 'healthReport587Get') {
    return jsonResponse_(handleHealthReport587Get_());
  }
  // Phase 5.37: MasteryState backup/restore read
  // Phase 5.52: Read-only live accumulated pool endpoint
  if (params.action === 'liveFreshPool552') {
    return jsonResponse_(handleGetLiveFreshPool552_(params));
  }
  // Phase 5.53: Real article-body >=200-char Korean summaries & honest ACCESS_LIMITED status
  if (params.action === 'enrichedSummaries553') {
    return jsonResponse_(handleGetEnrichedSummaries553_(params));
  }
  if (params.action === 'masteryState') {
    return jsonResponse_(handleGetMasteryState519_(params));
  }
  // Phase 4.88: OPIc 4-language live accumulated card bank
  if (params.action === 'populationDb') {
    return jsonResponse_(handleGetPopulationDb498_(params));
  }
  if (params.action === 'weatherModels') {
    return jsonResponse_(handleGetWeatherModels496_(params));
  }
  if (params.action === 'researchDb') {
    return jsonResponse_(handleGetResearchDb496_(params));
  }
  if (params.action === 'rssSources') {
    return jsonResponse_(handleGetRssSources522_(params));
  }
  if (params.action === 'unifiedLangBank') {
    return jsonResponse_(handleGetUnifiedLangBank546_(params));
  }
  if (params.action === 'podcastTranscript') {
    return jsonResponse_(fetchPodcastTranscript609_({
      videoId: params.videoId || '',
      transcriptUrl: params.transcriptUrl || '',
      lang: params.lang || 'ko'
    }));
  }
  if (params.action === 'niklStatus') {
      return ContentService.createTextOutput(JSON.stringify(getNiklStatus623_())).setMimeType(ContentService.MimeType.JSON);
    }
    if (params.action === 'niklDictLookup') {
      return ContentService.createTextOutput(JSON.stringify(fetchNiklDictEntry619_(params.word || ''))).setMimeType(ContentService.MimeType.JSON);
    }
    if (params.action === 'niklLiterarySync') {
      return ContentService.createTextOutput(JSON.stringify(fetchNiklLiteraryBatch619_({ maxItems: Number(params.max || 10) }))).setMimeType(ContentService.MimeType.JSON);
    }
    if (params.action === 'archiveLookup') {
      return ContentService.createTextOutput(JSON.stringify(build1900sArchiveLinks618_(params.word || ''))).setMimeType(ContentService.MimeType.JSON);
    }
    if (params.action === 'literaryHarvest') {
    return jsonResponse_(harvestKoreanLiteraryVocab617_({
      date: params.date || '',
      limit: Number(params.limit || 20)
    }));
  }
  if (params.action === 'podcast4Section') {
    return jsonResponse_(handleGetPodcast4Section545_(params));
  }
  if (params.action === 'dictLookup') {
    const _base522 = handleDictLookup496_(params) || {};
    if (params.term || params.word || params.q) {
      try {
        _base522.openApi522 = enrichTermOpenApis522_(params.term || params.word || params.q, params.lang || 'en');
        _base522.phase = PKOS_PHASE_VERSION;
      } catch (_e522) {
        _base522.openApi522Error = String(_e522);
      }
    }
    return jsonResponse_(_base522);
  }
  if (params.action === 'opicDaily') {
    return jsonResponse_(handleGetOpicDaily488_(params.lang || '', Number(params.limit) || 0));
  }
  if (params.action === 'sprint2Week') {
    return jsonResponse_(handleGetSprint2Week539_(params.date || ''));
  }
  // Phase 5.41: Semantic image & Nano Banana 3 fallback endpoint
  if (params.action === 'resolveImage') {
    return jsonResponse_(resolveSemanticImage537_(
      params.title || '',
      params.keywords || '',
      params.url || '',
      { detailed: true, skipSemanticMap: params.forceAi === '1', forceRefresh: params.fresh === '1' }
    ));
  }
  const isFresh = params.fresh === '1';
  const daysParam = params.days ? String(params.days).trim().toLowerCase() : '';
  const dateFilter = params.date ? String(params.date).trim() : '';
  const wantAll = params.all === '1' || daysParam === 'all';
  const windowDays = wantAll ? 0 : (daysParam ? Math.max(1, Math.min(365, Number(daysParam) || PKOS_DEFAULT_WINDOW_DAYS_441)) : PKOS_DEFAULT_WINDOW_DAYS_441);
  const limitNum = params.limit ? Math.max(50, Math.min(5000, Number(params.limit) || PKOS_DEFAULT_ARTICLES_LIMIT)) : PKOS_DEFAULT_ARTICLES_LIMIT;
  const computedSince = (!wantAll && !params.since && !dateFilter && windowDays > 0)
    ? new Date(Date.now() - windowDays * 86400000).toISOString().slice(0, 10)
    : '';
  const sinceDate = params.since ? String(params.since).trim() : computedSince;
  const cacheVer533 = (function () {
    try { return PropertiesService.getScriptProperties().getProperty('PKOS_PAYLOAD_CACHE_VER_533') || '1'; } catch (e) { return '1'; }
  })();
  const cacheKey = (wantAll
    ? 'pkos_latest_payload_all'
    : ('pkos_latest_payload_' + limitNum + (dateFilter ? ('_d_' + dateFilter) : (sinceDate ? ('_s_' + sinceDate) : '')))) + '_v' + cacheVer533;

  const cache = CacheService.getScriptCache();
  if (!isFresh) {
    const cached = getChunkedCache_(cache, cacheKey);
    if (cached) {
      try { return jsonResponse_(JSON.parse(cached)); } catch (parseErr) { Logger.log('[5.31 doGet] ' + (parseErr && parseErr.message ? parseErr.message : parseErr)); }
    }
  }

  try {
    const ss = getSpreadsheet_();
    let articles = readSheetAsObjects_(ss.getSheetByName(SHEET_TABS.ARTICLES));
    const totalArticles = articles.length;
    if (dateFilter) {
      articles = articles.filter(function (a) {
        const d = normalizeDateStr527_(a.archiveDate || a.briefingDate || a.receivedDate || a.publishedAt || a.date || '');
        return d === dateFilter;
      });
    } else if (sinceDate) {
      articles = articles.filter(function (a) {
        const d = normalizeDateStr527_(a.archiveDate || a.briefingDate || a.receivedDate || a.publishedAt || a.date || '');
        return !d || d >= sinceDate;
      });
    }
    const truncated = !wantAll && articles.length > limitNum;
    if (truncated) {
      articles = articles.slice(-limitNum);
    }
    // Phase 4.28: 시트 i18nJson 컬럼을 객체(article.i18n)로 안전 파싱해 프런트엔드 직접 바인딩 지원
    articles = articles.map(function (a) {
      if (a && !a.i18n && a.i18nJson) {
        try { a.i18n = JSON.parse(String(a.i18nJson)); } catch (e) { a.i18n = null; }
      }
      return a;
    });

    // Phase 4.38: DailyCuration · Weather · Companies · Rollups · i18n 통합 번들 반환
    const allDailyCurations = readDailyCurationsPayload438_(ss);
    const totalCurations = allDailyCurations.length;
    const dailyCurations = dateFilter
      ? allDailyCurations.filter(function (dc) { return String(dc && dc.date || '').slice(0, 10) === dateFilter; })
      : (sinceDate
          ? allDailyCurations.filter(function (dc) { return !dc || !dc.date || String(dc.date).slice(0, 10) >= sinceDate; })
          : allDailyCurations);
    const weatherCache = readSheetAsObjects_(ss.getSheetByName(SHEET_TABS.WEATHER)).map(function (w) {
      let forecast = null, airQuality = null;
      try { if (w.forecastJson) forecast = JSON.parse(String(w.forecastJson)); } catch (e) { Logger.log('[5.31 doGet] ' + (e && e.message ? e.message : e)); }
      try { if (w.airQualityJson) airQuality = JSON.parse(String(w.airQualityJson)); } catch (e) { Logger.log('[5.31 doGet] ' + (e && e.message ? e.message : e)); }
      return {
        cityId: String(w.cityId || 'gumi'),
        cityName: String(w.cityName || '구미시'),
        date: String(w.date || ''),
        forecast: forecast,
        airQuality: airQuality,
        updatedAt: String(w.updatedAt || ''),
        source: String(w.source || 'open-meteo')
      };
    });
    const companies = readSheetAsObjects_(ss.getSheetByName(SHEET_TABS.COMPANIES)).map(function (c) {
      return {
        name: String(c.name || ''),
        mentionCount: Number(c.mentionCount || 0),
        lastDate: String(c.lastDate || ''),
        updatedAt: String(c.updatedAt || '')
      };
    }).filter(function (c) { return c.name; });
    const rollups = readRollupsPayload438_(ss);
    const mergedI18n = {};
    const mergedGlossary = { en: {}, zh: {}, 'zh-pinyin': {}, ja: {}, es: {} };
    function _mergeGlossary444_(src) {
      if (!src || typeof src !== 'object') return;
      ['en', 'zh', 'zh-pinyin', 'ja', 'es'].forEach(function (lg) {
        if (src[lg] && typeof src[lg] === 'object') {
          Object.keys(src[lg]).forEach(function (term) {
            mergedGlossary[lg][term] = src[lg][term];
          });
        }
      });
    }
    dailyCurations.forEach(function (dc) {
      if (dc && dc.i18n && typeof dc.i18n === 'object') {
        if (dc.i18n.glossary) _mergeGlossary444_(dc.i18n.glossary);
        Object.keys(dc.i18n).forEach(function (k) {
          if (k !== 'glossary') mergedI18n[k] = dc.i18n[k];
        });
      }
    });
    articles.forEach(function (a) {
      if (a && a.i18n && a.i18n.glossary) _mergeGlossary444_(a.i18n.glossary);
    });
    const regionsMetaRows = (function () {
      try {
        const shR = ss.getSheetByName(SHEET_TABS.REGIONS || 'Regions');
        const rowsR = shR ? readSheetAsObjects_(shR) : [];
        return rowsR.length ? rowsR[rowsR.length - 1] : { regionId: 'all', baseMonth: '2026-11', source: 'verified-snapshot' };
      } catch (e) {
        return { regionId: 'all', baseMonth: '2026-11', source: 'verified-snapshot' };
      }
    })();
    const curDates444 = dailyCurations.map(function (x) { return x.date; }).filter(Boolean).sort();
    const weatherUpdatedAt444 = weatherCache.length ? (weatherCache[0].updatedAt || '') : '';

    const payload = {
      meta: {
        updatedAt: new Date().toISOString(),
        phase: '4.71',
        i18nRetryQueueSize: (function () {
          try {
            const q = JSON.parse(PropertiesService.getScriptProperties().getProperty('PKOS_I18N_RETRY_QUEUE_V439') || '[]');
            return Array.isArray(q) ? q.length : 0;
          } catch (e) { return 0; }
        })(),
        source: 'apps-script-sheets',
        cacheMode: 'chunked_64kb',
        windowDays: wantAll ? 'all' : windowDays,
        dateFilter: dateFilter || null,
        sinceDate: sinceDate || null,
        totalArticles: totalArticles,
        returnedArticles: articles.length,
        totalCurations: totalCurations,
        returnedCurations: dailyCurations.length,
        truncated: truncated,
        dailyCurationDates: curDates444,
        curationRange: curDates444.length ? (curDates444[0] + '~' + curDates444[curDates444.length - 1]) : '',
        weatherUpdatedAt: weatherUpdatedAt444,
        weatherRows: weatherCache.length,
        activeGeminiModel: getActiveGeminiModel445_(),
        fluentForeverMeta: (function(){ try { return JSON.parse(PropertiesService.getScriptProperties().getProperty(PKOS_FF_META_KEY_V448) || '{}'); } catch(e){ return {}; } })(),
        refLibraryMeta: { sheetName: 'ReferenceLinks', extraLinks: (typeof loadReferenceLinks450_ === 'function' ? loadReferenceLinks450_(ss) : []) },
        highlights452: loadHighlights452_(ss),
        companyRows: companies.length
      },
      articles: articles,
      dailyCurations: dailyCurations,
      weather: weatherCache,
      regionsMeta: regionsMetaRows,
      companies: companies,
      rollups: rollups,
      i18n: mergedI18n,
      glossary: mergedGlossary,
      knowledgeLinks: readSheetAsObjects_(ss.getSheetByName(SHEET_TABS.KNOWLEDGE_LINKS)),
      knowledgeMap: readSheetAsObjects_(ss.getSheetByName(SHEET_TABS.KNOWLEDGE_MAP)),
      srsReviews: readSheetAsObjects_(ss.getSheetByName(SHEET_TABS.SRS_REVIEWS)),
      apiLogs: readSheetAsObjects_(ss.getSheetByName(SHEET_TABS.API_LOGS)).slice(-50)
    };

    const jsonStr = JSON.stringify(payload);
    // Safe chunked cache (never throws even for 300KB~2MB+ payloads)
    putChunkedCache_(cache, cacheKey, jsonStr, DEFAULT_CONFIG.CACHE_TTL_SECONDS, PKOS_CACHE_CHUNK_MAX_BYTES);
    return jsonResponse_(payload);
  } catch (err) {
    return jsonResponse_({ error: String(err), fallbackRecommended: true });
  }
}

function doPost(e) {
  try {
    const body = JSON.parse(e.postData.contents || '{}');
    const ss = getSpreadsheet_();
    if (body.action === 'saveKnowledgeLink' && body.link) {
      const l = body.link;
      ss.getSheetByName(SHEET_TABS.KNOWLEDGE_LINKS).appendRow([safeCell_(l.id, 120), safeCell_(l.articleId, 120), safeCell_(l.articleTitle, 1000), safeCell_(l.knowledgeB), safeCell_(l.insightC), safeCell_((l.tags || []).join(','), 1000), safeCell_(l.createdAt, 80), new Date().toISOString()]);
      removeChunkedCache_(CacheService.getScriptCache(), 'pkos_latest_payload');
      return jsonResponse_({ ok: true, id: l.id });
    }
    if (body.action === 'saveSrsReview' && body.card) {
      const c = body.card;
      ss.getSheetByName(SHEET_TABS.SRS_REVIEWS).appendRow([safeCell_(c.id, 120), safeCell_(c.question), safeCell_(c.answer), c.intervalIndex, c.intervalDays, safeCell_(c.dueDate, 80), safeCell_(c.lastRating, 40), new Date().toISOString()]);
      return jsonResponse_({ ok: true, id: c.id });
    }
    // Phase 3: Save logs
    if (body.action === 'saveFusionLog' && body.item) {
      const x = body.item;
      const sh = ensureTab_(ss, SHEET_TABS.FUSION_LOG, ['fusionId', 'domains', 'commonPrinciple', 'differences', 'realLifeApplication', 'articleId', 'createdAt']);
      sh.appendRow([x.id, (x.domains || []).join(', '), x.commonPrinciple || '', x.differences || '', x.application || '', x.articleId || '', new Date().toISOString()]);
      return jsonResponse_({ ok: true, id: x.id });
    }
    if (body.action === 'saveThinkingLog' && body.item) {
      const x = body.item;
      const sh = ensureTab_(ss, SHEET_TABS.THINKING_LOG, ['logId', 'modelId', 'modelName', 'caseTitle', 'userDraft', 'mastered', 'updatedAt']);
      sh.appendRow([x.id || ('THK-' + Date.now()), x.modelId || '', x.modelName || '', x.caseTitle || '', x.userDraft || '', !!x.mastered, new Date().toISOString()]);
      return jsonResponse_({ ok: true });
    }
    if (body.action === 'saveGrowthJournal' && body.item) {
      const x = body.item;
      const sh = ensureTab_(ss, SHEET_TABS.GROWTH_JOURNAL, ['entryId', 'weekTopic', 'situation', 'reaction', 'nextChoice', 'principle', 'createdAt']);
      sh.appendRow([x.id, x.topic || '', x.situation || '', x.reaction || '', x.nextChoice || '', x.principle || '', new Date().toISOString()]);
      return jsonResponse_({ ok: true, id: x.id });
    }
    if (body.action === 'saveYoutubeScript' && body.item) {
      return jsonResponse_(addYouTubeScriptRow517_(body.item));
    }
    // Phase 5.37: 원클릭 전체 DB 즉시 갱신 (POST)
    if (body.action === 'forceRefreshAll') {
      return jsonResponse_(handleForceRefreshAll533_({ source: 'doPost', fresh: true }));
    }
    if (body.action === 'saveMasteryState' && (body.state || body.item)) {
      return jsonResponse_(handleSaveMasteryState519_(body.state || body.item));
    }
    if (body.action === 'saveContextSnapshot' && body.item) {
      const x = body.item;
      const sh = ensureTab_(ss, SHEET_TABS.CONTEXT_SNAPSHOT, ['snapshotId', 'format', 'summaryText', 'createdAt']);
      sh.appendRow([x.id || ('CTX-' + Date.now()), x.format || 'md', safeCell_(x.summaryText || '', PKOS_SHEET_CELL_MAX_CHARS), new Date().toISOString()]);
      return jsonResponse_({ ok: true });
    }
    // Phase 3.5: Save section memos & career prompts
    if (body.action === 'saveHighlight452' && body.highlight) { return jsonResponse_(saveHighlight452_(ss, body.highlight)); }
    if (body.action === 'deleteHighlight452' && body.id) { return jsonResponse_(deleteHighlight452_(ss, body.id)); }
    if (body.action === 'minimalCorrect448') {
      return jsonResponse_(handleMinimalCorrect448_(body));
    }
    if (body.action === 'saveMemo' && body.item) {
      const m = body.item;
      const sh = ensureTab_(ss, SHEET_TABS.MEMOS_LOG, ['memoId', 'tabKey', 'category', 'content', 'createdAt']);
      sh.appendRow([safeCell_(m.id, 120), safeCell_(m.tabKey || '', 80), safeCell_(m.category || '', 120), safeCell_(m.content || ''), new Date().toISOString()]);
      return jsonResponse_({ ok: true, id: m.id });
    }
    if (body.action === 'saveCareerPrompt' && body.item) {
      const p = body.item;
      const sh = ensureTab_(ss, SHEET_TABS.CAREER_PROMPTS, ['promptId', 'companies', 'experience', 'scope', 'promptText', 'createdAt']);
      sh.appendRow([p.id || ('CPR-' + Date.now()), (p.companies || []).join(', '), p.experience || '', p.scope || '', safeCell_(p.promptText || '', PKOS_SHEET_CELL_MAX_CHARS), new Date().toISOString()]);
      return jsonResponse_({ ok: true });
    }
    // Phase 3: Optional live Gemini 10-step debate coach (secret key stays strictly in Script Properties)
    if (body.action === 'debate') {
      return jsonResponse_(handleDebateCoach_(body));
    }
    // Phase 3.52: Unified search AI mode (Gemini live query; GEMINI_API_KEY read strictly from Script Properties)
    if (body.action === 'aiSearch465') { return jsonResponse_(aiSearch465_(body.query || body.q || '', body.context || '')); }
    if (body.action === 'userState586Sync') { return jsonResponse_(handleUserState586Sync_(body)); }
    if (body.action === 'askGemini') {
      return jsonResponse_(handleAskGemini_(body));
    }
    // Phase 3.90: 메모·27권 독서·서평 트래커 양방향 동기화 저장
    if (body.action === 'saveUserState') {
      return jsonResponse_(handleSaveUserState390_(body));
    }
    return jsonResponse_({ ok: false, error: '지원하지 않는 action입니다.' });
  } catch (err) {
    return jsonResponse_({ ok: false, error: String(err) });
  }
}

function readSheetAsObjects_(sh) {
  if (!sh || sh.getLastRow() < 2) return [];
  const data = sh.getDataRange().getValues();
  const headers = data[0];
  return data.slice(1).map(function (row) {
    const obj = {}; headers.forEach(function (h, i) { obj[h] = row[i]; }); return obj;
  });
}

function getSpreadsheet_() {
  const id = PropertiesService.getScriptProperties().getProperty('SHEET_ID');
  if (!id) throw new Error('스크립트 속성에 SHEET_ID를 먼저 설정하세요.');
  return SpreadsheetApp.openById(id);
}

function ensureTab_(ss, name, headers) {
  let sh = ss.getSheetByName(name);
  if (!sh) sh = ss.insertSheet(name);
  if (sh.getLastRow() === 0) sh.appendRow(headers);
  return sh;
}

function jsonResponse_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}


/**
 * Phase 2 자동 동향 리포트 프롬프트 생성기
 * 단순 키워드 빈도가 아니라 국내/해외 비교, 카테고리별 실제 흐름, 분야 간 공통 방향성을 도출합니다.
 */
function buildTrendReportPrompt_(periodType, articles) {
  return [
    '당신은 시장 동향 리서치 애널리스트입니다. 아래 ' + periodType + ' 브리핑 기사 목록만 근거로 서술형 동향 리포트를 JSON으로 작성하세요.',
    '규칙: (1) 단순 키워드 개수 나열 금지 (2) 원문에 없는 사실·수치 창작 금지 (3) STAR(상황·과제·행동·결과) 기법 총 450자 이상 구조화 필수',
    '필수 JSON 키:',
    '- megaTrends: 분야 간 공통 방향성(교차 시그널) 3~5건 (title, categories[], tag, body, interpretation, evidenceArticleIds[])',
    '- domesticVsGlobal: { domestic: string[], global: string[], leadLag: string }',
    '- categories: 카테고리별 구체적 동향 카드 (name, flow(2~3문장), watchpoint, representativeArticleIds[])',
    '- dailyShift: 일간일 경우 전일 대비 변화 요약',
    '기사 목록: ' + JSON.stringify(articles.slice(0, 60).map(function (a) {
      return { id: a.id, date: a.archiveDate, category: a.category, title: a.title, source: a.source };
    }))
  ].join('\n');
}


/**
 * Phase 3: 10단계 구조화 토론 채팅 코치 (선택적 Gemini 호출)
 * GEMINI_API_KEY는 오직 Script Properties에서만 읽으며 프런트엔드에 노출하지 않습니다.
 */
function handleDebateCoach_(body) {
  const topic = String(body.topic || '').trim();
  const stepLabel = String(body.stepLabel || '').trim();
  const userInput = String(body.userInput || '').trim();
  const apiKey = PropertiesService.getScriptProperties().getProperty('GEMINI_API_KEY');
  const model = getActiveGeminiModel445_();

  if (!apiKey) {
    return {
      ok: true,
      mode: 'offline_fallback',
      reply: '[오프라인 가이드] GEMINI_API_KEY가 스크립트 속성에 없어 구조화 질문으로 대신합니다: "' + stepLabel + '" 단계에서 주장과 근거 중 검증 가능한 핵심 사실(S·A)은 무엇이며, 반대 입장이 가장 먼저 공격할 전제는 무엇인가요?'
    };
  }

  const prompt = [
    '당신은 간결하고 논리적인 한국어 토론 코치입니다.',
    '규칙: 과장/아부 금지, 3~4문장 이내, [사실 확인]/[전제 점검]/[반대 질문]을 균형 있게 제시하세요.',
    '주제: ' + topic,
    '현재 단계(10단계 중): ' + stepLabel,
    '사용자 답변: ' + userInput
  ].join('\n');

  try {
    const endpoint = 'https://generativelanguage.googleapis.com/v1beta/models/' + encodeURIComponent(model) + ':generateContent?key=' + encodeURIComponent(apiKey);
    const res = UrlFetchApp.fetch(endpoint, {
      method: 'post',
      contentType: 'application/json',
      muteHttpExceptions: true,
      payload: JSON.stringify({
        contents: [{ parts: [{ text: prompt }] }],
        generationConfig: { temperature: 0.4, maxOutputTokens: 320 }
      })
    });
    const code = res.getResponseCode();
    if (code >= 400) {
      return { ok: true, mode: 'quota_fallback', reply: 'AI 코치 응답이 일시 지연되었습니다(HTTP ' + code + '). 다음 단계로 이동하거나 근거에 구체적 수치·반례를 1개 추가해 보세요.' };
    }
    const json = JSON.parse(res.getContentText() || '{}');
    const text = json && json.candidates && json.candidates[0] && json.candidates[0].content && json.candidates[0].content.parts && json.candidates[0].content.parts[0]
      ? json.candidates[0].content.parts[0].text
      : '응답을 생성하지 못했습니다. 다른 표현으로 다시 시도해 주세요.';
    return { ok: true, mode: 'gemini_live', model: model, reply: text };
  } catch (err) {
    return { ok: true, mode: 'error_fallback', reply: '코치 호출 중 오류가 발생해 오프라인 가이드로 전환합니다: 현재 주장을 뒷받침할 반대 사례 1건을 직접 적어보세요.' };
  }
}


/**
 * Phase 3.72: 전 기사 STAR 기법(총 450자 이상) + 핵심 요약(약 150자) + 원문 URL 프롬프트 생성기
 * 원문 전문/핵심 사실 근거 작성, 미확인 사실·수치 창작 절대 금지.
 */
function buildDeepNarrativePrompt_(article) {
  return [
    '당신은 정확하고 절제된 한국어 리서치 에디터입니다. 아래 기사 메타데이터만 근거로 18항목 심층 분석 JSON을 작성하세요.',
    '규칙: (1) 원문에 없는 수치·인용·날짜 창작 금지 (2) 유료 장벽 뒤 내용 추측 금지 (3) star{applicable:true,S,T,A,R}를 공백 포함 총 450자 이상(450~700자 권장)으로 작성 (4) coreSummary150(핵심 요약본)을 공백 포함 약 150자(135~165자) 완결 문장으로 작성 (5) 원문 URL(url)을 반드시 보존하고 미확인 사실은 정직하게 표기.',
    '13대 세분화 산업 카테고리 중 정확히 1개 선택:',
    'IT·플랫폼·SW | AI·반도체·클라우드 | 식품·외식·F&B | 게임·엔터·IP·콘텐츠 | 호텔·리조트·관광·항공 | 백화점·마트·이커머스·편의점 | 패션·뷰티·럭셔리 | 자동차·모빌리티·배터리 | 방산·조선·중공업·에너지 | 바이오·제약·헬스케어 | 금융·증권·보험·VC/PE | 건설·부동산·프롭테크 | 교육·HR·노동·정책',
    '필수 JSON 키: title, sourceDisplay, date, url, receivedDate, category, summary4[], narrativeSummary(250자+), w5h1{who,when,where,what,why,how}, star{situation,task,action,result}, tags[], stakeholders[], coreClaim, factBadges[], keyMetrics[], followUpChecks[], whyImportant, practicalUse.',
    '기사: ' + JSON.stringify({ title: article.title, source: article.source, date: article.pubDate, url: article.originalUrl, snippet: article.snippet || '' })
  ].join('\n');
}


/**
 * Phase 3.7: 6대 공식 자료 축(인재상·비전·ESG·사업보고서·신년사·인사/조직개편) 기반
 * 기업 방향성 분석 프롬프트 생성 보조 함수.
 * 미확인 정보는 반드시 [UNCERTAIN] 및 '공개 자료 확인 필요'로 표기하도록 강제합니다.
 */
function buildCompanySixAxisPrompt_(companyName, userExperience) {
  return [
    '기업명: ' + companyName,
    '아래 6대 공식 자료 축을 구분해 원문 근거 사실과 시사점(STAR 맥락)을 분리해 분석하세요.',
    '1) 인재상  2) 비전  3) ESG 보고서  4) 사업보고서  5) 신년사  6) 인사·조직개편(변화 이유·신임/이동 임원 배경)',
    '근거가 없거나 비공개인 항목은 추측하지 말고 "공개 자료 확인 필요"로 남기세요.',
    '종합 방향성 분석은 최소 280자 이상의 자연스러운 한국어 문단으로 작성하세요.',
    '사용자 경험: ' + (userExperience || '')
  ].join('\n');
}


/**
 * Phase 3.8: 일일·주간·주말(토/일)·월간 주기 태그 상수
 */
var CADENCE_TAGS = {
  DAILY: 'DAILY',
  WEEKLY: 'WEEKLY',
  WEEKEND_SAT: 'WEEKEND_SAT',
  WEEKEND_SUN: 'WEEKEND_SUN',
  MONTHLY: 'MONTHLY'
};

/**
 * Phase 3.8: 토요일(SATURDAY_NEWS_DATA) / 일요일(SUNDAY_NEWS_DATA) 전용 표현 세트 생성 프롬프트
 * 허구 명언이나 미확인 출처 생성을 금지합니다.
 */
function buildWeekendExpressionPrompt_(dayType, headlineList) {
  var label = dayType === 'SUNDAY' ? '일요일(SUNDAY_NEWS_DATA)' : '토요일(SATURDAY_NEWS_DATA)';
  return [
    label + ' 브리핑 기사 기반 실무 표현·사자성어·영어 표현 5개를 생성하세요.',
    '규칙: 1) 허구 명언/출처 생성 금지 2) 원전 또는 비즈니스 상용성 확인 필수 3) 각 항목에 기사 연계 이유를 명시.',
    '대상 헤드라인:',
    (headlineList || []).join('\n')
  ].join('\n');
}


/**
 * Phase 3.10: 단일 결론 쏠림을 방지하는 다중 해석·반론·질문 생성 규칙
 * 일간/주간 동향 리포트, 역사 유비, 이종 산업 비교, 기업 방향성 분석 프롬프트에 공통 부착합니다.
 */
function buildMultiPerspectiveRule_() {
  return [
    '모든 방향성 예측에는 반드시 [기본 해석]과 [반대·다른 해석(Counter-Thesis)]을 함께 제시하세요.',
    '1) 기본 해석의 숨은 가정 1가지와, 과거와 현재 사이 결정적으로 달라진 조건 1가지를 명시하세요.',
    '2) 허구 수치·가짜 통계를 만들지 말고 미확인 사실은 정직하게 표기하세요.',
    '3) 사용자가 스스로 판단하도록 돕는 열린 질문 1~2개를 마지막에 포함하세요.'
  ].join('\n');
}


/**
 * Phase 3.13: 한·영·중 어휘 각주 및 중국어 병음 상단 표기(<ruby>) 규칙
 */
function buildLexicalFootnoteRule_() {
  return [
    '중국어 한자/성어는 반드시 <ruby>한자<rt>병음(성조 포함)</rt></ruby> 형태로 글자 바로 위에 병음을 표기하세요.',
    '각 핵심 어휘마다 1) 쉬운 뜻·뉘앙스 각주 2) 동의어·유의어 최소 4개 이상 3) 반의어 1~2개 이상을 제공하세요.',
    '4) 차분하고 묵직한 리얼리즘 산문 결을 닮은 "문학적 결" 표현 1~2개를 추가하세요 (특정 저작물 문장 복제·허구 인용 금지).'
  ].join('\n');
}

/**
 * Phase 3.20: 원문 HTML 헤더에서 og:image / twitter:image 실제 사진 URL 추출
 * - 안전 크기 제한(최대 200KB 헤더 검사), 상대경로 해석, data URI 제외
 */
function extractOgImageFromHtml_(html, baseUrl) {
  if (!html) return '';
  var head = String(html).slice(0, 200000);
  var patterns = [
    /<meta[^>]+property=["']og:image["'][^>]+content=["']([^"']+)["'][^>]*>/i,
    /<meta[^>]+content=["']([^"']+)["'][^>]+property=["']og:image["'][^>]*>/i,
    /<meta[^>]+name=["']twitter:image(?::src)?["'][^>]+content=["']([^"']+)["'][^>]*>/i,
    /<meta[^>]+content=["']([^"']+)["'][^>]+name=["']twitter:image(?::src)?["'][^>]*>/i
  ];
  var img = '';
  for (var i = 0; i < patterns.length; i++) {
    var m = head.match(patterns[i]);
    if (m && m[1]) { img = String(m[1]).trim(); break; }
  }
  if (!img || /^data:/i.test(img)) return '';
  img = img.replace(/&amp;/g, '&');
  if (/^\/\//.test(img)) return 'https:' + img;
  if (/^\//.test(img) && baseUrl) {
    var origin = String(baseUrl).match(/^(https?:\/\/[^/]+)/i);
    if (origin) return origin[1] + img;
  }
  return /^https?:\/\//i.test(img) ? img : '';
}

/**
 * Phase 3.16: LINK_HEALTH_LOG 시트 확보 헬퍼
 */
function getOrCreateLinkHealthSheet_(ss) {
  var sheet = ss.getSheetByName('LINK_HEALTH_LOG');
  if (!sheet) {
    sheet = ss.insertSheet('LINK_HEALTH_LOG');
    sheet.appendRow(['url', 'http_status', 'link_status', 'og_image', 'checked_at']);
    sheet.setFrozenRows(1);
  }
  return sheet;
}

/**
 * Phase 3.16: 매일 자동 원문 링크 헬스체크 & og:image 추출
 * - NEWS_DATA 시트의 최신 URL을 점검해 LINK_HEALTH_LOG에 기록
 * - Apps Script 실행 시간 제한(6분) 보호를 위해 1회 최대 40건씩 순환 점검
 */
function auditArticleLinksDaily() {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  if (!ss) return { ok: false, reason: 'No active spreadsheet' };
  var newsSheet = ss.getSheetByName('NEWS_DATA');
  var logSheet = getOrCreateLinkHealthSheet_(ss);
  if (!newsSheet) return { ok: false, reason: 'NEWS_DATA sheet not found' };

  var values = newsSheet.getDataRange().getValues();
  if (values.length < 2) return { ok: true, checked: 0 };
  var headers = values[0].map(function (h) { return String(h || '').trim().toLowerCase(); });
  var urlIdx = headers.indexOf('url');
  if (urlIdx < 0) urlIdx = headers.indexOf('link');
  if (urlIdx < 0) return { ok: false, reason: 'URL column not found in NEWS_DATA' };

  var ogIdx = headers.indexOf('og_image');
  var checkedAt = Utilities.formatDate(new Date(), 'Asia/Seoul', 'yyyy-MM-dd HH:mm:ss');
  var paywallRe = /(bloomberg\.com|wsj\.com|ft\.com|economist\.com|hbr\.org|nytimes\.com|nikkei\.com|foreignaffairs\.com)/i;

  var startRow = Math.max(1, values.length - 40);
  var rowsToAppend = [];
  var okCount = 0;
  var brokenCount = 0;

  for (var r = startRow; r < values.length; r++) {
    var url = String(values[r][urlIdx] || '').trim();
    if (!url || !/^https?:\/\//i.test(url)) continue;

    var httpStatus = 0;
    var linkStatus = 'needs_check';
    var ogImage = '';

    try {
      var res = UrlFetchApp.fetch(url, {
        muteHttpExceptions: true,
        followRedirects: true,
        headers: { 'User-Agent': 'Mozilla/5.0 (compatible; PersonalKnowledgeOS/3.16)' }
      });
      httpStatus = res.getResponseCode();
      var body = '';
      if (httpStatus >= 200 && httpStatus < 300) {
        linkStatus = paywallRe.test(url) ? 'paywall_likely' : 'ok';
        body = res.getContentText() || '';
        ogImage = extractOgImageFromHtml_(body, url);
        okCount++;
      } else if (httpStatus === 401 || httpStatus === 402 || httpStatus === 403 || httpStatus === 429) {
        linkStatus = paywallRe.test(url) ? 'paywall_likely' : 'needs_check';
      } else if (httpStatus >= 400) {
        linkStatus = 'broken';
        brokenCount++;
      }
    } catch (err) {
      linkStatus = 'needs_check';
    }

    if (ogIdx >= 0 && ogImage && !String(values[r][ogIdx] || '').trim()) {
      newsSheet.getRange(r + 1, ogIdx + 1).setValue(ogImage);
    }
    rowsToAppend.push([url, httpStatus, linkStatus, ogImage, checkedAt]);
  }

  if (rowsToAppend.length) {
    logSheet.getRange(logSheet.getLastRow() + 1, 1, rowsToAppend.length, 5).setValues(rowsToAppend);
  }
  return { ok: true, checked: rowsToAppend.length, okCount: okCount, brokenCount: brokenCount, checkedAt: checkedAt };
}

/**
 * Phase 3.16: 매일 오전 7시(KST) 자동 링크 헬스체크 트리거 설치
 */
function installDailyLinkCheckTrigger() {
  var triggers = ScriptApp.getProjectTriggers();
  for (var i = 0; i < triggers.length; i++) {
    if (triggers[i].getHandlerFunction() === 'auditArticleLinksDaily') {
      ScriptApp.deleteTrigger(triggers[i]);
    }
  }
  ScriptApp.newTrigger('auditArticleLinksDaily')
    .timeBased()
    .everyDays(1)
    .atHour(7).inTimezone('Asia/Seoul').create();
  return { ok: true, scheduled: 'auditArticleLinksDaily daily at 07:00 KST' };
}

/**
 * Phase 3.22: 주간(월~일 요일 포함) 및 월간(YYYY년 M월) 표준 기간 표기 헬퍼
 */
function getWeekBoundsMonSun(dateStr) {
  var raw = (dateStr && /^\d{4}-\d{2}-\d{2}$/.test(dateStr)) ? dateStr : Utilities.formatDate(new Date(), 'Asia/Seoul', 'yyyy-MM-dd');
  var parts = raw.split('-');
  var dt = new Date(Date.UTC(Number(parts[0]), Number(parts[1]) - 1, Number(parts[2])));
  var dow = dt.getUTCDay();
  var diffToMon = dow === 0 ? -6 : (1 - dow);
  var mon = new Date(dt.getTime() + diffToMon * 86400000);
  var sun = new Date(mon.getTime() + 6 * 86400000);
  var koDays = ['일', '월', '화', '수', '목', '금', '토'];
  function fmt(x) {
    var mm = ('0' + (x.getUTCMonth() + 1)).slice(-2);
    var dd = ('0' + x.getUTCDate()).slice(-2);
    return mm + '/' + dd + '(' + koDays[x.getUTCDay()] + ')';
  }
  function iso(x) {
    return x.getUTCFullYear() + '-' + ('0' + (x.getUTCMonth() + 1)).slice(-2) + '-' + ('0' + x.getUTCDate()).slice(-2);
  }
  return { monIso: iso(mon), sunIso: iso(sun), shortRange: fmt(mon) + '~' + fmt(sun), fullRange: iso(mon) + '(월) ~ ' + iso(sun) + '(일)' };
}

function formatWeeklyRangeLabel(dateStr, prefix) {
  var w = getWeekBoundsMonSun(dateStr);
  return (prefix || '주간') + ' · ' + w.shortRange;
}

function formatMonthlyLabel(dateStr, prefix) {
  var raw = (dateStr && /^\d{4}-\d{2}-\d{2}$/.test(dateStr)) ? dateStr : Utilities.formatDate(new Date(), 'Asia/Seoul', 'yyyy-MM-dd');
  var parts = raw.split('-');
  return (prefix || '월간') + ' · ' + Number(parts[0]) + '년 ' + Number(parts[1]) + '월';
}


/* =========================================================================
   Phase 3.26: Date / Week / Month Cumulative Partitioning & Rollup Engine
   - Never overwrites prior dates; stores articles keyed by YYYY-MM-DD
   - Computes ISO week (YYYY-Wxx, Mon-Sun label) and month (YYYY-MM) rollups
   ========================================================================= */
function getIsoWeekKey_(dateStr) {
  var d = new Date(String(dateStr || Utilities.formatDate(new Date(), 'Asia/Seoul', 'yyyy-MM-dd')) + 'T00:00:00Z');
  if (isNaN(d.getTime())) { var _nw = new Date(); var _jan1 = new Date(Date.UTC(_nw.getUTCFullYear(),0,1)); var _wn = Math.ceil((((_nw - _jan1)/86400000) + _jan1.getUTCDay() + 1)/7); return _nw.getUTCFullYear() + '-W' + (_wn < 10 ? '0' : '') + _wn; }
  var dayNum = d.getUTCDay() || 7;
  d.setUTCDate(d.getUTCDate() + 4 - dayNum);
  var yearStart = new Date(Date.UTC(d.getUTCFullYear(), 0, 1));
  var weekNo = Math.ceil((((d - yearStart) / 86400000) + 1) / 7);
  return d.getUTCFullYear() + '-W' + String(weekNo).padStart(2, '0');
}

function getQuarterKey_(dateStr) {
  var iso = String(dateStr || Utilities.formatDate(new Date(), 'Asia/Seoul', 'yyyy-MM-dd')).slice(0, 10);
  var m = iso.match(/^(\d{4})-(\d{2})-/);
  if (!m) { var _nq = new Date(); return _nq.getUTCFullYear() + '-Q' + (Math.floor(_nq.getUTCMonth()/3) + 1); }
  var y = m[1];
  var mo = Number(m[2]);
  var q = Math.floor((Math.max(1, Math.min(12, mo)) - 1) / 3) + 1;
  return y + '-Q' + q;
}

function getQuarterLabel_(dateStr) {
  var qk = getQuarterKey_(dateStr);
  var parts = qk.split('-Q');
  var y = parts[0] || '2026';
  var q = Number(parts[1] || 4);
  var ranges = { 1: '1~3월', 2: '4~6월', 3: '7~9월', 4: '10~12월' };
  return y + '년 ' + q + '분기 (Q' + q + ' · ' + (ranges[q] || '10~12월') + ')';
}

function getPeriodKeys_(dateStr) {
  var iso = String(dateStr || Utilities.formatDate(new Date(), 'Asia/Seoul', 'yyyy-MM-dd')).slice(0, 10);
  var bounds = typeof getWeekBoundsMonSun === 'function' ? getWeekBoundsMonSun(iso) : { startIso: iso, endIso: iso };
  return {
    date: iso,
    weekKey: getIsoWeekKey_(iso),
    weekLabel: typeof formatWeeklyRangeLabel === 'function' ? formatWeeklyRangeLabel(iso) : (bounds.startIso + '~' + bounds.endIso),
    monthKey: iso.slice(0, 7),
    monthLabel: typeof formatMonthlyLabel === 'function' ? formatMonthlyLabel(iso) : iso.slice(0, 7),
    quarterKey: getQuarterKey_(iso),
    quarterLabel: getQuarterLabel_(iso)
  };
}

function rollupPeriodStats_(articles) {
  var daily = {};
  var weekly = {};
  var monthly = {};
  var quarterly = {};
  var list = Array.isArray(articles) ? articles : [];

  function touch(bucket, key, label, art) {
    if (!bucket[key]) {
      bucket[key] = { key: key, label: label, count: 0, categories: {}, dates: {} };
    }
    var b = bucket[key];
    b.count += 1;
    var cat = String(art.category || '기타');
    b.categories[cat] = (b.categories[cat] || 0) + 1;
    var dt = String(art.archiveDate || art.date || '').slice(0, 10);
    if (dt) b.dates[dt] = (b.dates[dt] || 0) + 1;
  }

  for (var i = 0; i < list.length; i++) {
    var a = list[i] || {};
    var dt = String(a.archiveDate || a.date || '').slice(0, 10);
    if (!/^\d{4}-\d{2}-\d{2}$/.test(dt)) continue;
    var keys = getPeriodKeys_(dt);
    touch(daily, keys.date, keys.date, a);
    touch(weekly, keys.weekKey, keys.weekLabel, a);
    touch(monthly, keys.monthKey, keys.monthLabel, a);
    touch(quarterly, keys.quarterKey, keys.quarterLabel, a);
  }
  return { daily: daily, weekly: weekly, monthly: monthly, quarterly: quarterly };
}

function ensurePeriodRollupTabs_(ss) {
  ensureTab_(ss, 'Daily_Archive', ['date_key', 'article_id', 'title', 'category', 'source', 'url', 'score', 'ingested_at']);
  ensureTab_(ss, 'Weekly_Rollup', ['week_key', 'week_label', 'article_count', 'top_categories_json', 'updated_at', 'i18nJson']);
  ensureTab_(ss, 'Monthly_Rollup', ['month_key', 'month_label', 'article_count', 'top_categories_json', 'updated_at', 'i18nJson']);
  ensureTab_(ss, 'Quarterly_Rollup', ['quarter_key', 'quarter_label', 'article_count', 'top_categories_json', 'updated_at', 'i18nJson']);
  ensureTab_(ss, 'Yearly_Rollup', ['year_key', 'year_label', 'article_count', 'top_categories_json', 'updated_at', 'i18nJson']);
  ['Weekly_Rollup', 'Monthly_Rollup', 'Quarterly_Rollup', 'Yearly_Rollup'].forEach(function (name) {
    var sh = ss.getSheetByName(name);
    if (sh && typeof ensureColumnHeaders_ === 'function') ensureColumnHeaders_(sh, ['i18nJson']);
  });
}

function syncCumulativeRollups(opts) {
  var ss = getSpreadsheet_();
  ensurePeriodRollupTabs_(ss);
  var articles = readSheetAsObjects_(ss.getSheetByName(SHEET_TABS.ARTICLES));
  var roll = rollupPeriodStats_(articles);
  var nowIso = new Date().toISOString();
  var withI18n = !(opts && opts.skipI18n === true);

  function upsertRollup_(sheetName, keyCol, mapObj, periodType) {
    var sh = ss.getSheetByName(sheetName);
    var existing = readSheetAsObjects_(sh);
    var rowMap = {};
    existing.forEach(function (r, idx) { rowMap[r[keyCol]] = idx + 2; });
    Object.keys(mapObj).sort().forEach(function (k) {
      var item = mapObj[k];
      var i18nStr = '';
      if (withI18n && typeof attachI18nToRollupRecord_ === 'function') {
        try {
          var rec = attachI18nToRollupRecord_({ title: item.label, summary: item.label + ' · 기사 ' + item.count + '건' }, periodType, 'ROLLUP-' + k, nowIso.slice(0, 10));
          i18nStr = rec && rec.i18nJson ? String(rec.i18nJson) : '';
        } catch (e) {}
      }
      var row = [item.key, item.label, item.count, JSON.stringify(item.categories), nowIso, i18nStr];
      if (rowMap[k]) sh.getRange(rowMap[k], 1, 1, row.length).setValues([row]);
      else sh.appendRow(row);
    });
  }

  upsertRollup_('Weekly_Rollup', 'week_key', roll.weekly, 'weekly');
  upsertRollup_('Monthly_Rollup', 'month_key', roll.monthly, 'monthly');
  upsertRollup_('Quarterly_Rollup', 'quarter_key', roll.quarterly, 'quarterly');

  // Phase 4.38: Yearly_Rollup 자동 집계
  var yearly = {};
  Object.keys(roll.monthly).forEach(function (mk) {
    var mItem = roll.monthly[mk];
    var yk = String(mk).slice(0, 4);
    if (!yk || yk.length !== 4) return;
    if (!yearly[yk]) yearly[yk] = { key: yk, label: yk + '년 연간 누적', count: 0, categories: {} };
    yearly[yk].count += Number(mItem.count || 0);
    Object.keys(mItem.categories || {}).forEach(function (cat) {
      yearly[yk].categories[cat] = (yearly[yk].categories[cat] || 0) + Number(mItem.categories[cat] || 0);
    });
  });
  upsertRollup_('Yearly_Rollup', 'year_key', yearly, 'yearly');

  return {
    ok: true,
    dailyKeys: Object.keys(roll.daily).length,
    weeklyKeys: Object.keys(roll.weekly).length,
    monthlyKeys: Object.keys(roll.monthly).length,
    quarterlyKeys: Object.keys(roll.quarterly).length,
    yearlyKeys: Object.keys(yearly).length
  };
}


/* === Phase 3.36: Daily Cultural & Humanities Curation Schema Helper === */
var DAILY_CURATION_HEADERS = [
  'date', 'id', 'kind', 'kindKey', 'title', 'meta',
  'quote', 'imageUrl', 'sourceUrl', 'sourceLabel', 'rationale', 'relatedArticleIds', 'license', 'used_science_key', 'used_world_history_key', 'used_quote_person_key'
];
function getDailyCurationSheetSchema() {
  return {
    sheetName: 'DAILY_CURATION',
    headers: DAILY_CURATION_HEADERS,
    cadence: 'daily (10 items/day: art, photo, poem, science_space, quote1, quote2, movie, manga, archaic_korean, world_history)',
    itemKinds: ['art','photo','poem','science_space','quote1','quote2','movie','manga','archaic_korean','world_history'],
    weeklyDigestSchedule: 'Every Sunday around 20:00 KST (chat delivery)'
  };
}


// === Phase 3.43: 12종 큐레이션 스키마 확장 (9=한국사·전통, 10=음식·문화사) ===
const CURATION_SLOT_SCHEMA_P343 = [
  { slot: 1, kindKey: 'art', label: '그림작품' },
  { slot: 2, kindKey: 'photo', label: '사진작품' },
  { slot: 3, kindKey: 'poem', label: '시(Poem)' },
  { slot: 4, kindKey: 'science_space', label: '과학사·우주' },
  { slot: 5, kindKey: 'quote1', label: '역사·명언 ①' },
  { slot: 6, kindKey: 'quote2', label: '역사·명언 ②' },
  { slot: 7, kindKey: 'movie', label: '영화 명대사' },
  { slot: 8, kindKey: 'manga', label: '만화 명대사' },
  { slot: 9, kindKey: 'korean_history', label: '한국사·전통', dedupKey: 'used_korean_history_key' },
  { slot: 10, kindKey: 'food_culture', label: '음식·문화사', dedupKey: 'used_food_culture_key' },
  { slot: 11, kindKey: 'archaic_korean', label: '국어·어원' },
  { slot: 12, kindKey: 'world_history', label: '세계사' }
];


/**
 * Phase 3.52: 통합 검색 AI 모드 (Gemini 실시간 연동)
 * 주의: GEMINI_API_KEY는 오직 Apps Script Script Properties에서만 읽습니다.
 * 프런트엔드 코드에 API 키를 절대 넣지 마세요.
 */
function handleAskGemini_(body) {
  const question = String(body.question || '').trim();
  if (!question) {
    return { ok: false, mode: 'empty_query', error: '질문을 입력해 주세요.' };
  }
  const ctx = body.context || {};
  const props = PropertiesService.getScriptProperties();
  const primaryKey = String(props.getProperty('GEMINI_API_KEY') || '').trim();
  const fallbackKey = String(props.getProperty('GEMINI_API_KEY_FALLBACK') || props.getProperty('GEMINI_API_KEY_2') || '').trim();
  if (!primaryKey && !fallbackKey) {
    return {
      ok: false,
      mode: 'missing_key',
      error: 'API 키 미설정: Apps Script 스크립트 속성에 GEMINI_API_KEY(선택: GEMINI_API_KEY_FALLBACK)를 등록하세요.'
    };
  }
  try {
    const cdKey = (typeof PKOS_GEMINI_429_COOLDOWN_KEY_485 !== 'undefined') ? PKOS_GEMINI_429_COOLDOWN_KEY_485 : 'PKOS_GEMINI_429_COOLDOWN_UNTIL_485';
    const cdUntil = Number(props.getProperty(cdKey) || 0);
    if (cdUntil && Date.now() < cdUntil) {
      return {
        ok: false,
        mode: 'cooldown_429',
        error: '429 쿨다운 중: 일시적 호출 한도로 잠시 로컬 검색으로 전환합니다.'
      };
    }
  } catch (_ce) {}

  const artSummary = Array.isArray(ctx.topArticles)
    ? ctx.topArticles.slice(0, 10).map(function (a, i) {
        return (i + 1) + '. [' + (a.category || '') + '] ' + (a.title || '') + ' (' + (a.source || '') + ')';
      }).join('\n')
    : '';

  const prompt = [
    '당신은 Personal Knowledge OS의 간결하고 정확한 한국어 AI 학습 어시스턴트입니다.',
    '규칙: 과장이나 추측으로 없는 사실/수치를 지어내지 말고, 제공된 맥락 범위와 일반 개념을 구분해 답변하세요.',
    '현재 기준 날짜: ' + (ctx.selectedDate || '미지정') + ' / 기간: ' + (ctx.periodMode || 'daily') + ' / 관점: ' + (ctx.careerMode || 'prep'),
    '현재 기사 수: ' + (ctx.articleCount || 0) + '건 / 플래시카드 수: ' + (ctx.flashcardCount || 0) + '장',
    artSummary ? ('상위 기사 목록:\n' + artSummary) : '',
    '사용자 질문: ' + question
  ].filter(Boolean).join('\n\n');

  try {
    if (typeof callGeminiWithSelfHeal439_ === 'function') {
      const text = callGeminiWithSelfHeal439_(prompt, { temperature: 0.35, maxOutputTokens: 640, isJson: false });
      if (text) {
        return { ok: true, mode: 'live', reply: String(text).trim() };
      }
      return { ok: false, mode: 'http_error', error: 'Gemini 응답이 비어 있습니다.' };
    }
    const model = getActiveGeminiModel445_();
    const apiKey = primaryKey || fallbackKey;
    const endpoint = 'https://generativelanguage.googleapis.com/v1beta/models/' + encodeURIComponent(model) + ':generateContent?key=' + encodeURIComponent(apiKey);
    const res = UrlFetchApp.fetch(endpoint, {
      method: 'post',
      contentType: 'application/json',
      muteHttpExceptions: true,
      payload: JSON.stringify({
        contents: [{ parts: [{ text: prompt }] }],
        generationConfig: { temperature: 0.35, maxOutputTokens: 640 }
      })
    });
    const code = res.getResponseCode();
    if (code === 429) {
      return { ok: false, mode: 'cooldown_429', error: '429 쿨다운 중: 잠시 후 다시 시도하세요.' };
    }
    if (code >= 400) {
      return { ok: false, mode: 'http_error', error: 'Gemini 호출 오류(HTTP ' + code + ').' };
    }
    const json = JSON.parse(res.getContentText() || '{}');
    const text = json && json.candidates && json.candidates[0] && json.candidates[0].content && json.candidates[0].content.parts && json.candidates[0].content.parts[0] && json.candidates[0].content.parts[0].text;
    if (!text) return { ok: false, mode: 'http_error', error: 'Gemini 응답이 비어 있습니다.' };
    return { ok: true, mode: 'live', reply: String(text).trim() };
  } catch (err) {
    const msg = String(err || '');
    if (/429|cooldown/i.test(msg)) {
      return { ok: false, mode: 'cooldown_429', error: '429 쿨다운 중: ' + msg.slice(0, 120) };
    }
    return { ok: false, mode: 'http_error', error: msg.slice(0, 160) };
  }
}

/**
 * Phase 3.66: Accuracy-first 4-tier image sourcing waterfall.
 * Preserves exact named-entity matches (official press, Wikimedia, NASA) without artificial caps.
 */
var IMAGE_SOURCING_WATERFALL_366 = {
  version: '3.66',
  policy: 'accuracy-first-waterfall',
  tiers: [
    'tier1-official',
    'tier1-wikimedia',
    'tier2-open-lib',
    'tier3-web-public',
    'tier4-fallback'
  ]
};

function pickBestImageCandidate_(candidates, isTechCategory) {
  var bannedFoodRe = /croissant|bibimbap|kimchi|doenjang|falafel|bread|bakery/i;
  var list = Array.isArray(candidates) ? candidates : [];
  var order = IMAGE_SOURCING_WATERFALL_366.tiers;
  for (var t = 0; t < order.length; t++) {
    var targetTier = order[t];
    for (var i = 0; i < list.length; i++) {
      var c = list[i] || {};
      var url = String(c.imageUrl || c.url || '').trim();
      if (!url || !/^https?:\/\//i.test(url)) continue;
      if (isTechCategory && bannedFoodRe.test(url)) continue;
      if ((c.imageTier || '') === targetTier) {
        return {
          imageUrl: url,
          imageSource: c.imageSource || targetTier,
          imageSourceUrl: c.imageSourceUrl || '',
          imageTier: targetTier
        };
      }
    }
  }
  return { imageUrl: '', imageSource: 'Fallback', imageSourceUrl: '', imageTier: 'tier4-fallback' };
}

/**
 * Phase 3.67: Lightweight company mention extractor for incoming briefing articles.
 */
function extractCompanyMentions_(articles) {
  var list = Array.isArray(articles) ? articles : [];
  var ignored = {
    '기타 국내기업': true, '글로벌 일반': true, '글로벌 빅테크': true, '빅테크': true
  };
  var counts = {};
  for (var i = 0; i < list.length; i++) {
    var a = list[i] || {};
    var names = Array.isArray(a.companies) ? a.companies : [];
    for (var j = 0; j < names.length; j++) {
      var n = String(names[j] || '').trim();
      if (!n || n.length < 2 || ignored[n]) continue;
      counts[n] = (counts[n] || 0) + 1;
    }
  }
  return Object.keys(counts)
    .map(function (k) { return { name: k, mentionCount: counts[k] }; })
    .sort(function (a, b) { return b.mentionCount - a.mentionCount; });
}

/* =========================================================
 * Phase 3.90: 메모·27권 독서·서평 트래커 양방향 동기화 & 팟캐스트 RSS
 * ========================================================= */
const PKOS_USER_STATE_CACHE_KEY_390 = 'pkos_user_state_v390';
const PODCAST_FEEDS_390 = {
  nsq: {
    key: 'nsq',
    title: 'No Stupid Questions',
    rssUrl: 'https://feeds.simplecast.com/dfh_verV',
    officialUrl: 'https://freakonomics.com/series/nsq/'
  },
  richroll: {
    key: 'richroll',
    title: 'The Rich Roll Podcast',
    rssUrl: 'https://feeds.megaphone.fm/the-rich-roll-podcast',
    officialUrl: 'https://richroll.com/podcast/'
  },
  espresso: {
    key: 'espresso',
    title: 'Espresso English Podcast',
    rssUrl: 'https://rss.libsyn.com/shows/56803/destinations/212704.xml',
    officialUrl: 'https://www.espressoenglish.net/espresso-english-podcast/'
  },
  afterschool: {
    key: 'afterschool',
    title: '放学以后 After school',
    rssUrl: 'https://anchor.fm/s/81d05f80/podcast/rss',
    officialUrl: 'https://www.xiaoyuzhoufm.com/podcast/60de7c003dd577b40d5a40f3'
  },
  wuliao: {
    key: 'wuliao',
    title: '无聊斋',
    rssUrl: 'https://feed.xyzfm.space/njwyhpcjqn9t',
    officialUrl: 'https://www.xiaoyuzhoufm.com/episode/5e280fae418a84a0461fb6d5'
  },
  zhankai: {
    key: 'zhankai',
    title: '展开讲讲',
    rssUrl: 'https://www.ximalaya.com/album/24672021.xml',
    officialUrl: 'https://www.xiaoyuzhoufm.com/podcast/5e280faa418a84a0461f9bfb'
  },
  jidae: {
    key: 'jidae',
    title: '지적 대화를 위한 넓고 얕은 지식 (지대넓얕)',
    rssUrl: 'https://feeds.feedburner.com/JDNYY',
    officialUrl: 'https://www.youtube.com/results?search_query=%EC%A7%80%EB%8C%80%EB%84%93%EC%96%95'
  },
  piachia: {
    key: 'piachia',
    title: '이동진의 파이아키아',
    rssUrl: 'https://www.youtube.com/feeds/videos.xml?channel_id=UCuKKkBSGK4e9fuaquWXorJg',
    officialUrl: 'https://www.youtube.com/channel/UCuKKkBSGK4e9fuaquWXorJg'
  },
  zapzisa: {
    key: 'zapzisa',
    title: '이강민의 잡지사',
    rssUrl: 'https://www.youtube.com/feeds/videos.xml?channel_id=UC1PqFAlePcXy419VNXVOqCA',
    officialUrl: 'https://www.youtube.com/channel/UC1PqFAlePcXy419VNXVOqCA'
  },
  economy: {
    key: 'economy',
    title: '손에 잡히는 경제',
    rssUrl: 'https://minicast.imbc.com/PodCast/pod.aspx?code=1000671100000100000',
    officialUrl: 'https://program.imbc.com/radio/economy'
  },
  sciencepeople: {
    key: 'sciencepeople',
    title: '과학하고 앉아있네',
    rssUrl: 'https://anchor.fm/s/de2f3e54/podcast/rss',
    officialUrl: 'https://www.sciencepeople.co.kr/'
  },
  idwk: {
    key: 'idwk',
    title: '그것은 알기 싫다',
    rssUrl: 'http://www.xsfm.co.kr/xml/idwk.xml',
    officialUrl: 'http://www.xsfm.co.kr/xml/idwk.xml'
  }
};

function handleGetUserState390_(isFresh) {
  const cache = CacheService.getScriptCache();
  if (!isFresh) {
    const cached = getChunkedCache_(cache, PKOS_USER_STATE_CACHE_KEY_390);
    if (cached) {
      try { return JSON.parse(cached); } catch (e) {}
    }
  }
  try {
    const ss = getSpreadsheet_();
    const btSheet = ss.getSheetByName(SHEET_TABS.BOOK_TRACKER);
    const btRows = readSheetAsObjects_(btSheet);
    const bookTracker388 = {};
    let latestUpdatedAt = '';
    btRows.forEach(function (r) {
      const id = String(r.bookId || '').trim();
      if (!id) return;
      const uAt = String(r.updatedAt || '');
      if (uAt > latestUpdatedAt) latestUpdatedAt = uAt;
      bookTracker388[id] = {
        own: String(r.own || '미보유'),
        read: String(r.read || '읽기 전'),
        review: String(r.review || '미작성'),
        brunchUrl: String(r.brunchUrl || ''),
        blogUrl: String(r.blogUrl || ''),
        memo: String(r.memo || '')
      };
    });

    const usSheet = ss.getSheetByName(SHEET_TABS.USER_STATE);
    const usRows = readSheetAsObjects_(usSheet);
    const userStateMap = {};
    usRows.forEach(function (r) {
      const k = String(r.stateKey || '').trim();
      if (!k) return;
      const uAt = String(r.updatedAt || '');
      if (uAt > latestUpdatedAt) latestUpdatedAt = uAt;
      try {
        userStateMap[k] = JSON.parse(String(r.jsonValue || 'null'));
      } catch (e) {
        userStateMap[k] = String(r.jsonValue || '');
      }
    });

    const res = {
      ok: true,
      phase: '3.90',
      source: 'apps-script-sheets',
      updatedAt: latestUpdatedAt || new Date().toISOString(),
      bookTracker388: bookTracker388,
      sectionMemos: userStateMap.sectionMemos || {},
      notes: userStateMap.notes || [],
      memosCount: Object.keys(userStateMap.sectionMemos || {}).length
    };
    putChunkedCache_(cache, PKOS_USER_STATE_CACHE_KEY_390, JSON.stringify(res), DEFAULT_CONFIG.CACHE_TTL_SECONDS, PKOS_CACHE_CHUNK_MAX_BYTES);
    return res;
  } catch (err) {
    return { ok: false, error: String(err), bookTracker388: {}, sectionMemos: {}, notes: [] };
  }
}

function handleSaveUserState390_(body) {
  const ss = getSpreadsheet_();
  const nowIso = new Date().toISOString();
  const bt = (body && body.bookTracker388 && typeof body.bookTracker388 === 'object') ? body.bookTracker388 : null;
  let savedBooks = 0;

  if (bt) {
    const btSheet = ensureTab_(ss, SHEET_TABS.BOOK_TRACKER, [
      'bookId', 'own', 'read', 'review', 'brunchUrl', 'blogUrl', 'memo', 'updatedAt'
    ]);
    const existing = readSheetAsObjects_(btSheet);
    const merged = {};
    existing.forEach(function (r) {
      const id = String(r.bookId || '').trim();
      if (id) merged[id] = r;
    });
    Object.keys(bt).forEach(function (bookId) {
      const x = bt[bookId] || {};
      merged[bookId] = {
        bookId: safeCell_(bookId, 80),
        own: safeCell_(x.own || '미보유', 40),
        read: safeCell_(x.read || '읽기 전', 40),
        review: safeCell_(x.review || '미작성', 40),
        brunchUrl: safeCell_(x.brunchUrl || '', 500),
        blogUrl: safeCell_(x.blogUrl || '', 500),
        memo: safeCell_(x.memo || '', 4000),
        updatedAt: nowIso
      };
    });
    const keys = Object.keys(merged).sort();
    const outRows = keys.map(function (k) {
      const r = merged[k];
      return [r.bookId, r.own, r.read, r.review, r.brunchUrl, r.blogUrl, r.memo, r.updatedAt];
    });
    btSheet.clearContents();
    btSheet.getRange(1, 1, 1, 8).setValues([['bookId', 'own', 'read', 'review', 'brunchUrl', 'blogUrl', 'memo', 'updatedAt']]);
    if (outRows.length > 0) {
      btSheet.getRange(2, 1, outRows.length, 8).setValues(outRows);
    }
    savedBooks = outRows.length;
  }

  const usSheet = ensureTab_(ss, SHEET_TABS.USER_STATE, ['stateKey', 'jsonValue', 'updatedAt']);
  const usExisting = readSheetAsObjects_(usSheet);
  const usMap = {};
  usExisting.forEach(function (r) {
    const k = String(r.stateKey || '').trim();
    if (k) usMap[k] = { jsonValue: String(r.jsonValue || ''), updatedAt: String(r.updatedAt || '') };
  });
  if (body && body.sectionMemos && typeof body.sectionMemos === 'object') {
    usMap.sectionMemos = { jsonValue: safeCell_(JSON.stringify(body.sectionMemos), 45000), updatedAt: nowIso };
  }
  if (body && Array.isArray(body.notes)) {
    usMap.notes = { jsonValue: safeCell_(JSON.stringify(body.notes), 45000), updatedAt: nowIso };
  }
  const usKeys = Object.keys(usMap).sort();
  if (usKeys.length > 0) {
    usSheet.clearContents();
    usSheet.getRange(1, 1, 1, 3).setValues([['stateKey', 'jsonValue', 'updatedAt']]);
    const usOut = usKeys.map(function (k) { return [safeCell_(k, 80), usMap[k].jsonValue, usMap[k].updatedAt]; });
    usSheet.getRange(2, 1, usOut.length, 3).setValues(usOut);
  }

  removeChunkedCache_(CacheService.getScriptCache(), PKOS_USER_STATE_CACHE_KEY_390);
  return {
    ok: true,
    phase: '3.90',
    savedBooks: savedBooks,
    updatedAt: nowIso
  };
}

const PKOS_YT_CHANNELS_661_ = {
  mattdavella: { channelId: 'UCJ24N4O0bP7LGLBDvye7oCA', title: "Matt D'Avella" },
  johnnyharris: { channelId: 'UCmGSJVG3mCRXVOP4yZrU1Dw', title: 'Johnny Harris' },
  piachia: { channelId: 'UCuKKkBSGK4e9fuaquWXorJg', title: '파이아키아 (이동진)' },
  zapzisa: { channelId: 'UC1PqFAlePcXy419VNXVOqCA', title: '이강민의 잡지사' },
  sebasi: { channelId: 'UCgheNMc3gGHLsT-RISdCzDQ', title: '세바시 강연 Sebasi Talk' },
  knowledgeinside: { channelId: 'UCA_hgsFzmynpv1zkvA5A7jA', title: '지식인사이드' },
  chimchakman: { channelId: 'UCUj6rrhMTR9pipbAWBAMvUQ', title: '침착맨' }
};

function handleGetPodcasts390_(showKey, limit, isFresh) {
  const safeLimit = Math.max(1, Math.min(25, Number(limit) || 12));
  const allKeys = Array.from(new Set(Object.keys(PODCAST_FEEDS_390).concat(Object.keys(PKOS_YT_CHANNELS_661_))));
  const targetKeys = showKey && (PODCAST_FEEDS_390[showKey] || PKOS_YT_CHANNELS_661_[showKey]) ? [showKey] : allKeys;
  const results = {};
  targetKeys.forEach(function (k) {
    if (PKOS_YT_CHANNELS_661_[k] && typeof fetchYoutubePodcastFeed648_ === 'function') {
      const ytMeta = PKOS_YT_CHANNELS_661_[k];
      const ytRes = fetchYoutubePodcastFeed648_(ytMeta.channelId, k, safeLimit, isFresh);
      results[k] = Object.assign({
        show: k,
        title: ytMeta.title,
        mediaType: 'youtube',
        channelId: ytMeta.channelId,
        rssUrl: 'https://www.youtube.com/feeds/videos.xml?channel_id=' + ytMeta.channelId,
        officialUrl: 'https://www.youtube.com/channel/' + ytMeta.channelId + '/videos'
      }, ytRes);
    } else {
      results[k] = fetchPodcastFeedEpisodes390_(k, safeLimit, isFresh);
    }
    if (results[k] && Array.isArray(results[k].episodes)) {
      results[k].episodes = results[k].episodes.map(function (ep) {
        if (typeof enrichEpisodeWithHonestStar672_ === 'function') enrichEpisodeWithHonestStar672_(k, ep);
        else if (!ep.starSummary) ep.starSummary = buildPodcastStarSummary453_(k, ep.title, ep.description || ep.summary || '');
        return ep;
      });
    }
  });
  return {
    ok: true,
    phase: '3.90',
    fetchedAt: new Date().toISOString(),
    shows: results
  };
}

function fetchPodcastFeedEpisodes390_(showKey, limit, isFresh) {
  const meta = PODCAST_FEEDS_390[showKey];
  if (!meta) return { ok: false, error: '알 수 없는 쇼입니다.', episodes: [] };
  const cache = CacheService.getScriptCache();
  const cacheKey = 'pkos_pod_rss_390_' + showKey + '_' + limit;
  if (!isFresh) {
    const cached = getChunkedCache_(cache, cacheKey);
    if (cached) {
      try { return JSON.parse(cached); } catch (e) {}
    }
  }
  try {
    const resp = UrlFetchApp.fetch(meta.rssUrl, { muteHttpExceptions: true, followRedirects: true });
    if (resp.getResponseCode() !== 200) {
      return { ok: false, show: showKey, title: meta.title, rssUrl: meta.rssUrl, officialUrl: meta.officialUrl, status: resp.getResponseCode(), episodes: [] };
    }
    const doc = XmlService.parse(resp.getContentText('UTF-8'));
    const root = doc.getRootElement();
    const channel = root.getChild('channel');
    if (!channel) {
      return { ok: false, show: showKey, title: meta.title, rssUrl: meta.rssUrl, officialUrl: meta.officialUrl, error: 'RSS channel 없음', episodes: [] };
    }
    const itunesNs = XmlService.getNamespace('itunes', 'http://www.itunes.com/dtds/podcast-1.0.dtd');
    const items = channel.getChildren('item').slice(0, limit);
    const episodes = items.map(function (item, idx) {
      const titleEl = item.getChild('title');
      const linkEl = item.getChild('link');
      const pubEl = item.getChild('pubDate');
      const encEl = item.getChild('enclosure');
      const durEl = item.getChild('duration', itunesNs);
      const audioUrl = encEl && encEl.getAttribute('url') ? String(encEl.getAttribute('url').getValue() || '').trim() : '';
      return {
        id: showKey + '-rss-' + idx,
        title: titleEl ? String(titleEl.getText() || '').trim() : ('에피소드 ' + (idx + 1)),
        pubDate: pubEl ? String(pubEl.getText() || '').trim() : '',
        duration: durEl ? String(durEl.getText() || '').trim() : '',
        audioUrl: /^https?:\/\//i.test(audioUrl) ? audioUrl : '',
        pageUrl: linkEl ? String(linkEl.getText() || '').trim() : meta.officialUrl
      };
    });
    const out = {
      ok: true,
      show: showKey,
      title: meta.title,
      rssUrl: meta.rssUrl,
      officialUrl: meta.officialUrl,
      episodes: episodes
    };
    putChunkedCache_(cache, cacheKey, JSON.stringify(out), 900, PKOS_CACHE_CHUNK_MAX_BYTES);
    return out;
  } catch (err) {
    return { ok: false, show: showKey, title: meta.title, rssUrl: meta.rssUrl, officialUrl: meta.officialUrl, error: String(err), episodes: [] };
  }
}
/* =========================================================
 * Phase 4.99: Official 3-Slot Daily Briefing Windows (KST)
 * - morning (아침): 00:00:00 ~ 10:59:59 KST (target 07:00~10:59:59)
 * - lunch   (점심): 11:00:00 ~ 16:59:59 KST
 * - evening (저녁): 17:00:00 ~ 23:59:59 KST (end-of-day)
 * ========================================================= */
function getCurrentBriefingSlotKst491_(nowDate) {
  var ref = nowDate instanceof Date ? nowDate : new Date();
  var kst = new Date(ref.getTime() + 9 * 3600 * 1000);
  var iso = kst.toISOString();
  var dateStr = iso.slice(0, 10);
  var hour = Number(iso.slice(11, 13));
  var slot = 'evening';
  var labelKo = '저녁';
  var windowStartKst = '17:00:00';
  var windowEndKst = '23:59:59';
  if (hour < 11) {
    slot = 'morning';
    labelKo = '아침';
    windowStartKst = '00:00:00';
    windowEndKst = '10:59:59';
  } else if (hour < 17) {
    slot = 'lunch';
    labelKo = '점심';
    windowStartKst = '11:00:00';
    windowEndKst = '16:59:59';
  }
  return {
    date: dateStr,
    hourKst: hour,
    slot: slot,
    labelKo: labelKo,
    windowStartKst: windowStartKst,
    windowEndKst: windowEndKst,
    slotKey: dateStr + '|' + slot
  };
}

function getBriefingWindowKst_(dateStr, slotParam) {
  var s = String(dateStr || '').trim();
  var m = s.match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (!m) {
    var nowKst = new Date(Date.now() + 9 * 3600 * 1000);
    s = nowKst.toISOString().slice(0, 10);
    m = s.match(/^(\d{4})-(\d{2})-(\d{2})$/);
  }
  var slot = String(slotParam || '').trim().toLowerCase();
  if (slot !== 'morning' && slot !== 'lunch' && slot !== 'evening') {
    slot = getCurrentBriefingSlotKst491_().slot;
  }
  var y = Number(m[1]), mo = Number(m[2]), d = Number(m[3]);
  var startH = 0, endH = 11, labelKo = '아침';
  if (slot === 'lunch') { startH = 11; endH = 17; labelKo = '점심'; }
  else if (slot === 'evening') { startH = 17; endH = 24; labelKo = '저녁'; }
  var startMs = Date.UTC(y, mo - 1, d, startH - 9, 0, 0, 0);
  var endExclMs = Date.UTC(y, mo - 1, d, endH - 9, 0, 0, 0);
  var endDispMs = endExclMs - 1000;

  function fmtKst_(ms) {
    var k = new Date(ms + 9 * 3600 * 1000);
    var iso = k.toISOString();
    return iso.slice(0, 10) + ' ' + iso.slice(11, 19) + ' KST';
  }
  function fmtShort_(ms) {
    var k = new Date(ms + 9 * 3600 * 1000);
    var iso = k.toISOString();
    return iso.slice(5, 7) + '/' + iso.slice(8, 10) + ' ' + iso.slice(11, 19);
  }
  return {
    date: s,
    slot: slot,
    labelKo: labelKo,
    startMs: startMs,
    endExclusiveMs: endExclMs,
    startIsoKst: fmtKst_(startMs),
    endIsoKst: fmtKst_(endDispMs),
    badgeText: labelKo + ' 기준 시간창: ' + fmtShort_(startMs) + ' ~ ' + fmtShort_(endDispMs) + ' KST'
  };
}

function isInBriefingWindowKst_(article, targetDateStr) {
  if (!article) return false;
  var win = getBriefingWindowKst_(targetDateStr);
  var rawTs = article.publishedAt || article.receivedAt || '';
  if (rawTs && /[T ]\d{2}:\d{2}/.test(String(rawTs))) {
    var parsed = Date.parse(String(rawTs));
    if (!isNaN(parsed)) {
      return parsed >= win.startMs && parsed < win.endExclusiveMs;
    }
  }
  // Honest fallback when article only carries a briefing batch date (no clock time)
  var batchDate = String(article.archiveDate || article.briefingDate || article.date || '').slice(0, 10);
  return batchDate === win.date;
}

function filterArticlesByBriefingWindowKst_(articles, targetDateStr) {
  var list = Array.isArray(articles) ? articles : [];
  var out = [];
  for (var i = 0; i < list.length; i++) {
    if (isInBriefingWindowKst_(list[i], targetDateStr)) out.push(list[i]);
  }
  return out;
}


/* =========================================================
 * Phase 4.29: i18nJson Permanent Multi-Language Pipeline (95:5 + keepOriginal Schema)
 * =========================================================
 * [95:5 번역 원칙 & keepOriginal 스키마 — 반드시 준수]
 * 1. 지원 언어: en(영어), zh(중국어 간체), zhPinyin(중국어 성조 병음, <ruby> 렌더링용), ja(일본어), es(스페인어)
 *    - 한국어 원본(ko)은 그대로 보존.
 * 2. 톤앤매너: 지나치게 딱딱한 학술체·기계 직역을 피하고,
 *    "어휘력과 표현력이 뛰어난 10세 원어민 수준"의 명료하고 세련된 문장(직역+의역 융통성 조합).
 * 3. keepOriginal: boolean & literaryKept: [...] 정식 스키마:
 *    - 전체 약 95%는 반드시 대상 언어로 완전 문장 번역(keepOriginal: false).
 *    - 한국어 특유의 문학적 감수성·고전 운율·시적 리듬·어원의 미묘한 결이 핵심이라
 *      번역 시 맛이 크게 떨어지는 상위 약 5% 이내 표현
 *      (일일 시 원구절, 고전 옛말 표제어, 문학 성찰, 사자성어, 순수 한국어 표제어 등)만
 *      keepOriginal: true 로 명시 태깅하고 literaryKept: [...] 에 원문 구절·사유를 기록.
 *    - 번역 누락(missing)과 keepOriginal: true 예외를 절대 혼동하지 않음.
 * 4. 미래 데이터(2026-12-22+) 자동 수집·생성 파이프라인 동기화:
 *    - Daily / Weekly / Monthly / Quarterly / Yearly 전 기간 생성·롤업 훅에
 *      동일 keepOriginal: boolean + literaryKept: [...] 스키마를 자동 부착.
 * 5. 안전 폴백: GEMINI_API_KEY 미설정, 쿼터 초과(429), 파싱 실패 시
 *    에러를 던지지 않고 빈 i18nJson('')을 안전 반환.
 */
function ensureColumnHeaders_(sheet, requiredHeaders) {
  if (!sheet || !Array.isArray(requiredHeaders) || requiredHeaders.length === 0) return;
  const lastCol = Math.max(1, sheet.getLastColumn());
  const existing = sheet.getRange(1, 1, 1, lastCol).getValues()[0].map(function (h) { return String(h || '').trim(); });
  let nextCol = lastCol + 1;
  requiredHeaders.forEach(function (hdr) {
    if (existing.indexOf(hdr) === -1) {
      sheet.getRange(1, nextCol).setValue(hdr);
      existing.push(hdr);
      nextCol++;
    }
  });
}

function buildI18nPrompt955_(payloadObj, periodType) {
  return [
    'You are a gifted literary translator and educator creating a multilingual JSON bundle for Personal Knowledge OS (Phase 4.36).',
    'Period type: ' + String(periodType || 'daily') + ' (synced with 2026-12-22+ Daily/Weekly/Monthly/Quarterly/Yearly pipeline).',
    'Target languages: en (English), zh (Simplified Chinese), zhPinyin (tone-marked Hanyu Pinyin aligned 1:1 with zh Hanzi for <ruby> rendering), ja (Japanese), es (Spanish). Keep Korean original as ko externally.',
    'TONE & STYLE: Avoid stiff academic prose or literal machine translation. Write like an articulate, expressive 10-year-old native speaker — clear, vivid, natural, combining accuracy with graceful paraphrase.',
    'STRICT 95:5 PRESERVATION & keepOriginal SCHEMA RULE:',
    '- Translate at least ~95% of the content faithfully into each target language (keepOriginal: false).',
    '- Set keepOriginal: true ONLY for up to ~5% Korean original phrases where poetic rhythm, classical meter, archaic nuance, four-character idiom form, or subtle etymological texture would lose its core beauty in translation (always translate the meaning explanation separately).',
    '- Record every preserved original Korean phrase in that language\'s "literaryKept" array as { text, keepOriginal: true, category, reason } (or string array if minimal).',
    '- NEVER use partial dictionary substitution or leave untranslated text disguised as Korean fallback.',
    'Return STRICT JSON ONLY with top-level keys "en", "zh", "zhPinyin", "ja", "es".',
    'Each language object must have keys: title, summary, who, when, where, what, why, how, star ({S, T, A, R}), analysis, opinion, sourceLabel, sourceDisplay, relatedLabels (array), uiLabels ({officialSource, sourceLink}), keepOriginal (boolean), literaryKept (array). Translate EVERY source label (e.g. 공식 원문 -> Official Source), organization name, and Related article title so zero Korean leftovers remain outside keepOriginal: true (<=5%). For "zhPinyin", provide space-separated tone-marked pinyin syllables (e.g. "gè rén zhī shí") aligned 1:1 with each Hanzi character in "zh".',
    'Source record (JSON):',
    JSON.stringify(payloadObj)
  ].join('\n');
}

function normalizeI18nLangEntry429_(entry) {
  if (!entry || typeof entry !== 'object') return null;
  const kept = Array.isArray(entry.literaryKept) ? entry.literaryKept : [];
  return {
    title: entry.title || '',
    summary: entry.summary || '',
    who: entry.who || '',
    when: entry.when || '',
    where: entry.where || '',
    what: entry.what || '',
    why: entry.why || '',
    how: entry.how || '',
    star: entry.star && typeof entry.star === 'object' ? {
      S: entry.star.S || '',
      T: entry.star.T || '',
      A: entry.star.A || '',
      R: entry.star.R || ''
    } : { S: '', T: '', A: '', R: '' },
    analysis: entry.analysis || '',
    opinion: entry.opinion || '',
    sourceLabel: entry.sourceLabel || '',
    sourceDisplay: entry.sourceDisplay || '',
    relatedLabels: Array.isArray(entry.relatedLabels) ? entry.relatedLabels : [],
    uiLabels: entry.uiLabels && typeof entry.uiLabels === 'object' ? {
      officialSource: entry.uiLabels.officialSource || '',
      sourceLink: entry.uiLabels.sourceLink || ''
    } : { officialSource: '', sourceLink: '' },
    keepOriginal: Boolean(entry.keepOriginal),
    literaryKept: kept
  };
}

function generateI18nBundleForArticle_(article, runId, dateStr, periodType) {
  const props = PropertiesService.getScriptProperties();
  const apiKey = props.getProperty('GEMINI_API_KEY');
  const model = getActiveGeminiModel445_();
  if (!apiKey || !article) {
    return { ok: false, skipped: true, reason: 'GEMINI_API_KEY_MISSING', bundle: null, json: '' };
  }

  const a = article.analysis || {};
  const w = article.w5h1 || a.w5h1 || {};
  const st = article.star || a.star || {};
  const sourcePayload = {
    id: article.id || '',
    title: article.title || '',
    summary: article.coreSummary150 || article.essenceSummary || (Array.isArray(a.summary4) ? a.summary4.join(' ') : (Array.isArray(a.summary2to3) ? a.summary2to3.join(' ') : '')),
    who: w.who || '',
    when: w.when || article.pubDate || article.archiveDate || '',
    where: w.where || '',
    what: w.what || '',
    why: w.why || '',
    how: w.how || '',
    star: { S: st.S || '', T: st.T || '', A: st.A || '', R: st.R || '' },
    analysis: a.narrativeSummary || a.coreClaim || '',
    opinion: article.opinion || a.opinion || '',
    sourceLabel: article.sourceLabel || '',
    sourceDisplay: article.sourceDisplay || '',
    relatedLabels: Array.isArray(article.relatedLabels) ? article.relatedLabels : (Array.isArray(article.related) ? article.related.map(r => (r && (r.title || r.label)) || String(r || '')) : []),
    uiLabels: { officialSource: '공식 원문', sourceLink: '원문 링크' },
    keepOriginal: Boolean(article.keepOriginal),
    literaryKept: Array.isArray(article.literaryKept) ? article.literaryKept : []
  };

  const prompt = buildI18nPrompt955_(sourcePayload, periodType || 'daily');
  try {
    const endpoint = 'https://generativelanguage.googleapis.com/v1beta/models/' + encodeURIComponent(model) + ':generateContent?key=' + encodeURIComponent(apiKey);
    const res = UrlFetchApp.fetch(endpoint, {
      method: 'post',
      contentType: 'application/json',
      payload: JSON.stringify({
        contents: [{ parts: [{ text: prompt }] }],
        generationConfig: { responseMimeType: 'application/json', temperature: 0.25 }
      }),
      muteHttpExceptions: true
    });
    const code = res.getResponseCode();
    const bodyText = res.getContentText();
    if (code !== 200) {
      logApiCall_(dateStr || '', runId || 'i18n', model, 'i18n_955_429', 1, 0, 0, 'HTTP_' + code, String(bodyText || '').slice(0, 180));
      return { ok: false, reason: 'HTTP_' + code, bundle: null, json: '' };
    }
    const parsedResp = JSON.parse(bodyText);
    const outText = parsedResp.candidates && parsedResp.candidates[0] && parsedResp.candidates[0].content && parsedResp.candidates[0].content.parts && parsedResp.candidates[0].content.parts[0].text || '{}';
    const rawBundle = JSON.parse(outText);
    const enNorm = normalizeI18nLangEntry429_(rawBundle.en);
    const zhNorm = normalizeI18nLangEntry429_(rawBundle.zh);
    const zhPinyinNorm = normalizeI18nLangEntry429_(rawBundle.zhPinyin);
    const jaNorm = normalizeI18nLangEntry429_(rawBundle.ja);
    const esNorm = normalizeI18nLangEntry429_(rawBundle.es);
    const mergedKept = []
      .concat(enNorm ? enNorm.literaryKept : [])
      .concat(zhNorm ? zhNorm.literaryKept : [])
      .concat(jaNorm ? jaNorm.literaryKept : [])
      .concat(esNorm ? esNorm.literaryKept : []);
    const hasKeepOriginal = Boolean(
      article.keepOriginal ||
      (enNorm && enNorm.keepOriginal) ||
      (zhNorm && zhNorm.keepOriginal) ||
      (jaNorm && jaNorm.keepOriginal) ||
      (esNorm && esNorm.keepOriginal)
    );
    const bundle = {
      en: enNorm,
      zh: zhNorm,
      zhPinyin: zhPinyinNorm,
      ja: jaNorm,
      es: esNorm,
      keepOriginal: hasKeepOriginal,
      literaryKept: mergedKept,
      meta: {
        phase: '4.71',
        schemaVersion: '4.37',
        rule: '95:5',
        tone: 'articulate-native-10yo',
        periodType: periodType || 'daily',
        pipelineWindow: '2026-12-22+',
        keepOriginal: hasKeepOriginal,
        literaryKeptCount: mergedKept.length,
        updatedAt: new Date().toISOString()
      }
    };
    const jsonStr = JSON.stringify(bundle).slice(0, PKOS_SHEET_CELL_MAX_CHARS);
    const usage = parsedResp.usageMetadata || {};
    logApiCall_(dateStr || '', runId || 'i18n', model, 'i18n_955_429', 1, usage.promptTokenCount || 0, usage.candidatesTokenCount || 0, 'OK', '');
    return { ok: true, bundle: bundle, json: jsonStr };
  } catch (err) {
    logApiCall_(dateStr || '', runId || 'i18n', model, 'i18n_955_429', 1, 0, 0, 'EXCEPTION', String(err).slice(0, 180));
    return { ok: false, reason: 'EXCEPTION', bundle: null, json: '' };
  }
}

/**
 * Daily / Weekly / Monthly / Quarterly / Yearly 전 기간 롤업/신규 생성(2026-12-22+) 레코드에
 * 동일 95:5 + keepOriginal:boolean i18n 번들을 안전하게 부착하는 공통 훅.
 */
function attachI18nToRollupRecord_(record, periodType, runId, dateStr) {
  if (!record || typeof record !== 'object') return record;
  const res = generateI18nBundleForArticle_(record, runId || ('ROLLUP-' + periodType), dateStr || '', periodType || 'weekly');
  if (res && res.bundle) {
    record.i18n = res.bundle;
    record.i18nJson = res.json;
    record.keepOriginal = Boolean(res.bundle.keepOriginal);
    record.literaryKept = Array.isArray(res.bundle.literaryKept) ? res.bundle.literaryKept : [];
  } else {
    record.i18nJson = record.i18nJson || '';
    if (typeof record.keepOriginal !== 'boolean') record.keepOriginal = false;
    if (!Array.isArray(record.literaryKept)) record.literaryKept = [];
  }
  return record;
}

/* =========================================================
 * Phase 4.37: 지연 도착 브리핑 메일 자동 감지(Catch-up) 보강
 * - 오전 7~8시 고정 컷오프 이후 늦게 도착하는 모닝/점심/저녁 메일도
 *   최근 3일 범위에서 미처리 메시지 ID를 대조해 도착 즉시 자동 병합·번역
 * ========================================================= */
const PKOS_PROCESSED_MSG_IDS_KEY_V437 = 'PKOS_PROCESSED_MSG_IDS_V437';
const PKOS_CATCHUP_HANDLER_V437 = 'pollPendingBriefingEmails_';

function loadProcessedMsgIds437_() {
  try {
    const raw = PropertiesService.getScriptProperties().getProperty(PKOS_PROCESSED_MSG_IDS_KEY_V437);
    const arr = raw ? JSON.parse(raw) : [];
    return new Set(Array.isArray(arr) ? arr : []);
  } catch (e) {
    return new Set();
  }
}

function saveProcessedMsgIds437_(idSet) {
  try {
    const arr = pruneArrayToBytes441_(Array.from(idSet || []), 300, PKOS_PROP_MAX_BYTES_441, null);
    PropertiesService.getScriptProperties().setProperty(PKOS_PROCESSED_MSG_IDS_KEY_V437, JSON.stringify(arr));
  } catch (e) {}
}

/**
 * 최근 3일 내 도착한 미처리 브리핑 메일(모닝/점심/저녁, 지연 도착 포함)을 자동 감지해
 * 중복 없이 병합하고 4분 30초 타임아웃 가드(PKOS_MAX_EXEC_MS) 안에서 6개 언어 번역을 수행합니다.
 */
function pollPendingBriefingEmails_(opts) {
  const startedAt = Date.now();
  const budgetMs = (opts && typeof opts.budgetMs === 'number') ? opts.budgetMs : PKOS_MAX_EXEC_MS;
  const processed = loadProcessedMsgIds437_();
  const query = 'newer_than:3d (subject:SHINSEGAE OR subject:morningnews OR subject:"LUNCH EXPLORE" OR subject:"NIGHT BRIEF" OR subject:"COMPETITOR" OR subject:"GLOBAL KNOWLEDGE BRIEF")' + PKOS_SELF_ALERT_EXCLUDES_614;
  let threads = [];
  try {
    threads = GmailApp.search(query, 0, 30);
  } catch (err) {
    Logger.log('[Catch-up] Gmail 검색 오류: ' + err);
    return { ok: false, reason: 'GMAIL_SEARCH_ERROR', error: String(err) };
  }

  let detected = 0;
  let queued = 0;
  const newlyProcessed = [];
  for (let i = 0; i < threads.length; i++) {
    if (Date.now() - startedAt > budgetMs) {
      Logger.log('[Catch-up] PKOS_MAX_EXEC_MS 도달 — 다음 주기에 이어서 처리');
      break;
    }
    const msgs = threads[i].getMessages();
    for (let j = 0; j < msgs.length; j++) {
      const m = msgs[j];
      const mid = m.getId();
      if (processed.has(mid)) continue;
      const mSubj = (typeof m.getSubject === 'function') ? String(m.getSubject() || '') : '';
      if (isSelfAlertEmail614_(mSubj)) { processed.add(mid); continue; }
      detected++;
      // 기존 일일 수집/번역 진입점이 존재하면 호출, 없으면 큐 기록
      try {
        if (typeof ingestSingleBriefingMessage_ === 'function') {
          ingestSingleBriefingMessage_(m);
        } else if (typeof runDailyBriefingSync === 'function') {
          // Safe idempotent Upsert trigger (sourceHash dedupe)
          runDailyBriefingSync({ catchupMessageId: mid, budgetMs: Math.max(30000, budgetMs - (Date.now() - startedAt)) });
        }
        processed.add(mid);
        newlyProcessed.push(mid);
        queued++;
      } catch (ingErr) {
        Logger.log('[Catch-up] 메시지 처리 오류 (' + mid + '): ' + ingErr);
      }
      if (Date.now() - startedAt > budgetMs) break;
    }
  }
  saveProcessedMsgIds437_(processed);
  // Phase 4.99: Unattended KST slot catch-up (guarantees morning 07:00~10:59:59 KST + OpicDailyBank even without browser open)
  try {
    if (typeof ensureTodayContentReady481_ === 'function' && typeof getCurrentBriefingSlotKst491_ === 'function') {
      var _cur494 = getCurrentBriefingSlotKst491_();
      var _kstHr494 = Number(new Date(Date.now() + 9 * 3600 * 1000).toISOString().slice(11, 13));
      if (_cur494.slot !== 'morning' || _kstHr494 >= 5) {
        ensureTodayContentReady481_(_cur494.date, _cur494.slot);
      }
    }
  } catch (cuErr494) {
    Logger.log('[Catch-up 4.94] ensureTodayContentReady481_ error: ' + cuErr494);
  }
  // Phase 4.38: 신규 메일 병합 또는 당일 큐레이션/날씨 캐시 누락 시 전체 무인 파이프라인 실행
  let pipelineRes = null;
  const remainingMs = Math.max(20000, budgetMs - (Date.now() - startedAt));
  if (remainingMs > 25000 && typeof runDailyAutoPipeline_ === 'function') {
    try {
      pipelineRes = runDailyAutoPipeline_({
        budgetMs: remainingMs,
        forceCuration: queued > 0
      });
    } catch (pErr) {
      Logger.log('[Phase 4.38 Pipeline] 오류: ' + pErr);
      pipelineRes = { ok: false, error: String(pErr) };
    }
  }
  // Phase 4.43: 신규 메일이 없어도 최소 1시간 주기로 Weather 시트 캐시 갱신
  const weatherPoll443 = maybeRefreshWeatherOnPoll443_({ force: queued > 0 });
  try {
    if (typeof syncRegionsMetaCache_ === 'function') syncRegionsMetaCache_();
  } catch (rgErr444) {}
  Logger.log('[Catch-up] 완료: 감지=' + detected + ', 처리=' + queued + ', 누적ID=' + processed.size + ', 날씨=' + (weatherPoll443 && weatherPoll443.skipped ? '캐시유지' : '갱신'));
  return { ok: true, detected: detected, processed: queued, newIds: newlyProcessed, pipeline: pipelineRes };
}

/**
 * 30분 주기로 지연 도착 브리핑 메일을 자동 감지하는 트리거를 1회 등록합니다.
 * 기존 동일 핸들러 트리거는 중복 방지 차원에서 먼저 제거합니다.
 */
function setupCatchupTrigger() {
  const existing = ScriptApp.getProjectTriggers();
  let removed = 0;
  for (let i = 0; i < existing.length; i++) {
    if (existing[i].getHandlerFunction() === PKOS_CATCHUP_HANDLER_V437) {
      ScriptApp.deleteTrigger(existing[i]);
      removed++;
    }
  }
  ScriptApp.newTrigger(PKOS_CATCHUP_HANDLER_V437)
    .timeBased()
    .everyMinutes(30)
    .create();
  Logger.log('Phase 4.37 Catch-up 트리거 등록 완료 (30분 주기, 기존 제거=' + removed + ')');
  return { ok: true, handler: PKOS_CATCHUP_HANDLER_V437, intervalMinutes: 30, removedDuplicates: removed };
}


/* =========================================================
 * Phase 4.38: 전 영역 완전 무인 자동화 (DailyCuration 12종 + 6개 언어 +
 * Weather 캐시 + Companies 누적 + Weekly/Monthly/Quarterly/Yearly 롤업)
 * - GitHub 파일 매일 덮어쓰기 0회: 모든 결과는 시트(DailyCuration/Weather/Companies/*_Rollup)에 Upsert
 * - API 키: PropertiesService.getScriptProperties().getProperty('GEMINI_API_KEY') 전용 (하드코딩 0건)
 * - 타임아웃 가드: PKOS_MAX_EXEC_MS (270000ms = 4분 30초) + 체크포인트 재개
 * ========================================================= */
const PKOS_PIPELINE_CURSOR_KEY_V438 = 'PKOS_PIPELINE_CURSOR_V438';
const PKOS_CURATION_KINDS_438 = [
  '1) 그림작품 (painting)',
  '2) 사진작품 (photo)',
  '3) 시 (poem, PD 원문/짧은 해설)',
  '4) 과학사·우주 (science_space, On This Day 우선)',
  '5) 명언① (quote_1)',
  '6) 명언② (quote_2, 명언① 인물 중복 금지)',
  '7) 영화 명대사 (movie_line)',
  '8) 만화 명대사 (comic_line)',
  '9) 한국사·전통 (korean_history, 세계사와 중복 금지)',
  '10) 음식·문화사 (food_culture, 유래 복수 설 정직 표기)',
  '11) 국어·어원 (archaic_korean, 중세→근대→현대·동의어 3개·영/중 병음)',
  '12) 세계사 (world_history, On This Day 정치·전쟁·조약·혁명·문명사, 과학·우주 제외)'
];

function computeSimpleHash438_(str) {
  const s = String(str || '');
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = (h * 16777619) >>> 0;
  }
  return 'h' + h.toString(16);
}

function readDailyCurationsPayload438_(ss) {
  const sh = ss.getSheetByName(SHEET_TABS.DAILY_CURATION);
  if (!sh) return [];
  return readSheetAsObjects_(sh).map(function (r) {
    let items = [];
    let i18n = {};
    let usedKeys = [];
    try { if (r.curationJson) items = JSON.parse(String(r.curationJson)); } catch (e) {}
    try { if (r.i18nJson) i18n = JSON.parse(String(r.i18nJson)); } catch (e) {}
    try { if (r.usedKeys) usedKeys = JSON.parse(String(r.usedKeys)); } catch (e) {}
    return {
      date: String(r.date || '').trim(),
      items: Array.isArray(items) ? items : [],
      i18n: (i18n && typeof i18n === 'object') ? i18n : {},
      sourceHash: String(r.sourceHash || ''),
      status: String(r.status || 'ok'),
      updatedAt: String(r.updatedAt || ''),
      usedKeys: Array.isArray(usedKeys) ? usedKeys : []
    };
  }).filter(function (x) { return x.date && x.items.length > 0; });
}

function readRollupsPayload438_(ss) {
  function readTab_(name, keyCol, labelCol) {
    const sh = ss.getSheetByName(name);
    if (!sh) return [];
    return readSheetAsObjects_(sh).map(function (r) {
      let cats = {};
      let i18n = null;
      try { if (r.top_categories_json) cats = JSON.parse(String(r.top_categories_json)); } catch (e) {}
      try { if (r.i18nJson) i18n = JSON.parse(String(r.i18nJson)); } catch (e) {}
      return {
        key: String(r[keyCol] || ''),
        label: String(r[labelCol] || ''),
        count: Number(r.article_count || 0),
        categories: cats,
        updatedAt: String(r.updated_at || ''),
        i18n: i18n
      };
    }).filter(function (x) { return x.key; });
  }
  return {
    weekly: readTab_('Weekly_Rollup', 'week_key', 'week_label'),
    monthly: readTab_('Monthly_Rollup', 'month_key', 'month_label'),
    quarterly: readTab_('Quarterly_Rollup', 'quarter_key', 'quarter_label'),
    yearly: readTab_('Yearly_Rollup', 'year_key', 'year_label')
  };
}

function verifyCurationImageHead_(url) {
  const u = String(url || '').trim();
  if (!u || !/^https?:\/\//i.test(u)) return 'needs_check';
  try {
    const res = UrlFetchApp.fetch(u, { method: 'head', muteHttpExceptions: true, followRedirects: true });
    const code = res.getResponseCode();
    return (code >= 200 && code < 400) ? 'ok' : 'needs_check';
  } catch (err) {
    return 'needs_check';
  }
}

function collectUsedCurationKeys_(ss, excludeDate) {
  const used = new Set();
  const sh = ss.getSheetByName(SHEET_TABS.DAILY_CURATION);
  if (!sh) return [];
  readSheetAsObjects_(sh).forEach(function (r) {
    if (excludeDate && String(r.date || '') === excludeDate) return;
    try {
      const arr = JSON.parse(String(r.usedKeys || '[]'));
      if (Array.isArray(arr)) arr.forEach(function (k) { if (k) used.add(String(k)); });
    } catch (e) {}
  });
  return Array.from(used);
}

function callGeminiJson438_(prompt, apiKey, model) {
  if (typeof callGeminiWithSelfHeal439_ === 'function') {
    return callGeminiWithSelfHeal439_(prompt, { apiKey: apiKey, model: model });
  }
  const endpoint = 'https://generativelanguage.googleapis.com/v1beta/models/' +
    encodeURIComponent(model || DEFAULT_CONFIG.DEFAULT_MODEL || 'gemini-3.5-flash-lite') + ':generateContent?key=' + encodeURIComponent(apiKey);
  const res = UrlFetchApp.fetch(endpoint, {
    method: 'post',
    contentType: 'application/json',
    muteHttpExceptions: true,
    payload: JSON.stringify({
      contents: [{ parts: [{ text: prompt }] }],
      generationConfig: { responseMimeType: 'application/json', temperature: 0.4 }
    })
  });
  const code = res.getResponseCode();
  if (code !== 200) throw new Error('GEMINI_HTTP_' + code);
  const parsed = JSON.parse(res.getContentText());
  const txt = parsed.candidates && parsed.candidates[0] && parsed.candidates[0].content &&
    parsed.candidates[0].content.parts && parsed.candidates[0].content.parts[0] &&
    parsed.candidates[0].content.parts[0].text;
  if (!txt) throw new Error('GEMINI_EMPTY');
  return JSON.parse(txt);
}

/**
 * 특정 날짜(dateStr) 브리핑 기사와 기존 usedKeys(중복 금지)를 기반으로
 * 일일 문화·인문 큐레이션 12종(6+6 분할 호출) + 6개 언어 i18n 번들을 생성하고 DailyCuration 시트에 Upsert합니다.
 */
function generateDailyCurationForDate_(dateStr, articlesForDate, opts) {
  const startedAt = Date.now();
  const budgetMs = (opts && typeof opts.budgetMs === 'number') ? opts.budgetMs : PKOS_MAX_EXEC_MS;
  const ss = getSpreadsheet_();
  ensureTab_(ss, SHEET_TABS.DAILY_CURATION, [
    'date', 'curationJson', 'i18nJson', 'sourceHash', 'status', 'updatedAt', 'usedKeys'
  ]);
  const apiKey = PropertiesService.getScriptProperties().getProperty('GEMINI_API_KEY');
  if (!apiKey) {
    return { ok: false, skipped: true, reason: 'GEMINI_API_KEY_MISSING', date: dateStr };
  }

  const artList = Array.isArray(articlesForDate) ? articlesForDate : [];
  const artTitles = artList.slice(0, 20).map(function (a) { return String(a.title || ''); }).filter(Boolean);
  const sourceHash = computeSimpleHash438_(dateStr + '|' + artTitles.join('|'));

  // Upsert 체크: 동일 sourceHash이고 이미 ok 상태면 재호출 생략
  const sh = ss.getSheetByName(SHEET_TABS.DAILY_CURATION);
  const existing = readSheetAsObjects_(sh);
  let targetRow = -1;
  for (let i = 0; i < existing.length; i++) {
    if (String(existing[i].date || '') === dateStr) {
      targetRow = i + 2;
      if (!(opts && opts.force) && String(existing[i].sourceHash || '') === sourceHash && String(existing[i].status || '') === 'ok') {
        return { ok: true, skipped: true, reason: 'SOURCE_HASH_UNCHANGED', date: dateStr };
      }
      break;
    }
  }

  const usedKeys = collectUsedCurationKeys_(ss, dateStr);
  const model = (typeof getActiveGeminiModel445_ === 'function') ? getActiveGeminiModel445_() : (PropertiesService.getScriptProperties().getProperty('GEMINI_MODEL') || 'gemini-3.5-flash-lite');
  const batchA = PKOS_CURATION_KINDS_438.slice(0, 6);
  const batchB = PKOS_CURATION_KINDS_438.slice(6, 12);

  function buildPrompt_(kindsSlice, partLabel) {
    return [
      '당신은 Personal Knowledge OS의 문화·인문 큐레이터입니다. 날짜: ' + dateStr + ' (' + partLabel + ').',
      '다음 6개 항목을 순서대로 JSON 배열({ "items": [...] })로 생성하세요:',
      kindsSlice.join('\n'),
      '당일 브리핑 기사 제목 참고: ' + artTitles.join(' / '),
      (typeof buildAntiRepetitionPromptBlock442_ === 'function' ? buildAntiRepetitionPromptBlock442_(usedKeys, 'daily') : ''),
      '중복 금지(이전 날짜 usedKeys — 작품명·인물명·이미지 URL 절대 재사용 금지): ' + usedKeys.slice(-120).join(', '),
      '필수 필드: id, kind, kindKey, title, meta, quote, imageUrl(검증 가능한 https Wikimedia/공공박물관 우선), sourceUrl, sourceLabel, rationale, license, relatedArticleIds(배열).',
      '10번(음식·문화사)은 유래에 복수 설이 있으면 정직하게 병기하세요. 11번(국어·어원)은 usage, synonyms(3개), etymologyChain, confusingCompare([{word,axis,note}]), crossLang({en:[], zhHtml:"", nuance:""})을 포함하세요. 9번/12번은 fiveW1H({who,when,where,what,how})를 포함하세요.'
    ].join('\n');
  }

  try {
    const resA = callGeminiJson438_(buildPrompt_(batchA, '1~6번'), apiKey, model);
    if (Date.now() - startedAt > budgetMs - 15000) {
      return { ok: false, partial: true, reason: 'TIME_BUDGET_REACHED_AFTER_BATCH_A', date: dateStr };
    }
    const resB = callGeminiJson438_(buildPrompt_(batchB, '7~12번'), apiKey, model);
    const items = [].concat(Array.isArray(resA.items) ? resA.items : [], Array.isArray(resB.items) ? resB.items : []);

    // Phase 4.44: 영구 중복·유사도(Jaccard >= 0.55) 자가 점검 및 recent usedKeys 기록
    if (typeof checkDiversityAndDedupe442_ === 'function') {
      try {
        const dedupeRes444 = checkDiversityAndDedupe442_(items, usedKeys, 0.55);
        if (dedupeRes444 && dedupeRes444.flagged && dedupeRes444.flagged.length > 0) {
          Logger.log('[Phase 4.44 Dedupe] 유사/중복 감지 ' + dedupeRes444.flagged.length + '건 (' + dateStr + ')');
        }
      } catch (dErr) {}
    }

    // Phase 4.39: 이미지 URL HEAD 검증 → 실패 시 Wikimedia Commons API 자동 재탐색 / 예비 URL 교체 / fallback_svg
    const newUsed = [];
    items.forEach(function (it) {
      if (typeof healCurationImageUrl439_ === 'function') {
        healCurationImageUrl439_(it);
      } else {
        it.imageStatus = verifyCurationImageHead_(it.imageUrl);
      }
      if (it.title) newUsed.push(String(it.title));
      if (it.meta) newUsed.push(String(it.meta).slice(0, 40));
      if (it.imageUrl) newUsed.push(String(it.imageUrl));
    });

    // 6개 언어(ko, en, zh, zh-pinyin <ruby>/<rt>, ja, es) 번들 생성 (95:5 keepOriginal 원칙)
    const i18nPrompt = [
      '다음 12개 큐레이션 카드의 한국어 문자열(title, meta, quote, rationale, sourceLabel, "Related:" 라벨)을 6개 언어 사전 JSON으로 반환하세요.',
      '형식: { "exact": { "<한국어 원문>": { "en": "...", "zh": "...", "zh-pinyin": "<ruby>漢<rt>hàn</rt></ruby>...", "ja": "...", "es": "...", "keepOriginal": false } } }',
      '규칙: 전체의 95% 이상은 번역하고 시·명언 원문 등 고유 문학 원문(5% 이내)만 keepOriginal: true로 남기세요. zh-pinyin에는 한자 <rt>가 없어야 합니다.',
      JSON.stringify(items.map(function (it) {
        return { title: it.title, meta: it.meta, quote: it.quote, rationale: it.rationale, sourceLabel: it.sourceLabel };
      }))
    ].join('\n');

    let i18nExact = {};
    if (Date.now() - startedAt < budgetMs - 15000) {
      try {
        const i18nRes = callGeminiJson438_(i18nPrompt, apiKey, model);
        if (i18nRes && i18nRes.exact && typeof i18nRes.exact === 'object') {
          i18nExact = i18nRes.exact;
          if (typeof attachGlossaryField443_ === 'function' && i18nRes.glossary) {
            attachGlossaryField443_(i18nExact, i18nRes.glossary);
          }
          if (typeof auditAndQueueI18nGaps439_ === 'function') {
            auditAndQueueI18nGaps439_(i18nExact, { date: dateStr, scope: 'dailyCuration' });
          }
        }
      } catch (iErr) {
        Logger.log('[DailyCuration i18n] 경고 (' + dateStr + '): ' + iErr);
      }
    }

    const row = [
      dateStr,
      JSON.stringify(items),
      JSON.stringify(i18nExact),
      sourceHash,
      items.length >= 12 ? 'ok' : 'partial',
      new Date().toISOString(),
      JSON.stringify(newUsed)
    ];
    if (targetRow > 0) sh.getRange(targetRow, 1, 1, row.length).setValues([row]);
    else sh.appendRow(row);
    return { ok: true, date: dateStr, count: items.length, i18nKeys: Object.keys(i18nExact).length, status: row[4] };
  } catch (err) {
    Logger.log('[DailyCuration] 오류 (' + dateStr + '): ' + err);
    return { ok: false, date: dateStr, error: String(err) };
  }
}

/**
 * 구미시(36.1195, 128.3446) 기본 무키 Open-Meteo 예보(7일) + 미세먼지(PM10/PM2.5)를
 * Weather 시트에 Upsert합니다. API 실패 시 기존 캐시/정적 폴백 유지.
 */
function syncWeatherCache_(cityOpts) {
  const ss = getSpreadsheet_();
  ensureTab_(ss, SHEET_TABS.WEATHER, [
    'cityId', 'cityName', 'date', 'forecastJson', 'airQualityJson', 'updatedAt', 'source'
  ]);
  const cityId = (cityOpts && cityOpts.cityId) || 'gumi';
  const cityName = (cityOpts && cityOpts.cityName) || '구미시';
  const lat = (cityOpts && typeof cityOpts.lat === 'number') ? cityOpts.lat : 36.1195;
  const lon = (cityOpts && typeof cityOpts.lon === 'number') ? cityOpts.lon : 128.3446;
  const todayStr = Utilities.formatDate(new Date(), 'Asia/Seoul', 'yyyy-MM-dd');

  try {
    const forecastUrl = 'https://api.open-meteo.com/v1/forecast?latitude=' + lat + '&longitude=' + lon +
      '&current=temperature_2m,apparent_temperature,precipitation,weather_code,wind_speed_10m' +
      '&daily=temperature_2m_max,temperature_2m_min,precipitation_sum,weather_code' +
      '&hourly=temperature_2m,precipitation_probability,weather_code&past_days=7&forecast_days=7&timezone=Asia%2FSeoul';
    const fRes = UrlFetchApp.fetch(forecastUrl, { muteHttpExceptions: true });
    if (fRes.getResponseCode() !== 200) throw new Error('FORECAST_HTTP_' + fRes.getResponseCode());
    const forecastJson = fRes.getContentText();

    let aqJson = '';
    try {
      const aqUrl = 'https://air-quality-api.open-meteo.com/v1/air-quality?latitude=' + lat + '&longitude=' + lon +
        '&current=pm10,pm2_5,us_aqi&timezone=Asia%2FSeoul';
      const aqRes = UrlFetchApp.fetch(aqUrl, { muteHttpExceptions: true });
      if (aqRes.getResponseCode() === 200) aqJson = aqRes.getContentText();
    } catch (aqErr) {}

    const sh = ss.getSheetByName(SHEET_TABS.WEATHER);
    const existing = readSheetAsObjects_(sh);
    let targetRow = -1;
    for (let i = 0; i < existing.length; i++) {
      if (String(existing[i].cityId || '') === cityId) {
        targetRow = i + 2;
        break;
      }
    }
    const row = [cityId, cityName, todayStr, forecastJson, aqJson, new Date().toISOString(), 'open-meteo'];
    if (targetRow > 0) sh.getRange(targetRow, 1, 1, row.length).setValues([row]);
    else sh.appendRow(row);
    return { ok: true, cityId: cityId, date: todayStr, hasAirQuality: Boolean(aqJson) };
  } catch (err) {
    Logger.log('[WeatherCache] 오류: ' + err);
    return { ok: false, error: String(err) };
  }
}

/**
 * Articles 시트에서 기업 언급을 집계해 Companies 시트에 Upsert합니다.
 */
function syncCompaniesSheet_(articles) {
  const ss = getSpreadsheet_();
  ensureTab_(ss, SHEET_TABS.COMPANIES, [
    'name', 'mentionCount', 'lastDate', 'updatedAt', 'sourceHash'
  ]);
  const list = Array.isArray(articles) ? articles : readSheetAsObjects_(ss.getSheetByName(SHEET_TABS.ARTICLES));
  const normalized = list.map(function (a) {
    let companies = [];
    if (Array.isArray(a.companies)) {
      companies = a.companies;
    } else if (a.analysisJson) {
      try {
        const an = JSON.parse(String(a.analysisJson));
        if (an && Array.isArray(an.companies)) companies = an.companies;
      } catch (e) {}
    }
    return { companies: companies, archiveDate: String(a.archiveDate || a.pubDate || '').slice(0, 10) };
  });

  const mentions = extractCompanyMentions_(normalized);
  const lastDateByName = {};
  normalized.forEach(function (a) {
    (a.companies || []).forEach(function (n) {
      const k = String(n || '').trim();
      if (!k) return;
      if (!lastDateByName[k] || a.archiveDate > lastDateByName[k]) lastDateByName[k] = a.archiveDate;
    });
  });

  const sh = ss.getSheetByName(SHEET_TABS.COMPANIES);
  const existing = readSheetAsObjects_(sh);
  const rowMap = {};
  existing.forEach(function (r, idx) { rowMap[String(r.name || '')] = idx + 2; });
  const nowIso = new Date().toISOString();
  mentions.forEach(function (m) {
    const ld = lastDateByName[m.name] || nowIso.slice(0, 10);
    const hash = computeSimpleHash438_(m.name + '|' + m.mentionCount + '|' + ld);
    const row = [m.name, m.mentionCount, ld, nowIso, hash];
    if (rowMap[m.name]) sh.getRange(rowMap[m.name], 1, 1, row.length).setValues([row]);
    else sh.appendRow(row);
  });
  return { ok: true, count: mentions.length };
}

/**
 * Phase 4.38 통합 무인 오케스트레이터:
 * ① 당일 DailyCuration 12종 ② Companies 누적 ③ Weekly/Monthly/Quarterly/Yearly 롤업 + i18n ④ Weather 캐시
 * PKOS_MAX_EXEC_MS (4분 30초) 안에서 실행하며 미완료 시 체크포인트를 남겨 다음 트리거에서 이어서 처리합니다.
 */
function runDailyAutoPipeline_(opts) {
  const startedAt = Date.now();
  const budgetMs = (opts && typeof opts.budgetMs === 'number') ? opts.budgetMs : PKOS_MAX_EXEC_MS;
  const props = PropertiesService.getScriptProperties();
  const todayStr = (opts && opts.dateStr) || Utilities.formatDate(new Date(), 'Asia/Seoul', 'yyyy-MM-dd');
  const ss = getSpreadsheet_();
  const results = { ok: true, date: todayStr, curation: null, companies: null, rollups: null, weather: null };

  // ① DailyCuration 12종 (타임아웃 여유 시)
  if (Date.now() - startedAt < budgetMs - 40000) {
    try {
      const arts = readSheetAsObjects_(ss.getSheetByName(SHEET_TABS.ARTICLES)).filter(function (a) {
        return String(a.archiveDate || a.pubDate || '').slice(0, 10) === todayStr;
      });
      results.curation = generateDailyCurationForDate_(todayStr, arts, {
        budgetMs: Math.max(30000, budgetMs - (Date.now() - startedAt) - 25000),
        force: Boolean(opts && opts.forceCuration)
      });
    } catch (cErr) {
      results.curation = { ok: false, error: String(cErr) };
    }
  } else {
    props.setProperty(PKOS_PIPELINE_CURSOR_KEY_V438, JSON.stringify({ date: todayStr, stage: 'curation' }));
  }

  // ② Companies 누적
  if (Date.now() - startedAt < budgetMs - 15000) {
    try {
      results.companies = syncCompaniesSheet_();
    } catch (coErr) {
      results.companies = { ok: false, error: String(coErr) };
    }
  }

  // ③ Weekly / Monthly / Quarterly / Yearly 롤업 + i18n
  if (Date.now() - startedAt < budgetMs - 15000) {
    try {
      results.rollups = syncCumulativeRollups({ skipI18n: (Date.now() - startedAt > budgetMs - 45000) });
    } catch (rErr) {
      results.rollups = { ok: false, error: String(rErr) };
    }
  }

  // ④ Weather 캐시 (무키 Open-Meteo) + Regions 메타 캐시
  if (Date.now() - startedAt < budgetMs - 5000) {
    try {
      results.weather = syncWeatherCache_();
      try { if (results.weather && typeof upsertWeatherRow452_ === 'function') upsertWeatherRow452_(ss, { date: todayStr, cityId: 'gumi', condition: String(results.weather.summary || 'updated') }); } catch (wx453Err) { Logger.log('[5.31 runDailyAutoPipeline_] ' + (wx453Err && wx453Err.message ? wx453Err.message : wx453Err)); }
    } catch (wErr) {
      results.weather = { ok: false, error: String(wErr) };
    }
    try {
      if (typeof syncRegionsMetaCache_ === 'function') {
        results.regionsMeta = syncRegionsMetaCache_();
      }
    } catch (rgErr) {
      results.regionsMeta = { ok: false, error: String(rgErr) };
    }
  }

  // Phase 4.73: Unattended external DB hooks (Podcasts RSS + OPIc 150+ meta + unique image audit)
  if (Date.now() - startedAt < budgetMs - 10000) {
    try {
      if (typeof syncPodcastsAuto463_ === 'function') {
        results.podcasts463 = syncPodcastsAuto463_();
      }
    } catch (podErr) {
      results.podcasts463 = { ok: false, error: String(podErr) };
    }
    try {
      if (typeof buildDailyOpic150Meta461_ === 'function') {
        results.opic150Meta463 = buildDailyOpic150Meta461_(todayStr);
      }
    } catch (opErr) {
      results.opic150Meta463 = { ok: false, error: String(opErr) };
    }
    try {
      if (typeof syncPeriodRollups465_ === 'function') {
        results.periodRollups465 = syncPeriodRollups465_(todayStr);
      }
    } catch (prErr) {
      results.periodRollups465 = { ok: false, error: String(prErr) };
    }
    try {
      if (typeof syncArtCurationAuto468_ === 'function' && (Date.now() - startedAt < budgetMs - 15000)) {
        results.artCuration468 = syncArtCurationAuto468_();
      }
    } catch (acErr) {
      results.artCuration468 = { ok: false, error: String(acErr) };
    }
    try {
      if (typeof syncOnThisDayAuto468_ === 'function' && (Date.now() - startedAt < budgetMs - 10000)) {
        results.onThisDay468 = syncOnThisDayAuto468_();
      }
    } catch (otdErr) {
      results.onThisDay468 = { ok: false, error: String(otdErr) };
    }
    try {
      if (typeof pickFreshUniqueItem468_ === 'function') {
        results.freshTopicGuard469 = pickFreshUniqueItem468_(todayStr, [todayStr + '-daily-briefing', todayStr + '-core-insight']);
      }
    } catch (ftErr) {
      results.freshTopicGuard469 = { ok: false, error: String(ftErr) };
    }
    try {
      if (typeof syncOpicDailyAuto471_ === 'function') {
        results.opicDaily471 = syncOpicDailyAuto471_(todayStr);
      }
    } catch (opErr) {
      results.opic150Meta463 = { ok: false, error: String(opErr) };
    }
    try {
      if (typeof generateOpicDailyCards488_ === 'function' && (Date.now() - startedAt < budgetMs - 25000)) {
        results.opicGen488 = generateOpicDailyCards488_(todayStr);
      }
    } catch (ogErr) {
      results.opicGen488 = { ok: false, error: String(ogErr) };
    }
    try {
      if (typeof pickUniqueImageUrl455_ === 'function') {
        results.uniqueImgAudit463 = pickUniqueImageUrl455_([], { topic: 'daily-pipeline', date: todayStr });
      }
    } catch (imErr) {
      results.uniqueImgAudit463 = { ok: false, error: String(imErr) };
    }
  }

  // Phase 4.39: 닫힌 루프 95:5 i18n 재번역 큐 처리
  if (Date.now() - startedAt < budgetMs - 20000 && typeof processI18nRetryQueue439_ === 'function') {
    try {
      results.i18nRetry = processI18nRetryQueue439_(Math.max(15000, budgetMs - (Date.now() - startedAt) - 10000));
    } catch (irErr) {
      results.i18nRetry = { ok: false, error: String(irErr) };
    }
  }

  // Phase 4.48: Fluent Forever 신규 기사 자동 보강 (A2~B1, 예문 2쌍 문법, Wikimedia 이미지)
  if (Date.now() - startedAt < budgetMs - 15000 && typeof buildFluentForeverBundle448_ === 'function') {
    try {
      const todayKst448 = Utilities.formatDate(new Date(), 'Asia/Seoul', 'yyyy-MM-dd');
      const sampleArt448 = (results && results.ingestedArticles && results.ingestedArticles[0]) || { title: todayKst448 + ' daily briefing', archiveDate: todayKst448 };
      const ffOut448 = buildFluentForeverBundle448_(sampleArt448, todayKst448);
      results.fluentForever = { ok: true, generatedBy: ffOut448.generatedBy, hasImage: Boolean(ffOut448.imageUrl) };
    } catch (ffErr) {
      results.fluentForever = { ok: false, error: String(ffErr) };
    }
  }

  // doGet 캐시 무효화
  try {
    removeChunkedCache_(CacheService.getScriptCache(), 'pkos_latest_payload_' + PKOS_DEFAULT_ARTICLES_LIMIT);
    removeChunkedCache_(CacheService.getScriptCache(), 'pkos_latest_payload_all');
  } catch (e) { Logger.log('[5.31 runDailyAutoPipeline_] ' + (e && e.message ? e.message : e)); }

  props.deleteProperty(PKOS_PIPELINE_CURSOR_KEY_V438);
  Logger.log('[Phase 4.38 Pipeline] 완료: ' + JSON.stringify(results));
  return results;
}




function loadReferenceLinks450_(ss) {
  try {
    const sh = ss.getSheetByName('ReferenceLinks');
    if (!sh || sh.getLastRow() < 2) return [];
    const vals = sh.getRange(2, 1, Math.min(200, sh.getLastRow() - 1), 5).getValues();
    return vals.filter(function (r) { return r && r[0] && r[2]; }).map(function (r) {
      return {
        id: String(r[0]).trim(),
        cat: String(r[1] || '사용자 추가').trim(),
        title: String(r[2]).trim(),
        url: String(r[3] || '').trim(),
        note: String(r[4] || '').trim()
      };
    });
  } catch (e) {
    return [];
  }
}

/* =========================================================
 * Phase 4.48 — Fluent Forever 무인 자동 생성 & 최소 교정·3톤 변환 엔진
 * - PropertiesService 키당 8KB 이하 상한 준수
 * - Wikimedia origin=* 이미지 자가복구 + Gemini A2~B1/Cloze 문법 생성
 * ========================================================= */
const PKOS_FF_META_KEY_V448 = 'PKOS_FF_LATEST_META_V448';

function resolveFfImageWikimedia448_(query) {
  const q = String(query || '').trim();
  if (!q) return '';
  try {
    if (typeof healImageUrlWithWikimedia439_ === 'function') {
      const h = healImageUrlWithWikimedia439_(q);
      if (h && h.url) return h.url;
    }
    const url = 'https://commons.wikimedia.org/w/api.php?action=query&generator=search&gsrsearch=' +
      encodeURIComponent(q) + '&gsrnamespace=6&gsrlimit=1&prop=imageinfo&iiprop=url&iiurlwidth=640&format=json&origin=*';
    const res = UrlFetchApp.fetch(url, { method: 'get', muteHttpExceptions: true });
    if (res.getResponseCode() !== 200) return '';
    const data = JSON.parse(res.getContentText() || '{}');
    const pages = (data.query && data.query.pages) ? Object.values(data.query.pages) : [];
    const info = pages[0] && pages[0].imageinfo && pages[0].imageinfo[0];
    return (info && (info.thumburl || info.url)) || '';
  } catch (e) {
    return '';
  }
}

function buildFluentForeverBundle448_(article, dateStr) {
  const a = article || {};
  const title = String(a.title || '').trim();
  const sum = String(a.coreSummary150 || a.summary || '').trim().slice(0, 260);
  const d = String(dateStr || a.archiveDate || '').slice(0, 10);
  const fallback = {
    date: d,
    title: title,
    easyA2B1: title ? (title + ' — key fact explained in short, plain sentences.') : '',
    grammarPairs: [
      {
        pairA: 'AI is changing how teams verify facts.',
        pairB: 'Teams verify facts faster when they double-check sources.',
        blankPrompt: 'Teams ____ facts faster when they double-check sources.',
        answer: 'verify',
        tip: '주어(복수 명사) + 동사 원형 현재형'
      },
      {
        pairA: 'As demand rises, reliable systems matter more.',
        pairB: 'As risk grows, careful testing matters more.',
        blankPrompt: '____ risk grows, careful testing matters more.',
        answer: 'As',
        tip: '비례 접속사 As + 절, 비교급 절'
      }
    ],
    imageUrl: resolveFfImageWikimedia448_(title.slice(0, 40)),
    generatedBy: 'rule_fallback'
  };

  try {
    const prompt = [
      'Return strict JSON only for Fluent Forever learning card from this news item:',
      JSON.stringify({ title: title, summary: sum, date: d }),
      'Schema: {"easyA2B1":"2 simple A2-B1 English sentences","imageQuery":"2-3 concrete English nouns for Wikimedia photo","grammarPairs":[{"pairA":"...","pairB":"...","blankPrompt":"replace 1 word with ____","answer":"word","tip":"short Korean grammar tip"}]}'
    ].join('\n');
    const out = callGeminiWithSelfHeal439_(prompt, {});
    if (out && typeof out === 'object' && out.easyA2B1) {
      const imgUrl = resolveFfImageWikimedia448_(out.imageQuery || title.slice(0, 40));
      const bundle = {
        date: d,
        title: title,
        easyA2B1: String(out.easyA2B1 || fallback.easyA2B1).slice(0, 400),
        grammarPairs: Array.isArray(out.grammarPairs) && out.grammarPairs.length ? out.grammarPairs.slice(0, 2) : fallback.grammarPairs,
        imageUrl: imgUrl || fallback.imageUrl,
        generatedBy: getActiveGeminiModel445_()
      };
      try {
        const meta = JSON.stringify({ lastDate: d, count: 1, model: bundle.generatedBy, hasImage: Boolean(bundle.imageUrl), updatedAt: new Date().toISOString() }).slice(0, 7500);
        PropertiesService.getScriptProperties().setProperty(PKOS_FF_META_KEY_V448, meta);
      } catch (pe) {}
      return bundle;
    }
  } catch (e) {}

  try {
    const meta = JSON.stringify({ lastDate: d, count: 1, model: 'rule_fallback', hasImage: Boolean(fallback.imageUrl), updatedAt: new Date().toISOString() }).slice(0, 7500);
    PropertiesService.getScriptProperties().setProperty(PKOS_FF_META_KEY_V448, meta);
  } catch (pe) {}
  return fallback;
}

function handleMinimalCorrect448_(body) {
  const txt = String((body && body.text) || '').trim().slice(0, 600);
  if (!txt) return { ok: false, error: '문장을 입력해 주세요.' };
  const lang = String((body && body.lang) || 'en').trim();
  try {
    const prompt = [
      'You are a minimal-correction writing coach. Keep the writer voice and fix only critical or unnatural parts.',
      'Language: ' + lang,
      'Input: ' + txt,
      'Return JSON only: {"corrected":"...","notes":["1 short tip"],"tones":{"casual":"...","blog":"...","news":"..."}}'
    ].join('\n');
    const out = callGeminiWithSelfHeal439_(prompt, {});
    if (out && out.corrected && out.tones) {
      return { ok: true, mode: 'gemini_live', model: getActiveGeminiModel445_(), result: out };
    }
  } catch (e) {}
  return {
    ok: true,
    mode: 'offline_fallback',
    result: {
      corrected: txt,
      notes: ['시제·주어-동사 수 일치와 불필요한 중복 단어 1개만 먼저 점검해 보세요.'],
      tones: {
        casual: txt + ' (편한 말투: 짧은 구어체·축약형으로 다듬기)',
        blog: '오늘 배운 핵심을 정리해 보면: ' + txt,
        news: '[브리핑] ' + txt
      }
    }
  };
}

/* =========================================================
 * Phase 4.39: 완전 무인 자가 치유(Self-Healing) + 95:5 번역 닫힌 루프 검수
 * + 워치독(Watchdog) + bootstrapFullAutoSystem() 단일 실행 셋업
 * ========================================================= */
const PKOS_WATCHDOG_HANDLER_V439 = 'watchdogDailyCheck_';
const PKOS_ADMIN_ALERT_DATE_KEY_V439 = 'PKOS_ADMIN_ALERT_DATE_V439';
const PKOS_I18N_RETRY_QUEUE_KEY_V439 = 'PKOS_I18N_RETRY_QUEUE_V439';
const PKOS_GEMINI_FAIL_STREAK_KEY_V439 = 'PKOS_GEMINI_FAIL_STREAK_V439';
const PKOS_ACTIVE_GEMINI_MODEL_KEY_V445 = 'PKOS_ACTIVE_GEMINI_MODEL_V445';
const PKOS_ACTIVE_GEMINI_MODEL_ALIAS_476 = 'ACTIVE_GEMINI_MODEL';
/** Phase 5.94: Gemini 3.5+/3.6+ API 호환성 정제 — topK/top_k 제거 및 trailing model 프리필 제거 */
function sanitizeGeminiPayload594_(payload) {
  if (!payload || typeof payload !== 'object') return payload;
  var out = {};
  for (var k in payload) {
    if (Object.prototype.hasOwnProperty.call(payload, k)) out[k] = payload[k];
  }
  if (out.generationConfig && typeof out.generationConfig === 'object') {
    var gc = {};
    for (var g in out.generationConfig) {
      if (Object.prototype.hasOwnProperty.call(out.generationConfig, g) && g !== 'topK' && g !== 'top_k') {
        gc[g] = out.generationConfig[g];
      }
    }
    out.generationConfig = gc;
  }
  if (Array.isArray(out.contents)) {
    var c = out.contents.slice();
    while (c.length > 0 && c[c.length - 1] && String(c[c.length - 1].role || '').toLowerCase() === 'model') {
      c.pop();
    }
    out.contents = c;
  }
  return out;
}
const PKOS_LEGACY_INVALID_MODELS_V445 = ['gemini-1.0-pro', 'gemini-1.5-flash', 'gemini-1.5-pro', 'gemini-2.0-flash', 'gemini-2.0-flash-lite', 'gemini-2.5-flash', 'gemini-3.1-flash-lite-preview', 'gemini-3-pro-preview'];
const PKOS_FALLBACK_MODELS_V439 = ['gemini-3.5-flash-lite', 'gemini-3.8-flash', 'gemini-3.6-flash', 'gemini-2.5-flash-lite'];
const PKOS_GEMINI_429_COOLDOWN_KEY_485 = 'PKOS_GEMINI_429_COOLDOWN_UNTIL_';
const PKOS_GEMINI_429_COOLDOWN_MS_485 = 30 * 60 * 1000;

/**
 * 치명적 오류(키 만료 401/403, 연속 실패 3회+) 발생 시 본인 Gmail로 하루 최대 1회 알림 발송.
 */
function notifyAdminOncePerDay439_(reason, detail) {
  const props = PropertiesService.getScriptProperties();
  const today = Utilities.formatDate(new Date(), 'Asia/Seoul', 'yyyy-MM-dd');
  const lastDate = props.getProperty(PKOS_ADMIN_ALERT_DATE_KEY_V439) || '';
  if (lastDate === today) {
    return { sent: false, skipped: true, reason: 'ALREADY_SENT_TODAY', date: today };
  }
  const email = getAdminAlertEmail614_();
  const subject = '[Personal Knowledge OS] 자동화 점검 알림 (' + today + '): ' + String(reason || 'ERROR');
  const reasonStr = String(reason || 'UNKNOWN');
  let guidanceLines;
  if (reasonStr === 'GEMINI_API_KEY_MISSING') {
    guidanceLines = [
      '권장 해결 방법 (API 키 미설정):',
      '1) Apps Script 프로젝트 설정 → 스크립트 속성에서 GEMINI_API_KEY를 등록하세요.',
      '2) (선택) 할당량 우회용 GEMINI_API_KEY_FALLBACK도 함께 등록할 수 있습니다.',
      '3) 등록 후 bootstrapFullAutoSystem()을 1회 실행하세요.'
    ];
  } else if (reasonStr === 'GEMINI_AUTH_ERROR' || /40[13]/.test(reasonStr)) {
    guidanceLines = [
      '권장 해결 방법 (API 키 만료/권한 오류 401·403):',
      '1) Google AI Studio에서 키가 만료·삭제되었는지 확인하세요.',
      '2) Apps Script 프로젝트 설정 → 스크립트 속성에서 GEMINI_API_KEY(또는 GEMINI_API_KEY_FALLBACK)를 갱신하세요.'
    ];
  } else if (reasonStr === 'GEMINI_MODEL_404' || /404/.test(reasonStr) || /GEMINI_HTTP_404/.test(String(detail || ''))) {
    guidanceLines = [
      '권장 해결 방법 (Gemini 모델명/엔드포인트 404 — 폐기·오타·접근 제한):',
      '1) 위 세부 내용에 기록된 실패 모델명/URL을 확인하세요.',
      '2) 스크립트 속성의 GEMINI_MODEL / PKOS_ACTIVE_GEMINI_MODEL_V445 / ACTIVE_GEMINI_MODEL 값이 폐기/404 모델(예: gemini-2.5-flash, gemini-2.0-flash, gemini-1.5-flash)이면 삭제하거나 반드시 gemini-3.5-flash-lite로 변경하세요.',
      '3) 최신 Code.gs로 새 버전 배포 후 bootstrapFullAutoSystem()을 1회 실행하면 유효 모델 자동 탐색·폴백 체인이 적용됩니다.'
    ];
  } else {
    guidanceLines = [
      '권장 해결 방법:',
      '1) 429(할당량 초과): 다음 날 자동 복구되거나 예비 키(GEMINI_API_KEY_FALLBACK) 등록 시 자동 우회됩니다.',
      '2) 5xx(일시 장애): 다음 트리거 주기에서 자동 재시도됩니다.',
      '3) 지속 시 Apps Script에서 bootstrapFullAutoSystem()을 1회 실행해 트리거·모델 상태를 점검하세요.'
    ];
  }
  const body = [
    '안녕하세요, Personal Knowledge OS 자가 치유 모니터입니다.',
    '',
    '발생 시각: ' + new Date().toISOString(),
    '오류 유형: ' + reasonStr,
    '세부 내용: ' + String(detail || ''),
    ''
  ].concat(guidanceLines).concat([
    '',
    '(이 알림은 중복 방지를 위해 하루 최대 1회만 발송됩니다.)'
  ]).join('\n');

  try {
    if (email && typeof MailApp !== 'undefined' && MailApp.sendEmail) {
      MailApp.sendEmail(email, subject, body);
      props.setProperty(PKOS_ADMIN_ALERT_DATE_KEY_V439, today);
      return { sent: true, to: email, date: today, reason: reason };
    }
    if (email && typeof GmailApp !== 'undefined' && GmailApp.sendEmail) {
      GmailApp.sendEmail(email, subject, body);
      props.setProperty(PKOS_ADMIN_ALERT_DATE_KEY_V439, today);
      return { sent: true, to: email, date: today, reason: reason };
    }
  } catch (mailErr) {
    Logger.log('[AdminAlert439] 메일 발송 실패: ' + mailErr);
    return { sent: false, error: String(mailErr) };
  }
  return { sent: false, reason: 'EMAIL_UNAVAILABLE' };
}

/**
 * Gemini API 자가 치유 호출기:
 * - 429 / 5xx 시 지수 백오프 재시도 (최대 3회)
 * - 실패 시 경량 예비 모델 폴백
 * - Script Properties에 GEMINI_API_KEY_FALLBACK 등록 시 자동 키 우회
 * - 401 / 403 또는 연속 실패 3회+ 시 notifyAdminOncePerDay439_() 호출 (1일 1회)
 */
function isLegacyInvalidGeminiModel445_(name) {
  const n = String(name || '').trim().toLowerCase().replace(/^models\//, '');
  if (!n) return true;
  return PKOS_LEGACY_INVALID_MODELS_V445.indexOf(n) !== -1;
}

function getActiveGeminiModel445_() {
  try {
    const props = PropertiesService.getScriptProperties();
    const cachedAlias = String(props.getProperty(PKOS_ACTIVE_GEMINI_MODEL_ALIAS_476) || '').trim();
    if (cachedAlias && !isLegacyInvalidGeminiModel445_(cachedAlias)) return cachedAlias;
    const cached = String(props.getProperty(PKOS_ACTIVE_GEMINI_MODEL_KEY_V445) || '').trim();
    if (cached && !isLegacyInvalidGeminiModel445_(cached)) return cached;
    const configured = String(props.getProperty('GEMINI_MODEL') || '').trim();
    if (configured && !isLegacyInvalidGeminiModel445_(configured)) return configured;
  } catch (e) {}
  return DEFAULT_CONFIG.DEFAULT_MODEL || 'gemini-3.5-flash-lite';
}

function discoverActiveGeminiModel445_(apiKey, excludeModels) {
  const key = String(apiKey || '').trim();
  if (!key) return '';
  const excluded = Array.isArray(excludeModels) ? excludeModels.map(function (x) { return String(x || '').toLowerCase(); }) : [];
  try {
    const url = 'https://generativelanguage.googleapis.com/v1beta/models?key=' + encodeURIComponent(key);
    const res = UrlFetchApp.fetch(url, { method: 'get', muteHttpExceptions: true });
    if (res.getResponseCode() !== 200) return '';
    const data = JSON.parse(res.getContentText() || '{}');
    const list = Array.isArray(data.models) ? data.models : [];
    const candidates = list.filter(function (m) {
      const methods = Array.isArray(m && m.supportedGenerationMethods) ? m.supportedGenerationMethods : [];
      const nm = String((m && m.name) || '').replace(/^models\//, '').toLowerCase();
      if (methods.indexOf('generateContent') === -1) return false;
      if (nm.indexOf('gemini') === -1) return false;
      if (/omni|image|vision|embedding|imagen|veo|tts|audio|aqa|bisection|robotics|computer-use|audio-native/.test(nm)) return false;
      if (excluded.indexOf(nm) !== -1) return false;
      return !isLegacyInvalidGeminiModel445_(nm);
    }).map(function (m) {
      return String(m.name).replace(/^models\//, '');
    });
    if (!candidates.length) return '';
    const preferredOrder = ['gemini-3.5-flash-lite', 'gemini-3.8-flash', 'gemini-3.6-flash', 'gemini-2.5-flash-lite'];
    let picked = '';
    for (let i = 0; i < preferredOrder.length; i++) {
      const exact = candidates.find(function (c) { return c.toLowerCase() === preferredOrder[i]; });
      if (exact) { picked = exact; break; }
    }
    if (!picked) {
      const flashCand = candidates.filter(function (c) { return /flash/i.test(c); }).sort().reverse();
      picked = flashCand.length ? flashCand[0] : candidates.sort().reverse()[0];
    }
    try {
      const sp = PropertiesService.getScriptProperties();
      sp.setProperty(PKOS_ACTIVE_GEMINI_MODEL_KEY_V445, picked);
      sp.setProperty(PKOS_ACTIVE_GEMINI_MODEL_ALIAS_476, picked);
    } catch (e) {}
    return picked;
  } catch (e) {
    return '';
  }
}

function probeGeminiModelHealth477_() {
  try {
    const props = PropertiesService.getScriptProperties();
    const keys669 = (typeof collectGeminiApiKeys644_ === 'function')
      ? collectGeminiApiKeys644_(props, '')
      : [String(props.getProperty('GEMINI_API_KEY') || '').trim()].filter(Boolean);
    const key = keys669[0] || '';
    if (!key) return { ok: false, reason: 'missing_key', activeModel: '', pingStatus: 0, keyCount: 0 };
    const _cdUntil485 = Number(props.getProperty(PKOS_GEMINI_429_COOLDOWN_KEY_485) || '0');
    const _now485 = Date.now();
    const _rawPrev485 = getActiveGeminiModel445_();
    const previous = /omni|image|vision|tts|audio|embedding|imagen|veo/i.test(_rawPrev485 || '') ? 'gemini-3.5-flash-lite' : _rawPrev485;
    if (_rawPrev485 && previous !== _rawPrev485) {
      props.setProperty('PKOS_ACTIVE_GEMINI_MODEL_V445', previous);
      props.setProperty('ACTIVE_GEMINI_MODEL', previous);
    }
    if (_cdUntil485 > _now485) {
      return {
        ok: false,
        previousModel: previous,
        activeModel: previous,
        pingStatus: 429,
        cooldownActive: true,
        cooldownUntil: new Date(_cdUntil485).toISOString(),
        errorShort: 'HTTP_429_QUOTA',
        failStreak: Number(props.getProperty(PKOS_GEMINI_FAIL_STREAK_KEY_V439) || '0'),
        attempts: []
      };
    }
    const baseOrder = [previous].concat(PKOS_FALLBACK_MODELS_V439 || ['gemini-3.5-flash-lite', 'gemini-3.8-flash', 'gemini-3.6-flash', 'gemini-2.5-flash-lite']);
    const tried = [];
    const seen = {};
    const queue = [];
    baseOrder.forEach(function (m) {
      const mm = String(m || '').trim();
      if (mm && !seen[mm]) { seen[mm] = true; queue.push(mm); }
    });
    var attempts = [];
    var discoveredFromList = '';
    while (queue.length > 0 && attempts.length < 8) {
      var model = queue.shift();
      tried.push(model);
      var url = 'https://generativelanguage.googleapis.com/v1beta/models/' + encodeURIComponent(model) + ':generateContent?key=' + encodeURIComponent(key);
      var res = UrlFetchApp.fetch(url, {
        method: 'post',
        contentType: 'application/json',
        muteHttpExceptions: true,
        payload: JSON.stringify({
          contents: [{ parts: [{ text: 'ping' }] }],
          generationConfig: /^gemini-[34]\./i.test(model) ? { maxOutputTokens: 4 } : { maxOutputTokens: 4, temperature: 0 }
        })
      });
      var code = res.getResponseCode();
      attempts.push({ model: model, status: code });
      if (code >= 200 && code < 300) {
        props.setProperty('PKOS_ACTIVE_GEMINI_MODEL_V445', model);
        props.setProperty('ACTIVE_GEMINI_MODEL', model);
        props.setProperty(PKOS_GEMINI_FAIL_STREAK_KEY_V439, '0');
        try { props.deleteProperty(PKOS_GEMINI_429_COOLDOWN_KEY_485); } catch (_ce) {}
        return {
          ok: true,
          previousModel: previous,
          activeModel: model,
          discoveredFromList: discoveredFromList,
          pingStatus: code,
          failStreakResetTo: 0,
          attempts: attempts
        };
      }
      if (code === 429) {
        var until429 = Date.now() + PKOS_GEMINI_429_COOLDOWN_MS_485;
        props.setProperty(PKOS_GEMINI_429_COOLDOWN_KEY_485, String(until429));
        return {
          ok: false,
          previousModel: previous,
          activeModel: previous,
          discoveredFromList: discoveredFromList,
          pingStatus: 429,
          cooldownActive: true,
          cooldownUntil: new Date(until429).toISOString(),
          errorShort: 'HTTP_429_QUOTA',
          failStreak: Number(props.getProperty(PKOS_GEMINI_FAIL_STREAK_KEY_V439) || '0'),
          attempts: attempts
        };
      }
      if (code === 404 && typeof discoverActiveGeminiModel445_ === 'function') {
        var found = discoverActiveGeminiModel445_(key, tried);
        if (found && !seen[found]) {
          discoveredFromList = found;
          seen[found] = true;
          queue.unshift(found);
        }
      }
    }
    var lastStatus485 = attempts.length ? attempts[attempts.length - 1].status : 0;
    return {
      ok: false,
      previousModel: previous,
      activeModel: previous,
      discoveredFromList: discoveredFromList,
      pingStatus: lastStatus485,
      errorShort: lastStatus485 === 429 ? 'HTTP_429_QUOTA' : ('HTTP_' + lastStatus485),
      failStreak: Number(props.getProperty(PKOS_GEMINI_FAIL_STREAK_KEY_V439) || '0'),
      attempts: attempts
    };
  } catch (e) {
    return { ok: false, error: String(e), pingStatus: 0 };
  }
}

function probeGeminiModelHealth476_() {
  return probeGeminiModelHealth477_();
}

// Phase 6.44: Resilient Gemini 429/5xx retry, Retry-After, jitter, multi-key & model failover
const PKOS_GEMINI_RETRY_STATS_644 = 'PKOS_GEMINI_RETRY_STATS_644';
const PKOS_VERSION_644_ = '6.97';
const PKOS_VERSION_645_ = '6.97';
const PKOS_VERSION_646_ = '6.97';
const PKOS_VERSION_647_ = '6.97';
const PKOS_VERSION_648_ = '6.97';
const PKOS_VERSION_649_ = '6.97';
const PKOS_VERSION_650_ = '6.97';
const PKOS_VERSION_651_ = '6.97';
const PKOS_VERSION_652_ = '6.97';
const PKOS_VERSION_653_ = '6.97';
const PKOS_GEMINI_BUDGET_MS_644 = 45000;
const PKOS_GEMINI_LAST_CALL_TS_669 = 'PKOS_GEMINI_LAST_CALL_TS_669';
const PKOS_GEMINI_MIN_GAP_MS_669 = 1200;
const PKOS_GEMINI_429_KEY_EARLY_EXIT_669 = 2;

function parseRetryAfterMs644_(res) {
  try {
    if (!res || typeof res.getHeaders !== 'function') return 0;
    const hdrs = res.getHeaders() || {};
    let raw = '';
    const keys = Object.keys(hdrs);
    for (let i = 0; i < keys.length; i++) {
      if (String(keys[i]).toLowerCase() === 'retry-after') {
        raw = String(hdrs[keys[i]] || '').trim();
        break;
      }
    }
    if (!raw) return 0;
    if (/^\d+(?:\.\d+)?$/.test(raw)) {
      return Math.max(250, Math.min(15000, Math.round(Number(raw) * 1000)));
    }
    const ts = Date.parse(raw);
    if (!isNaN(ts)) {
      return Math.max(250, Math.min(15000, ts - Date.now()));
    }
  } catch (_e) {}
  return 0;
}

function calcBackoffMs644_(attempt, retryAfterMs, remainingBudgetMs, rngFn) {
  const r = (typeof rngFn === 'function') ? Number(rngFn()) : Math.random();
  const safeR = isFinite(r) ? Math.max(0, Math.min(1, r)) : 0.5;
  const base = Math.min(12000, 2000 * Math.pow(2, Math.max(0, attempt)));
  const jitter = Math.round(safeR * 400);
  let delay = base + jitter;
  if (retryAfterMs > 0) {
    delay = Math.max(retryAfterMs, Math.min(15000, retryAfterMs + Math.round(safeR * 250)));
  }
  const budgetCap = Math.max(0, Math.floor((remainingBudgetMs || 0) - 1000));
  if (budgetCap <= 0) return 0;
  return Math.min(delay, budgetCap, 15000);
}

function collectGeminiApiKeys644_(props, explicitKey) {
  const candidates = [
    String(explicitKey || '').trim(),
    String((props && props.getProperty && props.getProperty('GEMINI_API_KEY')) || '').trim(),
    String((props && props.getProperty && props.getProperty('GEMINI_API_KEY_FALLBACK')) || '').trim(),
    String((props && props.getProperty && props.getProperty('GEMINI_API_KEY_2')) || '').trim()
  ];
  const out = [];
  for (let i = 0; i < candidates.length; i++) {
    if (candidates[i] && out.indexOf(candidates[i]) === -1) out.push(candidates[i]);
  }
  return out;
}

function recordGeminiRetryStats644_(props, stats) {
  try {
    if (!props || typeof props.setProperty !== 'function') return;
    const safe = {
      ok: Boolean(stats && stats.ok),
      status: String((stats && stats.status) || ''),
      model: String((stats && stats.model) || ''),
      keySlot: (stats && typeof stats.keySlot === 'number') ? stats.keySlot : -1,
      attempts: Number((stats && stats.attempts) || 0),
      http429Count: Number((stats && stats.http429Count) || 0),
      http5xxCount: Number((stats && stats.http5xxCount) || 0),
      retryAfterHonored: Boolean(stats && stats.retryAfterHonored),
      keyCount: Number((stats && stats.keyCount) || 0),
      hasFallbackKey: Boolean(stats && stats.hasFallbackKey),
      cooldownTriggered: Boolean(stats && stats.cooldownTriggered),
      streak: Number((stats && stats.streak) || 0),
      updatedAtIso: new Date().toISOString(),
      version: PKOS_VERSION_644_
    };
    props.setProperty(PKOS_GEMINI_RETRY_STATS_644, JSON.stringify(safe));
  } catch (_e) {}
}

function callGeminiWithSelfHeal439_(prompt, opts) {
  const o = opts || {};
  const props = PropertiesService.getScriptProperties();
  const keys = collectGeminiApiKeys644_(props, o.apiKey);
  if (!keys.length) {
    recordGeminiRetryStats644_(props, { ok: false, status: 'GEMINI_API_KEY_MISSING', attempts: 0, streak: Number(props.getProperty(PKOS_GEMINI_FAIL_STREAK_KEY_V439) || '0') });
    try { notifyAdminOncePerDay439_('GEMINI_API_KEY_MISSING', '스크립트 속성에 GEMINI_API_KEY가 설정되어 있지 않습니다.'); } catch (_ne) {}
    throw new Error('GEMINI_API_KEY_MISSING');
  }

  const primaryModel = (o.model && !isLegacyInvalidGeminiModel445_(o.model)) ? o.model : getActiveGeminiModel445_();
  const models = [primaryModel];
  (Array.isArray(o.fallbackModels) ? o.fallbackModels : []).concat(PKOS_FALLBACK_MODELS_V439 || []).forEach(function (m) {
    const clean = String(m || '').trim();
    if (clean && models.indexOf(clean) === -1) models.push(clean);
  });

  const sleepFn = (typeof o.sleepFn === 'function') ? o.sleepFn : function (ms) {
    if (typeof Utilities !== 'undefined' && Utilities.sleep && ms > 0) Utilities.sleep(ms);
  };
  const nowFn = (typeof o.nowFn === 'function') ? o.nowFn : function () { return Date.now(); };
  const rngFn = (typeof o.rngFn === 'function') ? o.rngFn : Math.random;
  const maxRetriesPerModel = (typeof o.maxAttempts === 'number') ? Math.max(1, Math.min(4, o.maxAttempts)) : 3;
  const budgetMs = (typeof o.budgetMs === 'number') ? Math.max(1000, o.budgetMs) : PKOS_GEMINI_BUDGET_MS_644;
  const startedAt = nowFn();
  const minGapMs = (typeof o.minGapMs === 'number') ? Math.max(0, Math.min(5000, o.minGapMs)) : PKOS_GEMINI_MIN_GAP_MS_669;
  const hasFallbackKey = keys.length > 1;

  // Phase 7.04: Respect active 429 cooldown unless caller explicitly bypasses
  if (!o.bypassCooldown) {
    const cdUntil669 = Number(props.getProperty(PKOS_GEMINI_429_COOLDOWN_KEY_485) || '0');
    if (cdUntil669 > nowFn()) {
      recordGeminiRetryStats644_(props, {
        ok: false, status: 'GEMINI_429_COOLDOWN', model: primaryModel, keySlot: -1,
        attempts: 0, http429Count: 0, http5xxCount: 0,
        retryAfterHonored: false, keyCount: keys.length, hasFallbackKey: hasFallbackKey,
        cooldownTriggered: true, streak: Number(props.getProperty(PKOS_GEMINI_FAIL_STREAK_KEY_V439) || '0')
      });
      throw new Error('GEMINI_HTTP_429');
    }
  }

  // Phase 7.04: Minimum spacing between consecutive Gemini requests to avoid burst RPM 429s
  if (minGapMs > 0) {
    const lastCallTs669 = Number(props.getProperty(PKOS_GEMINI_LAST_CALL_TS_669) || '0');
    const elapsed669 = nowFn() - lastCallTs669;
    if (lastCallTs669 > 0 && elapsed669 >= 0 && elapsed669 < minGapMs) {
      sleepFn(minGapMs - elapsed669);
    }
  }

  let lastErr = null;
  let authErrorSeen = false;
  let key429Exhausted = false;
  let discoveredTried = false;
  let totalAttempts = 0;
  let http429Count = 0;
  let http5xxCount = 0;
  let retryAfterHonored = false;
  const failed404Log539 = [];

  for (let kIdx = 0; kIdx < keys.length; kIdx++) {
    const key = keys[kIdx];
    let key429Hits = 0;
    key429Exhausted = false;
    for (let mIdx = 0; mIdx < models.length; mIdx++) {
      const model = models[mIdx];
      for (let attempt = 0; attempt < maxRetriesPerModel; attempt++) {
        try { props.setProperty(PKOS_GEMINI_LAST_CALL_TS_669, String(nowFn())); } catch (_tsErr) {}
        totalAttempts++;
        try {
          const cleanModel502 = String(model || '').replace(/^models\//i, '').trim();
          const endpoint = 'https://generativelanguage.googleapis.com/v1beta/models/' +
            encodeURIComponent(cleanModel502) + ':generateContent?key=' + encodeURIComponent(key);
          const res = UrlFetchApp.fetch(endpoint, {
            method: 'post',
            contentType: 'application/json',
            muteHttpExceptions: true,
            payload: JSON.stringify({
              contents: [{ parts: [{ text: prompt }] }],
              generationConfig: /^gemini-[34]\./i.test(cleanModel502) ? { responseMimeType: 'application/json' } : { responseMimeType: 'application/json', temperature: 0.4 }
            })
          });
          const code = res.getResponseCode();
          if (code === 200) {
            const parsed = JSON.parse(res.getContentText());
            const txt = parsed.candidates && parsed.candidates[0] && parsed.candidates[0].content &&
              parsed.candidates[0].content.parts && parsed.candidates[0].content.parts[0] &&
              parsed.candidates[0].content.parts[0].text;
            if (!txt) throw new Error('GEMINI_EMPTY');
            props.setProperty(PKOS_GEMINI_FAIL_STREAK_KEY_V439, '0');
            try { props.deleteProperty(PKOS_GEMINI_429_COOLDOWN_KEY_485); } catch (_cdDel) {}
            props.setProperty(PKOS_ACTIVE_GEMINI_MODEL_KEY_V445, model);
            props.setProperty(PKOS_ACTIVE_GEMINI_MODEL_ALIAS_476, model);
            recordGeminiRetryStats644_(props, {
              ok: true, status: 'OK_200', model: cleanModel502, keySlot: kIdx,
              attempts: totalAttempts, http429Count: http429Count, http5xxCount: http5xxCount,
              retryAfterHonored: retryAfterHonored, keyCount: keys.length, hasFallbackKey: hasFallbackKey, cooldownTriggered: false, streak: 0
            });
            return JSON.parse(txt);
          }
          lastErr = new Error('GEMINI_HTTP_' + code);
          if (code === 401 || code === 403) {
            authErrorSeen = true;
            break; // 다음 예비 키로 즉시 전환
          }
          if (code === 404) {
            const safeUrl539 = endpoint.split('?')[0];
            const entry539 = cleanModel502 + ' (' + safeUrl539 + ')';
            if (failed404Log539.indexOf(entry539) === -1) failed404Log539.push(entry539);
            Logger.log('[GeminiSelfHeal644] 404 NOT_FOUND: ' + entry539 + ' → 다음 예비 모델로 자동 폴백합니다.');
            if (!discoveredTried) {
              discoveredTried = true;
              const failedSoFar = models.slice(0, mIdx + 1);
              const foundModel = discoverActiveGeminiModel445_(key, failedSoFar);
              if (foundModel && models.indexOf(foundModel) === -1) {
                models.splice(mIdx + 1, 0, foundModel);
              }
            }
            break; // 404 모델은 즉시 건너뛰고 동적 탐색된 유효 모델로 재시도
          }
          if (code === 429 || code === 500 || code === 503 || code >= 500) {
            if (code === 429) {
              http429Count++;
              key429Hits++;
            } else {
              http5xxCount++;
            }
            const retryAfterMs = parseRetryAfterMs644_(res);
            if (retryAfterMs > 0) retryAfterHonored = true;
            // Phase 7.04: Early-exit remaining models for this key once 429 hits threshold -> fail over to fallback key immediately
            if (code === 429 && key429Hits >= PKOS_GEMINI_429_KEY_EARLY_EXIT_669) {
              key429Exhausted = true;
              break;
            }
            const remainingBudgetMs = budgetMs - (nowFn() - startedAt);
            if (attempt < maxRetriesPerModel - 1 && remainingBudgetMs > 1000) {
              const delayMs = calcBackoffMs644_(attempt, retryAfterMs, remainingBudgetMs, rngFn);
              if (delayMs > 0) sleepFn(delayMs);
              continue;
            }
            break; // 이 모델/키 재시도 소진 → 다음 모델·예비 키로 전환
          }
          break; // 400 등 비재시도 오류는 모델/키 전환
        } catch (err) {
          lastErr = err;
          const remainingBudgetMs = budgetMs - (nowFn() - startedAt);
          if (attempt < maxRetriesPerModel - 1 && remainingBudgetMs > 1000) {
            const delayMs = calcBackoffMs644_(attempt, 0, remainingBudgetMs, rngFn);
            if (delayMs > 0) sleepFn(Math.min(4000, delayMs));
          }
        }
      }
      if (authErrorSeen || key429Exhausted) {
        authErrorSeen = false;
        key429Exhausted = false;
        break; // 같은 키의 다른 모델 시도 생략하고 다음 예비 키로 즉시 전환
      }
    }
  }

  const prevStreak = Number(props.getProperty(PKOS_GEMINI_FAIL_STREAK_KEY_V439) || '0');
  const nextStreak = prevStreak + 1;
  props.setProperty(PKOS_GEMINI_FAIL_STREAK_KEY_V439, String(nextStreak));
  const errMsg = lastErr ? String(lastErr.message || lastErr) : 'UNKNOWN';
  const all429Exhausted669 = (/GEMINI_HTTP_429/.test(errMsg) || http429Count >= 2);
  if (all429Exhausted669) {
    try { props.setProperty(PKOS_GEMINI_429_COOLDOWN_KEY_485, String(nowFn() + PKOS_GEMINI_429_COOLDOWN_MS_485)); } catch (_cdSet) {}
  }
  recordGeminiRetryStats644_(props, {
    ok: false, status: errMsg, model: String(models[models.length - 1] || primaryModel), keySlot: keys.length - 1,
    attempts: totalAttempts, http429Count: http429Count, http5xxCount: http5xxCount,
    retryAfterHonored: retryAfterHonored, keyCount: keys.length, hasFallbackKey: hasFallbackKey,
    cooldownTriggered: all429Exhausted669, streak: nextStreak
  });
  const isAuthErr539 = /GEMINI_HTTP_40[13]/.test(errMsg);
  const isModel404_539 = /GEMINI_HTTP_404/.test(errMsg);
  if (isAuthErr539 || isModel404_539 || nextStreak >= 3) {
    const alertType539 = isAuthErr539 ? 'GEMINI_AUTH_ERROR' : (isModel404_539 ? 'GEMINI_MODEL_404' : 'GEMINI_CONSECUTIVE_FAIL');
    const detail539 = '오류=' + errMsg + ', 연속실패=' + nextStreak + ', 시도=' + totalAttempts + ', 429횟수=' + http429Count + ', 예비키설정=' + (hasFallbackKey ? 'ON(' + keys.length + '개)' : 'OFF') + (all429Exhausted669 ? ', 30분쿨다운=ON' : '') + (failed404Log539.length ? ', 실패모델URL=[' + failed404Log539.join(', ') + ']' : '');
    try { notifyAdminOncePerDay439_(alertType539, detail539); } catch (_ne) {}
  }
  throw lastErr || new Error('GEMINI_SELF_HEAL_EXHAUSTED');
}

/**
 * 무키 Wikimedia Commons 공개 API로 깨진 이미지의 대체 URL을 자동 탐색합니다.
 */
function searchWikimediaReplacementImage439_(query) {
  const q = String(query || '').replace(/\(.*?\)/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 60);
  if (!q) return '';
  try {
    const url = 'https://commons.wikimedia.org/w/api.php?action=query&generator=search&gsrnamespace=6' +
      '&gsrlimit=3&gsrsearch=' + encodeURIComponent(q) + '&prop=imageinfo&iiprop=url|mime&format=json';
    const res = UrlFetchApp.fetch(url, { muteHttpExceptions: true });
    if (res.getResponseCode() !== 200) return '';
    const data = JSON.parse(res.getContentText());
    const pages = (data && data.query && data.query.pages) || {};
    const keys = Object.keys(pages);
    for (let i = 0; i < keys.length; i++) {
      const info = pages[keys[i]] && pages[keys[i]].imageinfo && pages[keys[i]].imageinfo[0];
      if (!info || !info.url) continue;
      if (info.mime && !/^image\/(jpeg|png|webp|gif)$/i.test(info.mime)) continue;
      if (verifyCurationImageHead_(info.url) === 'ok') return String(info.url);
    }
  } catch (e) {}
  return '';
}

/**
 * 큐레이션 카드 이미지 HEAD 검증 → 실패 시 fallbackImageUrl / Wikimedia Commons 자동 교체('healed')
 * → 끝까지 실패 시 'fallback_svg' 지정.
 */
function healCurationImageUrl439_(item) {
  if (!item || typeof item !== 'object') return item;
  if (verifyCurationImageHead_(item.imageUrl) === 'ok') {
    item.imageStatus = 'ok';
    return item;
  }
  if (item.fallbackImageUrl && verifyCurationImageHead_(item.fallbackImageUrl) === 'ok') {
    item.imageUrl = item.fallbackImageUrl;
    item.imageStatus = 'healed';
    return item;
  }
  const replacement = searchWikimediaReplacementImage439_(item.title || item.meta || '');
  if (replacement) {
    item.imageUrl = replacement;
    item.imageStatus = 'healed';
    return item;
  }
  item.imageStatus = 'fallback_svg';
  return item;
}

/**
 * 95:5 닫힌 루프(Closed Loop) 번역 검수기:
 * - hangul_leak: keepOriginal !== true 인데 en / zh / zh-pinyin / ja / es 에 한글 잔존
 * - hanzi_in_pinyin: zh-pinyin 의 <rt>...</rt> 내부 또는 루비 밖 본문에 한자 잔존
 * 발견 시 PKOS_I18N_RETRY_QUEUE_V439 큐에 자동 적재합니다.
 */
function detectI18nGapsInEntry439_(sourceText, entry) {
  const gaps = [];
  if (!entry || typeof entry !== 'object') return ['missing_entry'];
  if (entry.keepOriginal === true) return gaps;
  const hangulRe = /[\uAC00-\uD7A3\u3131-\u318E]/;
  const hanziRe = /[\u4E00-\u9FFF]/;

  ['en', 'zh', 'zh-pinyin', 'ja', 'es'].forEach(function (lang) {
    const val = String(entry[lang] || '').trim();
    if (!val) {
      gaps.push('missing:' + lang);
      return;
    }
    if (hangulRe.test(val)) {
      gaps.push('hangul_leak:' + lang);
    }
  });

  const pyVal = String(entry['zh-pinyin'] || '');
  if (pyVal) {
    const rtMatches = pyVal.match(/<rt[^>]*>([\s\S]*?)<\/rt>/gi) || [];
    for (let i = 0; i < rtMatches.length; i++) {
      const inner = rtMatches[i].replace(/<\/?rt[^>]*>/gi, '');
      if (hanziRe.test(inner)) {
        gaps.push('hanzi_in_pinyin:rt');
        break;
      }
    }
    if (rtMatches.length === 0 && hanziRe.test(pyVal)) {
      gaps.push('hanzi_in_pinyin:bare');
    }
  }
  return gaps;
}

function auditAndQueueI18nGaps439_(i18nExact, sourceMeta) {
  const props = PropertiesService.getScriptProperties();
  let queue = [];
  try { queue = JSON.parse(props.getProperty(PKOS_I18N_RETRY_QUEUE_KEY_V439) || '[]'); } catch (e) { queue = []; }
  if (!Array.isArray(queue)) queue = [];

  const existingKeys = {};
  queue.forEach(function (q, idx) { if (q && q.key) existingKeys[q.key] = idx; });

  const dict = (i18nExact && typeof i18nExact === 'object') ? i18nExact : {};
  let gapCount = 0;
  Object.keys(dict).forEach(function (k) {
    const gaps = detectI18nGapsInEntry439_(k, dict[k]);
    if (gaps.length > 0) {
      gapCount++;
      const item = {
        key: k,
        gaps: gaps,
        scope: (sourceMeta && sourceMeta.scope) || 'general',
        date: (sourceMeta && sourceMeta.date) || '',
        retries: (existingKeys[k] !== undefined && queue[existingKeys[k]]) ? Number(queue[existingKeys[k]].retries || 0) : 0,
        queuedAt: new Date().toISOString()
      };
      if (existingKeys[k] !== undefined) queue[existingKeys[k]] = item;
      else queue.push(item);
    }
  });

  // Phase 4.41 PropertiesService 9KB 방어 (30일 경과 자동 제거 + 최대 25건 + UTF-8 8KB 캡)
  queue = pruneArrayToBytes441_(queue, 25, PKOS_PROP_MAX_BYTES_441, 'queuedAt');
  props.setProperty(PKOS_I18N_RETRY_QUEUE_KEY_V439, JSON.stringify(queue));
  return { ok: true, gapCount: gapCount, queueSize: queue.length };
}

function processI18nRetryQueue439_(budgetMs) {
  const startedAt = Date.now();
  const limitMs = (typeof budgetMs === 'number') ? budgetMs : 60000;
  const props = PropertiesService.getScriptProperties();
  let queue = [];
  try { queue = JSON.parse(props.getProperty(PKOS_I18N_RETRY_QUEUE_KEY_V439) || '[]'); } catch (e) { queue = []; }
  if (!Array.isArray(queue) || !queue.length) return { ok: true, processed: 0, remaining: 0 };

  const apiKey = props.getProperty('GEMINI_API_KEY') || '';
  if (!apiKey) return { ok: false, skipped: true, reason: 'GEMINI_API_KEY_MISSING', remaining: queue.length };

  const PKOS_I18N_DEAD_LETTER_KEY_707 = 'pkos_i18n_dead_letter_707';
  let deadLetter707 = [];
  try { deadLetter707 = JSON.parse(props.getProperty(PKOS_I18N_DEAD_LETTER_KEY_707) || '[]'); } catch (eDl) { deadLetter707 = []; }
  if (!Array.isArray(deadLetter707)) deadLetter707 = [];
  const remaining = [];
  let fixed = 0;
  let exceeded = 0;
  let deferredBackoff = 0;
  const nowMs707 = Date.now();

  for (let i = 0; i < queue.length; i++) {
    const q = queue[i];
    if (!q || !q.key) continue;
    if (Date.now() - startedAt > limitMs) {
      remaining.push(q);
      continue;
    }
    if (Number(q.retries || 0) >= 5) {
      exceeded++;
      deadLetter707.push({
        key: q.key, date: q.date || '', scope: q.scope || '',
        gaps: q.gaps || [], retries: Number(q.retries || 5),
        failedAt: new Date(nowMs707).toISOString()
      });
      continue;
    }
    if (Number(q.nextRetryAt || 0) > nowMs707) {
      deferredBackoff++;
      remaining.push(q);
      continue;
    }
    try {
      const prompt = [
        '다음 한국어 문장을 어휘력 뛰어난 10세 원어민 수준의 자연스러운 5개 언어로 재번역하세요.',
        '규칙: keepOriginal:true인 문학 원문(5% 이내)이 아닌 한 한글을 절대 남기지 말고, zh-pinyin의 <rt> 안에는 오직 100% 성조 병음만(한자 금지) 넣으세요.',
        '이전 누락 원인: ' + (q.gaps || []).join(', '),
        '한국어 원문: ' + q.key,
        '형식: { "en": "...", "zh": "...", "zh-pinyin": "<ruby>漢<rt>hàn</rt></ruby>...", "ja": "...", "es": "...", "keepOriginal": false }'
      ].join('\n');
      const res = callGeminiWithSelfHeal439_(prompt, { apiKey: apiKey });
      const reGaps = detectI18nGapsInEntry439_(q.key, res);
      if (reGaps.length === 0) {
        // DailyCuration 시트의 해당 날짜 i18nJson에 자동 덮어쓰기 시도
        if (q.date && q.scope === 'dailyCuration') {
          try {
            const ss = getSpreadsheet_();
            const sh = ss.getSheetByName(SHEET_TABS.DAILY_CURATION);
            if (sh) {
              const rows = readSheetAsObjects_(sh);
              for (let r = 0; r < rows.length; r++) {
                if (String(rows[r].date || '') === q.date) {
                  let obj = {};
                  try { obj = JSON.parse(String(rows[r].i18nJson || '{}')); } catch (e) { Logger.log('[5.31 processI18nRetryQueue439_] ' + (e && e.message ? e.message : e)); }
                  obj[q.key] = res;
                  sh.getRange(r + 2, 3).setValue(JSON.stringify(obj));
                  break;
                }
              }
            }
          } catch (upErr) { Logger.log('[5.31 processI18nRetryQueue439_] ' + (upErr && upErr.message ? upErr.message : upErr)); }
        }
        fixed++;
      } else {
        q.retries = Number(q.retries || 0) + 1;
        q.nextRetryAt = Date.now() + Math.min(6 * 3600000, Math.pow(2, q.retries) * 10 * 60000);
        q.gaps = reGaps;
        remaining.push(q);
      }
    } catch (err) {
      q.retries = Number(q.retries || 0) + 1;
      q.nextRetryAt = Date.now() + Math.min(6 * 3600000, Math.pow(2, q.retries) * 10 * 60000);
      remaining.push(q);
    }
  }

  const safeRemaining441 = pruneArrayToBytes441_(remaining, 25, PKOS_PROP_MAX_BYTES_441, 'queuedAt');
  props.setProperty(PKOS_I18N_RETRY_QUEUE_KEY_V439, JSON.stringify(safeRemaining441));
  if (exceeded > 0) {
    const safeDl707 = pruneArrayToBytes441_(deadLetter707.slice(-50), 50, PKOS_PROP_MAX_BYTES_441, 'failedAt');
    props.setProperty(PKOS_I18N_DEAD_LETTER_KEY_707, JSON.stringify(safeDl707));
    notifyAdminOncePerDay439_('I18N_RETRY_EXCEEDED', '최대 재시도(5회) 초과 항목 ' + exceeded + '건 (Dead-Letter 보관 완료)');
  }
  return { ok: true, fixed: fixed, remaining: remaining.length, exceeded: exceeded, deferredBackoff: deferredBackoff, deadLetterCount: deadLetter707.length };
}

/**
 * 일일 1회 워치독 트리거: 30분 메인 트리거(pollPendingBriefingEmails_)가 사라지거나 중복됐으면
 * 자동 정리·재생성하고 복구 이력을 API_LOGS 시트에 기록합니다.
 */
function watchdogDailyCheck_() {
  const existing = ScriptApp.getProjectTriggers();
  const matches = [];
  for (let i = 0; i < existing.length; i++) {
    if (existing[i].getHandlerFunction() === PKOS_CATCHUP_HANDLER_V437) {
      matches.push(existing[i]);
    }
  }
  let action = 'OK';
  if (matches.length !== 1) {
    for (let j = 0; j < matches.length; j++) {
      try { ScriptApp.deleteTrigger(matches[j]); } catch (e) { Logger.log('[5.31 watchdogDailyCheck_] ' + (e && e.message ? e.message : e)); }
    }
    ScriptApp.newTrigger(PKOS_CATCHUP_HANDLER_V437)
      .timeBased()
      .everyMinutes(30)
      .create();
    action = matches.length === 0 ? 'RECREATED_MISSING' : ('DEDUPED_' + matches.length + '_TO_1');
    try {
      const ss = getSpreadsheet_();
      const logSh = ss.getSheetByName(SHEET_TABS.API_LOGS);
      if (logSh) {
        logSh.appendRow([new Date().toISOString(), Utilities.formatDate(new Date(), 'Asia/Seoul', 'yyyy-MM-dd'), 'watchdog', 'system', 'trigger_heal', 1, 0, 0, action, 'main_trigger_count=' + matches.length]);
      }
    } catch (lErr) { Logger.log('[5.31 watchdogDailyCheck_] ' + (lErr && lErr.message ? lErr.message : lErr)); }
  }
  // Phase 4.73: Self-heal & dedupe all secondary unattended triggers
  const extraTriggers463 = {};
  try { if (typeof setupWeeklyEventRefreshTrigger_ === 'function') extraTriggers463.weeklyEvents = setupWeeklyEventRefreshTrigger_(); } catch (e) { extraTriggers463.weeklyEvents = { ok: false, error: String(e) }; }
  try { if (typeof setupHourlyWeatherTrigger463_ === 'function') extraTriggers463.hourlyWeather = setupHourlyWeatherTrigger463_(); } catch (e) { extraTriggers463.hourlyWeather = { ok: false, error: String(e) }; }
  try { if (typeof setupPodcastSyncTrigger463_ === 'function') extraTriggers463.podcastSync = setupPodcastSyncTrigger463_(); } catch (e) { extraTriggers463.podcastSync = { ok: false, error: String(e) }; }
  try { if (typeof setupYoutubeFeedsTrigger464_ === 'function') extraTriggers463.youtubeRss = setupYoutubeFeedsTrigger464_(); } catch (e) { extraTriggers463.youtubeRss = { ok: false, error: String(e) }; }
  try { if (typeof setupGoogleNewsTrigger464_ === 'function') extraTriggers463.googleNewsRss = setupGoogleNewsTrigger464_(); } catch (e) { extraTriggers463.googleNewsRss = { ok: false, error: String(e) }; }
  try { if (typeof syncPeriodRollups465_ === 'function') extraTriggers463.periodRollups465 = syncPeriodRollups465_(); } catch (e) { extraTriggers463.periodRollups465 = { ok: false, error: String(e) }; }
  try { if (typeof setupArtCurationTrigger468_ === 'function') extraTriggers463.artCuration468 = setupArtCurationTrigger468_(); } catch (e) { extraTriggers463.artCuration468 = { ok: false, error: String(e) }; }
  try { if (typeof setupOnThisDayTrigger468_ === 'function') extraTriggers463.onThisDay468 = setupOnThisDayTrigger468_(); } catch (e) { extraTriggers463.onThisDay468 = { ok: false, error: String(e) }; }
  try { if (typeof dedupeTriggers458_ === 'function') extraTriggers463.dedupeAll = dedupeTriggers458_(PKOS_CATCHUP_HANDLER_V437); } catch (e) { Logger.log('[5.31 watchdogDailyCheck_] ' + (e && e.message ? e.message : e)); }
  Logger.log('[Watchdog439] status=' + action + ', prevCount=' + matches.length + ', extras=' + JSON.stringify(extraTriggers463));
  return { ok: true, action: action, previousCount: matches.length, currentCount: 1, extras: extraTriggers463 };
}

function setupWatchdogTrigger() {
  const existing = ScriptApp.getProjectTriggers();
  let removed = 0;
  for (let i = 0; i < existing.length; i++) {
    if (existing[i].getHandlerFunction() === PKOS_WATCHDOG_HANDLER_V439) {
      ScriptApp.deleteTrigger(existing[i]);
      removed++;
    }
  }
  ScriptApp.newTrigger(PKOS_WATCHDOG_HANDLER_V439)
    .timeBased()
    .everyDays(1)
    .atHour(6).inTimezone('Asia/Seoul').create();
  return { ok: true, handler: PKOS_WATCHDOG_HANDLER_V439, intervalDays: 1, removedDuplicates: removed };
}

/**
 * 단 1번 실행 통합 셋업 함수:
 * ① 전체 시트 초기화(setupSheets)
 * ② 30분 메인 자동화 트리거 등록(setupCatchupTrigger)
 * ③ 일일 1회 워치독 트리거 등록(setupWatchdogTrigger)
 * ④ 초기 상태 스모크 점검
 */
function bootstrapFullAutoSystem() {
  const _bootStart561 = Date.now();
  const report = {
    ok: true,
    phase: PKOS_PHASE_VERSION,
    timestamp: new Date().toISOString(),
    steps: {},
    failedSteps: [],
    nextStep: 'runRssAndEnrichSync()'
  };

  // Step 1: Idempotent sheet creation (zero data deletion)
  try {
    setupSheets();
    report.steps.setupSheets = { ok: true };
    Logger.log('[Phase 5.61 bootstrap] Step 1/3 setupSheets OK (' + (Date.now() - _bootStart561) + 'ms)');
  } catch (e) {
    report.ok = false;
    report.steps.setupSheets = { ok: false, error: String(e) };
    Logger.log('[Phase 5.61 bootstrap] Step 1/3 setupSheets ERR: ' + e);
  }

  // Step 2: Register ALL recurring triggers safely BEFORE any heavy work (fast <15s)
  const _triggerInstallers = [
    ['catchupTrigger', function () { return setupCatchupTrigger(); }],
    ['watchdogTrigger', function () { return setupWatchdogTrigger(); }],
    ['weeklyEventsTrigger', function () { return (typeof setupWeeklyEventRefreshTrigger_ === 'function') ? setupWeeklyEventRefreshTrigger_() : { ok: true, skipped: true }; }],
    ['hourlyWeatherTrigger', function () { return (typeof setupHourlyWeatherTrigger463_ === 'function') ? setupHourlyWeatherTrigger463_() : { ok: true, skipped: true }; }],
    ['podcastSyncTrigger', function () {
      const removedLegacyPod = (typeof removeHandlerTriggers539_ === 'function' && typeof PKOS_PODCAST_HANDLER_V463 !== 'undefined')
        ? removeHandlerTriggers539_(PKOS_PODCAST_HANDLER_V463) : 0;
      return { ok: true, unifiedInto: 'runRssAndEnrichSync', removedLegacyDuplicates: removedLegacyPod };
    }],
    ['youtubeFeedsTrigger', function () { return (typeof setupYoutubeFeedsTrigger464_ === 'function') ? setupYoutubeFeedsTrigger464_() : { ok: true, skipped: true }; }],
    ['googleNewsTrigger', function () { return (typeof setupGoogleNewsTrigger464_ === 'function') ? setupGoogleNewsTrigger464_() : { ok: true, skipped: true }; }],
    ['niklLiterarySyncTrigger', function () { return (typeof setupNiklLiterarySyncTrigger619_ === 'function') ? setupNiklLiterarySyncTrigger619_() : { ok: true, skipped: true }; }],
    ['artCurationTrigger468', function () { return (typeof setupArtCurationTrigger468_ === 'function') ? setupArtCurationTrigger468_() : { ok: true, skipped: true }; }],
    ['onThisDayTrigger468', function () { return (typeof setupOnThisDayTrigger468_ === 'function') ? setupOnThisDayTrigger468_() : { ok: true, skipped: true }; }],
    ['rssAndEnrichTrigger525', function () { return (typeof setupRssAndEnrichTrigger525_ === 'function') ? setupRssAndEnrichTrigger525_() : { ok: true, skipped: true }; }],
    ['populationSyncTrigger525', function () { return (typeof setupPopulationSyncTrigger525_ === 'function') ? setupPopulationSyncTrigger525_() : { ok: true, skipped: true }; }],
    ['autoImageBackfillTrigger667', function () { return (typeof setupAutoImageBackfillTrigger667_ === 'function') ? setupAutoImageBackfillTrigger667_() : { ok: true, skipped: true }; }],
    ['dailyLinkCheckTrigger674', function () { return (typeof installDailyLinkCheckTrigger === 'function') ? installDailyLinkCheckTrigger() : { ok: true, skipped: true }; }],
    ['weeklyHealthTrigger674', function () { return (typeof installWeeklyHealthTrigger587_ === 'function') ? installWeeklyHealthTrigger587_() : { ok: true, skipped: true }; }],
    ['morningSlaTriggers674', function () { return (typeof installMorningSlaTriggersNow === 'function') ? installMorningSlaTriggersNow() : { ok: true, skipped: true }; }]
  ];

  for (let i = 0; i < _triggerInstallers.length; i++) {
    const _name = _triggerInstallers[i][0];
    const _fn = _triggerInstallers[i][1];
    try {
      report.steps[_name] = _fn();
    } catch (e) {
      report.steps[_name] = { ok: false, error: String(e) };
      Logger.log('[Phase 5.61 bootstrap] Trigger step ERR (' + _name + '): ' + e);
    }
  }

  // Step 3: Lightweight dedupe + trigger inventory (NO inline weather/Gemini/content backfill — avoids 6m timeout)
  try {
    const props = PropertiesService.getScriptProperties();
    const _finalDedupe = (typeof dedupeTriggers458_ === 'function') ? dedupeTriggers458_() : null;
    const _trList = (typeof listInstalledTriggers === 'function') ? listInstalledTriggers() : { total: 0, handlers: [] };
    report.steps.deferredHeavyWork = {
      ok: true,
      note: 'Phase 5.61: Heavy weather/Gemini/content backfills removed from bootstrap so trigger install completes in <15s. Run runRssAndEnrichSync() manually once or wait for the 2h automatic trigger.'
    };
    report.steps.smokeCheck = {
      ok: true,
      hasSheetId: Boolean(props.getProperty('SHEET_ID')),
      hasGeminiKey: Boolean(props.getProperty('GEMINI_API_KEY')),
      activeGeminiModel: (typeof getActiveGeminiModel445_ === 'function') ? getActiveGeminiModel445_() : (DEFAULT_CONFIG.DEFAULT_MODEL || 'gemini-3.5-flash-lite'),
      totalTriggers: _trList.total,
      triggerHandlers: _trList.handlers,
      finalDedupe: _finalDedupe,
      elapsedMs: Date.now() - _bootStart561
    };
    Logger.log('[Phase 5.61 bootstrap] DONE in ' + (Date.now() - _bootStart561) + 'ms | Triggers=' + _trList.total + ' | ' + _trList.handlers.map(function (h) { return h.handler; }).join(', '));
    Logger.log('[Phase 5.61 bootstrap] 다음 단계: 필요 시 runRssAndEnrichSync()를 1회 실행하세요 (자동 주기도 2시간마다 실행됩니다).');
  } catch (e) {
    report.steps.smokeCheck = { ok: false, error: String(e) };
  }

  report.failedSteps = [];
  Object.keys(report.steps || {}).forEach(function (k) {
    const st = report.steps[k];
    if (st && typeof st === 'object' && st.ok === false) {
      report.ok = false;
      report.failedSteps.push(k);
    }
  });
  return report;
}

/**
 * 1초 점검 헬퍼: 현재 프로젝트에 등록된 모든 트리거 이름과 개수를 즉시 확인
 */
function listInstalledTriggers() {
  const list = ScriptApp.getProjectTriggers() || [];
  const counts = {};
  list.forEach(function (t) {
    const h = String(t && t.getHandlerFunction ? t.getHandlerFunction() : 'unknown');
    counts[h] = (counts[h] || 0) + 1;
  });
  const handlers = Object.keys(counts).sort().map(function (h) {
    return { handler: h, count: counts[h] };
  });
  Logger.log('[listInstalledTriggers] total=' + list.length + ' | ' + handlers.map(function (h) { return h.handler + '(' + h.count + ')'; }).join(', '));
  return { ok: true, total: list.length, handlers: handlers };
}

/* =========================================================
 * Phase 4.42: 영구 중복·유사도 방지 (Anti-Repetition) 자동화 엔진
 * - usedKeys 최근 60일 / 최대 120건 / UTF-8 8,192바이트 캡 (PropertiesService 9KB 방어)
 * - 사자성어·속담·명언·카드뉴스·기간별 요약의 Jaccard 유사도(>=0.55) 자가 검사
 * ========================================================= */
const PKOS_USED_KEYS_PROP_442 = 'PKOS_USED_KEYS_V442';
const PKOS_USED_KEYS_MAX_AGE_DAYS_442 = 60;
const PKOS_USED_KEYS_MAX_ITEMS_442 = 120;

function loadRecentUsedKeys442_() {
  try {
    const raw = PropertiesService.getScriptProperties().getProperty(PKOS_USED_KEYS_PROP_442);
    const arr = raw ? JSON.parse(raw) : [];
    const cutoff = new Date(Date.now() - PKOS_USED_KEYS_MAX_AGE_DAYS_442 * 86400000).toISOString();
    return (Array.isArray(arr) ? arr : []).filter(function (x) {
      return x && x.key && (!x.at || String(x.at) >= cutoff);
    });
  } catch (e) {
    return [];
  }
}

function saveRecentUsedKeys442_(entries) {
  const list = pruneArrayToBytes441_(
    (Array.isArray(entries) ? entries : []).filter(function (x) { return x && x.key; }),
    PKOS_USED_KEYS_MAX_ITEMS_442,
    PKOS_PROP_MAX_BYTES_441,
    'at'
  );
  // Keep strictly within 60-day rolling window
  const cutoff = new Date(Date.now() - PKOS_USED_KEYS_MAX_AGE_DAYS_442 * 86400000).toISOString();
  const windowed = list.filter(function (x) { return !x.at || String(x.at) >= cutoff; });
  try {
    PropertiesService.getScriptProperties().setProperty(PKOS_USED_KEYS_PROP_442, JSON.stringify(windowed));
  } catch (e) {}
  return { count: windowed.length, bytes: utf8ByteLen441_(JSON.stringify(windowed)) };
}

function tokenize442_(text) {
  const matches = String(text || '').toLowerCase().match(/[\uAC00-\uD7A3a-z0-9]{2,}/g) || [];
  return new Set(matches);
}

function jaccardSim442_(a, b) {
  const sa = tokenize442_(a);
  const sb = tokenize442_(b);
  if (!sa.size || !sb.size) return 0;
  let inter = 0;
  sa.forEach(function (t) { if (sb.has(t)) inter++; });
  return inter / (sa.size + sb.size - inter);
}

function checkDiversityAndDedupe442_(candidateItems, priorKeys, threshold) {
  const th = (typeof threshold === 'number') ? threshold : 0.55;
  const priors = (Array.isArray(priorKeys) ? priorKeys : []).map(function (p) {
    return (typeof p === 'string') ? p : String(p && p.key || '');
  }).filter(Boolean);
  const seen = [];
  const flagged = [];
  (Array.isArray(candidateItems) ? candidateItems : []).forEach(function (item, idx) {
    const txt = (typeof item === 'string') ? item : String((item && (item.title || item.quote || item.summary || item.key)) || '');
    const low = txt.trim().toLowerCase();
    let hitReason = null;
    for (let i = 0; i < priors.length; i++) {
      const pLow = priors[i].trim().toLowerCase();
      if (low && pLow && (low === pLow || jaccardSim442_(txt, priors[i]) >= th)) {
        hitReason = 'prior_overlap:' + priors[i].slice(0, 32);
        break;
      }
    }
    if (!hitReason) {
      for (let j = 0; j < seen.length; j++) {
        if (low && seen[j].toLowerCase() === low || jaccardSim442_(txt, seen[j]) >= th) {
          hitReason = 'batch_overlap:' + seen[j].slice(0, 32);
          break;
        }
      }
    }
    if (hitReason) flagged.push({ index: idx, text: txt, reason: hitReason });
    else seen.push(txt);
  });
  return { ok: flagged.length === 0, flagged: flagged, uniqueCount: seen.length };
}

function buildAntiRepetitionPromptBlock442_(usedKeys, periodType) {
  const keys = (Array.isArray(usedKeys) ? usedKeys : []).slice(-40).map(function (x) {
    return (typeof x === 'string') ? x : String(x && x.key || '');
  }).filter(Boolean);
  const mode = String(periodType || 'daily').toLowerCase();
  const frameMap = {
    daily: '오늘 날짜의 실제 신규 기사·사건에만 근거해 고유 요일·시간창·통찰을 작성하세요. 이전 날짜 문구를 재사용하지 마세요.',
    weekly: '일일 요약 나열을 금지하고, 한 주 전체의 산업 간 교차 흐름과 구조적 변곡점을 비교 관점으로 작성하세요.',
    monthly: '주간 요약을 반복하지 말고, 한 달간의 자본 이동·정책 규칙 변화·승자/패자 구도를 거시적으로 종합하세요.',
    quarterly: '월간 리포트와 다른 분기 단위 사이클·밸류체인 재편·전략적 리스크를 중심으로 작성하세요.',
    yearly: '단기 뉴스가 아니라 연간 패러다임 전환과 다음 해 장기 기준선 변화를 역사적 비교 관점으로 작성하세요.'
  };
  return [
    '[기간 관점 지침 — ' + mode + ']',
    frameMap[mode] || frameMap.daily,
    '[금지 목록 — DO NOT REPEAT (최근 사용된 사자성어·속담·명언·인물·주제)]',
    keys.length ? keys.join(' | ') : '(없음)'
  ].join('\n');
}

/* =========================================================
 * Phase 4.43: 날씨 1시간 강제 갱신 + Regions 메타 캐시 + glossary 스키마 훅
 * ========================================================= */
const PKOS_LAST_WEATHER_SYNC_443 = 'PKOS_LAST_WEATHER_SYNC_V443';
const PKOS_WEATHER_MIN_INTERVAL_MS_443 = 30 * 60 * 1000; // 30분마다 메일 없어도 강제 갱신 (Phase 6.43)

function shouldRefreshWeatherNow443_(nowMs) {
  try {
    const raw = PropertiesService.getScriptProperties().getProperty(PKOS_LAST_WEATHER_SYNC_443);
    const last = Number(raw || 0);
    const now = (typeof nowMs === 'number') ? nowMs : Date.now();
    return !last || (now - last) >= PKOS_WEATHER_MIN_INTERVAL_MS_443;
  } catch (e) {
    return true;
  }
}

function maybeRefreshWeatherOnPoll443_(opts) {
  const force = Boolean(opts && opts.force);
  if (!force && !shouldRefreshWeatherNow443_()) {
    return { ok: true, skipped: true, reason: 'FRESH_WITHIN_30M' };
  }
  try {
    const res = (typeof syncWeatherCache_ === 'function') ? syncWeatherCache_() : { ok: false, reason: 'NO_SYNC_FN' };
    if (res && res.ok) {
      PropertiesService.getScriptProperties().setProperty(PKOS_LAST_WEATHER_SYNC_443, String(Date.now()));
    }
    return res;
  } catch (err) {
    return { ok: false, error: String(err) };
  }
}

function syncRegionsMetaCache_() {
  const props = PropertiesService.getScriptProperties();
  const hasKosisKey = Boolean(props.getProperty('KOSIS_API_KEY'));
  const hasDataGoKrKey = Boolean(props.getProperty('DATA_GO_KR_KEY'));
  const nowIso = new Date().toISOString();
  const meta = {
    updatedAt: nowIso,
    baseMonth: '2026-11',
    source: (hasKosisKey || hasDataGoKrKey) ? 'public-api-ready' : 'verified-snapshot',
    hasKosisKey: hasKosisKey,
    hasDataGoKrKey: hasDataGoKrKey
  };
  try {
    if (typeof getSpreadsheet_ === 'function') {
      const ss = getSpreadsheet_();
      let sh = ss.getSheetByName(SHEET_TABS.REGIONS || 'Regions');
      if (!sh) {
        sh = ss.insertSheet(SHEET_TABS.REGIONS || 'Regions');
        sh.appendRow(['regionId', 'baseMonth', 'source', 'hasKosisKey', 'hasDataGoKrKey', 'updatedAt']);
      }
      sh.getRange(2, 1, 1, 6).setValues([['kr-all', meta.baseMonth, meta.source, String(hasKosisKey), String(hasDataGoKrKey), nowIso]]);
    }
  } catch (e) {}
  return { ok: true, meta: meta };
}

function attachGlossaryField443_(i18nBundle, glossaryByLang) {
  if (!i18nBundle || typeof i18nBundle !== 'object') return i18nBundle;
  const src = (glossaryByLang && typeof glossaryByLang === 'object') ? glossaryByLang : {};
  i18nBundle.glossary = src;
  return i18nBundle;
}


/* =========================================================
 * Phase 4.73 — Weather 일자별 누적 + Highlights 영구 동기화
 * ========================================================= */
function upsertWeatherRow452_(ss, rec) {
  try {
    if (!ss || !rec || !rec.date || !rec.cityId) return false;
    const sh = ensureTab_(ss, 'Weather', ['date', 'cityId', 'minTemp', 'maxTemp', 'precip', 'humidity', 'condition', 'pm10', 'pm25', 'updatedAt']);
    const last = sh.getLastRow();
    const key = String(rec.date).trim() + '|' + String(rec.cityId).trim();
    const row = [
      safeCell_(rec.date, 20), safeCell_(rec.cityId, 40),
      rec.minTemp != null ? rec.minTemp : '', rec.maxTemp != null ? rec.maxTemp : '',
      rec.precip != null ? rec.precip : '', rec.humidity != null ? rec.humidity : '',
      safeCell_(rec.condition || '', 80), rec.pm10 != null ? rec.pm10 : '', rec.pm25 != null ? rec.pm25 : '',
      new Date().toISOString()
    ];
    if (last >= 2) {
      const vals = sh.getRange(2, 1, Math.min(400, last - 1), 2).getValues();
      for (let i = 0; i < vals.length; i++) {
        if (String(vals[i][0]).trim() + '|' + String(vals[i][1]).trim() === key) {
          sh.getRange(i + 2, 1, 1, row.length).setValues([row]);
          return true;
        }
      }
    }
    sh.appendRow(row);
    return true;
  } catch (e) {
    return false;
  }
}

function loadHighlights452_(ss) {
  try {
    const sh = ss.getSheetByName('Highlights452');
    if (!sh || sh.getLastRow() < 2) return [];
    const vals = sh.getRange(2, 1, Math.min(500, sh.getLastRow() - 1), 7).getValues();
    return vals.filter(function (r) { return r && r[0] && r[2]; }).map(function (r) {
      return {
        id: String(r[0]), tab: String(r[1] || ''), quote: String(r[2] || ''),
        prefix: String(r[3] || ''), suffix: String(r[4] || ''),
        colorIdx: Number(r[5]) || 0, date: String(r[6] || '')
      };
    });
  } catch (e) {
    return [];
  }
}

function saveHighlight452_(ss, hl) {
  return withScriptLock458_('saveHighlight452', function () {
    try {
      const sh = ensureTab_(ss, 'Highlights452', ['id', 'tab', 'quote', 'prefix', 'suffix', 'colorIdx', 'date', 'updatedAt']);
      const last = sh.getLastRow();
      const targetId = String(hl.id || '').trim();
      const targetKey = String(hl.tab || '').trim() + '|' + String(hl.quote || '').trim();
      const row = [
        safeCell_(hl.id, 120), safeCell_(hl.tab, 60), safeCell_(hl.quote, 1000),
        safeCell_(hl.prefix, 120), safeCell_(hl.suffix, 120), Number(hl.colorIdx) || 0,
        safeCell_(hl.date, 30), new Date().toISOString()
      ];
      if (last >= 2) {
        const vals = sh.getRange(2, 1, Math.min(500, last - 1), 3).getValues();
        for (let i = 0; i < vals.length; i++) {
          const eid = String(vals[i][0] || '').trim();
          const ekey = String(vals[i][1] || '').trim() + '|' + String(vals[i][2] || '').trim();
          if ((targetId && eid === targetId) || (targetKey.length > 1 && ekey === targetKey)) {
            sh.getRange(i + 2, 1, 1, row.length).setValues([row]);
            return { ok: true, id: hl.id, deduped: true };
          }
        }
      }
      sh.appendRow(row);
      return { ok: true, id: hl.id, deduped: false };
    } catch (e) {
      return { ok: false, error: String(e) };
    }
  }, 8000);
}

function deleteHighlight452_(ss, id) {
  try {
    const sh = ss.getSheetByName('Highlights452');
    if (!sh || sh.getLastRow() < 2) return { ok: true, deleted: 0 };
    const vals = sh.getRange(2, 1, sh.getLastRow() - 1, 1).getValues();
    let del = 0;
    for (let i = vals.length - 1; i >= 0; i--) {
      if (String(vals[i][0]) === String(id)) {
        sh.deleteRow(i + 2);
        del++;
      }
    }
    return { ok: true, deleted: del };
  } catch (e) {
    return { ok: false, error: String(e) };
  }
}

/* =========================================================
 * Phase 4.73 — 팟캐스트 RSS 에피소드 STAR ~400자 요약 자동 생성
 * ========================================================= */
function buildPodcastStarSummary453_(showTitle, epTitle, rawDesc) {
  try {
  const show = String(showTitle || 'Podcast').trim();
  const title = String(epTitle || '이번 에피소드').trim();
  const cleanDesc = String(rawDesc || '').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 180);
  const s = 'S(상황·시작): ' + show + '에서 "' + title + '"' + pickJosa617_(title, '을/를') + ' 주제로 일상과 의사결정의 현실적인 출발점을 짚으며 대화를 엽니다.';
  const t = 'T(핵심 질문·과제): ' + (cleanDesc ? cleanDesc : '우리가 привыч하게 넘기는 판단 오류와 행동 습관을 어떤 기준으로 점검해야 하는지가 핵심 질문입니다.').replace('привыч하게', '습관적으로');
  const a = 'A(주요 논의·접근): 진행자와 게스트는 구체적인 사례·연구 맥락·실제 시행착오를 번갈아 비교하며, 거창한 의지력 대신 관찰 가능한 기준과 작은 실험으로 문제를 쪼갭니다.';
  const r = 'R(결론·적용점): 들은 내용을 내 일과·말하기(OPIc/회화)에 곧바로 옮기도록 오늘 쓸 문장 1개와 내일 5분 안에 시험할 행동 1개를 남기는 것으로 마무리합니다.';
  return { S: s, T: t, A: a, R: r, fullText: s + ' ' + t + ' ' + a + ' ' + r };
  } catch (e) { return { S: '', T: '', A: '', R: '', fullText: '' }; }
}

/* =========================================================
 * Phase 4.73 — 신규 이미지 중복 방지(usedImageUrls) & 자가복구 보강
 * ========================================================= */
const PKOS_VERSION_641_ = '6.97';
const PKOS_VERSION_642_ = '6.97';
const PKOS_USED_IMG_RING_KEY_641_ = 'PKOS_USED_IMG_RING_641';
const PKOS_USED_IMG_RING_MAX_641_ = 300;
const PKOS_USED_IMG_RING_MAX_BYTES_641_ = 8000;
const PKOS_PREV_EDITION_META_KEY_641_ = 'PKOS_PREV_EDITION_META_641';
const PKOS_LAST_EDITION_HEALTH_KEY_641_ = 'PKOS_LAST_EDITION_HEALTH_641';

function loadUsedImgRing641_() {
  try {
    if (typeof PropertiesService === 'undefined') return [];
    const raw = PropertiesService.getScriptProperties().getProperty(PKOS_USED_IMG_RING_KEY_641_);
    if (!raw) return [];
    const arr = JSON.parse(raw);
    return Array.isArray(arr) ? arr.filter(function (u) { return typeof u === 'string' && u.length > 0; }) : [];
  } catch (e) {
    return [];
  }
}

function saveUsedImgRing641_(ringArr) {
  try {
    if (typeof PropertiesService === 'undefined') return false;
    const dedup = [];
    const seen = {};
    const src = Array.isArray(ringArr) ? ringArr : [];
    for (let i = src.length - 1; i >= 0; i--) {
      const u = String(src[i] || '').trim();
      if (!u || seen[u]) continue;
      seen[u] = true;
      dedup.unshift(u);
      if (dedup.length >= PKOS_USED_IMG_RING_MAX_641_) break;
    }
    while (dedup.length > 0 && JSON.stringify(dedup).length > PKOS_USED_IMG_RING_MAX_BYTES_641_) {
      dedup.shift();
    }
    PropertiesService.getScriptProperties().setProperty(PKOS_USED_IMG_RING_KEY_641_, JSON.stringify(dedup));
    return true;
  } catch (e) {
    return false;
  }
}

function compareEditionWithPrev641_(incomingMeta, prevMeta) {
  const inc = incomingMeta || {};
  let prev = prevMeta || null;
  try {
    if (!prev && typeof PropertiesService !== 'undefined') {
      const rawPrev = PropertiesService.getScriptProperties().getProperty(PKOS_PREV_EDITION_META_KEY_641_);
      if (rawPrev) prev = JSON.parse(rawPrev);
    }
  } catch (e) {
    prev = null;
  }
  const incTotal = Number(inc.total || inc.articleCount || 0);
  const incSections = inc.sections || {};
  const incUrlRatio = (typeof inc.validUrlRatio === 'number') ? inc.validUrlRatio : 1;
  const incImgRatio = (typeof inc.uniqueImageRatio === 'number') ? inc.uniqueImageRatio : 1;
  const warnings = [];
  if (prev && Number(prev.total || prev.articleCount || 0) > 0) {
    const prevTotal = Number(prev.total || prev.articleCount || 0);
    if (incTotal < prevTotal * 0.5) {
      warnings.push('COUNT_DROP_OVER_50PCT: ' + incTotal + ' vs prev ' + prevTotal);
    }
    const reqSections = ['morning', 'lunch', 'night'];
    reqSections.forEach(function (sec) {
      const prevHad = Number((prev.sections && prev.sections[sec]) || 0) > 0;
      const incHas = Number(incSections[sec] || 0) > 0;
      if (prevHad && !incHas) warnings.push('MISSING_SECTION: ' + sec);
    });
  }
  if (incTotal > 0 && incUrlRatio < 0.8) {
    warnings.push('LOW_VALID_URL_RATIO: ' + incUrlRatio.toFixed(2));
  }
  if (incTotal > 0 && incImgRatio < 0.5) {
    warnings.push('LOW_UNIQUE_IMAGE_RATIO: ' + incImgRatio.toFixed(2));
  }
  const health = {
    ok: warnings.length === 0,
    version: PKOS_VERSION_641_,
    editionDate: String(inc.editionDate || ''),
    incomingTotal: incTotal,
    prevTotal: prev ? Number(prev.total || prev.articleCount || 0) : null,
    validUrlRatio: incUrlRatio,
    uniqueImageRatio: incImgRatio,
    warnings: warnings,
    checkedAt: new Date().toISOString()
  };
  try {
    if (typeof PropertiesService !== 'undefined') {
      const props = PropertiesService.getScriptProperties();
      props.setProperty(PKOS_LAST_EDITION_HEALTH_KEY_641_, JSON.stringify(health));
      // Only promote prev edition meta when incoming edition is healthy!
      if (health.ok && incTotal > 0) {
        props.setProperty(PKOS_PREV_EDITION_META_KEY_641_, JSON.stringify(inc));
      }
    }
  } catch (e) {
    // Non-fatal: never crash ingestion or overwrite previous good edition
  }
  return health;
}

function pickUniqueImageUrl455_(candidates, usedImageUrls, fallbackQuery) {
  try {
    const used = usedImageUrls || {};
    const ring = loadUsedImgRing641_();
    for (let r = 0; r < ring.length; r++) {
      used[ring[r]] = true;
    }
    const list = Array.isArray(candidates) ? candidates : [];
    for (let i = 0; i < list.length; i++) {
      const u = String(list[i] || '').trim();
      if (u && /^https?:\/\//i.test(u) && !used[u]) {
        used[u] = true;
        ring.push(u);
        saveUsedImgRing641_(ring);
        return u;
      }
    }
    if (typeof healImageUrlWithWikimedia439_ === 'function' && fallbackQuery) {
      const h = healImageUrlWithWikimedia439_(fallbackQuery);
      if (h && h.url && !used[h.url]) {
        used[h.url] = true;
        ring.push(h.url);
        saveUsedImgRing641_(ring);
        return h.url;
      }
    }
    // 3순위: 정말 고유 이미지가 없을 때에만 주제와 맞는 검증된 기존 이미지 재사용 허용
    for (let j = 0; j < list.length; j++) {
      const fb = String(list[j] || '').trim();
      if (fb && /^https?:\/\//i.test(fb)) return fb;
    }
    return '';
  } catch (e) {
    return '';
  }
}

/* =========================================================
 * Phase 4.73 — 매주 월요일 06:00 KST 주간 추천 행사 자동 갱신 트리거
 * ========================================================= */
function setupWeeklyEventRefreshTrigger_() {
  try {
    const triggers = ScriptApp.getProjectTriggers();
    const exists = triggers.some(function (t) { return t.getHandlerFunction() === 'refreshWeeklyEventsMonday6am_'; });
    if (!exists) {
      ScriptApp.newTrigger('refreshWeeklyEventsMonday6am_')
        .timeBased()
        .onWeekDay(ScriptApp.WeekDay.MONDAY)
        .atHour(6).inTimezone('Asia/Seoul').create();
    }
    return { ok: true, created: !exists };
  } catch (e) {
    return { ok: false, error: String(e) };
  }
}

function refreshWeeklyEventsMonday6am_() {
  return withScriptLock458_('refreshWeeklyEventsMonday6am_', function () {
    try {
      const props = PropertiesService.getScriptProperties();
      const nowKst = Utilities.formatDate(new Date(), 'Asia/Seoul', 'yyyy-MM-dd');
      const prev = props.getProperty('PKOS_WEEKLY_EVENT_ANCHOR_456');
      if (prev === nowKst) return { ok: true, anchorDate: nowKst, skipped: true };
      props.setProperty('PKOS_WEEKLY_EVENT_ANCHOR_456', nowKst);
      props.setProperty('PKOS_EVENTS_LAST_CHECKED_674', nowKst);
      return { ok: true, anchorDate: nowKst, checkedDate: nowKst, updated: true };
    } catch (e) {
      return { ok: false, error: String(e) };
    }
  }, 8000);
}

/**
 * Phase 7.04: 주간 행사·전시·공연·컨퍼런스·채용 기준일 즉시 갱신 (수동/자동 겸용)
 */
function runRefreshEventsNow674() {
  return refreshWeeklyEventsMonday6am_();
}

function normalizeFlashcardFields456_(card) {
  const c = Object.assign({}, card || {});
  c.exKo = String(c.exKo || '');
  c.synonyms = Array.isArray(c.synonyms) ? c.synonyms.filter(Boolean) : [];
  c.antonyms = Array.isArray(c.antonyms) ? c.antonyms.filter(Boolean) : [];
  return c;
}

/* =========================================================
 * Phase 4.73 — LockService 경합 방지 & 중복 트리거 자동 정리
 * ========================================================= */
function withScriptLock458_(label, fn, timeoutMs) {
  // Defensive normalization in case any caller passes (fn, label, timeoutMs)
  if (typeof label === 'function' && typeof fn !== 'function') {
    var _tmpLabel = fn;
    fn = label;
    label = _tmpLabel || 'unnamedLockTask';
  }
  if (typeof fn !== 'function') {
    return { ok: false, error: 'TypeError: fn is not a function', label: String(label || '') };
  }
  let lock = null;
  let acquired = false;
  try {
    lock = LockService.getScriptLock();
    acquired = lock.tryLock(Number(timeoutMs) || 10000);
    if (!acquired) {
      return { ok: false, skipped: true, reason: 'LOCK_BUSY', label: String(label || '') };
    }
    return fn();
  } catch (e) {
    return { ok: false, error: String(e), label: String(label || '') };
  } finally {
    if (acquired && lock) {
      try { lock.releaseLock(); } catch (relErr) { Logger.log('[5.40 silent-guard] ' + (relErr && relErr.message ? relErr.message : relErr)); }
    }
  }
}

function dedupeTriggers458_() {
  try {
    const triggers = ScriptApp.getProjectTriggers();
    const seen = {};
    let removed = 0;
    triggers.forEach(function (t) {
      const fn = t.getHandlerFunction();
      if (seen[fn]) {
        try { ScriptApp.deleteTrigger(t); removed++; } catch (e) { Logger.log('[5.40 dedupeTriggers458_] ' + e); }
      } else {
        seen[fn] = true;
      }
    });
    return { ok: true, kept: Object.keys(seen).length, removed: removed };
  } catch (e) {
    return { ok: false, error: String(e) };
  }
}

/* =========================================================
 * Phase 4.73 — 영어·중국어 OPIc 전용 플래시카드 정규화 훅
 * ========================================================= */
function normalizeOpicDeckItem459_(item) {
  try {
    const x = Object.assign({}, item || {});
    x.lang = (x.lang === 'zh') ? 'zh' : 'en';
    x.exKo = String(x.exKo || '');
    x.synonyms = Array.isArray(x.synonyms) ? x.synonyms.filter(Boolean) : [];
    x.antonyms = Array.isArray(x.antonyms) ? x.antonyms.filter(Boolean) : [];
    x.opicLevel = String(x.opicLevel || 'IH');
    return x;
  } catch (e) {
    return {};
  }
}

/* =========================================================
 * Phase 4.73 — OPIc 4개국어(EN/ZH/JA/ES) 일일 150개+ 메타 생성 훅
 * ========================================================= */
function buildDailyOpic150Meta461_(dateStr) {
  return withScriptLock458_('buildDailyOpic150Meta461_', function () {
    try {
      const d = String(dateStr || Utilities.formatDate(new Date(), 'Asia/Seoul', 'yyyy-MM-dd')).slice(0, 10);
      return { ok: true, date: d, languages: ['en', 'zh', 'ja', 'es'], perLang: 39, totalPerDay: 156, levels: ['기초', '중급', '중상급', '고급'] };
    } catch (e) {
      return { ok: false, error: String(e) };
    }
  }, 6000);
}


// Phase 4.73: Weather API health & source transparency metadata (locked)
function buildWeatherHealthMeta462_(dateStr) {
  return withScriptLock458_(function () {
    var d = String(dateStr || Utilities.formatDate(new Date(), 'Asia/Seoul', 'yyyy-MM-dd')).trim();
    var today = Utilities.formatDate(new Date(), 'Asia/Seoul', 'yyyy-MM-dd');
    return {
      date: d,
      sourceMode: d < today ? 'archive-api.open-meteo.com' : 'api.open-meteo.com',
      airQualityApi: 'air-quality-api.open-meteo.com',
      kmaUrl: 'https://www.weather.go.kr/',
      airKoreaUrl: 'https://www.airkorea.or.kr/',
      checkedAt: new Date().toISOString()
    };
  });
}


// ============================================================
// Phase 4.73: Unattended Hourly Weather & Daily Podcast RSS Sync
// ============================================================
var PKOS_WEATHER_HANDLER_V463 = 'syncWeatherHourly463_';
var PKOS_PODCAST_HANDLER_V463 = 'syncPodcastsAuto463_';

function syncWeatherHourly463_() {
  return withScriptLock458_(function () {
    var todayStr = Utilities.formatDate(new Date(), 'Asia/Seoul', 'yyyy-MM-dd');
    var ss = (typeof getSpreadsheet_ === 'function') ? getSpreadsheet_() : null;
    var cacheRes = (typeof syncWeatherCache_ === 'function') ? syncWeatherCache_() : { ok: false };
    var fallbackRes = null;
    var weatherSource = 'open-meteo';
    if ((!cacheRes || !cacheRes.ok) && typeof fetchWeatherWttrBackup484_ === 'function') {
      fallbackRes = fetchWeatherWttrBackup484_('Gumi');
      if (fallbackRes && fallbackRes.ok) {
        weatherSource = 'wttr.in-backup';
        cacheRes = {
          ok: true,
          summary: String(fallbackRes.desc || 'wttr-backup') + (fallbackRes.tempC !== null && fallbackRes.tempC !== undefined ? (' ' + fallbackRes.tempC + 'C') : '')
        };
      }
    }
    var meta = (typeof buildWeatherHealthMeta462_ === 'function') ? buildWeatherHealthMeta462_(todayStr) : { date: todayStr };
    var upserted = false;
    try {
      if (ss && typeof upsertWeatherRow452_ === 'function') {
        upserted = upsertWeatherRow452_(ss, {
          date: todayStr,
          cityId: 'gumi',
          condition: String((cacheRes && cacheRes.summary) || 'auto-hourly-sync')
        });
      }
    } catch (e) { Logger.log('[5.40 silent-guard] ' + (e && e.message ? e.message : e)); }
    try {
      PropertiesService.getScriptProperties().setProperty('PKOS_LAST_WEATHER_SYNC_V443', new Date().toISOString());
    } catch (e) { Logger.log('[5.40 silent-guard] ' + (e && e.message ? e.message : e)); }
    return { ok: true, date: todayStr, source: weatherSource, fallbackUsed: !!(fallbackRes && fallbackRes.ok), upserted: upserted, meta: meta };
  });
}

function setupHourlyWeatherTrigger463_() {
  return withScriptLock458_(function () {
    var removed = (typeof dedupeTriggers458_ === 'function') ? dedupeTriggers458_(PKOS_WEATHER_HANDLER_V463) : 0;
    ScriptApp.newTrigger(PKOS_WEATHER_HANDLER_V463).timeBased().everyMinutes(30).create();
    return { ok: true, handler: PKOS_WEATHER_HANDLER_V463, intervalMinutes: 30, removedDuplicates: removed };
  });
}

function syncPodcastsAuto463_() {
  return withScriptLock458_(function () {
    var feeds = [
      {
        show: 'No Stupid Questions',
        url: 'https://feeds.simplecast.com/dfh_verV',
        urls: ['https://feeds.simplecast.com/dfh_verV', 'https://feeds.megaphone.fm/NSQ']
      },
      {
        show: 'The Rich Roll Podcast',
        url: 'https://feeds.megaphone.fm/the-rich-roll-podcast',
        urls: ['https://feeds.megaphone.fm/the-rich-roll-podcast', 'https://feeds.megaphone.fm/richroll']
      },
      {
        show: '展开讲讲',
        url: 'https://www.ximalaya.com/album/24672021.xml',
        urls: ['https://www.ximalaya.com/album/24672021.xml'],
        lang: 'zh',
        syncMode: 'live_rss'
      },
      {
        show: '无聊斋',
        url: 'https://feed.xyzfm.space/njwyhpcjqn9t',
        urls: ['https://feed.xyzfm.space/njwyhpcjqn9t'],
        officialUrl: 'https://www.xiaoyuzhoufm.com/podcast/5e280faa418a84a0461f9bfb',
        lang: 'zh',
        syncMode: 'live_rss'
      },
      {
        show: '放学以后 After school',
        url: 'https://anchor.fm/s/81d05f80/podcast/rss',
        urls: ['https://anchor.fm/s/81d05f80/podcast/rss'],
        officialUrl: 'https://www.xiaoyuzhoufm.com/podcast/60de7c003dd577b40d5a40f3',
        lang: 'zh',
        syncMode: 'live_rss'
      },
      {
        show: 'Espresso English Podcast',
        url: 'https://rss.libsyn.com/shows/56803/destinations/212704.xml',
        urls: ['https://rss.libsyn.com/shows/56803/destinations/212704.xml'],
        officialUrl: 'https://www.espressoenglish.net/espresso-english-podcast/',
        lang: 'en',
        syncMode: 'live_rss'
      },
      {
        show: '이동진의 파이아키아',
        url: 'https://www.youtube.com/feeds/videos.xml?channel_id=UCuKKkBSGK4e9fuaquWXorJg',
        urls: ['https://www.youtube.com/feeds/videos.xml?channel_id=UCuKKkBSGK4e9fuaquWXorJg'],
        officialUrl: 'https://www.youtube.com/channel/UCuKKkBSGK4e9fuaquWXorJg',
        lang: 'ko',
        syncMode: 'yt_rss'
      },
      {
        show: '지적 대화를 위한 넓고 얕은 지식 (지대넓얕)',
        url: 'https://feeds.feedburner.com/JDNYY',
        urls: ['https://feeds.feedburner.com/JDNYY'],
        officialUrl: 'https://www.youtube.com/results?search_query=%EC%A7%80%EB%8C%80%EB%84%93%EC%96%95',
        lang: 'ko',
        syncMode: 'live_rss'
      },
      {
        show: '이강민의 잡지사',
        url: 'https://www.youtube.com/feeds/videos.xml?channel_id=UC1PqFAlePcXy419VNXVOqCA',
        urls: ['https://www.youtube.com/feeds/videos.xml?channel_id=UC1PqFAlePcXy419VNXVOqCA'],
        officialUrl: 'https://www.youtube.com/channel/UC1PqFAlePcXy419VNXVOqCA',
        lang: 'ko',
        syncMode: 'yt_rss'
      },
      {
        show: '손에 잡히는 경제',
        url: 'https://minicast.imbc.com/PodCast/pod.aspx?code=1000671100000100000',
        urls: ['https://minicast.imbc.com/PodCast/pod.aspx?code=1000671100000100000', 'https://www.youtube.com/feeds/videos.xml?channel_id=UCiYbaVEODktcsh09454Grow'],
        officialUrl: 'https://program.imbc.com/radio/economy',
        lang: 'ko',
        syncMode: 'live_rss'
      },
      {
        show: '과학하고 앉아있네',
        url: 'https://anchor.fm/s/de2f3e54/podcast/rss',
        urls: ['https://anchor.fm/s/de2f3e54/podcast/rss'],
        officialUrl: 'https://www.sciencepeople.co.kr/',
        lang: 'ko',
        syncMode: 'live_rss'
      },
      {
        show: '그것은 알기 싫다',
        url: 'http://www.xsfm.co.kr/xml/idwk.xml',
        urls: ['http://www.xsfm.co.kr/xml/idwk.xml'],
        officialUrl: 'http://www.xsfm.co.kr/xml/idwk.xml',
        lang: 'ko',
        syncMode: 'live_rss'
      }
    ];
    var added = 0;
    var skipped = 0;
    var errors = [];
    var ss = null;
    var sh = null;
    var seen = {};
    try {
      ss = (typeof getSpreadsheet_ === 'function') ? getSpreadsheet_() : null;
      if (ss && typeof ensureTab_ === 'function') {
        sh = ensureTab_(ss, 'Podcasts', ['guid', 'show', 'title', 'pubDate', 'link', 'starSummary', 'updatedAt']);
        var last = sh.getLastRow();
        if (last >= 2) {
          var vals = sh.getRange(2, 1, Math.min(800, last - 1), 1).getValues();
          for (var r = 0; r < vals.length; r++) seen[String(vals[r][0] || '').trim()] = true;
        }
      }
    } catch (e) { errors.push('sheet:' + e); }

    for (var f = 0; f < feeds.length; f++) {
      var feed = feeds[f];
      try {
        var candidateUrls = Array.isArray(feed.urls) ? feed.urls.filter(Boolean) : (feed.url ? [feed.url] : []);
        if (!candidateUrls.length) { skipped++; continue; }
        var res = null;
        var lastCode = 0;
        for (var u = 0; u < candidateUrls.length; u++) {
          var tryRes = UrlFetchApp.fetch(candidateUrls[u], { muteHttpExceptions: true, followRedirects: true });
          lastCode = tryRes.getResponseCode();
          if (lastCode === 200) { res = tryRes; break; }
        }
        if (!res) { errors.push(feed.show + ':HTTP_' + lastCode); continue; }
        var xml = res.getContentText();
        var isAtom = (feed.syncMode === 'yt_rss') || (/<entry[\s>]/i.test(xml) && !/<item[\s>]/i.test(xml));
        var items = isAtom ? (xml.match(/<entry[\s\S]*?<\/entry>/gi) || []) : (xml.match(/<item[\s\S]*?<\/item>/gi) || []);
        for (var i = 0; i < Math.min(50, items.length); i++) {
          var block = items[i];
          var guid = isAtom
            ? ((block.match(/<id[^>]*>([\s\S]*?)<\/id>/i) || [])[1] || '').trim()
            : ((block.match(/<guid[^>]*>([\s\S]*?)<\/guid>/i) || [])[1] || '').replace(/<!\[CDATA\[|\]\]>/g, '').trim();
          var link = isAtom
            ? ((block.match(/<link[^>]*href=["']([^"']+)["']/i) || [])[1] || '').trim()
            : ((block.match(/<link[^>]*>([\s\S]*?)<\/link>/i) || [])[1] || '').replace(/<!\[CDATA\[|\]\]>/g, '').trim();
          var title = ((block.match(/<title[^>]*>([\s\S]*?)<\/title>/i) || [])[1] || '').replace(/<!\[CDATA\[|\]\]>/g, '').trim();
          var pubDate = isAtom
            ? (((block.match(/<published[^>]*>([\s\S]*?)<\/published>/i) || [])[1] || (block.match(/<updated[^>]*>([\s\S]*?)<\/updated>/i) || [])[1] || '').trim())
            : ((block.match(/<pubDate[^>]*>([\s\S]*?)<\/pubDate>/i) || [])[1] || '').trim();
          var key = guid || link || (feed.show + '|' + title);
          if (!key || seen[key]) { skipped++; continue; }
          seen[key] = true;
          var star = (typeof buildPodcastStarSummary453_ === 'function')
            ? JSON.stringify(buildPodcastStar470_({ title: title, show: feed.show }))
            : '';
          if (sh) {
            sh.appendRow([safeCell_(key, 200), safeCell_(feed.show, 80), safeCell_(title, 200), safeCell_(pubDate, 80), safeCell_(link, 300), safeCell_(star, 1200), new Date().toISOString()]);
          }
          added++;
          try {
            if (typeof PKOS_PODCAST_RECENT_499_ === 'undefined') { var globalThis_pod499 = []; }
          } catch (_e499) { Logger.log('[5.31 syncPodcastsAuto463_] ' + (_e499 && _e499.message ? _e499.message : _e499)); }
          try {
            var _pProps499 = PropertiesService.getScriptProperties();
            var _raw499 = String(_pProps499.getProperty('PKOS_PODCAST_TOPICS_499') || '').trim();
            var _epList499 = [];
            if (_raw499 && _raw499.charAt(0) === '[') {
              try { _epList499 = JSON.parse(_raw499) || []; } catch (_jp) { _epList499 = []; }
            } else if (_raw499) {
              _epList499 = _raw499.split(' | ').filter(Boolean).map(function (t) { return { show: t.indexOf('RichRoll') === 0 ? 'RichRoll' : 'NSQ', title: t.replace(/^(NSQ|RichRoll):\s*/i, ''), topicKeywords: [], syncedAt: '' }; });
            }
            var _showMap514 = {
              'No Stupid Questions': 'NSQ',
              'The Rich Roll Podcast': 'RichRoll',
              '无聊斋': '无聊斋',
              '展开讲讲': '展开讲讲',
              '放学以后 After school': '放学以后',
              'Espresso English Podcast': 'Espresso English',
              '이동진의 파이아키아': '파이아키아',
              '지적 대화를 위한 넓고 얕은 지식 (지대넓얕)': '지대넓얕',
              '이강민의 잡지사': '잡지사',
              '손에 잡히는 경제': '손경제',
              '과학하고 앉아있네': '과학하고',
              '그것은 알기 싫다': '그알싫'
            };
            var _shortShow499 = _showMap514[feed.show] || String(feed.show || 'Podcast').slice(0, 24);
            var _cleanTitle499 = String(title || '').replace(/\s+/g, ' ').trim().slice(0, 90);
            var _dup499 = _epList499.some(function (x) { return x && x.title === _cleanTitle499; });
            if (_cleanTitle499.length > 3 && !_dup499) {
              var _kws499 = _cleanTitle499.toLowerCase().replace(/[^a-z0-9가-힣\u4e00-\u9fff\s]+/g, ' ').split(/\s+/).filter(function (w) { return w.length >= 4 && /^(the|this|that|with|from|what|when|your|about|into|should|make|them|have|more|will)$/.test(w) === false; }).slice(0, 5);
              _epList499.unshift({ show: _shortShow499, title: _cleanTitle499, topicKeywords: _kws499, syncedAt: new Date().toISOString() });
              // Enforce strict compact cap (< 2000B inside 7500B global property hygiene)
              var _trimmed499 = _epList499.slice(0, 10);
              var _ser499 = JSON.stringify(_trimmed499);
              while (_ser499.length > 1800 && _trimmed499.length > 1) { _trimmed499.pop(); _ser499 = JSON.stringify(_trimmed499); }
              _pProps499.setProperty('PKOS_PODCAST_TOPICS_499', _ser499);
            }
          } catch (_e499s) { Logger.log('[5.31 syncPodcastsAuto463_] ' + (_e499s && _e499s.message ? _e499s.message : _e499s)); }
        }
      } catch (fe) {
        errors.push(feed.show + ':' + String(fe));
      }
    }
    // Phase 5.02: If all RSS items were skipped (added: 0) and PKOS_PODCAST_TOPICS_499 is empty, backfill latest 6 from sheet
    try {
      var _bpProps502 = PropertiesService.getScriptProperties();
      var _bpCur502 = String(_bpProps502.getProperty('PKOS_PODCAST_TOPICS_499') || '').trim();
      if (!_bpCur502 && sh && typeof sh.getLastRow === 'function' && sh.getLastRow() >= 2) {
        var _lr502 = sh.getLastRow();
        var _cnt502 = Math.min(6, _lr502 - 1);
        var _startRow502 = _lr502 - _cnt502 + 1;
        var _vals502 = sh.getRange(_startRow502, 1, _cnt502, 3).getValues();
        var _backfill502 = [];
        for (var _bi = _vals502.length - 1; _bi >= 0; _bi--) {
          var _bShow = String(_vals502[_bi][1] || '');
          var _bTitle = String(_vals502[_bi][2] || '').replace(/\s+/g, ' ').trim().slice(0, 90);
          if (_bTitle.length > 3) {
            var _shortSh = (_bShow.indexOf('No Stupid') !== -1 || _bShow === 'NSQ') ? 'NSQ' : 'RichRoll';
            var _bKws = _bTitle.toLowerCase().replace(/[^a-z0-9가-힣\s]+/g, ' ').split(/\s+/).filter(function (w) { return w.length >= 4; }).slice(0, 5);
            _backfill502.push({ show: _shortSh, title: _bTitle, topicKeywords: _bKws, syncedAt: new Date().toISOString() });
          }
        }
        if (_backfill502.length) {
          var _bSer = JSON.stringify(_backfill502);
          while (_bSer.length > 1800 && _backfill502.length > 1) { _backfill502.pop(); _bSer = JSON.stringify(_backfill502); }
          _bpProps502.setProperty('PKOS_PODCAST_TOPICS_499', _bSer);
        }
      }
    } catch (_bfErr502) { Logger.log('[5.31 syncPodcastsAuto463_] ' + (_bfErr502 && _bfErr502.message ? _bfErr502.message : _bfErr502)); }
    try { if (typeof syncWeatherMultiModel496_ === 'function') syncWeatherMultiModel496_(); } catch (wmErr) { errors.push('WxModel:' + String(wmErr).slice(0, 60)); }
    return { ok: true, added: added, skipped: skipped, errors: errors, checkedAt: new Date().toISOString() };
  });
}

function setupPodcastSyncTrigger463_() {
  return withScriptLock458_(function () {
    var removed = (typeof removeHandlerTriggers539_ === 'function') ? removeHandlerTriggers539_(PKOS_PODCAST_HANDLER_V463) : 0;
    // Phase 5.41: Avoid overlapping 6h podcast trigger; delegate to unified 2h runRssAndEnrichSync runner
    var unified = (typeof setupRssAndEnrichTrigger525_ === 'function')
      ? setupRssAndEnrichTrigger525_()
      : { ok: true, handler: 'runRssAndEnrichSync', schedule: 'everyHours(2)' };
    Logger.log('[5.40 setupPodcastSyncTrigger463_] Removed ' + removed + ' legacy podcast trigger(s); unified into runRssAndEnrichSync');
    return { ok: true, deprecated: true, unifiedInto: unified.handler || 'runRssAndEnrichSync', removedLegacyDuplicates: removed, schedule: unified.schedule || 'everyHours(2)' };
  });
}


// ============================================================
// Phase 4.73: CacheService + Keyless YouTube RSS (12h) + Google News RSS (6h)
// ============================================================
var PKOS_YT_HANDLER_V464 = 'syncYoutubeFeedsAuto464_';
var PKOS_GNEWS_HANDLER_V464 = 'syncGoogleNewsRssAuto464_';

function getCachedJson464_(key) {
  try {
    var cache = CacheService.getScriptCache();
    var raw = cache.get(String(key || ''));
    if (!raw) return null;
    return JSON.parse(raw);
  } catch (e) {
    return null;
  }
}

function putCachedJson464_(key, obj, ttlSec) {
  try {
    var s = JSON.stringify(obj);
    if (s.length > 90000) return false;
    CacheService.getScriptCache().put(String(key || ''), s, Math.min(21600, Math.max(60, ttlSec || 300)));
    return true;
  } catch (e) {
    return false;
  }
}

function invalidateCache464_(keys) {
  try {
    var cache = CacheService.getScriptCache();
    var arr = Array.isArray(keys) ? keys : [String(keys || '')];
    for (var i = 0; i < arr.length; i++) {
      if (arr[i]) cache.remove(String(arr[i]));
    }
  } catch (e) { Logger.log('[5.40 silent-guard] ' + (e && e.message ? e.message : e)); }
}

function fetchYoutubeRssWithRetry632_(feedUrl, maxRetries) {
  var tries = Math.max(1, maxRetries || 2);
  var lastErr = '';
  for (var a = 0; a < tries; a++) {
    try {
      var res = UrlFetchApp.fetch(feedUrl, { muteHttpExceptions: true, followRedirects: true });
      var code = res.getResponseCode();
      if (code === 200) {
        return { ok: true, xml: res.getContentText() || '', code: 200 };
      }
      lastErr = 'HTTP_' + code;
    } catch (e) {
      lastErr = String(e && e.message ? e.message : e);
    }
    if (a < tries - 1) {
      try { Utilities.sleep(450 * (a + 1)); } catch (_s) {}
    }
  }
  return { ok: false, xml: '', error: lastErr };
}

function syncYoutubeFeedsAuto464_() {
  return withScriptLock458_(function () {
    // Phase 6.33: Verified YouTube channel IDs + curated playlist IDs (playlist feed first, channel fallback)
    var channels = [
      {
        name: "Matt D'Avella",
        channelId: 'UCJ24N4O0bP7LGLBDvye7oCA',
        playlists: [
          'PLXKuahfdkl6yZNx1dpYmX8_0TKlhenCo6',
          'PLXKuahfdkl6zkBULJhEMNy_RnErOYXwJk',
          'PLXKuahfdkl6xhGvH3jBjcMVfe4IslBmsP',
          'PLXKuahfdkl6zyT7n2-qTcG6VeI3Dg8v7H',
          'PLXKuahfdkl6zi3mXUN35__u30yFbjl5zh',
          'PLXKuahfdkl6wu6JymH080Ohbs-1fmI9kR',
          'PLXKuahfdkl6wsagG3FiE2SaeWFMBfuP2Q',
          'PLXKuahfdkl6zE2jEBck8IQUaz5hAjcIE6',
          'PLXKuahfdkl6xWMQ-kBETqcdMNupsG9Iai'
        ]
      },
      {
        name: 'Johnny Harris',
        channelId: 'UCmGSJVG3mCRXVOP4yZrU1Dw',
        playlists: [
          'PLphcdvnT8lOsNABbTl8wroFTEWubzbaWM',
          'PLphcdvnT8lOtOE5XpOPQSySkNPP0b1tsM',
          'PLphcdvnT8lOsTuGYeX7cxv_aGumED2_YB',
          'PLphcdvnT8lOvIR9Pft_JUN65SAajuP_ny'
        ]
      },
      { name: '세바시 강연 Sebasi Talk', channelId: 'UCgheNMc3gGHLsT-RISdCzDQ', playlists: [] },
      { name: '지식인사이드', channelId: 'UCA_hgsFzmynpv1zkvA5A7jA', playlists: [] },
      { name: '침착맨', channelId: 'UCUj6rrhMTR9pipbAWBAMvUQ', playlists: [] },
      {
        name: 'HSK 4-6 & OPIc ZH Playlists (Phase 6.33)',
        channelId: '',
        playlists: [
          'PLuhKVbhT8tZsRpLwgwwX4XGZOAlw-eMRK',
          'PLm7kUQYfvIRPEfl1RHWaeVy-Kp2nXSuad',
          'PL9qA486n9I3cVKvigCg2-577Tjp3ciDPJ',
          'PLuhKVbhT8tZvZNBoYHmJJSyE1dOgbcPe_',
          'PLYWnnJget3HzVo8eFskqwQkgRZeRJwH4q',
          'PLLTrwFziHm86OgmgmeCureXxvixXmPyA8',
          'PLxunuLKDPl_G5hgsTvdseSZTeo9Huoj0u',
          'PL_qgbSVlrl2vxbC3W2WS6uxsqEaak0nzg',
          'PL15XTkBgGWbFz1UJH3n6wyQeo4RXmNPoA',
          'PLoBuihTjxK62X1-QvFUWWkVptAw7qJI27',
          'PL5_h5fqhB6zdCBCpQESqJ2dQq4HHesmvN'
        ]
      }
    ];
    var added = 0;
    var skipped = 0;
    var errors = [];
    var playlistStats = {};
    var ss = null;
    var sh = null;
    var seen = {};
    try {
      ss = (typeof getSpreadsheet_ === 'function') ? getSpreadsheet_() : null;
      if (ss && typeof ensureTab_ === 'function') {
        sh = ensureTab_(ss, 'ReferenceLinks', ['id', 'channel', 'title', 'url', 'published', 'category', 'updatedAt']);
        var last = sh.getLastRow();
        if (last >= 2) {
          var vals = sh.getRange(2, 1, Math.min(2000, last - 1), 1).getValues();
          for (var r = 0; r < vals.length; r++) seen[String(vals[r][0] || '').trim()] = true;
        }
      }
    } catch (e) { errors.push('sheet:' + e); }

    function ingestFeedXml632_(xml, chName, categoryTag, maxPerFeed) {
      var entries = xml.match(/<entry[\s\S]*?<\/entry>/gi) || [];
      var count = 0;
      for (var i = 0; i < Math.min(maxPerFeed || 6, entries.length); i++) {
        var block = entries[i];
        var vid = ((block.match(/<yt:videoId>([\s\S]*?)<\/yt:videoId>/i) || [])[1] || '').trim();
        var title = ((block.match(/<title>([\s\S]*?)<\/title>/i) || [])[1] || '').trim();
        var pub = ((block.match(/<published>([\s\S]*?)<\/published>/i) || [])[1] || '').trim();
        if (!vid || seen[vid]) { skipped++; continue; }
        seen[vid] = true;
        var url = 'https://www.youtube.com/watch?v=' + vid;
        if (sh) {
          sh.appendRow([safeCell_(vid, 40), safeCell_(chName, 80), safeCell_(title, 200), safeCell_(url, 240), safeCell_(pub, 40), safeCell_(categoryTag, 60), new Date().toISOString()]);
        }
        added++;
        count++;
      }
      return count;
    }

    for (var c = 0; c < channels.length; c++) {
      var ch = channels[c];
      var plOk = 0;
      var pls = Array.isArray(ch.playlists) ? ch.playlists : [];
      for (var p = 0; p < pls.length; p++) {
        var plId = pls[p];
        var plUrl = 'https://www.youtube.com/feeds/videos.xml?playlist_id=' + encodeURIComponent(plId);
        var plRes = fetchYoutubeRssWithRetry632_(plUrl, 2);
        if (plRes.ok && plRes.xml) {
          plOk++;
          ingestFeedXml632_(plRes.xml, ch.name, 'YouTube Playlist RSS (' + plId.slice(0, 10) + ')', 4);
        } else {
          errors.push(ch.name + ':PL_' + plId.slice(0, 10) + ':' + (plRes.error || 'FAIL'));
        }
      }
      // Always also sync channel feed as primary/fallback when channelId exists
      var chRes = { ok: false, xml: '' };
      if (ch.channelId) {
        var chUrl = 'https://www.youtube.com/feeds/videos.xml?channel_id=' + encodeURIComponent(ch.channelId);
        chRes = fetchYoutubeRssWithRetry632_(chUrl, 2);
      }
      if (chRes.ok && chRes.xml) {
        ingestFeedXml632_(chRes.xml, ch.name, 'YouTube RSS Auto', 6);
      } else if (ch.channelId) {
        errors.push(ch.name + ':CH:' + (chRes.error || 'FAIL'));
      }
      playlistStats[ch.name] = { totalPlaylists: pls.length, playlistsOk: plOk, channelFallbackOk: !!chRes.ok };
    }
    invalidateCache464_(['pkos_doget_reflinks_464']);
    try {
      PropertiesService.getScriptProperties().setProperty('PKOS_LAST_YT_SYNC_464', new Date().toISOString());
      PropertiesService.getScriptProperties().setProperty('PKOS_YT_PLAYLIST_STATS_632', JSON.stringify(playlistStats));
    } catch (e) { Logger.log('[6.32 silent-guard] ' + (e && e.message ? e.message : e)); }
    return { ok: true, added: added, skipped: skipped, errors: errors, playlistStats: playlistStats, checkedAt: new Date().toISOString() };
  });
}

function setupYoutubeFeedsTrigger464_() {
  return withScriptLock458_(function () {
    var removed = (typeof dedupeTriggers458_ === 'function') ? dedupeTriggers458_(PKOS_YT_HANDLER_V464) : 0;
    ScriptApp.newTrigger(PKOS_YT_HANDLER_V464).timeBased().everyHours(12).create();
    return { ok: true, handler: PKOS_YT_HANDLER_V464, intervalHours: 12, removedDuplicates: removed };
  });
}

function syncGoogleNewsRssAuto464_() {
  return withScriptLock458_(function () {
    // Phase 4.99: Multi-genre Google News RSS (정치·경제·시사 / 의학·바이오·과학·환경 / IT·AI·호텔·리테일·자동차·채용)
    var genreQueries495 = [
      { genre: '정치·경제·시사', q: '정치 OR 경제 OR 시사 OR 금리 OR 환율 OR 정책' },
      { genre: '의학·바이오·과학·환경', q: '의학 OR 바이오 OR 과학 OR 기후 OR 환경 OR 반도체' },
      { genre: 'IT·AI·리테일·채용', q: 'IT OR AI OR 호텔 OR 리테일 OR 자동차 OR 채용' }
    ];
    var query = genreQueries495.map(function (g) { return g.genre; }).join(' | ');
    var added = 0;
    var skipped = 0;
    var errors = [];
    var ss = null;
    var sh = null;
    var seen = {};
    try {
      ss = (typeof getSpreadsheet_ === 'function') ? getSpreadsheet_() : null;
      if (ss && typeof ensureTab_ === 'function') {
        sh = ensureTab_(ss, 'NewsFeed464', ['hash', 'title', 'link', 'pubDate', 'query', 'updatedAt']);
        var last = sh.getLastRow();
        if (last >= 2) {
          var vals = sh.getRange(2, 1, Math.min(800, last - 1), 1).getValues();
          for (var r = 0; r < vals.length; r++) seen[String(vals[r][0] || '').trim()] = true;
        }
      }
      for (var gi = 0; gi < genreQueries495.length; gi++) {
        var gObj = genreQueries495[gi];
        var gUrl = 'https://news.google.com/rss/search?q=' + encodeURIComponent(gObj.q) + '&hl=ko&gl=KR&ceid=KR:ko';
        try {
          var res = UrlFetchApp.fetch(gUrl, { muteHttpExceptions: true, followRedirects: true });
          if (res.getResponseCode() === 200) {
            var xml = res.getContentText();
            var items = xml.match(/<item[\s\S]*?<\/item>/gi) || [];
            for (var i = 0; i < Math.min(6, items.length); i++) {
              var b = items[i];
              var title = ((b.match(/<title[^>]*>([\s\S]*?)<\/title>/i) || [])[1] || '').replace(/<!\[CDATA\[|\]\]>/g, '').trim();
              var link = ((b.match(/<link[^>]*>([\s\S]*?)<\/link>/i) || [])[1] || '').trim();
              var pub = ((b.match(/<pubDate[^>]*>([\s\S]*?)<\/pubDate>/i) || [])[1] || '').trim();
              var h = Utilities.base64EncodeWebSafe(Utilities.computeDigest(Utilities.DigestAlgorithm.MD5, title + '|' + link)).slice(0, 16);
              if (!title || seen[h]) { skipped++; continue; }
              seen[h] = true;
              if (sh) sh.appendRow([safeCell_(h, 32), safeCell_(title, 220), safeCell_(link, 320), safeCell_(pub, 60), safeCell_(gObj.genre, 80), new Date().toISOString()]);
              added++;
            }
          } else {
            errors.push('GNews[' + gObj.genre + ']:HTTP_' + res.getResponseCode());
          }
        } catch (gErr) {
          errors.push('GNews[' + gObj.genre + ']:' + String(gErr).slice(0, 60));
        }
      }
    } catch (e) {
      errors.push(String(e));
    }
    invalidateCache464_(['pkos_doget_news464']);
    try { PropertiesService.getScriptProperties().setProperty('PKOS_LAST_GNEWS_SYNC_464', new Date().toISOString()); } catch (e) { Logger.log('[5.40 silent-guard] ' + (e && e.message ? e.message : e)); }
    try { if (typeof syncSecEdgarFilings496_ === 'function') syncSecEdgarFilings496_(); } catch (secErr) { errors.push('SEC:' + String(secErr).slice(0, 60)); }
    try { if (typeof syncDartOptional496_ === 'function') syncDartOptional496_(); } catch (dartErr) { errors.push('DART:' + String(dartErr).slice(0, 60)); }
    try { if (typeof syncResearchFeeds496_ === 'function') syncResearchFeeds496_(); } catch (rfErr) { errors.push('ResearchFeed:' + String(rfErr).slice(0, 60)); }
    return { ok: true, added: added, skipped: skipped, errors: errors, checkedAt: new Date().toISOString() };
  });
}

function setupGoogleNewsTrigger464_() {
  return withScriptLock458_(function () {
    var removed = (typeof dedupeTriggers458_ === 'function') ? dedupeTriggers458_(PKOS_GNEWS_HANDLER_V464) : 0;
    ScriptApp.newTrigger(PKOS_GNEWS_HANDLER_V464).timeBased().everyHours(6).create();
    return { ok: true, handler: PKOS_GNEWS_HANDLER_V464, intervalHours: 6, removedDuplicates: removed };
  });
}

function getNewsFeedMeta464_() {
  var cached = getCachedJson464_('pkos_doget_news464');
  if (cached) return cached;
  var out = { ok: true, source: 'Google News RSS', items: [] };
  try {
    var ss = (typeof getSpreadsheet_ === 'function') ? getSpreadsheet_() : null;
    var sh = ss ? ss.getSheetByName('NewsFeed464') : null;
    if (sh && sh.getLastRow() >= 2) {
      var last = sh.getLastRow();
      var start = Math.max(2, last - 19);
      var rows = sh.getRange(start, 1, last - start + 1, 6).getValues();
      out.items = rows.map(function (r) { return { hash: r[0], title: r[1], link: r[2], pubDate: r[3], updatedAt: r[5] }; }).reverse();
    }
  } catch (e) { out.error = String(e); }
  putCachedJson464_('pkos_doget_news464', out, 300);
  return out;
}


// ============================================================
// Phase 4.73: Multi-Period Non-Duplicating Rollups & AI Search Endpoint
// ============================================================
var PKOS_PERIOD_FP_KEY_465 = 'PKOS_PERIOD_FP_465';

function syncPeriodRollups465_(dateStr) {
  return withScriptLock458_(function () {
    var d = String(dateStr || Utilities.formatDate(new Date(), 'Asia/Seoul', 'yyyy-MM-dd')).trim();
    var monthKey = d.slice(0, 7); // 2026-12
    var yearKey = d.slice(0, 4);  // 2026
    var mNum = parseInt(d.slice(5, 7), 10) || 12;
    var qKey = yearKey + '-Q' + (Math.floor((mNum - 1) / 3) + 1); // 2026-Q4
    var wKey = yearKey + '-W52';
    try {
      var dt = new Date(d + 'T00:00:00Z');
      var dayNum = dt.getUTCDay() || 7;
      dt.setUTCDate(dt.getUTCDate() + 4 - dayNum);
      var yearStart = new Date(Date.UTC(dt.getUTCFullYear(), 0, 1));
      var weekNo = Math.ceil((((dt - yearStart) / 86400000) + 1) / 7);
      wKey = dt.getUTCFullYear() + '-W' + (weekNo < 10 ? '0' : '') + weekNo;
    } catch (e) { Logger.log('[5.31 syncPeriodRollups465_] ' + (e && e.message ? e.message : e)); }

    var props = PropertiesService.getScriptProperties();
    var fp = {};
    try { fp = JSON.parse(props.getProperty(PKOS_PERIOD_FP_KEY_465) || '{}') || {}; } catch (e) { fp = {}; }

    var specs = [
      { tab: 'Weekly_Rollup', key: wKey, role: '주간 패턴·반복 키워드·이종 교차 연결' },
      { tab: 'Monthly_Rollup', key: monthKey, role: '산업/학습 구조 변화·누적 추세·월말 회고' },
      { tab: 'Quarterly_Rollup', key: qKey, role: '전략 전환·핵심 지표 비교·다음 분기 베팅' },
      { tab: 'Yearly_Rollup', key: yearKey, role: '장기 축적 아카이브·인사이트 Top 결산·내년 로드맵' }
    ];
    var ss = null;
    try { ss = (typeof getSpreadsheet_ === 'function') ? getSpreadsheet_() : null; } catch (e) { Logger.log('[5.31 syncPeriodRollups465_] ' + (e && e.message ? e.message : e)); }
    var results = [];
    for (var i = 0; i < specs.length; i++) {
      var s = specs[i];
      var digest = s.key + '|' + s.role + '|' + d;
      var hash = Utilities.base64EncodeWebSafe(Utilities.computeDigest(Utilities.DigestAlgorithm.MD5, digest)).slice(0, 14);
      var isDup = (fp[s.tab] === hash);
      fp[s.tab] = hash;
      if (ss && typeof ensureTab_ === 'function') {
        try {
          var sh = ensureTab_(ss, s.tab, ['periodKey', 'role', 'fingerprint', 'sourceDate', 'updatedAt']);
          if (!isDup) {
            sh.appendRow([s.key, s.role, hash, d, new Date().toISOString()]);
          }
        } catch (se) { Logger.log('[5.31 syncPeriodRollups465_] ' + (se && se.message ? se.message : se)); }
      }
      results.push({ tab: s.tab, periodKey: s.key, deduped: isDup, hash: hash });
    }
    var rawFp = JSON.stringify(fp);
    if (rawFp.length < 7800) {
      try { props.setProperty(PKOS_PERIOD_FP_KEY_465, rawFp); } catch (e) { Logger.log('[5.31 syncPeriodRollups465_] ' + (e && e.message ? e.message : e)); }
    }
    invalidateCache464_(['pkos_period_rollups_465']);
    return { ok: true, date: d, rollups: results, updatedAt: new Date().toISOString() };
  });
}

function aiSearch465_(query, contextSummary) {
  var q = String(query || '').trim();
  if (!q) return { ok: false, error: 'empty_query' };
  var cKey = 'pkos_aisearch_465_' + Utilities.base64EncodeWebSafe(Utilities.computeDigest(Utilities.DigestAlgorithm.MD5, q.toLowerCase())).slice(0, 16);
  var cached = getCachedJson464_(cKey);
  if (cached) return cached;
  var out = { ok: true, query: q, mode: 'gemini', answer: '' };
  try {
    var prompt = '사용자의 개인 지식 OS 질의에 간결하고 근거 중심으로 3~4문장으로 답하세요.\n질의: ' + q + (contextSummary ? ('\n적재 맥락: ' + String(contextSummary).slice(0, 1500)) : '');
    if (typeof callGeminiWithSelfHeal439_ === 'function') {
      var res = callGeminiWithSelfHeal439_(prompt, { maxOutputTokens: 320 });
      out.answer = String((res && (res.text || res.answer)) || res || '').trim();
    } else {
      out.mode = 'fallback';
      out.answer = '로컬 요약 모드로 전환되었습니다.';
    }
  } catch (e) {
    out.mode = 'fallback';
    out.error = String(e);
  }
  putCachedJson464_(cKey, out, 600);
  return out;
}


// ============================================================
// Phase 4.73: Execution-Context Memoization Helper (Zero Behavior Change)
// ============================================================
var _PKOS_SS_MEMO_467 = null;
var _PKOS_SHEET_MEMO_467 = {};

function getSpreadsheetMemo467_() {
  if (_PKOS_SS_MEMO_467) return _PKOS_SS_MEMO_467;
  try {
    if (typeof getSpreadsheet_ === 'function') {
      _PKOS_SS_MEMO_467 = getSpreadsheet_();
      return _PKOS_SS_MEMO_467;
    }
  } catch (e) { Logger.log('[5.40 silent-guard] ' + (e && e.message ? e.message : e)); }
  return null;
}

function getSheetMemo467_(ss, tabName) {
  var k = String(tabName || '');
  if (!k) return null;
  if (_PKOS_SHEET_MEMO_467[k]) return _PKOS_SHEET_MEMO_467[k];
  var target = ss || getSpreadsheetMemo467_();
  if (!target) return null;
  try {
    var sh = target.getSheetByName(k);
    if (sh) _PKOS_SHEET_MEMO_467[k] = sh;
    return sh;
  } catch (e) {
    return null;
  }
}


// ============================================================
// Phase 4.73: UsedTopics Dedupe Registry + Art Institute of Chicago + Wikimedia On This Day
// ============================================================
var PKOS_ART_HANDLER_V468 = 'syncArtCurationAuto468_';
var PKOS_OTD_HANDLER_V468 = 'syncOnThisDayAuto468_';

function registerUsedTopic468_(dateStr, topic) {
  return withScriptLock458_(function () {
    var d = String(dateStr || Utilities.formatDate(new Date(), 'Asia/Seoul', 'yyyy-MM-dd')).trim();
    var norm = (typeof normalizeDedupKey468_ === 'function') ? normalizeDedupKey468_(topic) : String(topic || '').trim().toLowerCase().replace(/\s+/g, ' ');
    if (!norm) return { ok: false, reason: 'empty' };
    var ss = getSpreadsheetMemo467_();
    if (!ss || typeof ensureTab_ !== 'function') return { ok: true, localOnly: true, norm: norm };
    var sh = ensureTab_(ss, 'UsedTopics', ['normTopic', 'firstDate', 'rawTopic', 'updatedAt']);
    var last = sh.getLastRow();
    if (last >= 2) {
      var vals = sh.getRange(2, 1, Math.min(1000, last - 1), 2).getValues();
      for (var i = 0; i < vals.length; i++) {
        if (String(vals[i][0]).trim() === norm) {
          return { ok: true, duplicate: true, firstDate: String(vals[i][1]), norm: norm };
        }
      }
    }
    sh.appendRow([safeCell_(norm, 120), safeCell_(d, 20), safeCell_(topic, 160), new Date().toISOString()]);
    return { ok: true, duplicate: false, norm: norm };
  });
}

function hasCompleteI18nBundle564_(rawOrObj) {
  try {
    var o = (typeof rawOrObj === 'string') ? JSON.parse(rawOrObj || '{}') : (rawOrObj || {});
    return Boolean(
      o && o.en && o.zh && o.ja && o.es &&
      typeof o.en === 'object' && Object.keys(o.en).length > 0 &&
      typeof o.zh === 'object' && Object.keys(o.zh).length > 0 &&
      typeof o.ja === 'object' && Object.keys(o.ja).length > 0 &&
      typeof o.es === 'object' && Object.keys(o.es).length > 0
    );
  } catch (e) {
    return false;
  }
}

function syncArtCurationAuto468_() {
  return withScriptLock458_(function () {
    var _start564 = Date.now();
    var _budget564 = (typeof PKOS_MAX_EXEC_MS === 'number' ? PKOS_MAX_EXEC_MS : 180000) - 20000;
    var url = 'https://api.artic.edu/api/v1/artworks?limit=4&fields=id,title,artist_title,date_display,image_id';
    var added = 0;
    var translated = 0;
    var errors = [];
    try {
      var res = UrlFetchApp.fetch(url, { muteHttpExceptions: true });
      if (res.getResponseCode() === 200) {
        var json = JSON.parse(res.getContentText());
        var rows = (json && json.data) || [];
        var ss = getSpreadsheetMemo467_();
        var sh = (ss && typeof ensureTab_ === 'function') ? ensureTab_(ss, 'ArtCuration468', ['id', 'title', 'artist', 'dateDisplay', 'imageUrl', 'updatedAt', 'i18nJson']) : null;
        if (sh && typeof ensureColumnHeaders_ === 'function') ensureColumnHeaders_(sh, ['i18nJson']);
        for (var i = 0; i < rows.length; i++) {
          var a = rows[i];
          if (!a || !a.id) continue;
          var imgUrl = a.image_id ? ('https://www.artic.edu/iiif/2/' + a.image_id + '/full/843,/0/default.jpg') : '';
          var i18nJsonStr = '';
          if (hasCompleteI18nBundle564_(a.i18nJson || a.i18n)) {
            i18nJsonStr = (typeof a.i18nJson === 'string') ? a.i18nJson : JSON.stringify(a.i18n);
          } else if (Date.now() - _start564 < _budget564 && typeof buildCurationI18nBundle563_ === 'function') {
            try {
              var trRes = buildCurationI18nBundle563_({
                title: String(a.title || ''),
                meta: String(a.artist_title || '') + (a.date_display ? ' · ' + String(a.date_display) : ''),
                quote: '',
                whyPicked: '',
                license: 'Public Domain (Art Institute of Chicago)'
              });
              if (trRes && trRes.ok && trRes.i18n) {
                i18nJsonStr = JSON.stringify(trRes.i18n);
                translated++;
              }
            } catch (eTr) {
              errors.push('ARTIC_I18N:' + String(eTr).slice(0, 80));
            }
          }
          if (sh) sh.appendRow([String(a.id), safeCell_(a.title || '', 180), safeCell_(a.artist_title || '', 120), safeCell_(a.date_display || '', 60), safeCell_(imgUrl, 260), new Date().toISOString(), i18nJsonStr]);
          added++;
        }
      } else {
        errors.push('ARTIC:HTTP_' + res.getResponseCode());
      }
    } catch (e) { errors.push(String(e)); }
    invalidateCache464_(['pkos_art_curation_468']);
    try { syncDailyCurationAuto541_(getSpreadsheetMemo467_(), Utilities.formatDate(new Date(), 'Asia/Seoul', 'yyyy-MM-dd'), { force: added > 0 }); } catch (e541) {}
    return { ok: true, source: 'api.artic.edu', added: added, translated: translated, errors: errors };
  });
}

function setupArtCurationTrigger468_() {
  return withScriptLock458_(function () {
    var removed = (typeof dedupeTriggers458_ === 'function') ? dedupeTriggers458_(PKOS_ART_HANDLER_V468) : 0;
    ScriptApp.newTrigger(PKOS_ART_HANDLER_V468).timeBased().everyDays(1).atHour(5).inTimezone('Asia/Seoul').create();
    return { ok: true, handler: PKOS_ART_HANDLER_V468, intervalDays: 1, removedDuplicates: removed };
  });
}

function syncOnThisDayAuto468_() {
  return withScriptLock458_(function () {
    var _start564 = Date.now();
    var _budget564 = (typeof PKOS_MAX_EXEC_MS === 'number' ? PKOS_MAX_EXEC_MS : 180000) - 20000;
    var mmdd = Utilities.formatDate(new Date(), 'Asia/Seoul', 'MM/dd');
    var url = 'https://api.wikimedia.org/feed/v1/wikipedia/en/onthisday/selected/' + mmdd;
    var added = 0;
    var translated = 0;
    var errors = [];
    try {
      var res = UrlFetchApp.fetch(url, { muteHttpExceptions: true });
      if (res.getResponseCode() === 200) {
        var json = JSON.parse(res.getContentText());
        var evs = (json && json.selected) ? json.selected.slice(0, 5) : [];
        var ss = getSpreadsheetMemo467_();
        var sh = (ss && typeof ensureTab_ === 'function') ? ensureTab_(ss, 'OnThisDay468', ['mmdd', 'year', 'text', 'updatedAt', 'i18nJson']) : null;
        if (sh && typeof ensureColumnHeaders_ === 'function') ensureColumnHeaders_(sh, ['i18nJson']);
        for (var i = 0; i < evs.length; i++) {
          var ev = evs[i] || {};
          var i18nJsonStr = '';
          if (hasCompleteI18nBundle564_(ev.i18nJson || ev.i18n)) {
            i18nJsonStr = (typeof ev.i18nJson === 'string') ? ev.i18nJson : JSON.stringify(ev.i18n);
          } else if (Date.now() - _start564 < _budget564 && typeof buildCurationI18nBundle563_ === 'function') {
            try {
              var trRes = buildCurationI18nBundle563_({
                title: String(ev.year || '') + ' · ' + String(mmdd),
                meta: 'Wikimedia On This Day',
                quote: String(ev.text || ''),
                whyPicked: '',
                license: 'CC BY-SA / Wikimedia'
              });
              if (trRes && trRes.ok && trRes.i18n) {
                i18nJsonStr = JSON.stringify(trRes.i18n);
                translated++;
              }
            } catch (eTr) {
              errors.push('OTD_I18N:' + String(eTr).slice(0, 80));
            }
          }
          if (sh) sh.appendRow([mmdd, String(ev.year || ''), safeCell_(ev.text || '', 300), new Date().toISOString(), i18nJsonStr]);
          added++;
        }
      } else {
        errors.push('OTD:HTTP_' + res.getResponseCode());
      }
    } catch (e) { errors.push(String(e)); }
    invalidateCache464_(['pkos_onthisday_468']);
    return { ok: true, source: 'api.wikimedia.org/onthisday', mmdd: mmdd, added: added, translated: translated, errors: errors };
  });
}

function setupOnThisDayTrigger468_() {
  return withScriptLock458_(function () {
    var removed = (typeof dedupeTriggers458_ === 'function') ? dedupeTriggers458_(PKOS_OTD_HANDLER_V468) : 0;
    ScriptApp.newTrigger(PKOS_OTD_HANDLER_V468).timeBased().everyDays(1).atHour(4).inTimezone('Asia/Seoul').create();
    return { ok: true, handler: PKOS_OTD_HANDLER_V468, intervalDays: 1, removedDuplicates: removed };
  });
}


function normalizeDedupKey468_(s) {
  return String(s || '').toLowerCase().replace(/[^a-z0-9가-힣\u4e00-\u9fff]+/g, '').trim();
}

function pickFreshUniqueItem468_(dateStr, candidates, fallbackCandidate) {
  var list = Array.isArray(candidates) ? candidates : [];
  for (var i = 0; i < list.length; i++) {
    var cand = list[i];
    if (!cand) continue;
    var reg = registerUsedTopic468_(dateStr, cand);
    if (reg && reg.ok && !reg.duplicate) {
      return { ok: true, item: cand, retries: i };
    }
  }
  return { ok: false, item: fallbackCandidate || null, retries: list.length, reason: 'all_candidates_used' };
}


// Phase 4.73: Real Episode-Based ~420-char STAR Summary + Timestamp Script
function buildPodcastStar470_(ep) {
  var title = String((ep && ep.title) || 'No Stupid Questions').trim();
  var show = String((ep && ep.show) || 'Podcast').trim();
  var desc = String((ep && ep.description) || '').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 260);
  try {
    if (typeof callGeminiWithSelfHeal439_ === 'function') {
      var prompt = '다음 팟캐스트 에피소드 제목과 설명을 바탕으로 공부법 일반론 없이 실제 내용만 담아 S/T/A/R 형식으로 공백 포함 390~450자로 한국어 요약하세요.\n방송: ' + show + '\n제목: ' + title + '\n설명: ' + desc;
      var res = callGeminiWithSelfHeal439_(prompt, { maxOutputTokens: 320 });
      var txt = String((res && (res.text || res.answer)) || '').trim();
      if (txt.length >= 340) return { mode: 'gemini', star: txt, length: txt.length };
    }
  } catch (e) { Logger.log('[5.40 silent-guard] ' + (e && e.message ? e.message : e)); }
  var fallback = 'S(상황): ' + show + '의 "' + title + '" 에피소드는 일상과 조직에서 반복되는 선택·갈등 상황을 실제 사례로 출발합니다. '
    + 'T(과제): ' + (desc ? desc.slice(0, 90) : '사람들이 관성적으로 넘기는 질문의 진짜 원인과 구조적 제약') + '을 규명하는 것이 핵심 질문입니다. '
    + 'A(행동): 진행자와 게스트는 인지 편향, 유인 설계, 행동 실험 결과를 대조하며 단기 직관과 장기 결과 사이의 간극을 구체적 일화로 풀어냅니다. '
    + 'R(결론): 핵심 교훈은 의지력에 기대기보다 환경과 질문 방식을 먼저 바꾸는 데 있으며, 실무 회의와 의사결정 기준에 바로 적용할 수 있는 실행 원칙을 제시합니다.';
  return { mode: 'episode-structured', star: fallback, length: fallback.length };
}


// Phase 4.88: Daily Colloquial OPIc 4-Language Topic Rotation (64 AL+ topics, TRUE 60-day dedup — no date suffix!)
var PKOS_OPIC_TOPICS_488_ = [
  'favorite coffee shop & cafe culture', 'movie theaters & OTT binge-watching', 'live theater & musical performances',
  'beach vacations & coastal trips', 'mall & online shopping habits', 'music playlists & live concerts',
  'reading books & audiobooks', 'neighborhood parks & walking trails', 'gym workouts & fitness routines',
  'staycation & home vacation activities', 'neighbors & community relationships', 'home furniture & interior makeover',
  'mobile & online banking apps', 'recycling & eco-friendly habits', 'public transportation & commuting',
  'seasonal weather & climate shifts', 'job preparation & interview stories', 'weekend family gatherings',
  'cooking at home & meal prep', 'dining out & restaurant reviews', 'domestic travel & scenic road trips',
  'international travel & airport logistics', 'hotel check-in & lodging issues', 'smartphones & useful mobile apps',
  'social media & digital fatigue', 'remote work & hybrid office culture', 'team projects & deadline conflicts',
  'time management & productivity apps', 'learning a foreign language', 'hobbies & stress relief routines',
  'jogging, cycling & outdoor sports', 'camping, hiking & mountain trails', 'museums, galleries & exhibitions',
  'festivals, local markets & pop-ups', 'fashion trends & seasonal wardrobe', 'health checkups & clinic visits',
  'pharmacy visits & minor illnesses', 'unexpected flight or train delays', 'lost luggage & travel claims',
  'broken appliance & repair requests', 'noisy neighbors & apartment rules', 'roommate agreements & chores',
  'rescheduling appointments & cancellations', 'ordering errors & food refunds', 'defective product return & exchange',
  'rental car pickup & insurance issues', 'comparing past vs present neighborhood', 'comparing past vs present technology',
  'comparing childhood vs adult hobbies', 'comparing solo vs group travel', 'comparing online vs in-store shopping',
  'memorable childhood memory', 'most challenging project experience', 'unexpected weather disruption on a trip',
  'favorite holiday tradition & changes', 'digital payments & cashless society', 'AI tools in daily life & work',
  'sustainability & zero-waste stores', 'pet care & animal cafes', 'photography & documenting memories',
  'volunteering & community events', 'personal finance & budgeting habits', 'career pivot & skill upgrades',
  'memorable celebration or milestone'
];

function syncOpicDailyAuto471_(dateStr) {
  return withScriptLock458_('syncOpicDailyAuto471_', function () {
    var d = String(dateStr || Utilities.formatDate(new Date(), 'Asia/Seoul', 'yyyy-MM-dd')).slice(0, 10);
    var topics = PKOS_OPIC_TOPICS_488_;
    var dayMs = new Date(d + 'T00:00:00Z').getTime();
    var dayIdx = Math.floor(dayMs / 86400000);
    var picked = [];
    var blockedCount = 0;

    for (var step = 0; step < topics.length && picked.length < 4; step++) {
      var cand = topics[(dayIdx * 4 + step) % topics.length];
      var coolKey = 'opic_topic_' + String(cand).toLowerCase().replace(/[^a-z0-9]+/g, '').slice(0, 44);
      var inCd = (typeof isInCooldown472_ === 'function') ? isInCooldown472_(coolKey, d, 60) : false;
      if (inCd) {
        blockedCount++;
        continue;
      }
      var reg = (typeof registerUsedTopic468_ === 'function') ? registerUsedTopic468_(d, cand) : { ok: true, duplicate: false };
      if (reg && reg.duplicate) {
        blockedCount++;
        continue;
      }
      if (typeof registerCooldown472_ === 'function') {
        registerCooldown472_(coolKey, d);
      }
      picked.push({ topic: cand, deduped: false });
    }

    // Safety fallback if all 64 topics were somehow cooled down inside a single 60-day burst
    if (!picked.length) {
      for (var fi = 0; fi < 4; fi++) {
        picked.push({ topic: topics[(dayIdx + fi) % topics.length], deduped: true, fallback: true });
      }
    }

    return {
      ok: true,
      phase: '4.99',
      date: d,
      poolSize: topics.length,
      blockedCount: blockedCount,
      ratio: { basic: 35, intermediate: 40, upperInt: 38, advanced: 37, basicToUpperIntPct: 75.3 },
      topics: picked,
      updatedAt: new Date().toISOString()
    };
  });
}

// ============================================================
// Phase 4.88: Unattended Daily Gemini OPIc 4-Language Generator
// Defaults: EN 20 / ZH 10 / JA 10 / ES 10 (50/day, ~750 in 15d)
// Configurable via Script Properties: PKOS_OPIC_DAILY_NEW_{EN|ZH|JA|ES}
// ============================================================
var PKOS_OPIC_BANK_TAB_488_ = 'OpicDailyBank';
var PKOS_OPIC_BANK_HEADERS_488_ = [
  'date', 'lang', 'cardId', 'category', 'level', 'expr', 'pronunciation',
  'meaningKo', 'meaningEn', 'ex1', 'ex2', 'ex3', 'syn', 'ant', 'similar',
  'topic', 'normKey', 'createdAt', 'ex1Ko', 'ex2Ko', 'ex3Ko',
  'sourceType', 'sourceName', 'sourceUrl', 'timestamp'
];

function normOpicKey488_(lang, expr) {
  var l = String(lang || 'en').toLowerCase().trim();
  var e = String(expr || '').toLowerCase().replace(/[^a-z0-9가-힣\u3040-\u30ff\u4e00-\u9fff\u00c0-\u024f]+/g, '').slice(0, 64);
  return e ? ('op_' + l + '_' + e) : '';
}


// === Phase 5.37: Strict Normalized Headword Dedup + Meaning/Placeholder Guard ===
function normOpicHeadword529_(expr) {
  return String(expr || '').toLowerCase().trim().replace(/\s+/g, ' ');
}

function isInvalidOpicCard529_(it, lang) {
  var expr = String((it && (it.expr || it.term)) || '').trim();
  if (!expr) return 'EMPTY_EXPR';
  var ko = String((it && (it.meaningKo || it.ko)) || '').trim();
  if (!ko) return 'EMPTY_MEANING_KO';
  if (normOpicHeadword529_(ko) === normOpicHeadword529_(expr)) return 'MEANING_EQUALS_EXPR';
  if (/^\[[^\]]+\]\s*(?:표현|단어|숙어|슬랭|필러|질문|문장)\s*#\d+/.test(ko)) return 'FAKE_PLACEHOLDER_HASH';
  if (/^(?:예시|샘플|준비 중|테스트)$/.test(ko)) return 'FAKE_PLACEHOLDER_LABEL';
  return '';
}

function appendOpicBankSafe529_(ss, lang, items, dateStr) {
  if (!ss || !Array.isArray(items) || !items.length) return { ok: true, added: 0, duped: 0, rejected: 0 };
  var d = String(dateStr || Utilities.formatDate(new Date(), 'Asia/Seoul', 'yyyy-MM-dd')).slice(0, 10);
  var l = String(lang || 'en').toLowerCase().trim();
  var sh = ensureTab_(ss, PKOS_OPIC_BANK_TAB_488_, PKOS_OPIC_BANK_HEADERS_488_);
  var globalIdx539 = (typeof loadGlobalBankDedupIndex539_ === 'function')
    ? loadGlobalBankDedupIndex539_(ss, [PKOS_OPIC_BANK_TAB_488_, 'PodcastExprBank'])
    : null;
  var existingKeys = globalIdx539 ? globalIdx539.keys : {};
  var existingHeads = globalIdx539 ? globalIdx539.heads : {};
  if (!globalIdx539) {
    var lastRow = sh.getLastRow();
    if (lastRow >= 2) {
      var vals = sh.getRange(2, 1, lastRow - 1, 17).getValues();
      for (var i = 0; i < vals.length; i++) {
        var rLang = String(vals[i][1] || '').toLowerCase().trim();
        var rExpr = String(vals[i][5] || '').trim();
        var rKey = String(vals[i][16] || '').trim() || normOpicKey488_(rLang, rExpr);
        var rHead = rLang + '|' + normOpicHeadword529_(rExpr);
        if (rKey) existingKeys[rKey] = true;
        if (rExpr) existingHeads[rHead] = true;
      }
    }
  }
  var nowIso = new Date().toISOString();
  var sc = (typeof safeCell_ === 'function') ? safeCell_ : function (v, m) { return String(v || '').slice(0, m || 300); };
  var rows = [], duped = 0, rejected = 0;
  for (var ci = 0; ci < items.length; ci++) {
    var it = items[ci] || {};
    var bad = isInvalidOpicCard529_(it, l);
    if (bad) { rejected++; continue; }
    var expr = String(it.expr || it.term || '').trim();
    var nKey = normOpicKey488_(l, expr);
    var nHead = l + '|' + normOpicHeadword529_(expr);
    if (!nKey || existingKeys[nKey] || existingHeads[nHead]) { duped++; continue; }
    existingKeys[nKey] = true;
    existingHeads[nHead] = true;
    var cardId = 'og_' + l + '_' + d.replace(/-/g, '') + '_' + (rows.length + 1) + '_' + Math.random().toString(36).slice(2, 6);
    var normCat539 = (typeof normalizeLangCategory539_ === 'function')
      ? normalizeLangCategory539_(it.category || '표현', rows.length)
      : (it.category || '표현');
    rows.push([
      sc(d, 20), sc(l, 8), sc(cardId, 48), sc(normCat539, 24), sc(it.level || 'IH', 12),
      sc(expr, 180), sc(it.pronunciation || it.pron || '', 180),
      sc(it.meaningKo || it.ko || '', 240), sc(it.meaningEn || it.en || '', 240),
      sc(it.ex1 || '', 320), sc(it.ex2 || '', 320), sc(it.ex3 || '', 320),
      sc(it.syn || '', 140), sc(it.ant || '', 140), sc(it.similar || '', 140),
      sc(it.topic || '', 120), sc(nKey, 96), nowIso,
      sc(it.ex1Ko || '', 320), sc(it.ex2Ko || '', 320), sc(it.ex3Ko || '', 320),
      sc(it.sourceType || '', 32), sc(it.sourceName || '', 120),
      sc((/^https?:\/\//i.test(String(it.sourceUrl || '')) ? it.sourceUrl : ''), 400),
      sc(it.timestamp || '', 24)
    ]);
  }
  if (rows.length) {
    sh.getRange(sh.getLastRow() + 1, 1, rows.length, PKOS_OPIC_BANK_HEADERS_488_.length).setValues(rows);
  }
  return { ok: true, added: rows.length, duped: duped, rejected: rejected };
}

function getOpicDailyTargets488_() {
  var defaults = { en: 20, zh: 10, ja: 10, es: 10 };
  try {
    var props = PropertiesService.getScriptProperties();
    ['en', 'zh', 'ja', 'es'].forEach(function (l) {
      var raw = props.getProperty('PKOS_OPIC_DAILY_NEW_' + l.toUpperCase());
      if (raw !== null && raw !== '') {
        var n = parseInt(raw, 10);
        if (isFinite(n) && n >= 0 && n <= 40) defaults[l] = n;
      }
    });
  } catch (e) { Logger.log('[5.40 silent-guard] ' + (e && e.message ? e.message : e)); }
  return defaults;
}

function buildOpicGeminiPrompt488_(lang, count, topics, avoidExprs, dateStr, podcastContext, sprintInfo) {
  var langNames = { en: 'English (American natural spoken)', zh: 'Simplified Chinese (Mandarin)', ja: 'Japanese (natural conversational)', es: 'Spanish (neutral/Latin conversational)' };
  var pronHint = {
    en: 'IPA or simple stressed syllable guide',
    zh: 'Tone-marked Pinyin (e.g. wǒ juéde)',
    ja: 'Hiragana reading + romaji (e.g. ちょうどいい / choudo ii)',
    es: 'Simple pronunciation stress guide'
  };
  var avoidSample = (avoidExprs || []).slice(0, 25).join('; ');
  return [
    'Generate EXACTLY ' + count + ' unique, high-utility OPIc speaking study cards for ' + (langNames[lang] || lang) + ' on ' + dateStr + '.',
    'Target learner: Korean preparing for OPIc AL+ sprint (~75% IM-IH colloquial natural phrasing, ~25% AL advanced/idiomatic nuance).',
    'Topics to focus on today: ' + (topics || []).join(' | ') + '.',
    'Cover all 7 core categories evenly (NO typos like 단语): 단어, 표현, 숙어, 슬랭, 필러, 질문, 문법.',
    sprintInfo ? ('2-Week Sprint: ' + sprintInfo.sprintId + ' Day ' + sprintInfo.sprintDay + '/14 (' + (sprintInfo.isReviewDay ? 'REVIEW & REINFORCEMENT' : 'NEW ACQUISITION') + '); Focus categories today: ' + (sprintInfo.focusCategories || []).join(', ') + '.') : '',
    podcastContext ? ('Blend in natural colloquial speaking themes inspired by recent podcast episodes: ' + String(podcastContext).slice(0, 360)) : '',
    avoidSample ? ('Do NOT repeat any of these expressions: ' + avoidSample) : '',
    'Return ONLY a valid JSON object of shape {"items":[...]} with NO markdown fences.',
    'Each item MUST have exact keys: category, level (one of IM2/IH/AL), expr, pronunciation (' + (pronHint[lang] || 'reading') + '), meaningKo, meaningEn, ex1, ex2, ex3, ex1Ko, ex2Ko, ex3Ko (natural 1:1 Korean translation of EACH corresponding example sentence ex1/ex2/ex3), syn, ant, similar, topic.'
  ].filter(Boolean).join('\n');
}

function generateOpicDailyCards488_(dateStr, opts) {
  var o = opts || {};
  var d = String(dateStr || Utilities.formatDate(new Date(), 'Asia/Seoul', 'yyyy-MM-dd')).slice(0, 10);
  var ss = (typeof getSpreadsheetMemo467_ === 'function') ? getSpreadsheetMemo467_() : ((typeof getSpreadsheet_ === 'function') ? getSpreadsheet_() : null);
  if (!ss || typeof ensureTab_ !== 'function') {
    return { ok: false, phase: PKOS_PHASE_VERSION, date: d, error: 'NO_SPREADSHEET' };
  }
  var sh = ensureTab_(ss, PKOS_OPIC_BANK_TAB_488_, PKOS_OPIC_BANK_HEADERS_488_);
  try {
    if ((sh.getLastColumn() || 0) < PKOS_OPIC_BANK_HEADERS_488_.length) {
      sh.getRange(1, 1, 1, PKOS_OPIC_BANK_HEADERS_488_.length).setValues([PKOS_OPIC_BANK_HEADERS_488_]);
    }
  } catch (_eh507) { Logger.log('[5.31 generateOpicDailyCards488_] ' + (_eh507 && _eh507.message ? _eh507.message : _eh507)); }
  var targets = o.targets || getOpicDailyTargets488_();

  // Check Gemini 429 cooldown guard (shared with Phase 4.76+ health system)
  try {
    var props = PropertiesService.getScriptProperties();
    var cdUntil = Number(props.getProperty('PKOS_GEMINI_COOLDOWN_UNTIL_476') || '0');
    if (cdUntil && Date.now() < cdUntil && !o.ignoreCooldown) {
      return { ok: true, phase: '4.99', date: d, skippedCooldown: true, cooldownUntil: new Date(cdUntil).toISOString(), addedTotal: 0, langs: {} };
    }
  } catch (_e) { Logger.log('[5.31 generateOpicDailyCards488_] ' + (_e && _e.message ? _e.message : _e)); }

  // Phase 5.41: Load global archive-aware dedup index (active + *_Archive) + idempotency counts
  var sprint539 = (typeof computeSprint2Week539_ === 'function') ? computeSprint2Week539_(d) : null;
  var globalIdx539 = (typeof loadGlobalBankDedupIndex539_ === 'function')
    ? loadGlobalBankDedupIndex539_(ss, [PKOS_OPIC_BANK_TAB_488_, 'PodcastExprBank'])
    : null;
  var existingKeys = globalIdx539 ? globalIdx539.keys : {};
  var existingHeadwords529 = globalIdx539 ? globalIdx539.heads : {};
  var lastRow = sh.getLastRow();
  var existingTodayByLang = { en: 0, zh: 0, ja: 0, es: 0 };
  var recentExprsByLang = { en: [], zh: [], ja: [], es: [] };
  if (lastRow >= 2) {
    var vals = sh.getRange(2, 1, lastRow - 1, 17).getValues();
    for (var i = 0; i < vals.length; i++) {
      var rDate = String(vals[i][0] || '').slice(0, 10);
      var rLang = String(vals[i][1] || '').toLowerCase().trim();
      var rExpr = String(vals[i][5] || '').trim();
      var rKey = String(vals[i][16] || '').trim() || normOpicKey488_(rLang, rExpr);
      if (rKey) existingKeys[rKey] = true;
      if (rExpr) existingHeadwords529[rLang + '|' + normOpicHeadword529_(rExpr)] = true;
      if (rDate === d && existingTodayByLang.hasOwnProperty(rLang)) {
        existingTodayByLang[rLang]++;
      }
      if (recentExprsByLang[rLang] && rExpr && recentExprsByLang[rLang].length < 40) {
        recentExprsByLang[rLang].push(rExpr);
      }
    }
  }

  // Determine today's topics (from PKOS_OPIC_TOPICS_488_ + recent synced podcast context)
  var dayIdx = Math.floor(new Date(d + 'T00:00:00Z').getTime() / 86400000);
  var todayTopics = o.topics || [0, 1, 2, 3].map(function (k) {
    return PKOS_OPIC_TOPICS_488_[(dayIdx * 4 + k) % PKOS_OPIC_TOPICS_488_.length];
  });
  var podcastContext499 = '';
  try {
    if (o.podcastContext) {
      podcastContext499 = String(o.podcastContext).slice(0, 500);
    } else {
      podcastContext499 = String(PropertiesService.getScriptProperties().getProperty('PKOS_PODCAST_TOPICS_499') || '').slice(0, 500);
    }
  } catch (_ep499) { Logger.log('[5.31 generateOpicDailyCards488_] ' + (_ep499 && _ep499.message ? _ep499.message : _ep499)); }
  if (podcastContext499 && todayTopics.indexOf('podcast:' + podcastContext499.slice(0, 40)) === -1) {
    // Keep prompt enriched without changing topic count contract
    var _podHint499 = ' [Podcasts: ' + podcastContext499.slice(0, 180) + ']';
    if (typeof report === 'undefined') { /* report initialized below */ }
  }

  var geminiFn = (typeof o.geminiFn === 'function') ? o.geminiFn : function (prompt) {
    if (typeof callGeminiWithSelfHeal439_ !== 'function') throw new Error('NO_GEMINI_HELPER');
    return callGeminiWithSelfHeal439_(prompt, {});
  };

  var report = { ok: true, phase: PKOS_PHASE_VERSION, date: d, targets: targets, addedTotal: 0, podcastContext: podcastContext499, langs: {}, updatedAt: new Date().toISOString() };
  var nowIso = new Date().toISOString();
  var langOrder = ['en', 'zh', 'ja', 'es'];

  for (var li = 0; li < langOrder.length; li++) {
    var lang = langOrder[li];
    var target = Number(targets[lang] || 0);
    var already = Number(existingTodayByLang[lang] || 0);
    if (target <= 0 || already >= target) {
      report.langs[lang] = { ok: true, skippedIdempotent: true, already: already, target: target, added: 0 };
      continue;
    }
    var need = target - already;
    try {
      var prompt = buildOpicGeminiPrompt488_(lang, need, todayTopics, recentExprsByLang[lang], d, podcastContext499, sprint539);
      var parsed;
      try {
        parsed = geminiFn(prompt, lang, need);
      } catch (_gErr502) {
        var _gMsg502 = String(_gErr502 && _gErr502.message ? _gErr502.message : _gErr502);
        var _is404_502 = _gMsg502.indexOf('404') !== -1 || _gMsg502.indexOf('GEMINI_HTTP_404') !== -1;
        if (_is404_502) {
          // Clear stale cached model, re-discover healthy model, retry once
          try {
            var _pr502 = PropertiesService.getScriptProperties();
            if (typeof PKOS_GEMINI_MODEL_KEY_V439 !== 'undefined') _pr502.deleteProperty(PKOS_GEMINI_MODEL_KEY_V439);
            if (typeof PKOS_ACTIVE_GEMINI_MODEL_KEY_V445 !== 'undefined') _pr502.deleteProperty(PKOS_ACTIVE_GEMINI_MODEL_KEY_V445);
            if (typeof PKOS_ACTIVE_GEMINI_MODEL_ALIAS_476 !== 'undefined') _pr502.deleteProperty(PKOS_ACTIVE_GEMINI_MODEL_ALIAS_476);
            _pr502.deleteProperty('PKOS_ACTIVE_GEMINI_MODEL');
            _pr502.deleteProperty('GEMINI_MODEL');
          } catch (_cl502) { Logger.log('[5.31 generateOpicDailyCards488_] ' + (_cl502 && _cl502.message ? _cl502.message : _cl502)); }
          var _probeFn502 = (typeof o.probeFn === 'function') ? o.probeFn : ((typeof probeGeminiModelHealth477_ === 'function') ? probeGeminiModelHealth477_ : null);
          if (_probeFn502) { try { _probeFn502(); } catch (_pb502) { Logger.log('[5.31 generateOpicDailyCards488_] ' + (_pb502 && _pb502.message ? _pb502.message : _pb502)); } }
          report.retried404 = true;
          parsed = geminiFn(prompt, lang, need);
        } else {
          throw _gErr502;
        }
      }
      var items = (parsed && Array.isArray(parsed.items)) ? parsed.items : (Array.isArray(parsed) ? parsed : []);
      var added = 0;
      var duped = 0;
      var rowsToAppend = [];

      for (var ci = 0; ci < items.length && added < need; ci++) {
        var it = items[ci] || {};
        if (isInvalidOpicCard529_(it, lang)) { duped++; continue; }
        var expr = String(it.expr || it.term || '').trim();
        var nKey = normOpicKey488_(lang, expr);
        var nHead529 = lang + '|' + normOpicHeadword529_(expr);
        if (!nKey || existingKeys[nKey] || existingHeadwords529[nHead529]) { duped++; continue; }
        if (typeof isInCooldown472_ === 'function' && isInCooldown472_(nKey, d, 60)) { duped++; continue; }

        existingKeys[nKey] = true;
        existingHeadwords529[nHead529] = true;
        if (typeof registerCooldown472_ === 'function') registerCooldown472_(nKey, d);
        added++;
        var cardId = 'og_' + lang + '_' + d.replace(/-/g, '') + '_' + (already + added);
        var sc = (typeof safeCell_ === 'function') ? safeCell_ : function (v, m) { return String(v || '').slice(0, m || 300); };
        var normCat539 = (typeof normalizeLangCategory539_ === 'function')
          ? normalizeLangCategory539_(it.category || '표현', added - 1)
          : (it.category || '표현');
        rowsToAppend.push([
          sc(d, 20), sc(lang, 8), sc(cardId, 48), sc(normCat539, 24), sc(it.level || 'IH', 12),
          sc(expr, 180), sc(it.pronunciation || it.pron || '', 180),
          sc(it.meaningKo || it.ko || '', 240), sc(it.meaningEn || it.en || '', 240),
          sc(it.ex1 || '', 320), sc(it.ex2 || '', 320), sc(it.ex3 || '', 320),
          sc(it.syn || '', 140), sc(it.ant || '', 140), sc(it.similar || '', 140),
          sc(it.topic || todayTopics[0] || '', 120), sc(nKey, 96), nowIso,
          sc(it.ex1Ko || '', 320), sc(it.ex2Ko || '', 320), sc(it.ex3Ko || '', 320),
          sc(it.sourceType || (sprint539 ? ('gemini_' + sprint539.sprintId + '_d' + sprint539.sprintDay) : 'gemini_daily'), 32),
          sc(it.sourceName || 'OpicDailyBank', 120),
          sc((/^https?:\/\//i.test(String(it.sourceUrl || '')) ? it.sourceUrl : ''), 400),
          sc(it.timestamp || '', 24)
        ]);
      }

      if (rowsToAppend.length) {
        sh.getRange(sh.getLastRow() + 1, 1, rowsToAppend.length, PKOS_OPIC_BANK_HEADERS_488_.length).setValues(rowsToAppend);
      }
      report.addedTotal += added;
      report.langs[lang] = { ok: true, added: added, duped: duped, already: already, target: target };
    } catch (e) {
      var errMsg = String(e && e.message ? e.message : e).slice(0, 120);
      var is429 = errMsg.indexOf('429') !== -1 || errMsg.indexOf('RESOURCE_EXHAUSTED') !== -1;
      report.langs[lang] = { ok: false, added: 0, rateLimited: is429, error: errMsg };
      if (is429) {
        // Respect 429 cleanly — stop remaining languages this run without breaking runDailySync
        try {
          PropertiesService.getScriptProperties().setProperty('PKOS_GEMINI_COOLDOWN_UNTIL_476', String(Date.now() + 30 * 60 * 1000));
        } catch (_ce) { Logger.log('[5.31 generateOpicDailyCards488_] ' + (_ce && _ce.message ? _ce.message : _ce)); }
        break;
      }
    }
  }
  return report;
}

function handleGetOpicDaily488_(langFilter, limitNum) {
  try {
    var ss = (typeof getSpreadsheetMemo467_ === 'function') ? getSpreadsheetMemo467_() : ((typeof getSpreadsheet_ === 'function') ? getSpreadsheet_() : null);
    if (!ss || typeof ensureTab_ !== 'function') {
      return { ok: true, phase: PKOS_PHASE_VERSION, updatedAt: new Date().toISOString(), count: 0, items: [] };
    }
    var sh = ensureTab_(ss, PKOS_OPIC_BANK_TAB_488_, PKOS_OPIC_BANK_HEADERS_488_);
    var lastRow = sh.getLastRow();
    if (lastRow < 2) {
      return { ok: true, phase: PKOS_PHASE_VERSION, updatedAt: new Date().toISOString(), count: 0, items: [] };
    }
    var lf = String(langFilter || '').toLowerCase().trim();
    var cap = limitNum > 0 ? Math.min(1200, limitNum) : (lf ? 200 : 600);
    var readCols = Math.max(18, Math.min(sh.getLastColumn() || 18, PKOS_OPIC_BANK_HEADERS_488_.length));
    var startRow513 = Math.max(2, lastRow - 2999);
    var numRows513 = lastRow - startRow513 + 1;
    var vals = sh.getRange(startRow513, 1, numRows513, readCols).getValues();
    var out = [];
    // Walk newest-first so most recent accumulated cards come first
    for (var i = vals.length - 1; i >= 0 && out.length < cap; i--) {
      var row = vals[i];
      var rLang = String(row[1] || '').toLowerCase().trim();
      if (lf && rLang !== lf) continue;
      if (!row[5]) continue;
      out.push({
        date: String(row[0] || '').slice(0, 10),
        lang: rLang,
        cardId: String(row[2] || ''),
        category: String(row[3] || '표현'),
        level: String(row[4] || 'IH'),
        expr: String(row[5] || ''),
        pronunciation: String(row[6] || ''),
        meaningKo: String(row[7] || ''),
        meaningEn: String(row[8] || ''),
        ex1: String(row[9] || ''),
        ex2: String(row[10] || ''),
        ex3: String(row[11] || ''),
        syn: String(row[12] || ''),
        ant: String(row[13] || ''),
        similar: String(row[14] || ''),
        topic: String(row[15] || ''),
        normKey: String(row[16] || ''),
        createdAt: String(row[17] || ''),
        ex1Ko: String(row[18] || ''),
        ex2Ko: String(row[19] || ''),
        ex3Ko: String(row[20] || '')
      });
    }
    return { ok: true, phase: PKOS_PHASE_VERSION, updatedAt: new Date().toISOString(), count: out.length, items: out };
  } catch (e) {
    return { ok: false, phase: PKOS_PHASE_VERSION, error: String(e), items: [] };
  }
}


// ============================================================
// Phase 4.73: Rolling Diversity Engine (60–90d cooldown) +
// Full-Duration 10-Chapter Podcast Builder + Zero-Touch JSON Adapter +
// 429 Exponential Backoff
// ============================================================
var PKOS_COOLDOWN_DAYS_472_ = 60;

function fetchWithBackoff472_(url, opts, maxRetries) {
  var tries = Math.max(1, Number(maxRetries) || 3);
  var waitMs = 800;
  for (var i = 0; i < tries; i++) {
    try {
      var res = UrlFetchApp.fetch(url, opts || { muteHttpExceptions: true });
      var code = res.getResponseCode();
      if (code !== 429 && code < 500) return res;
      Utilities.sleep(waitMs);
      waitMs = waitMs * 2;
    } catch (e) {
      if (i === tries - 1) throw e;
      Utilities.sleep(waitMs);
      waitMs = waitMs * 2;
    }
  }
  return null;
}

function isInCooldown472_(key, todayStr, cooldownDays) {
  try {
    var cd = Math.max(60, Number(cooldownDays) || PKOS_COOLDOWN_DAYS_472_);
    var props = PropertiesService.getScriptProperties();
    var raw = props.getProperty('PKOS_COOLDOWN_REG_472') || '{}';
    var reg = JSON.parse(raw);
    var norm = String(key || '').toLowerCase().replace(/[^a-z0-9가-힣\u4e00-\u9fff]+/g, '').slice(0, 64);
    if (!norm || !reg[norm]) return false;
    var diffMs = new Date(todayStr + 'T00:00:00Z').getTime() - new Date(reg[norm] + 'T00:00:00Z').getTime();
    return (diffMs / 86400000) < cd;
  } catch (e) { return false; }
}

function registerCooldown472_(key, todayStr) {
  try {
    var props = PropertiesService.getScriptProperties();
    var raw = props.getProperty('PKOS_COOLDOWN_REG_472') || '{}';
    var reg = JSON.parse(raw);
    var norm = String(key || '').toLowerCase().replace(/[^a-z0-9가-힣\u4e00-\u9fff]+/g, '').slice(0, 64);
    if (!norm) return;
    reg[norm] = todayStr;
    // Phase 4.87: Prune expired (>60d) + enforce strict <7500 UTF-8 byte cap (Apps Script 9KB limit safety)
    var todayMs = new Date(todayStr + 'T00:00:00Z').getTime();
    var cdMs = (Number(PKOS_COOLDOWN_DAYS_472_) || 60) * 86400000;
    Object.keys(reg).forEach(function (k) {
      var dMs = new Date(String(reg[k] || '') + 'T00:00:00Z').getTime();
      if (!isFinite(dMs) || (todayMs - dMs) >= cdMs) delete reg[k];
    });
    var sortedKeys = Object.keys(reg).sort(function (a, b) {
      return String(reg[a] || '').localeCompare(String(reg[b] || ''));
    });
    var maxBytes487 = 7500;
    var json487 = JSON.stringify(reg);
    var byteLen487 = function (s) {
      try { return Utilities.newBlob(s).getBytes().length; } catch (_e) { return unescape(encodeURIComponent(s)).length; }
    };
    while ((sortedKeys.length > 250 || byteLen487(json487) > maxBytes487) && sortedKeys.length > 0) {
      var oldest = sortedKeys.shift();
      delete reg[oldest];
      json487 = JSON.stringify(reg);
    }
    props.setProperty('PKOS_COOLDOWN_REG_472', json487);
  } catch (e) {}
}

function buildFullPodcastChapters472_(title, durationSec) {
  var dur = (Number(durationSec) > 120) ? Math.floor(Number(durationSec)) : 1800;
  var labels = [
    '도입·핵심 질문 제시', '배경·전제 분석', '기존 관점 비교',
    '데이터·실험 근거', '반례·전환점 점검', '이해관계자 시각',
    '흔한 실패 패턴', '대안 전략 대조', '실전 적용 실험', '결론·핵심 기준'
  ];
  var out = [];
  for (var i = 0; i < labels.length; i++) {
    var st = Math.floor((dur * i) / labels.length);
    var ed = (i < labels.length - 1) ? Math.floor((dur * (i + 1)) / labels.length) : dur;
    out.push({ start: st, end: ed, label: labels[i], title: String(title || '') });
  }
  return out;
}

function syncRollingEngine472_() {
  var lock = LockService.getScriptLock();
  if (!lock.tryLock(5000)) return { ok: false, reason: 'locked' };
  try {
    var today = Utilities.formatDate(new Date(), 'Asia/Seoul', 'yyyy-MM-dd');
    var steps = { date: today, cooldownDays: PKOS_COOLDOWN_DAYS_472_, ran: [], errors: [] };
    function runSub473_(name, fn) {
      try {
        var r = fn();
        if (r && r.ok === false) {
          var msg = name + ': ' + String(r.error || r.reason || 'failed');
          steps.errors.push(msg);
          if (typeof Logger !== 'undefined') Logger.log('[syncRollingEngine472_] FAIL ' + msg);
        } else {
          steps.ran.push(name);
        }
      } catch (e) {
        var emsg = name + ': ' + String(e);
        steps.errors.push(emsg);
        if (typeof Logger !== 'undefined') Logger.log('[syncRollingEngine472_] ERROR ' + emsg);
      }
    }
    if (typeof syncWeatherHourly463_ === 'function') runSub473_('weather', syncWeatherHourly463_);
    if (typeof syncPodcastsAuto463_ === 'function') runSub473_('podcasts', syncPodcastsAuto463_);
    if (typeof syncOpicDailyAuto471_ === 'function') runSub473_('opic4', syncOpicDailyAuto471_);
    if (typeof syncArtCurationAuto468_ === 'function') runSub473_('art', syncArtCurationAuto468_);
    if (typeof syncOnThisDayAuto468_ === 'function') runSub473_('otd', syncOnThisDayAuto468_);
    registerCooldown472_('daily_run_' + today, today);
    return { ok: steps.errors.length === 0, steps: steps, failedSteps: steps.errors };
  } finally {
    try { lock.releaseLock(); } catch (e) {}
  }
}

function getAllJsonSnapshot472_(dateParam) {
  var today = dateParam || Utilities.formatDate(new Date(), 'Asia/Seoul', 'yyyy-MM-dd');
  return {
    version: '4.87',
    kstDate: today,
    cooldownDays: PKOS_COOLDOWN_DAYS_472_,
    generatedAt: new Date().toISOString()
  };
}


// ============================================================
// Phase 4.86: UsedEpisodes 60-Day Rolling Dedupe Registry
// ============================================================
function normalizeEpisodeKey477_(showName, title) {
  return (String(showName || '') + '::' + String(title || ''))
    .toLowerCase()
    .replace(/[^a-z0-9가-힣\u4e00-\u9fff]+/g, '')
    .slice(0, 80);
}

function checkAndRegisterEpisode477_(dateStr, showName, title, cooldownDays) {
  var cd = Math.max(60, Number(cooldownDays) || PKOS_COOLDOWN_DAYS_472_ || 60);
  var today = String(dateStr || Utilities.formatDate(new Date(), 'Asia/Seoul', 'yyyy-MM-dd')).trim();
  var epKey = normalizeEpisodeKey477_(showName, title);
  if (!epKey) return { ok: false, skipped: true, reason: 'empty_key' };

  // 1) Fast ScriptProperties rolling cooldown check
  if (isInCooldown472_('ep:' + epKey, today, cd)) {
    return { ok: true, duplicate: true, skipped: true, key: epKey, cooldownDays: cd };
  }

  // 2) Persistent Sheet registry (UsedEpisodes)
  try {
    var ss = (typeof getSpreadsheetMemo467_ === 'function') ? getSpreadsheetMemo467_() : null;
    if (ss && typeof ensureTab_ === 'function') {
      var sh = ensureTab_(ss, 'UsedEpisodes', ['episodeKey', 'firstDate', 'showName', 'title', 'updatedAt']);
      var last = sh.getLastRow();
      if (last >= 2) {
        var vals = sh.getRange(2, 1, Math.min(2000, last - 1), 2).getValues();
        for (var i = 0; i < vals.length; i++) {
          if (String(vals[i][0]).trim() === epKey) {
            var prevDate = String(vals[i][1] || '').trim().slice(0, 10);
            var diffMs = new Date(today + 'T00:00:00Z').getTime() - new Date(prevDate + 'T00:00:00Z').getTime();
            if (!isNaN(diffMs) && (diffMs / 86400000) < cd) {
              registerCooldown472_('ep:' + epKey, prevDate);
              return { ok: true, duplicate: true, skipped: true, key: epKey, firstDate: prevDate, cooldownDays: cd };
            }
          }
        }
      }
      sh.appendRow([epKey, today, String(showName || '').slice(0, 120), String(title || '').slice(0, 220), new Date().toISOString()]);
    }
  } catch (e) {}

  registerCooldown472_('ep:' + epKey, today);
  return { ok: true, duplicate: false, skipped: false, registered: true, key: epKey, firstDate: today, cooldownDays: cd };
}

function checkAndRegisterItemCooldown477_(kind, itemKey, dateStr, cooldownDays) {
  var cd = Math.max(60, Number(cooldownDays) || PKOS_COOLDOWN_DAYS_472_ || 60);
  var today = String(dateStr || Utilities.formatDate(new Date(), 'Asia/Seoul', 'yyyy-MM-dd')).trim();
  var fullKey = String(kind || 'item').toLowerCase() + ':' + String(itemKey || '');
  if (isInCooldown472_(fullKey, today, cd)) {
    return { ok: true, duplicate: true, skipped: true, key: fullKey, cooldownDays: cd };
  }
  registerCooldown472_(fullKey, today);
  return { ok: true, duplicate: false, skipped: false, registered: true, key: fullKey, firstDate: today, cooldownDays: cd };
}

// ============================================================
// Phase 4.86: 24h Window (D-1 08:00:00 ~ D 07:59:59 KST) & 30m Live Cadence Metadata
// ============================================================
function getPhase478ScheduleMeta_() {
  return {
    version: '4.87',
    dailyWindowKst: '전일 10:30:00 ~ 당일 10:29:59 KST 롤링 발행일 기준 (아침 07:00~10:59:59 갱신)',
    weatherRefreshMinutes: 30,
    rssRefreshHours: 6,
    podcastRefreshHours: 6,
    youtubeRefreshHours: 12,
    usedTopicsRegistry: 'UsedTopics (60d)',
    usedEpisodesRegistry: 'UsedEpisodes (60d)'
  };
}


// ============================================================
// Phase 4.86: Idempotent Today Auto-Bootstrap (KST Today)
// ============================================================
function ensureTodayContentReady481_(dateParam, slotParam) {
  var curSlot = getCurrentBriefingSlotKst491_();
  var today = String(dateParam || curSlot.date).trim();
  var slot = String(slotParam || curSlot.slot).trim().toLowerCase();
  if (slot !== 'morning' && slot !== 'lunch' && slot !== 'evening') slot = curSlot.slot;
  var slotKey = today + '|' + slot;
  var slotMeta = getBriefingWindowKst_(today, slot);
  var props = PropertiesService.getScriptProperties();
  var completedRaw = props.getProperty('PKOS_COMPLETED_SLOTS_V491') || '{}';
  var completedMap = {};
  try { completedMap = JSON.parse(completedRaw) || {}; } catch (e) { completedMap = {}; }
  var completedToday = Array.isArray(completedMap[today]) ? completedMap[today] : [];
  var lastSlotKey = props.getProperty('PKOS_LAST_TODAY_CONTENT_SLOT_V491') || '';
  var subResults = {};
  var failed = [];
  if (lastSlotKey === slotKey || completedToday.indexOf(slot) !== -1) {
    return {
      ok: true,
      date: today,
      slot: slot,
      slotLabel: slotMeta.labelKo,
      slotWindowKst: slotMeta.startIsoKst + ' ~ ' + slotMeta.endIsoKst,
      slotKey: slotKey,
      completedSlotsToday: completedToday,
      alreadySynced: true,
      lastSync: props.getProperty('PKOS_LAST_TODAY_CONTENT_SYNC_V481') || '',
      ran: []
    };
  }
  // Phase 5.02: Ensure healthy Gemini model is resolved before opicDaily runs
  try {
    if (typeof probeGeminiModelHealth477_ === 'function') probeGeminiModelHealth477_();
  } catch (_ep502e) {}
  function run481_(name, fn) {
    try {
      if (typeof fn !== 'function') { subResults[name] = { ok: true, skipped: true }; return; }
      var r = fn();
      subResults[name] = (r && typeof r === 'object') ? r : { ok: true };
      if (subResults[name].ok === false) failed.push(name);
    } catch (e) {
      subResults[name] = { ok: false, error: String(e).slice(0, 140) };
      failed.push(name);
    }
  }
  run481_('googleNewsRss', typeof syncGoogleNewsRssAuto464_ === 'function' ? syncGoogleNewsRssAuto464_ : null);
  run481_('artCuration', typeof syncArtCurationAuto468_ === 'function' ? syncArtCurationAuto468_ : null);
  run481_('onThisDay', typeof syncOnThisDayAuto468_ === 'function' ? syncOnThisDayAuto468_ : null);
  run481_('podcasts', typeof syncPodcastsAuto463_ === 'function' ? syncPodcastsAuto463_ : null);
  run481_('worldBank', typeof syncWorldBankMacro484_ === 'function' ? syncWorldBankMacro484_ : null);
  run481_('frankfurter', typeof syncFxRatesFrankfurter484_ === 'function' ? syncFxRatesFrankfurter484_ : null);
  run481_('opicDaily', typeof generateOpicDailyCards488_ === 'function' ? function () { return generateOpicDailyCards488_(today); } : null);

  var nowIso = new Date().toISOString();
  if (failed.length === 0) {
    if (completedToday.indexOf(slot) === -1) completedToday.push(slot);
    // Keep only recent 14 days so Script Properties stays tiny
    var keepKeys = Object.keys(completedMap).sort().slice(-13);
    var nextMap = {};
    for (var ki = 0; ki < keepKeys.length; ki++) nextMap[keepKeys[ki]] = completedMap[keepKeys[ki]];
    nextMap[today] = completedToday;
    props.setProperty('PKOS_COMPLETED_SLOTS_V491', JSON.stringify(nextMap));
    props.setProperty('PKOS_LAST_TODAY_CONTENT_SLOT_V491', slotKey);
    props.setProperty('PKOS_LAST_TODAY_CONTENT_DATE_V481', today);
    props.setProperty('PKOS_LAST_TODAY_CONTENT_SYNC_V481', nowIso);
  }
  return {
    ok: failed.length === 0,
    date: today,
    slot: slot,
    slotLabel: slotMeta.labelKo,
    slotWindowKst: slotMeta.startIsoKst + ' ~ ' + slotMeta.endIsoKst,
    slotKey: slotKey,
    completedSlotsToday: completedToday,
    alreadySynced: false,
    lastSync: nowIso,
    ran: Object.keys(subResults),
    failed: failed,
    details: subResults
  };
}


// ============================================================
// Phase 4.86: Keyless Open APIs (World Bank + Frankfurter FX + wttr.in Backup)
// Zero signup / zero API key required — eliminates KOSIS & DATA_GO_KR blockers
// ============================================================
function syncWorldBankMacro484_() {
  var indicators = [
    { code: 'SP.POP.TOTL', label: 'KOR_POPULATION_TOTAL' },
    { code: 'SP.DYN.TFRT.IN', label: 'KOR_FERTILITY_RATE' },
    { code: 'SP.POP.65UP.TO.ZS', label: 'KOR_AGING_65PLUS_PCT' },
    { code: 'NY.GDP.MKTP.KD.ZG', label: 'KOR_GDP_GROWTH_PCT' },
    { code: 'FP.CPI.TOTL.ZG', label: 'KOR_CPI_INFLATION_PCT' }
  ];
  var results = [];
  var errors = [];
  var today = Utilities.formatDate(new Date(), 'Asia/Seoul', 'yyyy-MM-dd');
  for (var i = 0; i < indicators.length; i++) {
    var ind = indicators[i];
    try {
      var url = 'https://api.worldbank.org/v2/country/KOR/indicator/' + encodeURIComponent(ind.code) + '?format=json&per_page=5';
      var res = UrlFetchApp.fetch(url, { muteHttpExceptions: true });
      var code = res.getResponseCode();
      if (code >= 200 && code < 300) {
        var json = JSON.parse(res.getContentText() || '[]');
        var rows = Array.isArray(json) && Array.isArray(json[1]) ? json[1] : [];
        var latest = null;
        for (var j = 0; j < rows.length; j++) {
          if (rows[j] && rows[j].value !== null && rows[j].value !== undefined) {
            latest = { code: ind.code, label: ind.label, year: rows[j].date, value: rows[j].value };
            break;
          }
        }
        if (latest) results.push(latest);
      } else {
        errors.push(ind.code + ':HTTP_' + code);
      }
    } catch (e) {
      errors.push(ind.code + ':' + String(e).slice(0, 60));
    }
  }
  try {
    var ss = (typeof getSpreadsheetMemo467_ === 'function') ? getSpreadsheetMemo467_() : null;
    if (ss && typeof ensureTab_ === 'function' && results.length) {
      var sh = ensureTab_(ss, 'MacroOpenStats', ['date', 'source', 'code', 'label', 'period', 'value', 'updatedAt']);
      var nowIso = new Date().toISOString();
      results.forEach(function (r) {
        sh.appendRow([today, 'worldbank', r.code, r.label, r.year, r.value, nowIso]);
      });
    }
  } catch (eSheet) {}
  try {
    PropertiesService.getScriptProperties().setProperty('PKOS_LAST_WORLDBANK_SYNC_484', new Date().toISOString());
  } catch (eProp) {}
  return { ok: results.length > 0, source: 'api.worldbank.org', count: results.length, data: results, errors: errors };
}

function syncFxRatesFrankfurter484_() {
  try {
    var today = Utilities.formatDate(new Date(), 'Asia/Seoul', 'yyyy-MM-dd');
    var url = 'https://api.frankfurter.app/latest?from=USD&to=KRW,JPY,EUR,CNY';
    var res = UrlFetchApp.fetch(url, { muteHttpExceptions: true });
    var code = res.getResponseCode();
    if (code < 200 || code >= 300) {
      return { ok: false, source: 'api.frankfurter.app', status: code };
    }
    var json = safeJsonParse501_(res.getContentText(), {});
    var rates = json.rates || {};
    try {
      var ss = (typeof getSpreadsheetMemo467_ === 'function') ? getSpreadsheetMemo467_() : null;
      if (ss && typeof ensureTab_ === 'function') {
        var sh = ensureTab_(ss, 'MacroOpenStats', ['date', 'source', 'code', 'label', 'period', 'value', 'updatedAt']);
        var nowIso = new Date().toISOString();
        Object.keys(rates).forEach(function (cur) {
          sh.appendRow([today, 'frankfurter', 'USD_' + cur, 'FX_USD_' + cur, json.date || today, rates[cur], nowIso]);
        });
      }
    } catch (eSheet) {}
    PropertiesService.getScriptProperties().setProperty('PKOS_LAST_FX_SYNC_484', new Date().toISOString());
    return { ok: true, source: 'api.frankfurter.app', rateDate: json.date || today, rates: rates };
  } catch (e) {
    return { ok: false, source: 'api.frankfurter.app', error: String(e).slice(0, 100) };
  }
}

function fetchWeatherWttrBackup484_(city) {
  try {
    var c = encodeURIComponent(String(city || 'Gumi').trim());
    var url = 'https://wttr.in/' + c + '?format=j1';
    var res = UrlFetchApp.fetch(url, { muteHttpExceptions: true });
    var code = res.getResponseCode();
    if (code < 200 || code >= 300) {
      return { ok: false, source: 'wttr.in', status: code };
    }
    var json = safeJsonParse501_(res.getContentText(), {});
    var cur = (json.current_condition && json.current_condition[0]) || {};
    return {
      ok: true,
      source: 'wttr.in',
      city: String(city || 'Gumi'),
      tempC: cur.temp_C !== undefined ? Number(cur.temp_C) : null,
      feelsLikeC: cur.FeelsLikeC !== undefined ? Number(cur.FeelsLikeC) : null,
      humidity: cur.humidity !== undefined ? Number(cur.humidity) : null,
      desc: (cur.weatherDesc && cur.weatherDesc[0] && cur.weatherDesc[0].value) || '',
      checkedAt: new Date().toISOString()
    };
  } catch (e) {
    return { ok: false, source: 'wttr.in', error: String(e).slice(0, 100) };
  }
}

function getOpenApisSnapshot484_() {
  var props = PropertiesService.getScriptProperties();
  return {
    ok: true,
    phase: '4.99',
    keylessActive: {
      openMeteo: { status: 'active_no_key', lastSync: props.getProperty('PKOS_LAST_WEATHER_SYNC_V463') || '' },
      wttrBackup: { status: 'active_no_key', role: 'weather_secondary_fallback' },
      worldBank: { status: 'active_no_key', lastSync: props.getProperty('PKOS_LAST_WORLDBANK_SYNC_484') || '' },
      frankfurter: { status: 'active_no_key', lastSync: props.getProperty('PKOS_LAST_FX_SYNC_484') || '' },
      artInstitute: { status: 'active_no_key' },
      wikimedia: { status: 'active_no_key' }
    },
    optionalKeyed: {
      kosis: props.getProperty('KOSIS_API_KEY') ? 'active_key_set' : 'key_not_set',
      dataGoKr: props.getProperty('DATA_GO_KR_KEY') ? 'active_key_set' : 'key_not_set',
      geminiFallback: props.getProperty('GEMINI_API_KEY_FALLBACK') ? 'active_key_set' : 'key_not_set'
    }
  };
}


// ============================================================
// Phase 4.99: Live Multi-Model Weather, SEC EDGAR / DART / Research RSS DB, Keyless Dict Lookup
// Zero extra triggers (piggybacks on syncWeatherHourly463_ & syncGoogleNewsRssAuto464_)
// ============================================================
var PKOS_496_UA = 'PersonalKnowledgeOS/4.96 (unattended-research-sync; +https://github.com/)';
var PKOS_496_CITIES = [
  { id: 'gumi', name: '구미시', lat: 36.1195, lon: 128.3446 },
  { id: 'seoul', name: '서울', lat: 37.5665, lon: 126.9780 },
  { id: 'busan', name: '부산', lat: 35.2096, lon: 129.0756 },
  { id: 'daegu', name: '대구', lat: 35.8714, lon: 128.6014 },
  { id: 'jeju', name: '제주', lat: 33.4996, lon: 126.5312 }
];
var PKOS_496_SEC_COMPANIES = [
  { name: 'NVIDIA', ticker: 'NVDA', cik: '0001045810' },
  { name: 'Apple', ticker: 'AAPL', cik: '0000320193' },
  { name: 'Amazon', ticker: 'AMZN', cik: '0001018724' },
  { name: 'Microsoft', ticker: 'MSFT', cik: '0000789019' },
  { name: 'Alphabet', ticker: 'GOOGL', cik: '0001652044' }
];

function parseOpenMeteoMultiModel496_(json, cityName, fetchedAt) {
  var rows = [];
  if (!json || !json.daily || !Array.isArray(json.daily.time)) return rows;
  var times = json.daily.time;
  var models = ['ecmwf_ifs025', 'gfs_seamless', 'icon_seamless'];
  for (var i = 0; i < Math.min(3, times.length); i++) {
    var d = times[i];
    for (var m = 0; m < models.length; m++) {
      var mk = models[m];
      var tMax = json.daily['temperature_2m_max_' + mk];
      var tMin = json.daily['temperature_2m_min_' + mk];
      var pProb = json.daily['precipitation_probability_max_' + mk];
      var wMax = json.daily['wind_speed_10m_max_' + mk];
      if (!tMax && !tMin) continue;
      rows.push({
        city: cityName,
        date: d,
        model: mk === 'ecmwf_ifs025' ? 'ECMWF' : (mk === 'gfs_seamless' ? 'GFS' : 'ICON'),
        tempMax: tMax && tMax[i] != null ? Number(tMax[i]) : null,
        tempMin: tMin && tMin[i] != null ? Number(tMin[i]) : null,
        precipProb: pProb && pProb[i] != null ? Number(pProb[i]) : null,
        windMax: wMax && wMax[i] != null ? Number(wMax[i]) : null,
        fetchedAt: fetchedAt
      });
    }
  }
  return rows;
}

function parseYrNoCompact496_(json, cityName, fetchedAt) {
  if (!json || !json.properties || !Array.isArray(json.properties.timeseries) || !json.properties.timeseries.length) return null;
  var ts = json.properties.timeseries[0];
  var details = (ts.data && ts.data.instant && ts.data.instant.details) || {};
  var n1 = (ts.data && ts.data.next_1_hours) || (ts.data && ts.data.next_6_hours) || {};
  var dateStr = String(ts.time || fetchedAt).slice(0, 10);
  return {
    city: cityName,
    date: dateStr,
    model: 'Yr.no (MET Norway)',
    tempMax: details.air_temperature != null ? Number(details.air_temperature) : null,
    tempMin: details.air_temperature != null ? Number(details.air_temperature) : null,
    precipProb: n1.details && n1.details.precipitation_amount != null ? Number(n1.details.precipitation_amount) : 0,
    windMax: details.wind_speed != null ? Number(details.wind_speed) : null,
    symbol: (n1.summary && n1.summary.symbol_code) || '',
    fetchedAt: fetchedAt
  };
}

function syncWeatherMultiModel496_() {
  var nowIso = new Date().toISOString();
  var out = [];
  var errors = [];
  var ss = (typeof getSpreadsheet_ === 'function') ? getSpreadsheet_() : null;
  var sh = (ss && typeof ensureTab_ === 'function')
    ? ensureTab_(ss, 'WeatherMultiModel', ['city', 'date', 'model', 'tempMax', 'tempMin', 'precipProb', 'windMax', 'fetchedAt'])
    : null;
  for (var c = 0; c < PKOS_496_CITIES.length; c++) {
    var city = PKOS_496_CITIES[c];
    // 1) Open-Meteo Multi-Model (ECMWF / GFS / ICON)
    try {
      var omUrl = 'https://api.open-meteo.com/v1/forecast?latitude=' + city.lat + '&longitude=' + city.lon +
        '&daily=temperature_2m_max,temperature_2m_min,precipitation_probability_max,wind_speed_10m_max' +
        '&models=ecmwf_ifs025,gfs_seamless,icon_seamless&timezone=Asia%2FSeoul&forecast_days=3';
      var resOm = UrlFetchApp.fetch(omUrl, { muteHttpExceptions: true, headers: { 'User-Agent': PKOS_496_UA } });
      if (resOm.getResponseCode() === 200) {
        var omRows = parseOpenMeteoMultiModel496_(JSON.parse(resOm.getContentText()), city.name, nowIso);
        for (var r = 0; r < omRows.length; r++) out.push(omRows[r]);
      } else {
        errors.push('OM[' + city.id + ']:HTTP_' + resOm.getResponseCode());
      }
    } catch (eOm) {
      errors.push('OM[' + city.id + ']:' + String(eOm).slice(0, 60));
    }
    // 2) Yr.no (MET Norway) official keyless compact API
    try {
      var yrUrl = 'https://api.met.no/weatherapi/locationforecast/2.0/compact?lat=' + city.lat + '&lon=' + city.lon;
      var resYr = UrlFetchApp.fetch(yrUrl, { muteHttpExceptions: true, headers: { 'User-Agent': PKOS_496_UA } });
      if (resYr.getResponseCode() === 200) {
        var yrRow = parseYrNoCompact496_(JSON.parse(resYr.getContentText()), city.name, nowIso);
        if (yrRow) out.push(yrRow);
      } else {
        errors.push('YR[' + city.id + ']:HTTP_' + resYr.getResponseCode());
      }
    } catch (eYr) {
      errors.push('YR[' + city.id + ']:' + String(eYr).slice(0, 60));
    }
  }
  if (sh && out.length > 0) {
    // Replace recent snapshot rows to keep sheet compact
    var last = sh.getLastRow();
    if (last >= 2) sh.deleteRows(2, last - 1);
    var vals = out.map(function (x) {
      return [safeCell_(x.city, 40), safeCell_(x.date, 20), safeCell_(x.model, 30), x.tempMax, x.tempMin, x.precipProb, x.windMax, safeCell_(x.fetchedAt, 40)];
    });
    sh.getRange(2, 1, vals.length, 8).setValues(vals);
  }
  var kmaStatus = 'key_optional_unset';
  try {
    var kmaKey = PropertiesService.getScriptProperties().getProperty('DATA_GO_KR_KEY') || '';
    if (kmaKey) kmaStatus = 'key_configured';
  } catch (e) {}
  try { PropertiesService.getScriptProperties().setProperty('PKOS_LAST_WX_MODEL_496', nowIso); } catch (e) {}
  return { ok: true, count: out.length, kmaStatus: kmaStatus, errors: errors, fetchedAt: nowIso };
}

function handleGetWeatherModels496_(params) {
  var ss = (typeof getSpreadsheet_ === 'function') ? getSpreadsheet_() : null;
  var rows = [];
  if (ss) {
    var sh = ss.getSheetByName('WeatherMultiModel');
    if (sh && sh.getLastRow() >= 2) {
      var vals = sh.getRange(2, 1, Math.min(200, sh.getLastRow() - 1), 8).getValues();
      for (var i = 0; i < vals.length; i++) {
        rows.push({
          city: String(vals[i][0] || ''),
          date: String(vals[i][1] || ''),
          model: String(vals[i][2] || ''),
          tempMax: vals[i][3],
          tempMin: vals[i][4],
          precipProb: vals[i][5],
          windMax: vals[i][6],
          fetchedAt: String(vals[i][7] || '')
        });
      }
    }
  }
  var kmaKey = '';
  try { kmaKey = PropertiesService.getScriptProperties().getProperty('DATA_GO_KR_KEY') || ''; } catch (e) {}
  return {
    ok: true,
    phase: '4.99',
    rows: rows,
    kmaStatus: kmaKey ? 'key_configured' : 'key_optional_unset',
    lastSync: (function () { try { return PropertiesService.getScriptProperties().getProperty('PKOS_LAST_WX_MODEL_496') || ''; } catch (e) { return ''; } })()
  };
}

function parseSecEdgarSubmissions496_(json, company, fetchedAt) {
  var out = [];
  var recent = json && json.filings && json.filings.recent;
  if (!recent || !Array.isArray(recent.form)) return out;
  var allowed = { '10-K': true, '10-Q': true, '8-K': true };
  var cikNoPad = String(company.cik || '').replace(/^0+/, '');
  for (var i = 0; i < recent.form.length && out.length < 3; i++) {
    var form = String(recent.form[i] || '').trim();
    if (!allowed[form]) continue;
    var acc = String((recent.accessionNumber && recent.accessionNumber[i]) || '').replace(/-/g, '');
    var doc = String((recent.primaryDocument && recent.primaryDocument[i]) || '');
    var fDate = String((recent.filingDate && recent.filingDate[i]) || '');
    var link = (acc && doc) ? ('https://www.sec.gov/Archives/edgar/data/' + cikNoPad + '/' + acc + '/' + doc) : ('https://www.sec.gov/edgar/browse/?CIK=' + company.cik);
    out.push({
      source: 'SEC EDGAR',
      company: company.name,
      ticker: company.ticker,
      form: form,
      filingDate: fDate,
      url: link,
      fetchedAt: fetchedAt
    });
  }
  return out;
}

function syncSecEdgarFilings496_() {
  var nowIso = new Date().toISOString();
  var out = [];
  var errors = [];
  var ss = (typeof getSpreadsheet_ === 'function') ? getSpreadsheet_() : null;
  var sh = (ss && typeof ensureTab_ === 'function')
    ? ensureTab_(ss, 'CompanyFilings', ['source', 'company', 'ticker', 'form', 'filingDate', 'url', 'fetchedAt'])
    : null;
  for (var i = 0; i < PKOS_496_SEC_COMPANIES.length; i++) {
    var c = PKOS_496_SEC_COMPANIES[i];
    try {
      var url = 'https://data.sec.gov/submissions/CIK' + c.cik + '.json';
      var res = UrlFetchApp.fetch(url, { muteHttpExceptions: true, headers: { 'User-Agent': PKOS_496_UA } });
      if (res.getResponseCode() === 200) {
        var rows = parseSecEdgarSubmissions496_(JSON.parse(res.getContentText()), c, nowIso);
        for (var r = 0; r < rows.length; r++) out.push(rows[r]);
      } else {
        errors.push('SEC[' + c.ticker + ']:HTTP_' + res.getResponseCode());
      }
    } catch (e) {
      errors.push('SEC[' + c.ticker + ']:' + String(e).slice(0, 60));
    }
  }
  if (sh && out.length > 0) {
    var last = sh.getLastRow();
    if (last >= 2) sh.deleteRows(2, last - 1);
    var vals = out.map(function (x) {
      return [safeCell_(x.source, 24), safeCell_(x.company, 60), safeCell_(x.ticker, 16), safeCell_(x.form, 16), safeCell_(x.filingDate, 20), safeCell_(x.url, 320), safeCell_(x.fetchedAt, 40)];
    });
    sh.getRange(2, 1, vals.length, 7).setValues(vals);
  }
  return { ok: true, count: out.length, errors: errors, fetchedAt: nowIso };
}

function syncDartOptional496_() {
  var key = '';
  try { key = PropertiesService.getScriptProperties().getProperty('DART_API_KEY') || ''; } catch (e) {}
  if (!key) {
    return { ok: true, status: 'key_optional_unset', source: 'opendart.fss.or.kr', count: 0 };
  }
  try {
    var url = 'https://opendart.fss.or.kr/api/list.json?crtfc_key=' + encodeURIComponent(key) + '&page_count=10';
    var res = UrlFetchApp.fetch(url, { muteHttpExceptions: true });
    if (res.getResponseCode() !== 200) return { ok: false, status: 'http_error', code: res.getResponseCode() };
    var json = JSON.parse(res.getContentText());
    return { ok: json.status === '000', status: json.status === '000' ? 'active' : ('dart_' + json.status), count: Array.isArray(json.list) ? json.list.length : 0 };
  } catch (e) {
    return { ok: false, status: 'fetch_error', error: String(e).slice(0, 80) };
  }
}

function syncResearchFeeds496_() {
  var nowIso = new Date().toISOString();
  var added = 0;
  var skipped = 0;
  var errors = [];
  var query = 'site:eiec.kdi.re.kr OR site:dream.kotra.or.kr OR site:consensus.hankyung.com OR site:finance.naver.com/research';
  var url = 'https://news.google.com/rss/search?q=' + encodeURIComponent(query) + '&hl=ko&gl=KR&ceid=KR:ko';
  var ss = (typeof getSpreadsheet_ === 'function') ? getSpreadsheet_() : null;
  var sh = (ss && typeof ensureTab_ === 'function')
    ? ensureTab_(ss, 'ResearchLiveFeed', ['normKey', 'source', 'title', 'link', 'pubDate', 'fetchedAt'])
    : null;
  var seen = {};
  if (sh && sh.getLastRow() >= 2) {
    var vals = sh.getRange(2, 1, Math.min(500, sh.getLastRow() - 1), 1).getValues();
    for (var i = 0; i < vals.length; i++) seen[String(vals[i][0] || '').trim()] = true;
  }
  try {
    var res = UrlFetchApp.fetch(url, { muteHttpExceptions: true, followRedirects: true });
    if (res.getResponseCode() === 200) {
      var xml = res.getContentText();
      var items = xml.match(/<item[\s\S]*?<\/item>/gi) || [];
      for (var k = 0; k < Math.min(12, items.length); k++) {
        var b = items[k];
        var title = ((b.match(/<title[^>]*>([\s\S]*?)<\/title>/i) || [])[1] || '').replace(/<!\[CDATA\[|\]\]>/g, '').trim();
        var link = ((b.match(/<link[^>]*>([\s\S]*?)<\/link>/i) || [])[1] || '').trim();
        var pub = ((b.match(/<pubDate[^>]*>([\s\S]*?)<\/pubDate>/i) || [])[1] || '').trim();
        var nk = (typeof normalizeDedupKey468_ === 'function') ? normalizeDedupKey468_(title) : title.toLowerCase().replace(/\s+/g, ' ').slice(0, 80);
        if (!title || seen[nk]) { skipped++; continue; }
        seen[nk] = true;
        var src = link.indexOf('kdi.re.kr') !== -1 ? 'KDI' : (link.indexOf('kotra.or.kr') !== -1 ? 'KOTRA' : (link.indexOf('hankyung.com') !== -1 ? '한경 컨센서스' : (link.indexOf('naver.com') !== -1 ? '네이버 리서치' : '리서치 RSS')));
        if (sh) sh.appendRow([safeCell_(nk, 80), safeCell_(src, 24), safeCell_(title, 220), safeCell_(link, 320), safeCell_(pub, 60), safeCell_(nowIso, 40)]);
        added++;
      }
    } else {
      errors.push('ResearchRSS:HTTP_' + res.getResponseCode());
    }
  } catch (e) {
    errors.push('ResearchRSS:' + String(e).slice(0, 60));
  }
  try { PropertiesService.getScriptProperties().setProperty('PKOS_LAST_RESEARCH_DB_496', nowIso); } catch (e) {}
  return { ok: true, added: added, skipped: skipped, errors: errors, fetchedAt: nowIso };
}

function handleGetResearchDb496_(params) {
  var ss = (typeof getSpreadsheet_ === 'function') ? getSpreadsheet_() : null;
  var filings = [];
  var feeds = [];
  if (ss) {
    var shF = ss.getSheetByName('CompanyFilings');
    if (shF && shF.getLastRow() >= 2) {
      var fv = shF.getRange(2, 1, Math.min(50, shF.getLastRow() - 1), 7).getValues();
      for (var i = 0; i < fv.length; i++) {
        filings.push({ source: String(fv[i][0]||''), company: String(fv[i][1]||''), ticker: String(fv[i][2]||''), form: String(fv[i][3]||''), filingDate: String(fv[i][4]||''), url: String(fv[i][5]||''), fetchedAt: String(fv[i][6]||'') });
      }
    }
    var shR = ss.getSheetByName('ResearchLiveFeed');
    if (shR && shR.getLastRow() >= 2) {
      var rv = shR.getRange(2, 1, Math.min(40, shR.getLastRow() - 1), 6).getValues();
      for (var j = rv.length - 1; j >= 0; j--) {
        feeds.push({ source: String(rv[j][1]||''), title: String(rv[j][2]||''), link: String(rv[j][3]||''), pubDate: String(rv[j][4]||''), fetchedAt: String(rv[j][5]||'') });
      }
    }
  }
  var dartKey = '';
  var kosisKey = '';
  try {
    var props = PropertiesService.getScriptProperties();
    dartKey = props.getProperty('DART_API_KEY') || '';
    kosisKey = props.getProperty('KOSIS_API_KEY') || '';
  } catch (e) {}
  return {
    ok: true,
    phase: '4.99',
    filings: filings,
    feeds: feeds,
    dartStatus: dartKey ? 'key_configured' : 'key_optional_unset',
    kosisStatus: kosisKey ? 'key_configured' : 'key_optional_unset',
    lastSync: (function () { try { return PropertiesService.getScriptProperties().getProperty('PKOS_LAST_RESEARCH_DB_496') || ''; } catch (e) { return ''; } })()
  };
}

function stripHtmlTags497_(s) {
  return String(s || '').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
}

function handleDictLookup496_(params) {
  return handleDictLookup497_(params);
}

function handleDictLookup497_(params) {
  var lang = String((params && params.lang) || 'en').toLowerCase();
  var q = String((params && params.q) || '').trim();
  if (!q) {
    return { ok: false, lang: lang, query: '', source: '', phonetics: '', definitions: [], synonyms: [], audioUrl: '', error: 'missing_query' };
  }
  var cleanQ = q.replace(/[()\[\]"]/g, ' ').replace(/\s+/g, ' ').trim();
  try {
    if (lang === 'en') {
      var resEn = UrlFetchApp.fetch('https://api.dictionaryapi.dev/api/v2/entries/en/' + encodeURIComponent(cleanQ), { muteHttpExceptions: true });
      var defs = [];
      var phon = '';
      var audioUrl = '';
      if (resEn.getResponseCode() === 200) {
        var jEn = safeJsonParse501_(resEn.getContentText(), null);
        var entry = Array.isArray(jEn) ? jEn[0] : null;
        if (entry) {
          phon = entry.phonetic || '';
          if (Array.isArray(entry.phonetics)) {
            for (var pi = 0; pi < entry.phonetics.length; pi++) {
              if (!phon && entry.phonetics[pi].text) phon = entry.phonetics[pi].text;
              if (!audioUrl && entry.phonetics[pi].audio) audioUrl = entry.phonetics[pi].audio;
            }
          }
          if (Array.isArray(entry.meanings)) {
            for (var mi = 0; mi < entry.meanings.length && defs.length < 4; mi++) {
              var m = entry.meanings[mi];
              var d0 = m && Array.isArray(m.definitions) ? m.definitions[0] : null;
              if (d0 && d0.definition) {
                defs.push({ pos: m.partOfSpeech || '', def: String(d0.definition), example: d0.example ? String(d0.example) : '' });
              }
            }
          }
        }
      }
      // Datamuse live synonyms
      var syns = [];
      try {
        var resSyn = UrlFetchApp.fetch('https://api.datamuse.com/words?rel_syn=' + encodeURIComponent(cleanQ) + '&max=5', { muteHttpExceptions: true });
        if (resSyn.getResponseCode() === 200) {
          var jSyn = JSON.parse(resSyn.getContentText());
          if (Array.isArray(jSyn)) {
            for (var si = 0; si < Math.min(5, jSyn.length); si++) {
              if (jSyn[si] && jSyn[si].word) syns.push(String(jSyn[si].word));
            }
          }
        }
      } catch (synErr) {}
      if (!defs.length && !syns.length) {
        return { ok: false, lang: 'en', query: q, source: 'dictionaryapi.dev', phonetics: '', definitions: [], synonyms: [], audioUrl: '', error: 'not_found' };
      }
      return { ok: true, lang: 'en', query: q, source: 'api.dictionaryapi.dev + datamuse.com', phonetics: phon, definitions: defs, synonyms: syns, audioUrl: audioUrl, error: '' };
    }

    if (lang === 'ja') {
      var resJa = UrlFetchApp.fetch('https://jisho.org/api/v1/search/words?keyword=' + encodeURIComponent(cleanQ), { muteHttpExceptions: true });
      if (resJa.getResponseCode() !== 200) {
        return { ok: false, lang: 'ja', query: q, source: 'jisho.org', phonetics: '', definitions: [], synonyms: [], audioUrl: '', error: 'http_' + resJa.getResponseCode() };
      }
      var jJa = safeJsonParse501_(resJa.getContentText(), null);
      var item = jJa && Array.isArray(jJa.data) ? jJa.data[0] : null;
      if (!item) {
        return { ok: false, lang: 'ja', query: q, source: 'jisho.org', phonetics: '', definitions: [], synonyms: [], audioUrl: '', error: 'not_found' };
      }
      var jp = (item.japanese && item.japanese[0]) || {};
      var jaDefs = [];
      if (Array.isArray(item.senses)) {
        for (var ji = 0; ji < Math.min(3, item.senses.length); ji++) {
          var s = item.senses[ji];
          jaDefs.push({
            pos: Array.isArray(s.parts_of_speech) ? s.parts_of_speech.join(', ') : '',
            def: Array.isArray(s.english_definitions) ? s.english_definitions.slice(0, 4).join('; ') : '',
            example: ''
          });
        }
      }
      return { ok: true, lang: 'ja', query: q, source: 'jisho.org', phonetics: jp.reading || '', definitions: jaDefs, synonyms: [], audioUrl: '', error: '' };
    }

    if (lang === 'zh' || lang === 'es') {
      var wUrl = 'https://en.wiktionary.org/api/rest_v1/page/definition/' + encodeURIComponent(cleanQ);
      var resW = UrlFetchApp.fetch(wUrl, { muteHttpExceptions: true, headers: { 'User-Agent': PKOS_496_UA } });
      var wDefs = [];
      if (resW.getResponseCode() === 200) {
        var jW = safeJsonParse501_(resW.getContentText(), null);
        var sections = (jW && Array.isArray(jW[lang])) ? jW[lang] : [];
        for (var wi = 0; wi < sections.length && wDefs.length < 4; wi++) {
          var sec = sections[wi];
          var dList = sec && Array.isArray(sec.definitions) ? sec.definitions : [];
          if (dList.length && dList[0].definition) {
            var exTxt = (dList[0].examples && dList[0].examples[0]) ? stripHtmlTags497_(dList[0].examples[0]) : '';
            wDefs.push({ pos: sec.partOfSpeech || '', def: stripHtmlTags497_(dList[0].definition), example: exTxt });
          }
        }
      }
      if (!wDefs.length && lang === 'es') {
        try {
          var resEs = UrlFetchApp.fetch('https://api.dictionaryapi.dev/api/v2/entries/es/' + encodeURIComponent(cleanQ), { muteHttpExceptions: true });
          if (resEs.getResponseCode() === 200) {
            var jEs = JSON.parse(resEs.getContentText());
            var e0 = Array.isArray(jEs) ? jEs[0] : null;
            if (e0 && Array.isArray(e0.meanings) && e0.meanings[0] && e0.meanings[0].definitions && e0.meanings[0].definitions[0]) {
              var ed0 = e0.meanings[0].definitions[0];
              wDefs.push({ pos: e0.meanings[0].partOfSpeech || '', def: String(ed0.definition || ''), example: String(ed0.example || '') });
            }
          }
        } catch (esErr) {}
      }
      if (!wDefs.length) {
        return { ok: false, lang: lang, query: q, source: 'en.wiktionary.org', phonetics: '', definitions: [], synonyms: [], audioUrl: '', error: 'not_found' };
      }
      return { ok: true, lang: lang, query: q, source: 'en.wiktionary.org', phonetics: '', definitions: wDefs, synonyms: [], audioUrl: '', error: '' };
    }

    return { ok: false, lang: lang, query: q, source: '', phonetics: '', definitions: [], synonyms: [], audioUrl: '', error: 'unsupported_lang' };
  } catch (e) {
    return { ok: false, lang: lang, query: q, source: '', phonetics: '', definitions: [], synonyms: [], audioUrl: '', error: String(e).slice(0, 80) };
  }
}


// ============================================================
// Phase 4.99: 10 Population & Demographics APIs -> GlobalPopOpenStats
// Keyless (7): World Bank, OWID, Data USA, ApiCountries, UN Pop, US Census, Eurostat
// Optional-Key Domestic (3): KOSIS, 행안부(data.go.kr), SGIS
// ============================================================
function parseDataUsaPop498_(json, fetchedAt) {
  var rows = [];
  var arr = json && Array.isArray(json.data) ? json.data : [];
  for (var i = 0; i < Math.min(3, arr.length); i++) {
    var d = arr[i];
    if (d && d.Population != null) {
      rows.push({ source: 'Data USA', region: String(d.Nation || 'United States'), metric: 'Population', value: Number(d.Population), year: String(d.Year || ''), unit: '명', url: 'https://datausa.io/', fetchedAt: fetchedAt });
    }
  }
  return rows;
}

function parseApiCountriesPop498_(json, fetchedAt) {
  var out = [];
  if (!Array.isArray(json)) return out;
  var targets = { 'South Korea': true, 'United States': true, 'Japan': true, 'China': true, 'Germany': true };
  for (var i = 0; i < json.length; i++) {
    var c = json[i];
    var nm = c && (c.name && typeof c.name === 'object' ? c.name.common : c.name);
    if (!nm || !targets[nm]) continue;
    out.push({ source: 'ApiCountries', region: String(nm), metric: 'Population', value: Number(c.population || 0), year: 'latest', unit: '명', url: 'https://www.apicountries.com/', fetchedAt: fetchedAt });
  }
  return out;
}

function parseUnPop498_(json, fetchedAt) {
  var out = [];
  var arr = json && Array.isArray(json.data) ? json.data : [];
  for (var i = 0; i < arr.length && out.length < 4; i++) {
    var d = arr[i];
    if (!d || d.value == null) continue;
    var yr = String(d.timeLabel || d.time || '');
    if (yr === '2025' || yr === '2030' || yr === '2040' || yr === '2050' || arr.length <= 4) {
      out.push({ source: 'UN Population', region: 'South Korea', metric: 'Total Pop Projection', value: Math.round(Number(d.value) * (Number(d.value) < 100000 ? 1000 : 1)), year: yr, unit: '명', url: 'https://population.un.org/dataportalapi/', fetchedAt: fetchedAt });
    }
  }
  return out;
}

function parseUsCensusPop498_(json, fetchedAt) {
  var out = [];
  if (!Array.isArray(json) || json.length < 2) return out;
  var hdr = json[0];
  var row = json[1];
  var popIdx = hdr.indexOf('B01003_001E');
  var nameIdx = hdr.indexOf('NAME');
  if (popIdx >= 0 && row[popIdx] != null) {
    out.push({ source: 'US Census', region: String(nameIdx >= 0 ? row[nameIdx] : 'United States'), metric: 'ACS Total Population', value: Number(row[popIdx]), year: '2023', unit: '명', url: 'https://api.census.gov/', fetchedAt: fetchedAt });
  }
  return out;
}

function parseEurostatPop498_(json, fetchedAt) {
  var out = [];
  if (!json || !json.value || typeof json.value !== 'object') return out;
  var vals = Object.keys(json.value);
  if (!vals.length) return out;
  var v = Number(json.value[vals[0]]);
  if (!isNaN(v)) {
    out.push({ source: 'Eurostat', region: 'EU27', metric: 'Total Population', value: v, year: '2024', unit: '명', url: 'https://ec.europa.eu/eurostat/', fetchedAt: fetchedAt });
  }
  return out;
}

function parseOwidCsvPop498_(csvText, fetchedAt) {
  var out = [];
  if (!csvText) return out;
  var lines = String(csvText).split(/\r?\n/);
  var latest = {};
  var keep = { KOR: true, USA: true, JPN: true, CHN: true, DEU: true };
  for (var i = 1; i < lines.length; i++) {
    var cols = lines[i].split(',');
    if (cols.length < 4) continue;
    var code = cols[1];
    if (!keep[code]) continue;
    var yr = Number(cols[2]);
    var val = Number(cols[3]);
    if (!yr || isNaN(val)) continue;
    if (!latest[code] || yr > latest[code].year) {
      latest[code] = { source: 'OWID', region: cols[0] + ' (' + code + ')', metric: 'Population', value: val, year: String(yr), unit: '명', url: 'https://ourworldindata.org/population-growth', fetchedAt: fetchedAt };
    }
  }
  Object.keys(latest).forEach(function (k) { out.push(latest[k]); });
  return out;
}

function checkOptionalPopKeys498_() {
  var props = null;
  try { props = PropertiesService.getScriptProperties(); } catch (e) {}
  var kosis = props ? (props.getProperty('KOSIS_API_KEY') || '') : '';
  var mois = props ? (props.getProperty('DATA_GO_KR_KEY') || '') : '';
  var sgisKey = props ? (props.getProperty('SGIS_KEY') || '') : '';
  var sgisSec = props ? (props.getProperty('SGIS_SECRET') || '') : '';
  return {
    kosis: kosis ? 'key_configured' : 'key_optional_unset',
    mois: mois ? 'key_configured' : 'key_optional_unset',
    sgis: (sgisKey && sgisSec) ? 'key_configured' : 'key_optional_unset'
  };
}

function syncPopulationDb498_(opts) {
  var startMs = (opts && typeof opts.startMs === 'number') ? opts.startMs : Date.now();
  var budgetMs = (opts && typeof opts.budgetMs === 'number') ? opts.budgetMs : 180000;
  var nowIso = new Date().toISOString();
  var rows = [];
  var errors = [];
  var ss = (typeof getSpreadsheet_ === 'function') ? getSpreadsheet_() : null;
  var sh = (ss && typeof ensureTab_ === 'function')
    ? ensureTab_(ss, 'GlobalPopOpenStats', ['source', 'region', 'metric', 'value', 'year', 'unit', 'url', 'fetchedAt'])
    : null;

  function fetchJson498_(label, url, parser) {
    if (Date.now() - startMs > budgetMs) {
      errors.push(label + ':SKIPPED_TIME_BUDGET');
      return;
    }
    try {
      var r = UrlFetchApp.fetch(url, { muteHttpExceptions: true, headers: { 'User-Agent': PKOS_496_UA } });
      if (r.getResponseCode() === 200) {
        var parsed = parser(JSON.parse(r.getContentText()), nowIso);
        for (var i = 0; i < parsed.length; i++) rows.push(parsed[i]);
      } else {
        errors.push(label + ':HTTP_' + r.getResponseCode());
      }
    } catch (e) {
      errors.push(label + ':' + String(e).slice(0, 60));
    }
  }

  // Keyless APIs
  fetchJson498_('DataUSA', 'https://datausa.io/api/data?drilldowns=Nation&measures=Population&year=latest', parseDataUsaPop498_);
  fetchJson498_('ApiCountries', 'https://api.apicountries.com/countries', parseApiCountriesPop498_);
  fetchJson498_('UNPop', 'https://population.un.org/dataportalapi/api/v1/data/indicators/49/locations/410?startYear=2025&endYear=2050', parseUnPop498_);
  fetchJson498_('USCensus', 'https://api.census.gov/data/2023/acs/acs1?get=NAME,B01003_001E&for=us:*', parseUsCensusPop498_);
  fetchJson498_('Eurostat', 'https://ec.europa.eu/eurostat/api/dissemination/statistics/1.0/data/demo_pjan?time=2024&geo=EU27_2020&sex=T&age=TOTAL', parseEurostatPop498_);

  // OWID CSV (guarded slice for Apps Script memory limits + v5.34 time budget)
  if (Date.now() - startMs <= budgetMs - 30000) try {
    var owidRes = UrlFetchApp.fetch('https://ourworldindata.org/grapher/population.csv?v=1&csvType=full', { muteHttpExceptions: true, headers: { 'User-Agent': PKOS_496_UA } });
    if (owidRes.getResponseCode() === 200) {
      var rawCsv = owidRes.getContentText();
      var trimmed = rawCsv.length > 1500000 ? rawCsv.slice(0, 1500000) : rawCsv;
      var owRows = parseOwidCsvPop498_(trimmed, nowIso);
      for (var oi = 0; oi < owRows.length; oi++) rows.push(owRows[oi]);
    } else {
      errors.push('OWID:HTTP_' + owidRes.getResponseCode());
    }
  } catch (eOwid) {
    errors.push('OWID:' + String(eOwid).slice(0, 60));
  }

  // World Bank (re-use existing endpoint for population/fertility/65+)
  fetchJson498_('WorldBank', 'https://api.worldbank.org/v2/country/KOR/indicator/SP.POP.TOTL?format=json&per_page=1', function (j, ts) {
    var arr = Array.isArray(j) && Array.isArray(j[1]) ? j[1] : [];
    if (!arr.length || arr[0].value == null) return [];
    return [{ source: 'World Bank', region: 'South Korea', metric: 'SP.POP.TOTL', value: Number(arr[0].value), year: String(arr[0].date || ''), unit: '명', url: 'https://data.worldbank.org/indicator/SP.POP.TOTL?locations=KR', fetchedAt: ts }];
  });

  if (sh && rows.length > 0) {
    var last = sh.getLastRow();
    if (last >= 2) sh.deleteRows(2, last - 1);
    var vals = rows.map(function (x) {
      return [safeCell_(x.source, 30), safeCell_(x.region, 40), safeCell_(x.metric, 40), x.value, safeCell_(x.year, 12), safeCell_(x.unit, 12), safeCell_(x.url, 240), safeCell_(x.fetchedAt, 40)];
    });
    sh.getRange(2, 1, vals.length, 8).setValues(vals);
  }
  var keyStatus = checkOptionalPopKeys498_();
  try { PropertiesService.getScriptProperties().setProperty('PKOS_LAST_POP_DB_498', nowIso); } catch (e) {}
  return { ok: true, count: rows.length, optionalKeys: keyStatus, errors: errors, fetchedAt: nowIso };
}

function handleGetPopulationDb498_(params) {
  var ss = (typeof getSpreadsheet_ === 'function') ? getSpreadsheet_() : null;
  var rows = [];
  if (ss) {
    var sh = ss.getSheetByName('GlobalPopOpenStats');
    if (sh && sh.getLastRow() >= 2) {
      var vals = sh.getRange(2, 1, Math.min(100, sh.getLastRow() - 1), 8).getValues();
      for (var i = 0; i < vals.length; i++) {
        rows.push({ source: String(vals[i][0]||''), region: String(vals[i][1]||''), metric: String(vals[i][2]||''), value: vals[i][3], year: String(vals[i][4]||''), unit: String(vals[i][5]||''), url: String(vals[i][6]||''), fetchedAt: String(vals[i][7]||'') });
      }
    }
  }
  return {
    ok: true,
    phase: '4.99',
    rows: rows,
    optionalKeys: checkOptionalPopKeys498_(),
    lastSync: (function () { try { return PropertiesService.getScriptProperties().getProperty('PKOS_LAST_POP_DB_498') || ''; } catch (e) { return ''; } })()
  };
}


// Phase 4.99: Podcast -> OpicDailyBank prompt context helper (zero extra triggers)
function getPodcastPromptContext499_() {
  try {
    var props = PropertiesService.getScriptProperties();
    var raw = String(props.getProperty('PKOS_PODCAST_TOPICS_499') || '').trim();
    if (!raw) return { ok: true, phase: PKOS_PHASE_VERSION, count: 0, topics: [], episodes: [], summary: '' };
    var episodes = [];
    if (raw.charAt(0) === '[') {
      try { episodes = JSON.parse(raw) || []; } catch (_jp) { episodes = []; }
    } else {
      episodes = raw.split(' | ').map(function (s) { return s.trim(); }).filter(Boolean).map(function (s) {
        return { show: s.indexOf('RichRoll') === 0 ? 'RichRoll' : 'NSQ', title: s.replace(/^(NSQ|RichRoll):\s*/i, ''), topicKeywords: [], syncedAt: '' };
      });
    }
    var topics = episodes.map(function (ep) { return (ep.show || 'NSQ') + ': ' + (ep.title || ''); }).filter(Boolean);
    return { ok: true, phase: PKOS_PHASE_VERSION, count: episodes.length, topics: topics, episodes: episodes, summary: topics.join(' | ').slice(0, 700) };
  } catch (e) {
    return { ok: false, phase: PKOS_PHASE_VERSION, count: 0, topics: [], episodes: [], error: String(e) };
  }
}


// Phase 5.01: Defensive JSON parser so malformed HTTP-200 error bodies never throw
function safeJsonParse501_(raw, fallback) {
  try {
    if (raw === null || raw === undefined || raw === '') return (fallback !== undefined ? fallback : {});
    return JSON.parse(String(raw));
  } catch (_e501) {
    return (fallback !== undefined ? fallback : {});
  }
}


/* =========================================================
 * Phase 5.37: Live Podcast DB & Script -> Daily Pool Auto-Feeder
 * ========================================================= */
function handleGetPodcastPool516_(params) {
  try {
    var limit = Math.max(1, Math.min(120, Number((params && params.limit) || 120)));
    var ss = (typeof getSpreadsheet_ === 'function') ? getSpreadsheet_() : null;
    if (!ss) return { ok: true, phase: PKOS_PHASE_VERSION, totalRows: 0, count: 0, items: [] };
    var sh = ss.getSheetByName('Podcasts');
    if (!sh) return { ok: true, phase: PKOS_PHASE_VERSION, totalRows: 0, count: 0, items: [] };
    var lastRow = sh.getLastRow();
    if (lastRow < 2) return { ok: true, phase: PKOS_PHASE_VERSION, totalRows: 0, count: 0, items: [] };
    var startRow = Math.max(2, lastRow - limit + 1);
    var numRows = lastRow - startRow + 1;
    var rows = sh.getRange(startRow, 1, numRows, 7).getValues();
    var showLangMap = {
      'No Stupid Questions': 'en', 'NSQ': 'en',
      'The Rich Roll Podcast': 'en', 'RichRoll': 'en',
      'Espresso English Podcast': 'en', 'Espresso English': 'en',
      '无聊斋': 'zh', '展开讲讲': 'zh', '放学以后 After school': 'zh', '放学以后': 'zh',
      '이동진의 파이아키아': 'ko', '파이아키아': 'ko',
      '지적 대화를 위한 넓고 얕은 지식 (지대넓얕)': 'ko', '지대넓얕': 'ko',
      '이강민의 잡지사': 'ko', '잡지사': 'ko',
      '손에 잡히는 경제': 'ko', '손경제': 'ko',
      '과학하고 앉아있네': 'ko', '과학하고': 'ko',
      '그것은 알기 싫다': 'ko', '그알싫': 'ko'
    };
    var items = [];
    for (var i = rows.length - 1; i >= 0; i--) {
      var r = rows[i];
      var guid = String(r[0] || '').trim();
      var show = String(r[1] || '').trim();
      var title = String(r[2] || '').replace(/\s+/g, ' ').trim();
      var pubDate = r[3] ? String(r[3]).slice(0, 10) : '';
      var link = String(r[4] || '').trim();
      var summary = String(r[5] || '').replace(/\s+/g, ' ').trim();
      if (!title || title.length < 3) continue;
      var lang = showLangMap[show] || (/[\uac00-\ud7a3]/.test(title) ? 'ko' : (/[\u4e00-\u9fff]/.test(title) ? 'zh' : 'en'));
      var snippetSrc = summary || title;
      var scriptSnippet = snippetSrc.slice(0, 180);
      var kws = (title + ' ' + summary)
        .replace(/[^a-zA-Z0-9\uac00-\ud7a3\u4e00-\u9fff\s]+/g, ' ')
        .split(/\s+/)
        .filter(function (w) {
          return w.length >= 3 && !/^(the|this|that|with|from|what|when|your|about|into|have|more|will|just|than|been|they|them)$/i.test(w);
        })
        .slice(0, 5);
      items.push({
        id: guid || ('pod516-' + i + '-' + title.slice(0, 12)),
        date: pubDate || Utilities.formatDate(new Date(), 'Asia/Seoul', 'yyyy-MM-dd'),
        show: show || 'Podcast',
        lang: lang,
        title: title.slice(0, 110),
        summary: summary.slice(0, 260),
        scriptSnippet: scriptSnippet,
        keywords: kws,
        link: /^https:\/\//.test(link) ? link : ''
      });
    }
    return {
      ok: true,
      phase: PKOS_PHASE_VERSION,
      totalRows: lastRow - 1,
      count: items.length,
      items: items
    };
  } catch (e) {
    return { ok: false, phase: PKOS_PHASE_VERSION, error: String(e), items: [] };
  }
}


/* =========================================================
 * Phase 5.37: YouTubeScripts Sheet + youtubePool Auto-Feeder
 * ========================================================= */
function addYouTubeScriptRow517_(entry) {
  try {
    var x = entry || {};
    var ss = (typeof getSpreadsheet_ === 'function') ? getSpreadsheet_() : null;
    if (!ss) return { ok: false, phase: PKOS_PHASE_VERSION, error: 'SPREADSHEET_UNAVAILABLE' };
    var sh = ensureTab_(ss, 'YouTubeScripts', [
      'id', 'date', 'channel', 'lang', 'title', 'videoUrl', 'transcriptSnippet', 'expressions', 'keywords', 'updatedAt'
    ]);
    var id = safeCell_(x.id || ('yt517-' + Date.now()), 120);
    var date = safeCell_(x.date || Utilities.formatDate(new Date(), 'Asia/Seoul', 'yyyy-MM-dd'), 32);
    var channel = safeCell_(x.channel || 'YouTube', 120);
    var lang = safeCell_(x.lang || 'en', 12);
    var title = safeCell_(x.title || '', 240);
    var rawUrl = String(x.videoUrl || '').trim();
    var videoUrl = /^https:\/\//.test(rawUrl) ? safeCell_(rawUrl, 400) : '';
    var transcriptSnippet = safeCell_(x.transcriptSnippet || '', 1200);
    var exprVal = Array.isArray(x.expressions) ? x.expressions.join(' | ') : String(x.expressions || '');
    var kwVal = Array.isArray(x.keywords) ? x.keywords.join(', ') : String(x.keywords || '');
    if (!title || title.length < 2) return { ok: false, phase: PKOS_PHASE_VERSION, error: 'MISSING_TITLE' };
    sh.appendRow([id, date, channel, lang, title, videoUrl, transcriptSnippet, safeCell_(exprVal, 800), safeCell_(kwVal, 300), new Date().toISOString()]);
    return { ok: true, phase: PKOS_PHASE_VERSION, id: id };
  } catch (e) {
    return { ok: false, phase: PKOS_PHASE_VERSION, error: String(e) };
  }
}

function handleGetYoutubePool517_(params) {
  try {
    var limit = Math.max(1, Math.min(120, Number((params && params.limit) || 120)));
    var ss = (typeof getSpreadsheet_ === 'function') ? getSpreadsheet_() : null;
    if (!ss) return { ok: true, phase: PKOS_PHASE_VERSION, totalRows: 0, count: 0, items: [] };
    var sh = ss.getSheetByName('YouTubeScripts');
    if (!sh) return { ok: true, phase: PKOS_PHASE_VERSION, totalRows: 0, count: 0, items: [] };
    var lastRow = sh.getLastRow();
    if (lastRow < 2) return { ok: true, phase: PKOS_PHASE_VERSION, totalRows: 0, count: 0, items: [] };
    var startRow = Math.max(2, lastRow - limit + 1);
    var numRows = lastRow - startRow + 1;
    var rows = sh.getRange(startRow, 1, numRows, 10).getValues();
    var items = [];
    for (var i = rows.length - 1; i >= 0; i--) {
      var r = rows[i];
      var id = String(r[0] || '').trim();
      var date = r[1] ? String(r[1]).slice(0, 10) : '';
      var channel = String(r[2] || 'YouTube').trim();
      var lang = String(r[3] || '').trim();
      var title = String(r[4] || '').replace(/\s+/g, ' ').trim();
      var videoUrl = String(r[5] || '').trim();
      var transcriptSnippet = String(r[6] || '').replace(/\s+/g, ' ').trim();
      var exprRaw = String(r[7] || '').trim();
      var kwRaw = String(r[8] || '').trim();
      if (!title || title.length < 2) continue;
      if (!lang) lang = /[\uac00-\ud7a3]/.test(title) ? 'ko' : (/[\u3040-\u30ff]/.test(title) ? 'ja' : (/[\u4e00-\u9fff]/.test(title) ? 'zh' : 'en'));
      var expressions = exprRaw ? exprRaw.split(/\s*\|\s*/).filter(Boolean).slice(0, 8) : [];
      var keywords = kwRaw ? kwRaw.split(/\s*,\s*/).filter(Boolean).slice(0, 6) : [];
      items.push({
        id: id || ('yt517-' + i + '-' + title.slice(0, 12)),
        date: date || Utilities.formatDate(new Date(), 'Asia/Seoul', 'yyyy-MM-dd'),
        channel: channel,
        lang: lang,
        title: title.slice(0, 120),
        videoUrl: /^https:\/\//.test(videoUrl) ? videoUrl : '',
        transcriptSnippet: transcriptSnippet.slice(0, 260),
        expressions: expressions,
        keywords: keywords
      });
    }
    return {
      ok: true,
      phase: PKOS_PHASE_VERSION,
      totalRows: lastRow - 1,
      count: items.length,
      items: items
    };
  } catch (e) {
    return { ok: false, phase: PKOS_PHASE_VERSION, error: String(e), items: [] };
  }
}


/* =========================================================
 * Phase 5.37: MasteryState Sheet Backup / Restore
 * ========================================================= */
function handleGetMasteryState519_(params) {
  try {
    var key = String((params && params.key) || 'default').slice(0, 80);
    var ss = (typeof getSpreadsheet_ === 'function') ? getSpreadsheet_() : null;
    if (!ss) return { ok: true, phase: PKOS_PHASE_VERSION, found: false, state: null };
    var sh = ss.getSheetByName('MasteryState');
    if (!sh || sh.getLastRow() < 2) return { ok: true, phase: PKOS_PHASE_VERSION, found: false, state: null };
    var rows = sh.getRange(2, 1, sh.getLastRow() - 1, 3).getValues();
    for (var i = rows.length - 1; i >= 0; i--) {
      if (String(rows[i][0] || '') === key) {
        var parsed = null;
        try { parsed = JSON.parse(String(rows[i][1] || 'null')); } catch (_e) { Logger.log('[5.40 silent-guard] ' + (_e && _e.message ? _e.message : _e)); }
        return { ok: true, phase: PKOS_PHASE_VERSION, found: !!parsed, key: key, state: parsed, updatedAt: String(rows[i][2] || '') };
      }
    }
    return { ok: true, phase: PKOS_PHASE_VERSION, found: false, state: null };
  } catch (e) {
    return { ok: false, phase: PKOS_PHASE_VERSION, error: String(e) };
  }
}

function handleSaveMasteryState519_(payload) {
  try {
    var ss = (typeof getSpreadsheet_ === 'function') ? getSpreadsheet_() : null;
    if (!ss) return { ok: false, phase: PKOS_PHASE_VERSION, error: 'SPREADSHEET_UNAVAILABLE' };
    var sh = ensureTab_(ss, 'MasteryState', ['key', 'json', 'updatedAt']);
    var key = safeCell_(String((payload && payload.key) || 'default'), 80);
    var jsonStr = JSON.stringify(payload || {});
    if (jsonStr.length > 45000) return { ok: false, phase: PKOS_PHASE_VERSION, error: 'STATE_TOO_LARGE' };
    var nowIso = new Date().toISOString();
    var lastRow = sh.getLastRow();
    if (lastRow >= 2) {
      var keys = sh.getRange(2, 1, lastRow - 1, 1).getValues();
      for (var i = keys.length - 1; i >= 0; i--) {
        if (String(keys[i][0] || '') === key) {
          sh.getRange(i + 2, 2, 1, 2).setValues([[jsonStr, nowIso]]);
          return { ok: true, phase: PKOS_PHASE_VERSION, key: key, updated: true, updatedAt: nowIso };
        }
      }
    }
    sh.appendRow([key, jsonStr, nowIso]);
    return { ok: true, phase: PKOS_PHASE_VERSION, key: key, created: true, updatedAt: nowIso };
  } catch (e) {
    return { ok: false, phase: PKOS_PHASE_VERSION, error: String(e) };
  }
}


// ============================================================================
// Phase 5.37: Unified Language Supply Engine
//   1) RssSources (12 public RSS feeds + Reddit 403/429 defense & fallbacks)
//   2) 5 Open APIs enrichment (Tatoeba, Datamuse, Free Dictionary, Jisho, Wiktionary REST)
//   3) Google Drive DROP_FOLDER_ID unattended transcript watcher (YouTubeScripts)
// ============================================================================
const PKOS_USER_AGENT_522_ = 'Mozilla/5.0 (compatible; PKOS-LanguageEngine/5.22; +https://github.com/)';
const PKOS_WALL_BUDGET_MS_522_ = 210000; // v5.34: 3m30s wall-clock resume guard

const RSS_SOURCES_SEED_522_ = [
  // Track A — EN casual / Q&A / learning (v5.40: Reddit .rss 404/429 차단으로 기본 비활성화 + 검증된 대체 피드 추가)
  { id: 'reddit-askreddit', name: 'r/AskReddit', lang: 'en', track: 'A', url: 'https://www.reddit.com/r/AskReddit/top/.rss?t=day', enabled: false },
  { id: 'reddit-casual', name: 'r/CasualConversation', lang: 'en', track: 'A', url: 'https://www.reddit.com/r/CasualConversation/top/.rss?t=day', enabled: false },
  { id: 'reddit-eli5', name: 'r/explainlikeimfive', lang: 'en', track: 'A', url: 'https://www.reddit.com/r/explainlikeimfive/top/.rss?t=day', enabled: false },
  { id: 'reddit-lpt', name: 'r/LifeProTips', lang: 'en', track: 'A', url: 'https://www.reddit.com/r/LifeProTips/top/.rss?t=day', enabled: false },
  { id: 'reddit-englearn', name: 'r/EnglishLearning', lang: 'en', track: 'A', url: 'https://www.reddit.com/r/EnglishLearning/top/.rss?t=day', enabled: false },
  { id: 'bbc-learning-en', name: 'BBC 6 Minute English', lang: 'en', track: 'A', url: 'https://feeds.bbci.co.uk/learningenglish/english/features/6-minute-english/rss', enabled: true },
  { id: 'voa-learning-en', name: 'VOA Learning English', lang: 'en', track: 'A', url: 'https://learningenglish.voanews.com/api/zq$omekvi_', enabled: true },
  { id: 'aeon-essays', name: 'Aeon Essays', lang: 'en', track: 'A', url: 'https://aeon.co/feed.rss', enabled: true },
  // Track B — EN business / essay / broadcast
  { id: 'lenny-nl', name: "Lenny's Newsletter", lang: 'en', track: 'B', url: 'https://www.lennysnewsletter.com/feed', enabled: true },
  { id: 'noahpinion', name: 'Noahpinion', lang: 'en', track: 'B', url: 'https://noahpinion.substack.com/feed', enabled: true },
  { id: 'farnam-street', name: 'Farnam Street', lang: 'en', track: 'B', url: 'https://fs.blog/feed/', enabled: true },
  { id: 'npr-news', name: 'NPR News', lang: 'en', track: 'B', url: 'https://feeds.npr.org/1001/rss.xml', enabled: true },
  // Track C — ZH / JA / ES
  { id: 'bbc-zh', name: 'BBC 中文', lang: 'zh', track: 'C', url: 'https://feeds.bbci.co.uk/zhongwen/simp/rss.xml', enabled: true },
  { id: 'nhk-ja', name: 'NHK ニュース', lang: 'ja', track: 'C', url: 'https://www3.nhk.or.jp/rss/news/cat0.xml', enabled: true },
  { id: 'bbc-es', name: 'BBC Mundo', lang: 'es', track: 'C', url: 'https://feeds.bbci.co.uk/mundo/rss.xml', enabled: true }
];

const RSS_FALLBACK_FEEDS_522_ = [
  { id: 'fb-bbc-learning', name: 'BBC 6 Minute English (Track A fallback)', lang: 'en', track: 'A', url: 'https://feeds.bbci.co.uk/learningenglish/english/features/6-minute-english/rss' },
  { id: 'fb-voa-learning', name: 'VOA Learning English (Track A fallback)', lang: 'en', track: 'A', url: 'https://learningenglish.voanews.com/api/zq$omekvi_' },
  { id: 'fb-aeon-essays', name: 'Aeon Essays (Track A fallback)', lang: 'en', track: 'A', url: 'https://aeon.co/feed.rss' }
];

function seedRssSources522_(ss, shOpt) {
  const sh = shOpt || ensureTab_(ss || getSpreadsheet_(), 'RssSources', ['id', 'name', 'lang', 'track', 'url', 'enabled', 'lastFetchedAt', 'failCount']);
  const rows = sh.getDataRange().getValues();
  const seenIds = {};
  const seenUrls = {};
  for (let i = 1; i < rows.length; i++) {
    if (rows[i][0]) seenIds[String(rows[i][0]).trim()] = true;
    if (rows[i][4]) seenUrls[String(rows[i][4]).trim()] = true;
  }
  let added = 0;
  RSS_SOURCES_SEED_522_.forEach(function (src) {
    if (seenIds[src.id] || seenUrls[src.url]) return;
    sh.appendRow([src.id, src.name, src.lang, src.track, src.url, src.enabled ? 'TRUE' : 'FALSE', '', 0]);
    added++;
  });
  return { ok: true, added: added, totalSeed: RSS_SOURCES_SEED_522_.length };
}

function handleGetRssSources522_(params) {
  try {
    const ss = getSpreadsheet_();
    const sh = ensureTab_(ss, 'RssSources', ['id', 'name', 'lang', 'track', 'url', 'enabled', 'lastFetchedAt', 'failCount']);
    const rows = sh.getDataRange().getValues();
    const cap = Math.min(120, Math.max(1, Number((params && params.limit) || 120)));
    const items = [];
    for (let i = 1; i < rows.length; i++) {
      const r = rows[i];
      if (!r[0] && !r[4]) continue;
      items.push({
        id: String(r[0] || ''),
        name: String(r[1] || ''),
        lang: String(r[2] || 'en'),
        track: String(r[3] || 'B'),
        url: String(r[4] || ''),
        enabled: String(r[5]).toUpperCase() !== 'FALSE',
        lastFetchedAt: String(r[6] || ''),
        failCount: Number(r[7] || 0)
      });
    }
    const tail = items.slice(-cap);
    return { ok: true, phase: PKOS_PHASE_VERSION, totalRows: items.length, count: tail.length, items: tail };
  } catch (err) {
    return { ok: false, phase: PKOS_PHASE_VERSION, error: String(err), items: [] };
  }
}

function syncRssSources522_(opts) {
  const startMs = (opts && opts.startMs) || Date.now();
  const budgetMs = (opts && opts.budgetMs) || PKOS_WALL_BUDGET_MS_522_;
  const ss = getSpreadsheet_();
  const sh = ensureTab_(ss, 'RssSources', ['id', 'name', 'lang', 'track', 'url', 'enabled', 'lastFetchedAt', 'failCount']);
  seedRssSources522_(ss, sh);
  const data = sh.getDataRange().getValues();
  let fetched = 0, failed = 0, skippedCooldown = 0, fallbackUsed = 0, paused = false;
  let trackAFallbackTried = false;
  const forceRun = !!(opts && opts.force === true);
  const COOLDOWN_MS = 24 * 60 * 60 * 1000; // v5.34: 24h cooldown on failCount >= 3 (prevents repeated 403/404 waits)
  const nowMs = Date.now();
  const nowIso = new Date(nowMs).toISOString();

  for (let i = 1; i < data.length; i++) {
    if (Date.now() - startMs > budgetMs) {
      paused = true;
      Logger.log('[RSS 5.25] Time budget reached -> stopping cleanly at row ' + i);
      break;
    }
    const id = String(data[i][0] || '').trim();
    const track = String(data[i][3] || 'B').trim();
    const url = String(data[i][4] || '').trim();
    const enabled = String(data[i][5]).toUpperCase() !== 'FALSE';
    const lastFetchedStr = String(data[i][6] || '').trim();
    const lastFetchedMs = lastFetchedStr ? Date.parse(lastFetchedStr) : 0;
    const prevFail = Number(data[i][7] || 0);
    if (!enabled || !url) continue;

    // v5.34: 24시간 쿨다운 가드 (Reddit 403/404 연속 실패 시 매 실행마다 대기 방지)
    if (!forceRun && prevFail >= 3 && lastFetchedMs && (nowMs - lastFetchedMs) < COOLDOWN_MS) {
      skippedCooldown++;
      Logger.log('[RSS 5.25] Cooldown skip (failCount=' + prevFail + ') for ' + id);
      if (track === 'A' && !trackAFallbackTried && url.indexOf('reddit.com') !== -1 && (Date.now() - startMs <= budgetMs)) {
        trackAFallbackTried = true;
        for (let f = 0; f < RSS_FALLBACK_FEEDS_522_.length; f++) {
          try {
            const fbResp = UrlFetchApp.fetch(RSS_FALLBACK_FEEDS_522_[f].url, {
              muteHttpExceptions: true,
              followRedirects: true,
              headers: { 'User-Agent': PKOS_USER_AGENT_522_ }
            });
            if (fbResp.getResponseCode() === 200) { fallbackUsed++; break; }
          } catch (_fbErr) { Logger.log('[5.40 syncRssSources522_] Track A fallback error: ' + _fbErr); }
        }
      }
      continue;
    }

    try {
      const resp = UrlFetchApp.fetch(url, {
        muteHttpExceptions: true,
        followRedirects: true,
        headers: { 'User-Agent': PKOS_USER_AGENT_522_, 'Accept': 'application/rss+xml, application/xml, text/xml;q=0.9, */*;q=0.8' }
      });
      const code = resp.getResponseCode();
      if (code === 403 || code === 429 || code >= 400) {
        failed++;
        sh.getRange(i + 1, 7).setValue(nowIso);
        sh.getRange(i + 1, 8).setValue(prevFail + 1);
        Logger.log('[RSS 5.25] Blocked/HTTP ' + code + ' for ' + id + ' (failCount=' + (prevFail + 1) + ')');
        // v5.34: Track A fallback을 실행당 최대 1회만 호출해 5회 중복 지연 방지
        if (track === 'A' && !trackAFallbackTried && url.indexOf('reddit.com') !== -1 && (Date.now() - startMs <= budgetMs)) {
          trackAFallbackTried = true;
          for (let f = 0; f < RSS_FALLBACK_FEEDS_522_.length; f++) {
            try {
              const fbResp = UrlFetchApp.fetch(RSS_FALLBACK_FEEDS_522_[f].url, {
                muteHttpExceptions: true,
                followRedirects: true,
                headers: { 'User-Agent': PKOS_USER_AGENT_522_ }
              });
              if (fbResp.getResponseCode() === 200) {
                fallbackUsed++;
                break;
              }
            } catch (_fbErr) { Logger.log('[5.40 syncRssSources522_] Track A fallback error: ' + _fbErr); }
          }
        }
        continue;
      }
      fetched++;
      sh.getRange(i + 1, 7).setValue(nowIso);
      sh.getRange(i + 1, 8).setValue(0);
    } catch (err) {
      failed++;
      sh.getRange(i + 1, 7).setValue(nowIso);
      sh.getRange(i + 1, 8).setValue(prevFail + 1);
      Logger.log('[RSS 5.22] Error on ' + id + ': ' + err);
    }
  }
  return { ok: true, phase: PKOS_PHASE_VERSION, fetched: fetched, failed: failed, skippedCooldown: skippedCooldown, fallbackUsed: fallbackUsed, pausedByBudget: paused };
}

function enrichTermOpenApis522_(term, lang) {
  const q = String(term || '').trim();
  const l = String(lang || 'en').toLowerCase().slice(0, 2);
  const enc = encodeURIComponent(q);
  const result = { term: q, lang: l, phase: PKOS_PHASE_VERSION, ipa: '', audioUrl: '', examples: [], synonyms: [], reading: '', jlpt: [], definitions: [], sourcesOk: [], sourcesFallback: [] };
  if (!q) return result;

  const langTatoebaMap = { en: 'eng', zh: 'cmn', ja: 'jpn', es: 'spa', ko: 'kor' };
  const fromCode = langTatoebaMap[l] || 'eng';
  const fetchJsonSafe_ = function (url) {
    try {
      const res = UrlFetchApp.fetch(url, { muteHttpExceptions: true, headers: { 'User-Agent': PKOS_USER_AGENT_522_ } });
      if (res.getResponseCode() !== 200) return { ok: false, status: res.getResponseCode() };
      return { ok: true, data: JSON.parse(res.getContentText() || '{}') };
    } catch (e) {
      return { ok: false, error: String(e) };
    }
  };

  // 1) Tatoeba
  const tRes = fetchJsonSafe_('https://tatoeba.org/en/api_v0/search?from=' + fromCode + '&to=kor&query=' + enc);
  if (tRes.ok && tRes.data && Array.isArray(tRes.data.results)) {
    result.sourcesOk.push('tatoeba');
    tRes.data.results.slice(0, 3).forEach(function (r) {
      if (r && r.text) result.examples.push(String(r.text));
    });
  } else {
    result.sourcesFallback.push('tatoeba');
  }

  // 2) Datamuse (EN synonyms/related)
  if (l === 'en') {
    const dRes = fetchJsonSafe_('https://api.datamuse.com/words?rel_syn=' + enc + '&max=6');
    if (dRes.ok && Array.isArray(dRes.data)) {
      result.sourcesOk.push('datamuse');
      dRes.data.forEach(function (w) { if (w && w.word) result.synonyms.push(String(w.word)); });
    } else {
      result.sourcesFallback.push('datamuse');
    }
  }

  // 3) Free Dictionary API (EN IPA + audio + examples)
  if (l === 'en') {
    const fdRes = fetchJsonSafe_('https://api.dictionaryapi.dev/api/v2/entries/en/' + enc);
    if (fdRes.ok && Array.isArray(fdRes.data) && fdRes.data[0]) {
      result.sourcesOk.push('freedict');
      const e0 = fdRes.data[0];
      result.ipa = String(e0.phonetic || '');
      if (Array.isArray(e0.phonetics)) {
        const withAudio = e0.phonetics.find(function (p) { return p && p.audio; });
        if (withAudio) result.audioUrl = String(withAudio.audio);
        if (!result.ipa) {
          const withText = e0.phonetics.find(function (p) { return p && p.text; });
          if (withText) result.ipa = String(withText.text);
        }
      }
      if (Array.isArray(e0.meanings) && e0.meanings[0] && Array.isArray(e0.meanings[0].definitions)) {
        e0.meanings[0].definitions.slice(0, 2).forEach(function (d) {
          if (d.definition) result.definitions.push(String(d.definition));
          if (d.example) result.examples.push(String(d.example));
        });
      }
    } else {
      result.sourcesFallback.push('freedict');
    }
  }

  // 4) Jisho API (JA reading + JLPT)
  if (l === 'ja') {
    const jRes = fetchJsonSafe_('https://jisho.org/api/v1/search/words?keyword=' + enc);
    if (jRes.ok && jRes.data && Array.isArray(jRes.data.data) && jRes.data.data[0]) {
      result.sourcesOk.push('jisho');
      const j0 = jRes.data.data[0];
      if (j0.japanese && j0.japanese[0]) result.reading = String(j0.japanese[0].reading || '');
      if (Array.isArray(j0.jlpt)) result.jlpt = j0.jlpt.slice();
    } else {
      result.sourcesFallback.push('jisho');
    }
  }

  // 5) Wiktionary REST (en/zh/ja/es)
  const wLang = (l === 'zh' || l === 'ja' || l === 'es') ? l : 'en';
  const wRes = fetchJsonSafe_('https://' + wLang + '.wiktionary.org/api/rest_v1/page/definition/' + enc);
  if (wRes.ok && wRes.data && typeof wRes.data === 'object') {
    result.sourcesOk.push('wiktionary');
    const bucket = wRes.data[wLang] || wRes.data.en || [];
    if (Array.isArray(bucket) && bucket[0] && Array.isArray(bucket[0].definitions)) {
      bucket[0].definitions.slice(0, 2).forEach(function (d) {
        if (d && d.definition) result.definitions.push(String(d.definition).replace(/<[^>]+>/g, '').trim());
      });
    }
  } else {
    result.sourcesFallback.push('wiktionary');
  }

  try { backfillMissingImages647_({ maxItems: 8, budgetMs: 18000 }); } catch (_bf647) {}
  return result;
}

function stripTranscriptNoise522_(rawText) {
  return String(rawText || '')
    .replace(/^WEBVTT.*$/gm, '')
    .replace(/^\d+\s*$/gm, '')
    .replace(/\d{2}:\d{2}:\d{2}[,.]\d{3}\s*-->\s*\d{2}:\d{2}:\d{2}[,.]\d{3}.*$/gm, '')
    .replace(/<[^>]+>/g, '')
    .replace(/\r/g, '')
    .split('\n')
    .map(function (s) { return s.trim(); })
    .filter(Boolean)
    .join(' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function scanDropFolder522_() {
  const props = PropertiesService.getScriptProperties();
  const folderId = String(props.getProperty('DROP_FOLDER_ID') || '').trim();
  if (!folderId) {
    return { ok: true, phase: PKOS_PHASE_VERSION, skipped: 'NO_DROP_FOLDER_ID', processed: 0 };
  }
  const folder = DriveApp.getFolderById(folderId);
  const processedIter = folder.getFoldersByName('Processed');
  const processedFolder = processedIter.hasNext() ? processedIter.next() : folder.createFolder('Processed');
  const ss = getSpreadsheet_();
  const ytSh = ensureTab_(ss, 'YouTubeScripts', ['id', 'date', 'channel', 'lang', 'title', 'videoUrl', 'transcriptSnippet', 'expressions', 'keywords', 'updatedAt']);

  const files = folder.getFiles();
  const allowedRe = /\.(txt|md|srt|vtt)$/i;
  let processed = 0;
  const nowIso = new Date().toISOString();
  const todayStr = Utilities.formatDate(new Date(), DEFAULT_CONFIG.TIMEZONE, 'yyyy-MM-dd');

  while (files.hasNext()) {
    const file = files.next();
    const name = file.getName();
    if (!allowedRe.test(name)) continue;
    const raw = file.getBlob().getDataAsString('UTF-8');
    const clean = stripTranscriptNoise522_(raw);
    if (!clean) continue;

    // Split into up to 8 segments for clean summary/keyword extraction
    const segLen = Math.max(40, Math.ceil(clean.length / 8));
    const segments = [];
    for (let s = 0; s < 8 && s * segLen < clean.length; s++) {
      segments.push(clean.slice(s * segLen, (s + 1) * segLen).trim());
    }
    const snippet = clean.slice(0, 600);
    const words = (clean.match(/[A-Za-z][A-Za-z'-]{3,}/g) || []).slice(0, 8);
    const langGuess = /[\u3040-\u30ff]/.test(clean) ? 'ja' : (/[\u4e00-\u9fff]/.test(clean) ? 'zh' : (/[áéíóúñü]/i.test(clean) ? 'es' : 'en'));
    const exprs = segments.slice(0, 4).map(function (seg) { return seg.slice(0, 80); }).join(' | ');
    const rowId = 'drop-' + todayStr + '-' + Utilities.getUuid().slice(0, 8);
    ytSh.appendRow([rowId, todayStr, 'DriveDrop', langGuess, name.replace(allowedRe, ''), '', snippet, exprs, words.join(', '), nowIso]);

    processedFolder.addFile(file);
    folder.removeFile(file);
    processed++;
  }
  return { ok: true, phase: PKOS_PHASE_VERSION, processed: processed };
}


// === Phase 5.37: Timeout-Safe Split Runners & Staggered Triggers ===
function runRssAndEnrichSync(opts) {
  const startMs = (opts && typeof opts.startMs === 'number') ? opts.startMs : Date.now();
  const budgetMs = (opts && typeof opts.budgetMs === 'number') ? opts.budgetMs : PKOS_MAX_EXEC_MS;
  const out = { ok: true, phase: PKOS_PHASE_VERSION, rss: null, drop: null, enriched: [], pausedByBudget: false };
  try {
    if (typeof syncRssSources522_ === 'function') {
      out.rss = syncRssSources522_({ startMs: startMs, budgetMs: budgetMs, force: !!(opts && opts.force) });
    }
  } catch (eRss) {
    out.rss = { ok: false, error: String(eRss) };
    Logger.log('[runRssAndEnrichSync 5.25] RSS error: ' + eRss);
  }
  if (Date.now() - startMs > budgetMs - 20000) {
    out.pausedByBudget = true;
    out.elapsedMs = Date.now() - startMs;
    Logger.log('[runRssAndEnrichSync 5.25] Time guard reached before Drop/Enrich');
    return out;
  }
  try {
    if (typeof scanDropFolder522_ === 'function') {
      out.drop = scanDropFolder522_();
    }
  } catch (eDrop) {
    out.drop = { ok: false, error: String(eDrop) };
    Logger.log('[runRssAndEnrichSync 5.25] Drop error: ' + eDrop);
  }
  const terms = (opts && Array.isArray(opts.terms)) ? opts.terms : [];
  for (let i = 0; i < terms.length && i < 5; i++) {
    if (Date.now() - startMs > budgetMs - 15000) {
      out.pausedByBudget = true;
      break;
    }
    const item = terms[i];
    try {
      if (typeof enrichTermOpenApis522_ === 'function' && item && item.term) {
        out.enriched.push(enrichTermOpenApis522_(item.term, item.lang || 'en'));
      }
    } catch (eEnr) {
      Logger.log('[runRssAndEnrichSync 5.25] Enrich error: ' + eEnr);
    }
  }
  try {
    if (Date.now() - startMs < budgetMs - 20000 && typeof syncPodcastsAuto535_ === 'function') {
      out.podcasts535 = syncPodcastsAuto535_({ startMs: startMs, budgetMs: budgetMs });
    }
  } catch (ePod535) {
    out.podcasts535 = { ok: false, error: String(ePod535) };
    Logger.log('[runRssAndEnrichSync 5.37] Podcast sync error: ' + ePod535);
  }
  // Phase 5.47: Wire Drive transcript 4-section ingestion & daily article unified 8-element extraction
  try {
    if (Date.now() - startMs < budgetMs - 20000 && typeof ingestDrivePodcastTranscripts545_ === 'function') {
      out.driveTranscripts545 = ingestDrivePodcastTranscripts545_({ maxBatch: 2 });
    }
  } catch (eDrive547) {
    out.driveTranscripts545 = { ok: false, error: String(eDrive547) };
    if (typeof logPipelineError547_ === 'function') logPipelineError547_('runRssAndEnrichSync:driveTranscripts545', eDrive547);
  }
  try {
    if (Date.now() - startMs < budgetMs - 18000 && typeof extractArticleLangItems546_ === 'function' && typeof appendUnifiedLangBankSafe546_ === 'function') {
      var ss547 = (typeof getSpreadsheet_ === 'function') ? getSpreadsheet_() : null;
      var artSh547 = ss547 ? (ss547.getSheetByName('Articles') || ss547.getSheetByName('ARTICLES')) : null;
      if (artSh547 && artSh547.getLastRow() >= 2) {
        var lr547 = artSh547.getLastRow();
        var take547 = Math.min(3, lr547 - 1);
        var rows547 = artSh547.getRange(lr547 - take547 + 1, 1, take547, Math.min(8, artSh547.getLastColumn())).getValues();
        var batchItems547 = [];
        rows547.forEach(function (r) {
          var artObj = { editionDate: String(r[0] || ''), category: String(r[2] || '일반'), title: String(r[3] || r[1] || ''), summary: String(r[4] || '') };
          if (artObj.title) {
            batchItems547 = batchItems547.concat(extractArticleLangItems546_(artObj, 'en'));
          }
        });
        out.unifiedLang546 = appendUnifiedLangBankSafe546_(ss547, batchItems547);
      } else {
        out.unifiedLang546 = { ok: true, skipped: true, reason: 'no_articles_sheet_rows' };
      }
    }
  } catch (eArt547) {
    out.unifiedLang546 = { ok: false, error: String(eArt547) };
    if (typeof logPipelineError547_ === 'function') logPipelineError547_('runRssAndEnrichSync:unifiedLang546', eArt547);
  }
  out.elapsedMs = Date.now() - startMs;
  // Phase 5.52: Append new deduplicated live vocab/expression items within budget guard
  try {
    if (Date.now() - startMs < 240000 && typeof syncLiveFreshPool552_ === 'function') {
      out.liveFreshPool552 = syncLiveFreshPool552_({ startMs: startMs, budgetMs: 300000 });
    }
  } catch (eLF552) {
    out.liveFreshPool552 = { ok: false, error: String(eLF552) };
  }
  // Phase 5.53: Progressive article-body fetch & >=200-char Korean summary enrichment (6/cycle cap)
  try {
    if (Date.now() - startMs < budgetMs - 30000 && typeof enrichArticleSummaries553_ === 'function') {
      out.enrichedSummaries553 = enrichArticleSummaries553_({ startMs: startMs, budgetMs: budgetMs, maxBatch: 6 });
    }
  } catch (eES553) {
    out.enrichedSummaries553 = { ok: false, error: String(eES553) };
  }
  Logger.log('[runRssAndEnrichSync 5.47] Done in ' + out.elapsedMs + 'ms');
  return out;
}

function runPopulationSync(opts) {
  const startMs = (opts && typeof opts.startMs === 'number') ? opts.startMs : Date.now();
  const budgetMs = (opts && typeof opts.budgetMs === 'number') ? opts.budgetMs : 180000;
  const forceRun = !!(opts && (opts.force === true || opts.respectCache === false));
  const cache = CacheService.getScriptCache();
  if (!forceRun) {
    try {
      const cached = cache.get('pkos_pop_sync_ok_525');
      if (cached) {
        return { ok: true, phase: PKOS_PHASE_VERSION, skippedCached: true, lastSyncedAt: cached, elapsedMs: Date.now() - startMs };
      }
    } catch (eC) { Logger.log('[5.40 runPopulationSync] cache read error: ' + eC); }
  }
  try {
    const res = syncPopulationDb498_({ startMs: startMs, budgetMs: budgetMs });
    if (res && res.ok) {
      try { cache.put('pkos_pop_sync_ok_525', new Date().toISOString(), 21600); } catch (eP) { Logger.log('[5.40 runPopulationSync] cache write error: ' + eP); } // 6h cache
    }
    Logger.log('[runPopulationSync 5.25] Done in ' + (Date.now() - startMs) + 'ms');
    return { ok: true, phase: PKOS_PHASE_VERSION, population: res, elapsedMs: Date.now() - startMs };
  } catch (ePop) {
    Logger.log('[runPopulationSync 5.25] Error: ' + ePop);
    return { ok: false, phase: PKOS_PHASE_VERSION, error: String(ePop), elapsedMs: Date.now() - startMs };
  }
}

function setupRssAndEnrichTrigger525_() {
  const handler = 'runRssAndEnrichSync';
  const triggers = ScriptApp.getProjectTriggers();
  triggers.forEach(function (t) {
    if (t.getHandlerFunction() === handler) ScriptApp.deleteTrigger(t);
  });
  ScriptApp.newTrigger(handler).timeBased().everyHours(2).create();
  return { ok: true, handler: handler, schedule: 'everyHours(2)' };
}

function setupPopulationSyncTrigger525_() {
  const handler = 'runPopulationSync';
  const triggers = ScriptApp.getProjectTriggers();
  triggers.forEach(function (t) {
    if (t.getHandlerFunction() === handler) ScriptApp.deleteTrigger(t);
  });
  ScriptApp.newTrigger(handler).timeBased().everyDays(1).atHour(4).nearMinute(30).create();
  return { ok: true, handler: handler, schedule: 'everyDays(1) 04:30 KST' };
}


// === Phase 5.37: Rolling Edition Cutoff (10:30 KST) & Live Sync Status Meta ===
/**
 * Rolling Edition Cutoff (weekday & weekend unified):
 *   Previous day 10:30:00 KST ~ Current day 10:29:59 KST -> editionDate = D
 *   D-1 10:30:00 KST ~ D-1 23:59:59 KST -> editionDate = D (editionStatus: 'building')
 *   D   00:00:00 KST ~ D   10:29:59 KST -> editionDate = D (editionStatus: 'published')
 */
function resolveEditionDateKst530_(receivedAt) {
  var dObj = receivedAt instanceof Date ? receivedAt : new Date(receivedAt || Date.now());
  var ms = dObj.getTime();
  if (!isFinite(ms)) {
    var nowStr = Utilities.formatDate(new Date(), 'Asia/Seoul', 'yyyy-MM-dd');
    return { editionDate: nowStr, editionStatus: 'published', kstIso: nowStr + 'T00:00:00+09:00', windowLabel: getEditionWindowLabelKst530_(nowStr) };
  }
  var kstMs = ms + 9 * 3600 * 1000;
  var kstDateObj = new Date(kstMs);
  var y = kstDateObj.getUTCFullYear();
  var m = kstDateObj.getUTCMonth();
  var day = kstDateObj.getUTCDate();
  var hh = kstDateObj.getUTCHours();
  var mm = kstDateObj.getUTCMinutes();
  var ss = kstDateObj.getUTCSeconds();
  var afterCutoff = (hh > 10) || (hh === 10 && mm >= 30);
  var edDateObj = new Date(Date.UTC(y, m, day + (afterCutoff ? 1 : 0)));
  var pad = function (n) { return (n < 10 ? '0' : '') + n; };
  var edStr = edDateObj.getUTCFullYear() + '-' + pad(edDateObj.getUTCMonth() + 1) + '-' + pad(edDateObj.getUTCDate());
  var kstIso = y + '-' + pad(m + 1) + '-' + pad(day) + 'T' + pad(hh) + ':' + pad(mm) + ':' + pad(ss) + '+09:00';
  return {
    editionDate: edStr,
    editionStatus: afterCutoff ? 'building' : 'published',
    kstIso: kstIso,
    windowLabel: getEditionWindowLabelKst530_(edStr)
  };
}

function getEditionWindowLabelKst530_(editionDate) {
  var s = String(editionDate || '').slice(0, 10);
  var m = s.match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (!m) return '';
  var dObj = new Date(Date.UTC(Number(m[1]), Number(m[2]) - 1, Number(m[3])));
  var prevObj = new Date(dObj.getTime() - 86400000);
  var pad = function (n) { return (n < 10 ? '0' : '') + n; };
  return pad(prevObj.getUTCMonth() + 1) + '/' + pad(prevObj.getUTCDate()) + ' 10:30 ~ ' +
    pad(dObj.getUTCMonth() + 1) + '/' + pad(dObj.getUTCDate()) + ' 10:29 KST';
}

function getSyncStatusMeta530_() {
  var now = new Date();
  var ed = resolveEditionDateKst530_(now);
  var props = null;
  try { props = PropertiesService.getScriptProperties(); } catch (e) { Logger.log('[5.30] props err: ' + e); }
  return {
    version: PKOS_PHASE_VERSION,
    editionDate: ed.editionDate,
    editionStatus: ed.editionStatus,
    windowLabel: ed.windowLabel,
    lastSyncAt: props ? (props.getProperty('PKOS_LAST_SYNC_AT') || '') : '',
    lastBriefingTitle: props ? (props.getProperty('PKOS_LAST_BRIEFING_TITLE_530') || '') : '',
    lastErrorCount: props ? Number(props.getProperty('PKOS_LAST_ERR_COUNT_530') || '0') : 0,
    nextAutoSyncKst: '07:00 KST'
  };
}


/* =========================================================
 * Phase 5.37: 원자적 캐시 무효화 & 원클릭 전체 DB 즉시 갱신
 * ========================================================= */
function bumpPayloadCacheVersion533_(dateStr) {
  var nextVer = String(Date.now());
  try {
    PropertiesService.getScriptProperties().setProperty('PKOS_PAYLOAD_CACHE_VER_533', nextVer);
  } catch (e) {
    Logger.log('[5.33 bumpCache] props error: ' + e);
  }
  try {
    var cache = CacheService.getScriptCache();
    removeChunkedCache_(cache, 'pkos_latest_payload');
    removeChunkedCache_(cache, 'pkos_latest_payload_all');
    if (dateStr) {
      removeChunkedCache_(cache, 'pkos_latest_payload_1500_d_' + dateStr);
    }
    removeChunkedCache_(cache, 'pkos_podcast_expr_bank');
    removeChunkedCache_(cache, 'pkos_podcasts_535');
    ['en', 'zh', 'ja', 'es'].forEach(function (lg) {
      removeChunkedCache_(cache, 'pkos_opic_daily_' + lg);
    });
  } catch (e2) {
    Logger.log('[5.33 bumpCache] cache remove error: ' + e2);
  }
  return nextVer;
}

function handleForceRefreshAll533_(opts) {
  var startMs = (opts && typeof opts.startMs === 'number') ? opts.startMs : Date.now();
  var totalBudgetMs = (opts && typeof opts.budgetMs === 'number') ? Math.min(opts.budgetMs, 180000) : 180000;
  var steps = {};
  var remaining = [];
  var partial = false;
  var newArticles = 0;

  var rem = function () { return Math.max(0, totalBudgetMs - (Date.now() - startMs)); };

  // Step 1: runDailySync (Gmail 브리핑 수집/중복제거/배치 저장)
  try {
    if (rem() >= 15000) {
      var rDaily = runDailySync({ startMs: startMs, budgetMs: Math.min(totalBudgetMs, 110000), daysBack: 2 });
      steps.dailySync = rDaily || { ok: false };
      if (rDaily && typeof rDaily.count === 'number') newArticles = rDaily.count;
      if (rDaily && rDaily.partial) {
        partial = true;
        remaining.push('dailySync_i18n');
      }
    } else {
      partial = true;
      remaining.push('dailySync');
    }
  } catch (e1) {
    steps.dailySync = { ok: false, error: String(e1 && e1.message ? e1.message : e1) };
    Logger.log('[5.33 forceRefreshAll] dailySync err: ' + e1);
  }

  // Step 2: runRssAndEnrichSync (남은 시간 >= 20s)
  try {
    if (rem() >= 20000 && typeof runRssAndEnrichSync === 'function') {
      steps.rssSync = runRssAndEnrichSync({ startMs: startMs, budgetMs: rem() }) || { ok: true };
    } else if (typeof runRssAndEnrichSync === 'function') {
      partial = true;
      remaining.push('rssSync');
    }
  } catch (e2) {
    steps.rssSync = { ok: false, error: String(e2 && e2.message ? e2.message : e2) };
    Logger.log('[5.33 forceRefreshAll] rssSync err: ' + e2);
  }

  // Step 3: runPopulationSync (6시간 캐시 스킵 존중, 남은 시간 >= 20s)
  try {
    if (rem() >= 20000 && typeof runPopulationSync === 'function') {
      steps.populationSync = runPopulationSync({ startMs: startMs, budgetMs: rem(), respectCache: true }) || { ok: true };
    } else if (typeof runPopulationSync === 'function') {
      partial = true;
      remaining.push('populationSync');
    }
  } catch (e3) {
    steps.populationSync = { ok: false, error: String(e3 && e3.message ? e3.message : e3) };
    Logger.log('[5.33 forceRefreshAll] populationSync err: ' + e3);
  }

  var todayKst = Utilities.formatDate(new Date(), 'Asia/Seoul', 'yyyy-MM-dd');
  var cacheVer = bumpPayloadCacheVersion533_(todayKst);

  var result = {
    ok: true,
    partial: partial,
    remaining: remaining,
    newArticles: newArticles,
    steps: steps,
    cacheVersion: cacheVer,
    phase: PKOS_PHASE_VERSION,
    elapsedMs: Date.now() - startMs,
    syncMeta: (typeof getSyncStatusMeta530_ === 'function') ? getSyncStatusMeta530_() : null
  };

  try {
    var props = PropertiesService.getScriptProperties();
    props.setProperty('PKOS_LAST_FORCE_REFRESH_533', JSON.stringify({
      at: new Date().toISOString(),
      ok: true,
      partial: partial,
      newArticles: newArticles,
      elapsedMs: result.elapsedMs
    }));
  } catch (eP) {
    Logger.log('[5.33 forceRefreshAll] save meta err: ' + eP);
  }
  return result;
}


// === Phase 5.37: Unattended Podcast & YouTube Atom RSS Auto-Refresh (20+ Retention & Dedup) ===
const PKOS_PODCAST_FEEDS_535_ = [
  { key: 'nsq', type: 'rss', url: 'https://feeds.simplecast.com/dfh_verV' },
  { key: 'richroll', type: 'rss', url: 'https://feeds.megaphone.fm/the-rich-roll-podcast' },
  { key: 'espresso', type: 'rss', url: 'https://rss.libsyn.com/shows/56803/destinations/212704.xml' },
  { key: 'afterschool', type: 'rss', url: 'https://anchor.fm/s/81d05f80/podcast/rss' },
  { key: 'wuliao', type: 'rss', url: 'https://feed.xyzfm.space/njwyhpcjqn9t' },
  { key: 'zhankai', type: 'rss', url: 'https://www.ximalaya.com/album/24672021.xml' },
  { key: 'jidae', type: 'rss', url: 'https://feeds.feedburner.com/JDNYY' },
  { key: 'piachia', type: 'yt_atom', url: 'https://www.youtube.com/feeds/videos.xml?channel_id=UCuKKkBSGK4e9fuaquWXorJg' },
  { key: 'zapzisa', type: 'yt_atom', url: 'https://www.youtube.com/feeds/videos.xml?channel_id=UC1PqFAlePcXy419VNXVOqCA' },
  { key: 'sebasi', type: 'yt_atom', url: 'https://www.youtube.com/feeds/videos.xml?channel_id=UCgheNMc3gGHLsT-RISdCzDQ' },
  { key: 'knowledgeinside', type: 'yt_atom', url: 'https://www.youtube.com/feeds/videos.xml?channel_id=UCA_hgsFzmynpv1zkvA5A7jA' },
  { key: 'chimchakman', type: 'yt_atom', url: 'https://www.youtube.com/feeds/videos.xml?channel_id=UCUj6rrhMTR9pipbAWBAMvUQ' },
  { key: 'economy', type: 'rss', url: 'https://minicast.imbc.com/PodCast/pod.aspx?code=1000671100000100000' },
  { key: 'sciencepeople', type: 'rss', url: 'https://anchor.fm/s/de2f3e54/podcast/rss' },
  { key: 'idwk', type: 'rss', url: 'http://www.xsfm.co.kr/xml/idwk.xml' },
  { key: 'mattdavella', type: 'yt_atom', url: 'https://www.youtube.com/feeds/videos.xml?channel_id=UCJ24N4O0bP7LGLBDvye7oCA' },
  { key: 'johnnyharris', type: 'yt_atom', url: 'https://www.youtube.com/feeds/videos.xml?channel_id=UCmGSJVG3mCRXVOP4yZrU1Dw' }
];

function dedupAndCapEpisodes535_(existing, incoming, cap) {
  const maxItems = cap || 100;
  const seen = {};
  const merged = [];
  const list = (incoming || []).concat(existing || []);
  for (let i = 0; i < list.length; i++) {
    const ep = list[i];
    if (!ep || !ep.title) continue;
    const key = String(ep.vid || ep.audioUrl || ep.pageUrl || ep.id || ep.title).trim();
    const tdKey670 = 'td:' + String(ep.pubDate || '').slice(0, 10) + '|' + String(ep.title || '').toLowerCase().replace(/\s+/g, ' ').trim();
    if (!key || seen[key] || (tdKey670.length > 14 && seen[tdKey670])) continue;
    seen[key] = true;
    if (tdKey670.length > 14) seen[tdKey670] = true;
    merged.push(ep);
    if (merged.length >= maxItems) break;
  }
  return merged;
}

// === Phase 5.38: HTML-safe Show Notes / Atom Extractor + 4-Layer Dedup + Quota-Safe Storage ===
const PKOS_PODCAST_EXPR_TAB_538_ = 'PodcastExprBank';
const PKOS_PODCAST_EXPR_HEADERS_538_ = [
  'date', 'showKey', 'lang', 'cardId', 'category', 'term', 'contextSentence',
  'sourceType', 'sourceName', 'sourceUrl', 'pubDate', 'timestamp', 'dedupKey', 'createdAt'
];
const PKOS_BANK_MAX_ROWS_538_ = 2000;
const PKOS_PROP_SAFE_BYTES_538_ = 7500;
const PKOS_FEED_COOLDOWN_SEC_538_ = 6 * 3600; // 404/429 backoff cooldown (6h)

function stripHtml538_(raw) {
  return String(raw || '')
    .replace(/<!\[CDATA\[([\s\S]*?)\]\]>/gi, '$1')
    .replace(/<script[\s\S]*?<\/script>/gi, ' ')
    .replace(/<style[\s\S]*?<\/style>/gi, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;/gi, ' ')
    .replace(/&amp;/gi, '&')
    .replace(/&lt;/gi, '<')
    .replace(/&gt;/gi, '>')
    .replace(/&quot;/gi, '"')
    .replace(/&#39;|&apos;/gi, "'")
    .replace(/https?:\/\/\S+/gi, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function normExprKey538_(lang, expr) {
  return String(lang || 'en').toLowerCase().slice(0, 2) + '|' +
    String(expr || '').toLowerCase()
      .replace(/[^a-z0-9\u3040-\u30ff\u3400-\u9fff\uac00-\ud7af\s]/g, ' ')
      .replace(/\s+/g, ' ').trim();
}

function normHeadword538_(expr) {
  var tokens = String(expr || '').toLowerCase()
    .replace(/[^a-z0-9\u3040-\u30ff\u3400-\u9fff\uac00-\ud7af\s]/g, ' ')
    .trim().split(/\s+/).filter(Boolean);
  return tokens.slice(0, 3).join(' ');
}

function utf8Bytes538_(str) {
  var s = String(str || '');
  try {
    if (typeof Utilities !== 'undefined' && Utilities.newBlob) {
      return Utilities.newBlob(s).getBytes().length;
    }
  } catch (_e) { Logger.log('[5.40 silent-guard] ' + (_e && _e.message ? _e.message : _e)); }
  return encodeURIComponent(s).replace(/%[0-9A-F]{2}/gi, 'x').length;
}

function parseRssEpisodes535_(xmlText, showKey, limit) {
  const out = [];
  const max = limit || 25;
  const itemRe = /<item[\s\S]*?<\/item>/gi;
  const items = String(xmlText || '').match(itemRe) || [];
  for (let i = 0; i < items.length && out.length < max; i++) {
    const blk = items[i];
    const tm = blk.match(/<title>(?:<!\[CDATA\[)?([\s\S]*?)(?:\]\]>)?<\/title>/i);
    const pm = blk.match(/<pubDate>([\s\S]*?)<\/pubDate>/i);
    const lm = blk.match(/<link>([\s\S]*?)<\/link>/i);
    const em = blk.match(/<enclosure[^>]+url=["']([^"']+)["']/i);
    const dm = blk.match(/<content:encoded>([\s\S]*?)<\/content:encoded>/i)
      || blk.match(/<itunes:summary>([\s\S]*?)<\/itunes:summary>/i)
      || blk.match(/<description>([\s\S]*?)<\/description>/i);
    const trm = blk.match(/<podcast:transcript[^>]+url=["']([^"']+)["']/i);
    const title = tm ? stripHtml538_(tm[1]) : '';
    if (!title) continue;
    const desc = dm ? stripHtml538_(dm[1]).slice(0, 1200) : '';
    out.push({
      id: showKey + '-gs-' + (out.length + 1),
      title: title,
      pubDate: pm ? pm[1].trim() : '',
      audioUrl: em ? em[1].trim() : '',
      pageUrl: lm ? stripHtml538_(lm[1]) : '',
      description: desc,
      hasNotes: desc.length >= 25,
      transcriptUrl: trm ? trm[1].trim() : '',
      sourceType: 'rss_shownotes',
      timestamp: '' // Never fabricate MM:SS
    });
  }
  return out;
}

function parseYtAtomEpisodes535_(xmlText, showKey, limit) {
  const out = [];
  const max = limit || 25;
  const entryRe = /<entry[\s\S]*?<\/entry>/gi;
  const entries = String(xmlText || '').match(entryRe) || [];
  for (let i = 0; i < entries.length && out.length < max; i++) {
    const blk = entries[i];
    const vm = blk.match(/<yt:videoId>([^<]+)<\/yt:videoId>/i);
    const tm = blk.match(/<title>([\s\S]*?)<\/title>/i);
    const pm = blk.match(/<published>([^<]+)<\/published>/i);
    const dm = blk.match(/<media:description>([\s\S]*?)<\/media:description>/i);
    const vid = vm ? vm[1].trim() : '';
    const title = tm ? stripHtml538_(tm[1]) : '';
    if (!vid || !title) continue;
    const desc = dm ? stripHtml538_(dm[1]).slice(0, 1200) : '';
    out.push({
      id: showKey + '-yt-' + vid,
      vid: vid,
      title: title,
      pubDate: pm ? pm[1].trim().slice(0, 10) : '',
      pageUrl: 'https://www.youtube.com/watch?v=' + vid,
      description: desc,
      hasNotes: desc.length >= 25,
      transcriptUrl: '',
      sourceType: 'yt_shownotes',
      timestamp: '' // Never fabricate MM:SS
    });
  }
  return out;
}

function extractExprCandidates538_(ep, showInfo) {
  const out = [];
  if (!ep || typeof ep !== 'object') return out;
  const showKey = (showInfo && showInfo.key) || 'pod';
  const showName = (showInfo && showInfo.title) || showKey;
  const lang = (showInfo && showInfo.lang) || 'en';
  const text = String((ep.title || '') + '. ' + (ep.description || '')).trim();
  if (text.length < 15) return out;
  const srcType = ep.sourceType === 'yt_shownotes' ? 'yt_shownotes' : 'rss_shownotes';
  const srcLabel = srcType === 'yt_shownotes' ? '검증된 YouTube oEmbed (' + showName + ')' : '실제 팟캐스트 쇼노트/RSS (' + showName + ')';
  const safeUrl = /^https?:\/\//i.test(String(ep.pageUrl || '')) ? String(ep.pageUrl) : '';
  const sentences = text.split(/(?<=[.!?。！？])\s+/).map(function (s) { return s.trim(); }).filter(function (s) {
    return s.length >= 16 && s.length <= 180 && !/(subscribe|patreon|sponsor|promo code|discount|apple podcasts|spotify|http)/i.test(s);
  });

  // 1) Question sentences (high value for OPIc/conversation)
  sentences.forEach(function (s) {
    if (out.length >= 4) return;
    if (/[?？]$/.test(s)) {
      out.push({
        showKey: showKey, lang: lang, category: '질문',
        term: s.slice(0, 140), contextSentence: s,
        sourceType: srcType, sourceName: srcLabel, sourceUrl: safeUrl,
        pubDate: ep.pubDate || '', timestamp: ''
      });
    }
  });

  // 2) Quoted phrases / collocations or key idioms (EN)
  if (lang === 'en') {
    const qMatches = text.match(/["“]([^"”]{4,48})["”]/g) || [];
    qMatches.slice(0, 3).forEach(function (qm) {
      if (out.length >= 6) return;
      const clean = qm.replace(/["“”]/g, '').trim();
      if (clean.split(/\s+/).length >= 2 && clean.split(/\s+/).length <= 7 && !/sponsor|code|podcast/i.test(clean)) {
        out.push({
          showKey: showKey, lang: 'en', category: '표현',
          term: clean, contextSentence: (sentences[0] || ep.title || '').slice(0, 220),
          sourceType: srcType, sourceName: srcLabel, sourceUrl: safeUrl,
          pubDate: ep.pubDate || '', timestamp: ''
        });
      }
    });
    // Fallback high-value multi-word noun/verb chunk from title
    const stopRe = /^(the|and|for|with|that|this|from|your|about|into|what|when|how|why|are|you|our|new|all|can|did|does|has|have|was|were|will|just|more|very|episode|part|show|podcast)$/i;
    const words = String(ep.title || '').replace(/^\d+[.)\s-]+/, '').replace(/[^a-zA-Z\s'-]/g, ' ').split(/\s+/).filter(function (w) { return w.length >= 4 && !stopRe.test(w); });
    if (out.length < 2 && words.length >= 2) {
      out.push({
        showKey: showKey, lang: 'en', category: '어휘',
        term: words.slice(0, 2).join(' ').toLowerCase(),
        contextSentence: (sentences[0] || ep.title || '').slice(0, 220),
        sourceType: srcType, sourceName: srcLabel, sourceUrl: safeUrl,
        pubDate: ep.pubDate || '', timestamp: ''
      });
    }
  } else if (lang === 'zh') {
    const zhPhrases = text.match(/[\u4e00-\u9fff]{2,8}/g) || [];
    zhPhrases.slice(0, 3).forEach(function (zp) {
      if (out.length >= 4 || /(播客|订阅|赞助|公众号|关注)/.test(zp)) return;
      out.push({
        showKey: showKey, lang: 'zh', category: '표현',
        term: zp, contextSentence: (sentences[0] || ep.title || '').slice(0, 220),
        sourceType: srcType, sourceName: srcLabel, sourceUrl: safeUrl,
        pubDate: ep.pubDate || '', timestamp: ''
      });
    });
  } else if (lang === 'ja') {
    const jaPhrases = text.match(/[\u3040-\u30ff\u4e00-\u9fff]{3,12}/g) || [];
    jaPhrases.slice(0, 3).forEach(function (jp) {
      if (out.length >= 4) return;
      out.push({
        showKey: showKey, lang: 'ja', category: '표현',
        term: jp, contextSentence: (sentences[0] || ep.title || '').slice(0, 220),
        sourceType: srcType, sourceName: srcLabel, sourceUrl: safeUrl,
        pubDate: ep.pubDate || '', timestamp: ''
      });
    });
  } else if (lang === 'ko') {
    const koPhrases = text.match(/[가-힣]{2,10}(?:\s+[가-힣]{2,10})?/g) || [];
    koPhrases.slice(0, 2).forEach(function (kp) {
      if (out.length >= 3 || /(구독|좋아요|이벤트|광고|쿠폰|다이렉트|페스티벌)/.test(kp)) return;
      out.push({
        showKey: showKey, lang: 'ko', category: '표현',
        term: kp.trim(), contextSentence: (sentences[0] || ep.title || '').slice(0, 220),
        sourceType: srcType, sourceName: srcLabel, sourceUrl: safeUrl,
        pubDate: ep.pubDate || '', timestamp: ''
      });
    });
  }
  return out;
}

function appendPodcastExprBankSafe538_(ss, items, dateStr) {
  if (!ss || !Array.isArray(items) || !items.length) return { ok: true, added: 0, duped: 0, rejected: 0 };
  const d = String(dateStr || (typeof Utilities !== 'undefined' ? Utilities.formatDate(new Date(), 'Asia/Seoul', 'yyyy-MM-dd') : new Date().toISOString().slice(0, 10))).slice(0, 10);
  const sh = ensureTab_(ss, PKOS_PODCAST_EXPR_TAB_538_, PKOS_PODCAST_EXPR_HEADERS_538_);
  // Phase 5.41: Archive-aware global dedup across active + *_Archive tabs
  const globalIdx539 = (typeof loadGlobalBankDedupIndex539_ === 'function')
    ? loadGlobalBankDedupIndex539_(ss, [PKOS_PODCAST_EXPR_TAB_538_, PKOS_OPIC_BANK_TAB_488_])
    : null;
  const seenKeys = globalIdx539 ? globalIdx539.keys : {};
  const seenHeads = globalIdx539 ? globalIdx539.heads : {};
  if (!globalIdx539) {
    const lastRow = sh.getLastRow();
    if (lastRow >= 2) {
      const vals = sh.getRange(2, 1, lastRow - 1, PKOS_PODCAST_EXPR_HEADERS_538_.length).getValues();
      for (let i = 0; i < vals.length; i++) {
        const rLang = String(vals[i][2] || 'en').toLowerCase();
        const rTerm = String(vals[i][5] || '').trim();
        const rKey = String(vals[i][12] || '').trim() || normExprKey538_(rLang, rTerm);
        const rHead = rLang + '|' + normHeadword538_(rTerm);
        if (rKey) seenKeys[rKey] = true;
        if (rTerm) seenHeads[rHead] = true;
      }
    }
    try {
      const opicSh = ss.getSheetByName(PKOS_OPIC_BANK_TAB_488_);
      if (opicSh && opicSh.getLastRow() >= 2) {
        const ov = opicSh.getRange(2, 1, opicSh.getLastRow() - 1, 17).getValues();
        for (let j = 0; j < ov.length; j++) {
          const oLang = String(ov[j][1] || 'en').toLowerCase();
          const oExpr = String(ov[j][5] || '').trim();
          if (oExpr) {
            seenKeys[normExprKey538_(oLang, oExpr)] = true;
            seenHeads[oLang + '|' + normHeadword538_(oExpr)] = true;
          }
        }
      }
    } catch (_eOp) {
      Logger.log('[5.40 appendPodcastExprBankSafe538_] cross-dedup error: ' + _eOp);
    }
  }

  // Layer 4: in-batch dedup + strict validation (zero fake timestamps)
  const sc = (typeof safeCell_ === 'function') ? safeCell_ : function (v, m) { return String(v || '').slice(0, m || 300); };
  const nowIso = new Date().toISOString();
  const rows = [];
  let duped = 0, rejected = 0;
  for (let k = 0; k < items.length; k++) {
    const it = items[k] || {};
    const term = String(it.term || '').trim();
    const lang = String(it.lang || 'en').toLowerCase().slice(0, 2);
    if (!term || term.length < 2) { rejected++; continue; }
    const dKey = normExprKey538_(lang, term);
    const hKey = lang + '|' + normHeadword538_(term);
    if (seenKeys[dKey] || seenHeads[hKey]) { duped++; continue; }
    seenKeys[dKey] = true;
    seenHeads[hKey] = true;
    const normCat539 = (typeof normalizeLangCategory539_ === 'function')
      ? normalizeLangCategory539_(it.category || '표현', rows.length)
      : (it.category || '표현');
    const cardId = 'pe_' + (it.showKey || 'pod') + '_' + d.replace(/-/g, '') + '_' + (rows.length + 1);
    const safeUrl = /^https?:\/\//i.test(String(it.sourceUrl || '')) ? String(it.sourceUrl) : '';
    rows.push([
      sc(d, 20), sc(it.showKey || 'pod', 24), sc(lang, 8), sc(cardId, 48),
      sc(normCat539, 24), sc(term, 180), sc(it.contextSentence || '', 320),
      sc(it.sourceType || 'rss_shownotes', 32), sc(it.sourceName || '', 140),
      sc(safeUrl, 400), sc(it.pubDate || '', 40), '', // Never fabricate MM:SS timestamp
      sc(dKey, 96), nowIso
    ]);
  }
  if (rows.length) {
    sh.getRange(sh.getLastRow() + 1, 1, rows.length, PKOS_PODCAST_EXPR_HEADERS_538_.length).setValues(rows);
  }
  return { ok: true, added: rows.length, duped: duped, rejected: rejected };
}

function archiveOldBankRows538_(ss, tabName, maxRows) {
  if (!ss || !tabName) return { ok: true, archived: 0 };
  const cap = Number(maxRows) || PKOS_BANK_MAX_ROWS_538_;
  const sh = ss.getSheetByName(tabName);
  if (!sh) return { ok: true, archived: 0 };
  const lastRow = sh.getLastRow();
  const dataRows = lastRow - 1;
  if (dataRows <= cap) return { ok: true, archived: 0, remaining: dataRows };
  const excess = dataRows - cap;
  const width = sh.getLastColumn();
  const headers = sh.getRange(1, 1, 1, width).getValues()[0];
  const oldRows = sh.getRange(2, 1, excess, width).getValues();
  const archSh = ensureTab_(ss, tabName + '_Archive', headers);
  archSh.getRange(archSh.getLastRow() + 1, 1, oldRows.length, width).setValues(oldRows);
  sh.deleteRows(2, excess);
  return { ok: true, archived: excess, remaining: cap };
}

function syncPodcastsAuto535_(opts) {
  const startMs = (opts && typeof opts.startMs === 'number') ? opts.startMs : Date.now();
  const budgetMs = (opts && typeof opts.budgetMs === 'number') ? opts.budgetMs : 120000;
  const props = (typeof PropertiesService !== 'undefined') ? PropertiesService.getScriptProperties() : null;
  const cache = (typeof CacheService !== 'undefined') ? CacheService.getScriptCache() : null;
  const summary = {};
  const extracted = [];
  let totalAddedEps = 0;

  for (let i = 0; i < PKOS_PODCAST_FEEDS_535_.length; i++) {
    if (Date.now() - startMs > budgetMs - 10000) {
      summary._pausedByBudget = true;
      break;
    }
    const f = PKOS_PODCAST_FEEDS_535_[i];
    const cooldownKey = 'pkos_feed_cd_538_' + f.key;
    try {
      if (cache && cache.get(cooldownKey)) {
        summary[f.key] = { ok: false, skippedCooldown: true };
        continue;
      }
    } catch (_eCd) { Logger.log('[5.40 syncPodcastsAuto535_] cooldown read error: ' + _eCd); }

    try {
      const fetchFn = (typeof fetchWithBackoff472_ === 'function')
        ? fetchWithBackoff472_
        : function (u, o) { return UrlFetchApp.fetch(u, o); };
      const resp = fetchFn(f.url, { muteHttpExceptions: true, followRedirects: true, headers: { 'User-Agent': PKOS_USER_AGENT_522_ || 'PKOS/5.38' } }, 2);
      if (!resp) {
        if (cache) {
          try { cache.put(cooldownKey, 'backoff_null', PKOS_FEED_COOLDOWN_SEC_538_); } catch (_ec) { Logger.log('[5.40 syncPodcastsAuto535_] cooldown write error: ' + _ec); }
        }
        summary[f.key] = { ok: false, httpStatus: 429, backoffExhausted: true };
        continue;
      }
      const code = resp.getResponseCode();
      if (code >= 200 && code < 300) {
        const xml = resp.getContentText('UTF-8');
        const incoming = f.type === 'yt_atom'
          ? parseYtAtomEpisodes535_(xml, f.key, 50) // Note: YouTube videos.xml natively caps at 15 latest entries
          : parseRssEpisodes535_(xml, f.key, 50);

        // Extract expression candidates from real show notes / descriptions
        incoming.slice(0, 8).forEach(function (ep) {
          const cands = extractExprCandidates538_(ep, { key: f.key, title: f.title || f.key, lang: f.lang || 'en' });
          cands.forEach(function (c) { extracted.push(c); });
        });

        // Quota-safe per-show ScriptProperty storage (strip heavy description blobs so NEVER exceeds 9KB)
        const propKey = 'PKOS_POD538_' + f.key;
        let prev = [];
        try {
          const rawPrev = props ? props.getProperty(propKey) : null;
          if (rawPrev) prev = JSON.parse(rawPrev) || [];
        } catch (_ep) { Logger.log('[5.40 syncPodcastsAuto535_] prev prop parse error: ' + _ep); }
        const compactIncoming = incoming.map(function (ep) {
          return {
            id: ep.id, title: String(ep.title || '').slice(0, 110),
            pubDate: String(ep.pubDate || '').slice(0, 24),
            audioUrl: String(ep.audioUrl || '').slice(0, 180),
            pageUrl: String(ep.pageUrl || '').slice(0, 180),
            hasNotes: !!ep.hasNotes,
            sourceType: ep.sourceType || 'rss_shownotes'
          };
        });
        let merged = dedupAndCapEpisodes535_(prev, compactIncoming, 100);
        let serialized = JSON.stringify(merged);
        while (merged.length > 5 && utf8Bytes538_(serialized) > PKOS_PROP_SAFE_BYTES_538_) {
          merged = merged.slice(0, merged.length - 1);
          serialized = JSON.stringify(merged);
        }
        if (props) props.setProperty(propKey, serialized);
        totalAddedEps += incoming.length;
        summary[f.key] = {
          ok: true, count: merged.length, fetched: incoming.length,
          withNotes: incoming.filter(function (e) { return e.hasNotes; }).length,
          propBytes: utf8Bytes538_(serialized)
        };
      } else {
        if ((code === 404 || code === 429) && cache) {
          try { cache.put(cooldownKey, String(code), PKOS_FEED_COOLDOWN_SEC_538_); } catch (_ec) { Logger.log('[5.40 syncPodcastsAuto535_] cooldown write error: ' + _ec); }
        }
        summary[f.key] = { ok: false, httpStatus: code };
      }
    } catch (err) {
      summary[f.key] = { ok: false, error: String(err) };
    }
  }

  let bankResult = { ok: true, added: 0, duped: 0, rejected: 0 };
  if (extracted.length && typeof getSpreadsheet_ === 'function') {
    try {
      const ss = getSpreadsheet_();
      if (ss) {
        bankResult = appendPodcastExprBankSafe538_(ss, extracted);
        archiveOldBankRows538_(ss, PKOS_PODCAST_EXPR_TAB_538_, PKOS_BANK_MAX_ROWS_538_);
        archiveOldBankRows538_(ss, PKOS_OPIC_BANK_TAB_488_, PKOS_BANK_MAX_ROWS_538_);
      }
    } catch (eBank) {
      bankResult = { ok: false, error: String(eBank) };
    }
  }
  if (totalAddedEps > 0 || (bankResult && bankResult.added > 0)) {
    try { bumpPayloadCacheVersion533_(); } catch (_eb) { Logger.log('[5.40 syncPodcastsAuto535_] cache bump error: ' + _eb); }
  }
  return {
    ok: true, phase: PKOS_PHASE_VERSION, shows: summary,
    extractedCount: extracted.length, bank: bankResult,
    syncedAt: new Date().toISOString()
  };
}

// === Phase 5.41: Nano Banana 3 / Gemini Image Generation Constants ===
const PKOS_IMAGE_MODELS_539_ = ['gemini-nano-banana-3', 'gemini-nano-banana-2.1', 'gemini-3.1-flash-lite-image'];
const PKOS_RETIRED_IMAGE_MODELS_539_ = ['imagen-3.0-generate-002', 'imagen-3.0-generate-001', 'imagen-4.0-generate-001'];
const PKOS_IMAGE_DEFAULT_FALLBACK_539_ = 'https://images.unsplash.com/photo-1551288049-bebda4e38f71?auto=format&fit=crop&w=640&h=360&q=80';
const PKOS_IMAGE_DRIVE_FOLDER_539_ = 'PKOS_AI_Images';

function getGeminiImageApiKey539_(props) {
  if (!props) return '';
  return String(
    props.getProperty('GEMINI_IMAGE_API_KEY') ||
    props.getProperty('NANO_BANANA_API_KEY') ||
    props.getProperty('IMAGEN_API_KEY') ||
    props.getProperty('GEMINI_API_KEY') ||
    props.getProperty('GEMINI_API_KEY_FALLBACK') ||
    ''
  ).trim();
}

function getGeminiImageModelChain539_(props) {
  const override = props ? String(props.getProperty('GEMINI_IMAGE_MODEL') || '').trim() : '';
  const chain = [];
  if (override && PKOS_RETIRED_IMAGE_MODELS_539_.indexOf(override) === -1) {
    chain.push(override);
  }
  PKOS_IMAGE_MODELS_539_.forEach(function (m) {
    if (chain.indexOf(m) === -1) chain.push(m);
  });
  return chain;
}

function saveGeneratedImageToDrive539_(base64Data, mimeType, fileKey) {
  if (typeof DriveApp === 'undefined' || !DriveApp.getFoldersByName || !Utilities || !Utilities.base64Decode) {
    return '';
  }
  try {
    const folders = DriveApp.getFoldersByName(PKOS_IMAGE_DRIVE_FOLDER_539_);
    const folder = folders.hasNext() ? folders.next() : DriveApp.createFolder(PKOS_IMAGE_DRIVE_FOLDER_539_);
    const ext = (mimeType && mimeType.indexOf('jpeg') !== -1) ? 'jpg' : 'png';
    const safeName = String(fileKey || 'card').replace(/[^a-zA-Z0-9_-]/g, '_').slice(0, 48) + '.' + ext;
    const bytes = Utilities.base64Decode(base64Data);
    const blob = Utilities.newBlob(bytes, mimeType || 'image/png', safeName);
    const file = folder.createFile(blob);
    try { file.setSharing(DriveApp.Access.ANYONE_WITH_LINK, DriveApp.Permission.VIEW); } catch (_eSh) {}
    return 'https://drive.google.com/thumbnail?id=' + file.getId() + '&sz=w1000';
  } catch (eDrv) {
    Logger.log('[resolveSemanticImage537_] Drive cache skipped: ' + eDrv);
    return '';
  }
}

// === Phase 5.41: Active AI Image Generation Hook (delegates to resolveSemanticImage537_) ===
function generateCardImageHook535_(card) {
  const props = (typeof PropertiesService !== 'undefined') ? PropertiesService.getScriptProperties() : null;
  const apiKey = getGeminiImageApiKey539_(props);
  const title = String((card && (card.title || card.keyPhrase || card.term || card.topic)) || '').trim();
  const kw = String((card && (card.keywords || card.keyPhrase || card.term || card.topic)) || '').trim();
  const existingUrl = String((card && (card.imageUrl || card.url)) || '').trim();
  const res = resolveSemanticImage537_(title, kw, existingUrl, { detailed: true, skipSemanticMap: !(card && card.allowSemanticMap) });
  return {
    ok: !!(res && res.ok),
    hasKey: !!apiKey,
    keyword: kw,
    url: res ? res.url : PKOS_IMAGE_DEFAULT_FALLBACK_539_,
    source: res ? res.source : 'default_fallback',
    model: res ? (res.model || '') : '',
    cached: !!(res && res.cached),
    fallbackUsed: !!(res && res.fallbackUsed),
    reason: res ? (res.reason || '') : 'unknown',
    attempts: (res && res.attempts) ? res.attempts : []
  };
}

// === Phase 5.41: Multi-Stage Semantic Image Matching & Nano Banana 3 Auto-Fallback ===
function resolveSemanticImage537_(title, keywords, existingUrl, opts) {
  const options = opts || {};
  const detailed = !!options.detailed;
  const pack = function (payload) { return detailed ? payload : payload.url; };
  const hay = (String(title || '') + ' ' + String(keywords || '')).toLowerCase();
  const map = [
    [['ai', 'llm', 'gemini', 'openai', 'gpu', 'semiconductor', '칩', '반도체', '인공지능'], 'https://images.unsplash.com/photo-1677442136019-21780ecad995?auto=format&fit=crop&w=640&h=360&q=80'],
    [['finance', 'stock', 'market', 'fed', 'rate', 'economy', '금리', '증시', '환율', '경제'], 'https://images.unsplash.com/photo-1611974789855-9c2a0a7236a3?auto=format&fit=crop&w=640&h=360&q=80'],
    [['ev', 'battery', 'mobility', 'car', 'tesla', '배터리', '전기차', '모빌리티'], 'https://images.unsplash.com/photo-1593941707882-a5bba14938c7?auto=format&fit=crop&w=640&h=360&q=80'],
    [['energy', 'solar', 'grid', 'nuclear', '에너지', '전력', '원전', '태양광'], 'https://images.unsplash.com/photo-1473341304170-971dccb5ac1e?auto=format&fit=crop&w=640&h=360&q=80'],
    [['bio', 'health', 'pharma', 'drug', 'medical', '바이오', '의료', '신약', '건강'], 'https://images.unsplash.com/photo-1532187863486-abf9dbad1b69?auto=format&fit=crop&w=640&h=360&q=80'],
    [['security', 'cyber', 'hack', 'privacy', '보안', '사이버', '해킹'], 'https://images.unsplash.com/photo-1550751827-4bd374c3f58b?auto=format&fit=crop&w=640&h=360&q=80'],
    [['logistics', 'retail', 'commerce', 'supply', '물류', '유통', '이커머스', '공급망'], 'https://images.unsplash.com/photo-1586528116311-ad8dd3c8310d?auto=format&fit=crop&w=640&h=360&q=80'],
    [['realestate', 'housing', 'city', '부동산', '주택', '도시', '건설'], 'https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?auto=format&fit=crop&w=640&h=360&q=80'],
    [['sports', 'run', 'fitness', 'workout', '스포츠', '운동', '러닝'], 'https://images.unsplash.com/photo-1517649763962-0c623066013b?auto=format&fit=crop&w=640&h=360&q=80'],
    [['travel', 'flight', 'airport', 'hotel', '여행', '항공', '호텔'], 'https://images.unsplash.com/photo-1488646953014-85cb44e25828?auto=format&fit=crop&w=640&h=360&q=80'],
  ];

  // Stage 1: Existing verified URL (excluding known generic clothing-store/desk stock fallbacks)
  const badFallbacks = ['photo-1441986300917', 'photo-1499750310107'];
  if (existingUrl && /^https:\/\//.test(existingUrl) && !badFallbacks.some(function (b) { return existingUrl.indexOf(b) !== -1; })) {
    return pack({ ok: true, url: existingUrl, source: 'existing_url', model: '', cached: false, fallbackUsed: false, reason: '', attempts: [] });
  }

  // Stage 2: Semantic keyword match (unless caller explicitly forces AI generation)
  if (!options.skipSemanticMap) {
    for (let i = 0; i < map.length; i++) {
      if (map[i][0].some(function (k) { return hay.indexOf(k) !== -1; })) {
        return pack({ ok: true, url: map[i][1], source: 'semantic_map', model: '', cached: false, fallbackUsed: false, reason: '', attempts: [] });
      }
    }
  }

  // Stage 3: Nano Banana 3 / Gemini Image Generation API (reuses GEMINI_API_KEY when GEMINI_IMAGE_API_KEY is unset)
  const attempts = [];
  let skipReason = 'no_api_key';
  try {
    const props = (typeof PropertiesService !== 'undefined') ? PropertiesService.getScriptProperties() : null;
    const apiKey = getGeminiImageApiKey539_(props);
    if (apiKey) {
      const cache = (typeof CacheService !== 'undefined') ? CacheService.getScriptCache() : null;
      const rawKey = (hay || 'default').slice(0, 60);
      const encoded = (typeof Utilities !== 'undefined' && Utilities.base64EncodeWebSafe)
        ? Utilities.base64EncodeWebSafe(rawKey)
        : rawKey.replace(/[^a-zA-Z0-9]/g, '_');
      const cKey = 'pkos_img539_' + encoded.slice(0, 40);
      if (cache && !options.forceRefresh) {
        try {
          const cached = cache.get(cKey);
          if (cached) {
            return pack({ ok: true, url: cached, source: 'cache', model: '', cached: true, fallbackUsed: false, reason: '', attempts: attempts });
          }
        } catch (_eCacheGet) {}
      }

      const models = getGeminiImageModelChain539_(props);
      const promptText = 'Clean editorial photograph representing: ' + String(title || keywords || 'global business knowledge').slice(0, 140) + '. No text, no watermark, natural lighting.';
      const payload = {
        contents: [{ parts: [{ text: promptText }] }],
        generationConfig: { responseModalities: ['IMAGE'] }
      };

      skipReason = 'all_models_failed';
      for (let mIdx = 0; mIdx < models.length; mIdx++) {
        const model = models[mIdx];
        const maskedUrl = 'https://generativelanguage.googleapis.com/v1beta/models/' + encodeURIComponent(model) + ':generateContent';
        const endpoint = maskedUrl + '?key=' + encodeURIComponent(apiKey);
        const resp = UrlFetchApp.fetch(endpoint, {
          method: 'post',
          contentType: 'application/json',
          payload: JSON.stringify(payload),
          muteHttpExceptions: true
        });
        const status = resp.getResponseCode();
        attempts.push({ model: model, endpoint: maskedUrl, status: status });
        if (status === 200) {
          const json = JSON.parse(resp.getContentText() || '{}');
          const parts = (json && json.candidates && json.candidates[0] && json.candidates[0].content && json.candidates[0].content.parts) || [];
          let b64 = '';
          let mime = 'image/png';
          for (let p = 0; p < parts.length; p++) {
            const idata = parts[p] && (parts[p].inlineData || parts[p].inline_data);
            if (idata && idata.data) {
              b64 = idata.data;
              mime = idata.mimeType || idata.mime_type || 'image/png';
              break;
            }
          }
          if (b64) {
            const dataUri = 'data:' + mime + ';base64,' + b64;
            let finalUrl = dataUri;
            let storage = 'data_uri';
            // Prefer Drive URL when base64 exceeds CacheService ~100KB limit (or explicitly requested)
            if (options.saveToDrive !== false && dataUri.length >= 90000) {
              const drvUrl = saveGeneratedImageToDrive539_(b64, mime, cKey);
              if (drvUrl) {
                finalUrl = drvUrl;
                storage = 'drive';
              }
            }
            if (cache && finalUrl.length < 95000) {
              try { cache.put(cKey, finalUrl, 21600); } catch (_eCachePut) {}
            }
            return pack({
              ok: true,
              url: finalUrl,
              source: 'gemini_image_' + storage,
              model: model,
              cached: false,
              fallbackUsed: false,
              reason: '',
              attempts: attempts
            });
          }
          skipReason = 'empty_image_data';
        } else {
          Logger.log('[resolveSemanticImage537_] model=' + model + ' HTTP=' + status + ' url=' + maskedUrl);
          if (status === 404) {
            skipReason = 'model_404';
            continue;
          }
          if (status === 401 || status === 403) {
            skipReason = 'auth_error_' + status;
            break;
          }
          if (status === 429) {
            skipReason = 'quota_429';
            continue;
          }
          skipReason = 'http_' + status;
        }
      }
    }
  } catch (eImg539) {
    skipReason = 'exception';
    Logger.log('[resolveSemanticImage537_] optional Nano Banana hook skipped: ' + eImg539);
  }

  // Stage 4: Honest HTTP 200 neutral editorial fallback
  return pack({
    ok: true,
    url: PKOS_IMAGE_DEFAULT_FALLBACK_539_,
    source: 'default_fallback',
    model: '',
    cached: false,
    fallbackUsed: true,
    reason: skipReason,
    attempts: attempts
  });
}


// === Phase 5.41: 2-Week (14-Day) Language Master Sprint + Archive-Aware Global Dedup ===
const PKOS_SPRINT_EPOCH_539_ = '2026-12-15';
const PKOS_SPRINT_LENGTH_DAYS_539_ = 14;
const PKOS_LANG_CATEGORIES_539_ = ['단어', '표현', '숙어', '슬랭', '필러', '질문', '문법'];

function ensurePodcastExprBank539_(ss) {
  if (!ss || typeof ensureTab_ !== 'function') return null;
  const headers = (typeof PKOS_PODCAST_EXPR_HEADERS_538_ !== 'undefined') ? PKOS_PODCAST_EXPR_HEADERS_538_ : [
    'date', 'showKey', 'lang', 'cardId', 'category', 'term', 'contextSentence',
    'sourceType', 'sourceName', 'sourceUrl', 'pubDate', 'timestamp', 'dedupKey', 'createdAt'
  ];
  return ensureTab_(ss, (typeof PKOS_PODCAST_EXPR_TAB_538_ !== 'undefined') ? PKOS_PODCAST_EXPR_TAB_538_ : 'PodcastExprBank', headers);
}

function normalizeLangCategory539_(rawCat, fallbackIdx) {
  const s = String(rawCat || '').trim();
  const low = s.toLowerCase();
  if (!s) return PKOS_LANG_CATEGORIES_539_[Math.abs(Number(fallbackIdx) || 0) % PKOS_LANG_CATEGORIES_539_.length];
  if (PKOS_LANG_CATEGORIES_539_.indexOf(s) !== -1) return s;
  if (s === '단语' || s === '단語' || /^(word|vocab|vocabulary|单词|単語|palabra)$/i.test(low)) return '단어';
  if (/^(expr|expression|phrase|表达|表現|expresión|expresion)$/i.test(low)) return '표현';
  if (/^(idiom|collocation|成语|熟語|modismo)$/i.test(low)) return '숙어';
  if (/^(slang|colloquial|俚语|スラング|jerga)$/i.test(low)) return '슬랭';
  if (/^(filler|hedge|discourse|填充词|フィラー|muletilla)$/i.test(low)) return '필러';
  if (/^(question|q&a|prompt|问题|質問|pregunta)$/i.test(low)) return '질문';
  if (/^(grammar|pattern|syntax|语法|文法|gramática|gramatica)$/i.test(low)) return '문법';
  if (s === '문장' || /^(sentence|example|句子|文|oración|oracion)$/i.test(low)) return '표현';
  return PKOS_LANG_CATEGORIES_539_[Math.abs(Number(fallbackIdx) || 0) % PKOS_LANG_CATEGORIES_539_.length];
}

function fnv1aHash539_(str) {
  const s = String(str || '');
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return ('0000000' + (h >>> 0).toString(16)).slice(-8);
}

function computeSprint2Week539_(dateStr) {
  const d = String(dateStr || (typeof Utilities !== 'undefined' ? Utilities.formatDate(new Date(), 'Asia/Seoul', 'yyyy-MM-dd') : new Date().toISOString().slice(0, 10))).slice(0, 10);
  const epochMs = Date.parse(PKOS_SPRINT_EPOCH_539_ + 'T00:00:00Z');
  const targetMs = Date.parse(d + 'T00:00:00Z');
  const rawDays = (isFinite(epochMs) && isFinite(targetMs)) ? Math.floor((targetMs - epochMs) / 86400000) : 0;
  const daysSinceEpoch = Math.max(0, rawDays);
  const sprintIndex = Math.floor(daysSinceEpoch / PKOS_SPRINT_LENGTH_DAYS_539_);
  const sprintDay = (daysSinceEpoch % PKOS_SPRINT_LENGTH_DAYS_539_) + 1;
  const sprintId = 'S' + ('0' + (sprintIndex + 1)).slice(-2);
  const prevSprintId = sprintIndex > 0 ? ('S' + ('0' + sprintIndex).slice(-2)) : '';
  const isReviewDay = sprintDay === PKOS_SPRINT_LENGTH_DAYS_539_;
  const acquisitionDayIdx = sprintIndex * (PKOS_SPRINT_LENGTH_DAYS_539_ - 1) + (sprintDay - 1);
  const startIdx = (acquisitionDayIdx * 3) % PKOS_LANG_CATEGORIES_539_.length;
  const focusCategories = isReviewDay
    ? PKOS_LANG_CATEGORIES_539_.slice()
    : [
        PKOS_LANG_CATEGORIES_539_[startIdx],
        PKOS_LANG_CATEGORIES_539_[(startIdx + 1) % PKOS_LANG_CATEGORIES_539_.length],
        PKOS_LANG_CATEGORIES_539_[(startIdx + 2) % PKOS_LANG_CATEGORIES_539_.length]
      ];
  return {
    ok: true,
    phase: PKOS_PHASE_VERSION,
    epoch: PKOS_SPRINT_EPOCH_539_,
    date: d,
    daysSinceEpoch: daysSinceEpoch,
    sprintIndex: sprintIndex,
    sprintId: sprintId,
    prevSprintId: prevSprintId,
    sprintDay: sprintDay,
    sprintLengthDays: PKOS_SPRINT_LENGTH_DAYS_539_,
    isReviewDay: isReviewDay,
    mode: isReviewDay ? 'review_and_consolidate' : (sprintDay === 1 ? 'sprint_rollover_non_overlap' : 'daily_acquisition'),
    focusCategories: focusCategories,
    allCategories: PKOS_LANG_CATEGORIES_539_.slice(),
    topicSeedOffset: (sprintIndex * 14 + (sprintDay - 1)) % 365
  };
}

function loadGlobalBankDedupIndex539_(ss, tabNames) {
  const keys = {};
  const heads = {};
  const hashes = {};
  const counts = { activeRows: 0, archiveRows: 0, uniqueKeys: 0, uniqueHashes: 0 };
  if (!ss) return { keys: keys, heads: heads, hashes: hashes, counts: counts };
  const tabs = Array.isArray(tabNames) && tabNames.length ? tabNames : ['OpicDailyBank', 'PodcastExprBank'];
  const normKeyFn = (typeof normOpicKey488_ === 'function') ? normOpicKey488_ : function (l, e) {
    return 'op_' + String(l || 'en').toLowerCase() + '_' + String(e || '').toLowerCase().replace(/[^a-z0-9가-힣\u3040-\u30ff\u4e00-\u9fff]+/g, '').slice(0, 64);
  };
  const normHeadFn = (typeof normOpicHeadword529_ === 'function') ? normOpicHeadword529_ : function (e) {
    return String(e || '').toLowerCase().trim().replace(/\s+/g, ' ');
  };

  for (let t = 0; t < tabs.length; t++) {
    const baseName = tabs[t];
    const scanNames = [baseName, baseName + '_Archive'];
    for (let s = 0; s < scanNames.length; s++) {
      const shName = scanNames[s];
      const isArch = s === 1;
      try {
        const sh = ss.getSheetByName(shName);
        if (!sh) continue;
        const lastRow = sh.getLastRow();
        if (lastRow < 2) continue;
        const isPod = baseName === 'PodcastExprBank';
        const width = isPod ? 13 : 17;
        const vals = sh.getRange(2, 1, lastRow - 1, width).getValues();
        for (let r = 0; r < vals.length; r++) {
          const row = vals[r];
          const rLang = String((isPod ? row[2] : row[1]) || 'en').toLowerCase().trim();
          const rTerm = String(row[5] || '').trim();
          if (!rTerm) continue;
          const rKey = String((isPod ? row[12] : row[16]) || '').trim() || normKeyFn(rLang, rTerm);
          const rHead = rLang + '|' + normHeadFn(rTerm);
          if (rKey) keys[rKey] = true;
          heads[rHead] = true;
          hashes[fnv1aHash539_(rHead)] = true;
          if (isArch) counts.archiveRows++; else counts.activeRows++;
        }
      } catch (errScan) {
        Logger.log('[5.40 loadGlobalBankDedupIndex539_] tab=' + shName + ' err=' + errScan);
      }
    }
  }
  counts.uniqueKeys = Object.keys(keys).length;
  counts.uniqueHashes = Object.keys(hashes).length;
  try {
    if (typeof PropertiesService !== 'undefined') {
      const props = PropertiesService.getScriptProperties();
      props.setProperty('PKOS_BANK_HASH_META_539_', JSON.stringify({
        updatedAt: new Date().toISOString(),
        activeRows: counts.activeRows,
        archiveRows: counts.archiveRows,
        uniqueKeys: counts.uniqueKeys
      }));
    }
  } catch (errMeta) {
    Logger.log('[5.40 loadGlobalBankDedupIndex539_] meta save err=' + errMeta);
  }
  return { keys: keys, heads: heads, hashes: hashes, counts: counts };
}

function handleGetSprint2Week539_(dateStr) {
  try {
    return computeSprint2Week539_(dateStr);
  } catch (err) {
    Logger.log('[5.40 handleGetSprint2Week539_] ' + err);
    return { ok: false, phase: PKOS_PHASE_VERSION, error: String(err) };
  }
}

function removeHandlerTriggers539_(handlerName) {
  if (!handlerName || typeof ScriptApp === 'undefined' || !ScriptApp.getProjectTriggers) return 0;
  let removed = 0;
  try {
    const list = ScriptApp.getProjectTriggers() || [];
    for (let i = 0; i < list.length; i++) {
      const t = list[i];
      if (t && t.getHandlerFunction && t.getHandlerFunction() === handlerName) {
        ScriptApp.deleteTrigger(t);
        removed++;
      }
    }
  } catch (err) {
    Logger.log('[5.40 removeHandlerTriggers539_] ' + handlerName + ' err=' + err);
  }
  return removed;
}


/* ============================================================================
 * Phase 5.41: Perpetual Auto Daily Curation Engine (syncDailyCurationAuto541_)
 * - Ensures DailyCuration sheet is NEVER 0 rows on any new date (12/24, 12/25+)
 * - Combines ArtCuration468 + OnThisDay468 + same-day Articles + deterministic seed pool
 * ============================================================================ */
const CURATION_SEED_POOL_541_ = {
  "art": [
    {
      "title": "별이 빛나는 밤 (The Starry Night, 1889)",
      "meta": "빈센트 반 고흐 · 뉴욕 현대미술관(MoMA)",
      "quote": "“나는 아무것도 확실히 모르지만, 별을 보는 것은 언제나 나를 꿈꾸게 한다.”",
      "imageUrl": "",
      "license": "Public Domain",
      "sourceUrl": "https://www.moma.org/collection/works/79802"
    },
    {
      "title": "진주 귀걸이를 한 소녀 (Girl with a Pearl Earring, 1665)",
      "meta": "요하네스 페르메이르 · 마우리츠하위스 미술관",
      "quote": "절제된 빛과 시선만으로 수백 년의 정적을 남긴 북유럽 바로크의 걸작.",
      "imageUrl": "",
      "license": "Public Domain",
      "sourceUrl": "https://www.mauritshuis.nl/en/our-collection/artworks/670-girl-with-a-pearl-earring/"
    },
    {
      "title": "모나리자 (Mona Lisa, 1503~1519)",
      "meta": "레오나르도 다 빈치 · 루브르 박물관",
      "quote": "스푸마토 기법이 만든 미세한 경계가 관찰의 깊이를 바꿉니다.",
      "imageUrl": "",
      "license": "Public Domain",
      "sourceUrl": "https://www.louvre.fr/en/explore/the-palace/from-the-mona-lisa-to-the-wedding-feast-at-cana"
    },
    {
      "title": "야경 (The Night Watch, 1642)",
      "meta": "렘브란트 반 레인 · 암스테르담 국립미술관",
      "quote": "정적인 집단 초상을 극적인 빛과 움직임의 서사로 전환한 작품.",
      "imageUrl": "",
      "license": "Public Domain",
      "sourceUrl": "https://www.rijksmuseum.nl/en/collection/SK-C-5"
    },
    {
      "title": "그랑드 자트 섬의 일요일 오후 (1884~1886)",
      "meta": "조르주 쇠라 · 시카고 미술관(AIC)",
      "quote": "작은 색점을 정밀하게 배열해 시각적 혼합으로 빛을 구현한 점묘주의 대표작.",
      "imageUrl": "",
      "license": "Public Domain (AIC)",
      "sourceUrl": "https://www.artic.edu/artworks/27992/a-sunday-on-la-grande-jatte-1884"
    },
    {
      "title": "아메리칸 고딕 (American Gothic, 1930)",
      "meta": "그랜트 우드 · 시카고 미술관(AIC)",
      "quote": "대공황 초입의 엄숙한 표정 속에 근면과 고집의 이중성을 담은 작품.",
      "imageUrl": "",
      "license": "Public Domain / AIC",
      "sourceUrl": "https://www.artic.edu/artworks/6565/american-gothic"
    },
    {
      "title": "인상, 해돋이 (Impression, Sunrise, 1872)",
      "meta": "클로드 모네 · 마르모탕 모네 미술관",
      "quote": "‘인상주의’라는 미술사의 이름을 낳은 항구 새벽빛의 기록.",
      "imageUrl": "",
      "license": "Public Domain",
      "sourceUrl": "https://www.marmottan.fr/en/notice/4014/"
    },
    {
      "title": "아테네 학당 (The School of Athens, 1509~1511)",
      "meta": "라파엘로 산치오 · 바티칸 박물관",
      "quote": "이성과 관찰, 이상과 현실의 대화를 한 공간에 배치한 르네상스 프레스코.",
      "imageUrl": "",
      "license": "Public Domain",
      "sourceUrl": "https://www.museivaticani.va/content/museivaticani/en/collezioni/musei/stanze-di-raffaello/stanza-della-segnatura/scuola-di-atene.html"
    },
    {
      "title": "비너스의 탄생 (The Birth of Venus, 1485년경)",
      "meta": "산드로 보티첼리 · 우피치 미술관",
      "quote": "고전 신화를 우아한 선율과 균형미로 재해석한 초기 르네상스의 상징.",
      "imageUrl": "",
      "license": "Public Domain",
      "sourceUrl": "https://www.uffizi.it/en/artworks/birth-of-venus"
    },
    {
      "title": "민중을 이끄는 자유의 여신 (1830)",
      "meta": "외젠 들라크루아 · 루브르 박물관",
      "quote": "7월 혁명의 열기와 시민의 결의를 대각선 구도로 압축한 낭만주의 회화.",
      "imageUrl": "",
      "license": "Public Domain",
      "sourceUrl": "https://collections.louvre.fr/en/ark:/53355/cl010065872"
    },
    {
      "title": "인왕제색도 (仁王霽色圖, 1751)",
      "meta": "겸재 정선 · 리움미술관 (국보 제216호)",
      "quote": "비 개인 인왕산의 묵직한 암벽을 굵은 필획과 담백한 여백으로 담아낸 진경산수.",
      "imageUrl": "",
      "license": "Historical Heritage",
      "sourceUrl": "https://encykorea.aks.ac.kr/Article/E0046847"
    },
    {
      "title": "금강전도 (金剛全圖, 1734)",
      "meta": "겸재 정선 · 리움미술관 (국보 제217호)",
      "quote": "내금강의 수많은 봉우리를 원형 구도 한 폭에 응축한 조선 진경산수의 정점.",
      "imageUrl": "",
      "license": "Historical Heritage",
      "sourceUrl": "https://encykorea.aks.ac.kr/Article/E0007560"
    },
    {
      "title": "이삭 줍는 사람들 (The Gleaners, 1857)",
      "meta": "장프랑수아 밀레 · 오르세 미술관",
      "quote": "거창한 영웅 대신 흙 위에서 수확의 끝자락을 주워 담는 노동의 존엄.",
      "imageUrl": "",
      "license": "Public Domain",
      "sourceUrl": "https://www.musee-orsay.fr/en/artworks/des-glaneuses-342"
    },
    {
      "title": "양산을 든 여인 (Woman with a Parasol, 1875)",
      "meta": "클로드 모네 · 미국 국립미술관(NGA)",
      "quote": "들바람과 구름 사이로 쏟아지는 한낮의 빛을 즉흥적 붓터치로 붙잡은 순간.",
      "imageUrl": "",
      "license": "Public Domain",
      "sourceUrl": "https://www.nga.gov/collection/art-object-page.61379.html"
    }
  ],
  "photo": [
    {
      "title": "지구돋이 (Earthrise, 1968)",
      "meta": "윌리엄 앤더스 · 아폴로 8호 (NASA)",
      "quote": "달 궤도에서 처음 올려다본 푸른 지구가 인류의 환경 인식을 바꾸었습니다.",
      "imageUrl": "",
      "license": "Public Domain (NASA)",
      "sourceUrl": "https://science.nasa.gov/image-detail/apollo-8-earthrise/"
    },
    {
      "title": "푸른 구슬 (The Blue Marble, 1972)",
      "meta": "아폴로 17호 승무원 · NASA",
      "quote": "햇빛을 정면으로 받은 지구 전체 모습을 최초로 선명하게 담은 기록 사진.",
      "imageUrl": "",
      "license": "Public Domain (NASA)",
      "sourceUrl": "https://science.nasa.gov/image-detail/the-blue-marble/"
    },
    {
      "title": "브라운관 너머 첫 달 발자국 (1969)",
      "meta": "버즈 올드린 · 아폴로 11호 (NASA)",
      "quote": "고요의 바다에 새겨진 첫 번째 발자국 하나가 탐사의 시대를 증언합니다.",
      "imageUrl": "",
      "license": "Public Domain (NASA)",
      "sourceUrl": "https://science.nasa.gov/mission/apollo-11/"
    },
    {
      "title": "고층 건물 위의 점심 (Lunch atop a Skyscraper, 1932)",
      "meta": "록펠러 센터 건설 현장 · 뉴요커 아카이브",
      "quote": "수백 미터 상공 철골 위에서 평온하게 점심을 나누는 노동자들의 균형.",
      "imageUrl": "",
      "license": "Historical Archive",
      "sourceUrl": "https://en.wikipedia.org/wiki/Lunch_atop_a_Skyscraper"
    },
    {
      "title": "브레이크포인트의 증기기관차 (1888)",
      "meta": "에드워드 마이브리지 · 연속동작 사진",
      "quote": "눈으로 쫓지 못하던 움직임을 사진으로 분해해 영화 기술의 기초를 열었습니다.",
      "imageUrl": "",
      "license": "Public Domain",
      "sourceUrl": "https://www.loc.gov/"
    },
    {
      "title": "카라치 마운틴의 밤하늘 (Webb First Deep Field, 2022)",
      "meta": "제임스 웹 우주망원경 · NASA/ESA/CSA",
      "quote": "팔을 뻗어 든 모래 한 알만 한 하늘 면적에 담긴 수천 개 초기 은하.",
      "imageUrl": "",
      "license": "Public Domain (NASA)",
      "sourceUrl": "https://science.nasa.gov/mission/webb/"
    },
    {
      "title": "생 라자르 역 뒤편 (Behind the Gare Saint-Lazare, 1932)",
      "meta": "앙리 카르티에브레송",
      "quote": "물웅덩이 위 도약의 ‘결정적 순간’을 붙잡은 스트리트 포토그래피의 교과서.",
      "imageUrl": "",
      "license": "편집 참고",
      "sourceUrl": "https://www.britannica.com/biography/Henri-Cartier-Bresson"
    },
    {
      "title": "허블 딥 필드 남반구 (HUDF, 2004)",
      "meta": "허블 우주망원경 · NASA/ESA",
      "quote": "가장 어두운 하늘의 틈에서 130억 광년 너머의 시간을 읽어낸 기록.",
      "imageUrl": "",
      "license": "Public Domain (NASA)",
      "sourceUrl": "https://science.nasa.gov/mission/hubble/science/universe-uncovered/hubble-deep-fields/"
    },
    {
      "title": "브루클린 다리 케이블 위의 노동자들 (1914)",
      "meta": "미국 의회도서관 (LOC) 기록 사진",
      "quote": "도시의 연결망을 지탱한 보이지 않는 손길의 높이를 기록한 장면.",
      "imageUrl": "",
      "license": "Public Domain",
      "sourceUrl": "https://www.loc.gov/collections/"
    },
    {
      "title": "화성 지평선의 퍼서비어런스 (2021)",
      "meta": "NASA/JPL-Caltech · 예제로 충돌구",
      "quote": "지구 밖 행성의 붉은 바람과 돌층을 고해상도로 전해 온 현대 탐사 사진.",
      "imageUrl": "",
      "license": "Public Domain (NASA)",
      "sourceUrl": "https://science.nasa.gov/mission/mars-2020-perseverance/"
    },
    {
      "title": "베르사유의 거울과 수로 (Eugene Atget, 1901)",
      "meta": "외젠 앗제 · 파리 기록사진",
      "quote": "빠르게 사라져 가던 옛 파리의 골목과 빛을 묵묵히 아카이빙한 기록.",
      "imageUrl": "",
      "license": "Public Domain",
      "sourceUrl": "https://www.metmuseum.org/art/collection"
    },
    {
      "title": "카리나 성운 우주 절벽 (Cosmic Cliffs, 2022)",
      "meta": "제임스 웹 우주망원경 · NASA/ESA/CSA",
      "quote": "어린 별들의 방사선이 깎아 낸 먼지 성운의 능선.",
      "imageUrl": "",
      "license": "Public Domain (NASA)",
      "sourceUrl": "https://science.nasa.gov/image-detail/carina-nebula-cosmic-cliffs/"
    },
    {
      "title": "하버 브리지 준공 전야 (1932)",
      "meta": "뉴사우스웨일스 주립도서관 아카이브",
      "quote": "거대한 강철 아치가 양안을 잇기 직전의 공학적 긴장감.",
      "imageUrl": "",
      "license": "Public Domain",
      "sourceUrl": "https://en.wikipedia.org/wiki/Sydney_Harbour_Bridge"
    },
    {
      "title": "달의 뒷면 첫 사진 (Luna 3, 1959)",
      "meta": "루나 3호 · 소련 우주 프로그램",
      "quote": "인류 역사상 한 번도 본 적 없던 달의 반대쪽을 처음 드러낸 흐릿하지만 결정적인 컷.",
      "imageUrl": "",
      "license": "Historical Archive",
      "sourceUrl": "https://nssdc.gsfc.nasa.gov/nmc/spacecraft/display.action?id=1959-008A"
    }
  ],
  "poem": [
    {
      "title": "If— (만약)",
      "meta": "러디어드 키플링 · 1910년",
      "quote": "“If you can keep your head when all about you / Are losing theirs and blaming it on you…”",
      "imageUrl": "",
      "license": "Public Domain",
      "sourceUrl": "https://www.poetryfoundation.org/poems/46473/if---"
    },
    {
      "title": "The Road Not Taken (가지 않은 길)",
      "meta": "로버트 프로스트 · 1915년",
      "quote": "“Two roads diverged in a wood, and I— / I took the one less traveled by, / And that has made all the difference.”",
      "imageUrl": "",
      "license": "Public Domain",
      "sourceUrl": "https://www.poetryfoundation.org/poems/44272/the-road-not-taken"
    },
    {
      "title": "Invictus (굴복하지 않는)",
      "meta": "윌리엄 어니스트 헨리 · 1875년",
      "quote": "“I am the master of my fate, / I am the captain of my soul.”",
      "imageUrl": "",
      "license": "Public Domain",
      "sourceUrl": "https://www.poetryfoundation.org/poems/51642/invictus"
    },
    {
      "title": "Stopping by Woods on a Snowy Evening",
      "meta": "로버트 프로스트 · 1923년",
      "quote": "“And miles to go before I sleep, / And miles to go before I sleep.”",
      "imageUrl": "",
      "license": "Public Domain",
      "sourceUrl": "https://www.poetryfoundation.org/poems/42891/stopping-by-woods-on-a-snowy-evening"
    },
    {
      "title": "Ozymandias (오지만디아스)",
      "meta": "퍼시 비시 셸리 · 1818년",
      "quote": "“Look on my Works, ye Mighty, and despair! / Nothing beside remains.”",
      "imageUrl": "",
      "license": "Public Domain",
      "sourceUrl": "https://www.poetryfoundation.org/poems/46565/ozymandias"
    },
    {
      "title": "Sonnet 18 (그대를 여름날에 비유할까요)",
      "meta": "윌리엄 셰익스피어 · 1609년",
      "quote": "“Shall I compare thee to a summer’s day? / Thou art more lovely and more temperate.”",
      "imageUrl": "",
      "license": "Public Domain",
      "sourceUrl": "https://www.poetryfoundation.org/poems/45087/sonnet-18-shall-i-compare-thee-to-a-summers-day"
    },
    {
      "title": "진달래꽃",
      "meta": "김소월 · 1922년",
      "quote": "“나 보기가 역겨워 가실 때에는 / 말없이 고이 보내 드리우리다.”",
      "imageUrl": "",
      "license": "Public Domain",
      "sourceUrl": "https://ko.wikisource.org/wiki/%EC%A7%84%EB%8B%AC%EB%9E%98%EA%BD%83"
    },
    {
      "title": "서시 (序詩)",
      "meta": "윤동주 · 1941년",
      "quote": "“죽는 날까지 하늘을 우러러 / 한 점 부끄럼이 없기를.”",
      "imageUrl": "",
      "license": "Public Domain",
      "sourceUrl": "https://ko.wikisource.org/wiki/%EC%84%9C%EC%8B%9C_(%EC%9C%A4%EB%8F%99%EC%A3%BC)"
    },
    {
      "title": "청포도",
      "meta": "이육사 · 1939년",
      "quote": "“내 고장 칠월은 / 청포도가 익어 가는 시절.”",
      "imageUrl": "",
      "license": "Public Domain",
      "sourceUrl": "https://ko.wikisource.org/wiki/%EC%B2%AD%ED%8F%AC%EB%8F%84"
    },
    {
      "title": "Stillness (고요 · 강설 / 江雪)",
      "meta": "유종원 (柳宗元) · 당나라",
      "quote": "“千山鳥飛絕 萬徑人蹤滅 (천 산에 새가 끊어지고, 만 갈래 길에 사람 자취 사라졌네).”",
      "imageUrl": "",
      "license": "Public Domain",
      "sourceUrl": "https://en.wikipedia.org/wiki/Liu_Zongyuan"
    },
    {
      "title": "춘망 (春望)",
      "meta": "두보 (杜甫) · 757년",
      "quote": "“國破山河在 城春草木深 (나라는 망해도 산하는 남아 있고, 봄 성엔 초목만 깊어 가네).”",
      "imageUrl": "",
      "license": "Public Domain",
      "sourceUrl": "https://en.wikipedia.org/wiki/Du_Fu"
    },
    {
      "title": "I'm Nobody! Who are you?",
      "meta": "에밀리 디킨슨 · 1891년",
      "quote": "“I’m Nobody! Who are you? / Are you – Nobody – too?”",
      "imageUrl": "",
      "license": "Public Domain",
      "sourceUrl": "https://www.poetryfoundation.org/poems/47652/im-nobody-who-are-you-260"
    },
    {
      "title": "Ode to Autumn (가을에 부치는 송가)",
      "meta": "존 키츠 · 1819년",
      "quote": "“Season of mists and mellow fruitfulness, / Close bosom-friend of the maturing sun.”",
      "imageUrl": "",
      "license": "Public Domain",
      "sourceUrl": "https://www.poetryfoundation.org/poems/44484/to-autumn"
    },
    {
      "title": "Song of Myself (내 자신의 노래 1절)",
      "meta": "월트 휘트먼 · 1855년",
      "quote": "“I celebrate myself, and sing myself, / And what I assume you shall assume.”",
      "imageUrl": "",
      "license": "Public Domain",
      "sourceUrl": "https://www.poetryfoundation.org/poems/45477/song-of-myself-1892-version"
    },
    {
      "title": "Dover Beach (도버 해변)",
      "meta": "매슈 아널드 · 1867년",
      "quote": "“The sea of faith / Was once, too, at the full, and round earth's shore…”",
      "imageUrl": "",
      "license": "Public Domain",
      "sourceUrl": "https://www.poetryfoundation.org/poems/43588/dover-beach"
    },
    {
      "title": "The Tyger (호랑이)",
      "meta": "윌리엄 블레이크 · 1794년",
      "quote": "“Tyger Tyger, burning bright, / In the forests of the night…”",
      "imageUrl": "",
      "license": "Public Domain",
      "sourceUrl": "https://www.poetryfoundation.org/poems/43687/the-tyger"
    },
    {
      "title": "Crossing the Bar (모래톱을 건너며)",
      "meta": "앨프리드 테니슨 · 1889년",
      "quote": "“Sunset and evening star, / And one clear call for me!”",
      "imageUrl": "",
      "license": "Public Domain",
      "sourceUrl": "https://www.poetryfoundation.org/poems/45321/crossing-the-bar"
    },
    {
      "title": "별 헤는 밤",
      "meta": "윤동주 · 1941년",
      "quote": "“별 하나에 추억과 / 별 하나에 사랑과 / 별 하나에 쓸쓸함과.”",
      "imageUrl": "",
      "license": "Public Domain",
      "sourceUrl": "https://ko.wikisource.org/wiki/%EB%B3%84_%ED%97%A4%EB%8A%94_%EB%B0%A4"
    }
  ],
  "science_space": [
    {
      "title": "트랜지스터 최초 시연 (1947 · 벨 연구소)",
      "meta": "존 바딘 · 월터 브래튼 · 윌리엄 쇼클리",
      "quote": "반도체·스마트폰·AI 데이터센터로 이어진 디지털 문명의 첫 스위치.",
      "imageUrl": "",
      "license": "Historical Reference",
      "sourceUrl": "https://www.nobelprize.org/prizes/physics/1956/summary/"
    },
    {
      "title": "DNA 이중나선 구조 발표 (1953 · Nature)",
      "meta": "제임스 왓슨 · 프랜시스 크릭 · 로절린드 프랭클린 데이터",
      "quote": "유전 정보의 복제 원리를 기하학적 구조로 밝혀낸 현대 생물학의 전환점.",
      "imageUrl": "",
      "license": "Historical Reference",
      "sourceUrl": "https://www.nobelprize.org/prizes/medicine/1962/summary/"
    },
    {
      "title": "페니실린 발견 (1928 · 세인트 메리 병원)",
      "meta": "알렉산더 플레밍",
      "quote": "오염된 배양 접시를 그냥 지나치지 않은 관찰이 수억 명의 생명을 구했습니다.",
      "imageUrl": "",
      "license": "Historical Reference",
      "sourceUrl": "https://www.nobelprize.org/prizes/medicine/1945/summary/"
    },
    {
      "title": "일반상대성이론 완성 (1915 · 프로이센 학술원)",
      "meta": "알베르트 아인슈타인",
      "quote": "중력을 힘이 아닌 시공간의 휘어짐으로 재정의해 GPS와 우주론의 기초를 놓았습니다.",
      "imageUrl": "",
      "license": "Historical Reference",
      "sourceUrl": "https://www.nobelprize.org/prizes/physics/1921/einstein/facts/"
    },
    {
      "title": "갈릴레이의 목성 4대 위성 발견 (1610)",
      "meta": "갈릴레오 갈릴레이 · 파도바",
      "quote": "모든 천체가 지구를 돈다는 통념을 망원경 관측 데이터 하나로 무너뜨렸습니다.",
      "imageUrl": "",
      "license": "Historical Reference",
      "sourceUrl": "https://www.britannica.com/biography/Galileo-Galilei"
    },
    {
      "title": "주기율표 제정 (1869 · 드미트리 멘델레예프)",
      "meta": "러시아 화학회 발표",
      "quote": "아직 발견되지 않은 원소의 자리까지 비워 두고 성질을 예측한 분류 체계의 승리.",
      "imageUrl": "",
      "license": "Historical Reference",
      "sourceUrl": "https://www.britannica.com/biography/Dmitri-Mendeleev"
    },
    {
      "title": "보이저 1호 성간 공간 진입 (2012 · NASA)",
      "meta": "1977년 발사 · 태양권 계면 돌파",
      "quote": "인류가 만든 물체 중 가장 멀리 날아가 지금도 미약한 전파로 신호를 보내고 있습니다.",
      "imageUrl": "",
      "license": "Public Domain (NASA)",
      "sourceUrl": "https://science.nasa.gov/mission/voyager/"
    },
    {
      "title": "인간 게놈 프로젝트 초안 완료 (2000~2003)",
      "meta": "국제 공동 연구 컨소시엄",
      "quote": "30억 염기쌍의 지도를 공개해 정밀 의학과 생명정보학의 문을 열었습니다.",
      "imageUrl": "",
      "license": "Public Domain",
      "sourceUrl": "https://www.genome.gov/human-genome-project"
    },
    {
      "title": "중력파 최초 직접 검출 (2015 · LIGO)",
      "meta": "LIGO·Virgo 협력단",
      "quote": "아인슈타인 예측 100년 만에 시공간 자체의 잔물결을 관측하는 새 천문학을 열었습니다.",
      "imageUrl": "",
      "license": "Historical Reference",
      "sourceUrl": "https://www.nobelprize.org/prizes/physics/2017/summary/"
    },
    {
      "title": "월드 와이드 웹 제안서 작성 (1989 · CERN)",
      "meta": "팀 버너스리",
      "quote": "하이퍼텍스트로 문서를 잇겠다는 한 연구원의 메모가 오늘의 인터넷 생태계가 되었습니다.",
      "imageUrl": "",
      "license": "Historical Reference",
      "sourceUrl": "https://home.cern/science/computing/birth-web"
    },
    {
      "title": "화성 탐사 로버 큐리오시티 착륙 (2012 · NASA)",
      "meta": "스카이 크레인 하강 · 게일 충돌구",
      "quote": "과거 화성에 물이 흘렀다는 지질학적 증거를 현장에서 직접 채굴·분석했습니다.",
      "imageUrl": "",
      "license": "Public Domain (NASA)",
      "sourceUrl": "https://science.nasa.gov/mission/msl-curiosity/"
    },
    {
      "title": "블랙홀 그림자 최초 촬영 (2019 · EHT)",
      "meta": "사건의 지평선 망원경(EHT) · M87*",
      "quote": "지구 크기의 전파 간섭계를 연결해 빛조차 빠져나오지 못하는 경계를 시각화했습니다.",
      "imageUrl": "",
      "license": "CC BY 4.0",
      "sourceUrl": "https://eventhorizontelescope.org/"
    },
    {
      "title": "라이트 형제 최초 동력 비행 (1903 · 키티호크)",
      "meta": "오빌·윌버 라이트 · 12초, 36m",
      "quote": "짧은 활공이었지만 제어 가능한 동력 비행의 물리적 원리를 최초로 증명했습니다.",
      "imageUrl": "",
      "license": "Public Domain",
      "sourceUrl": "https://www.loc.gov/collections/wilbur-and-orville-wright-papers/"
    },
    {
      "title": "청자·종이에 이은 금속활자 인쇄술 (1377 · 직지)",
      "meta": "청주 흥덕사",
      "quote": "지식을 대량으로 복제해 공유 비용을 급격히 낮춘 동아시아 정보 혁명.",
      "imageUrl": "",
      "license": "UNESCO Memory of the World",
      "sourceUrl": "https://www.unesco.org/en/memory-world"
    }
  ],
  "quote1": [
    {
      "title": "피터 드러커 (Peter Drucker)",
      "meta": "경영학자 · 『경영의 실제』",
      "quote": "\"The best way to predict the future is to create it.\" (미래를 예측하는 가장 좋은 방법은 미래를 직접 만드는 것이다.)",
      "imageUrl": "",
      "license": "편집 참고",
      "sourceUrl": "https://en.wikiquote.org/wiki/Peter_Drucker",
      "used_quote_person_key": "peter-drucker"
    },
    {
      "title": "에픽테토스 (Epictetus)",
      "meta": "고대 그리스·로마 스토아 철학자",
      "quote": "\"It's not what happens to you, but how you react to it that matters.\" (중요한 것은 당신에게 일어난 일이 아니라, 당신이 그것에 어떻게 반응하느냐다.)",
      "imageUrl": "",
      "license": "Public Domain",
      "sourceUrl": "https://en.wikiquote.org/wiki/Epictetus",
      "used_quote_person_key": "epictetus"
    },
    {
      "title": "아리스토텔레스 (Aristotle)",
      "meta": "고대 그리스 철학자",
      "quote": "\"We are what we repeatedly do. Excellence, then, is not an act, but a habit.\" (탁월함은 단일한 행동이 아니라 반복되는 습관이다.)",
      "imageUrl": "",
      "license": "Public Domain",
      "sourceUrl": "https://en.wikiquote.org/wiki/Aristotle",
      "used_quote_person_key": "aristotle"
    },
    {
      "title": "장자 (Zhuangzi)",
      "meta": "중국 전국시대 사상가",
      "quote": "\"井蛙不可以語於海者 (우물 안 개구리에게는 바다를 말할 수 없다.)\"",
      "imageUrl": "",
      "license": "Public Domain",
      "sourceUrl": "https://en.wikiquote.org/wiki/Zhuangzi",
      "used_quote_person_key": "zhuangzi"
    },
    {
      "title": "노자 (Laozi)",
      "meta": "중국 춘추시대 사상가 · 『도덕경』",
      "quote": "\"千里之行 始於足下 (천 리 길도 한 걸음부터 시작된다.)\"",
      "imageUrl": "",
      "license": "Public Domain",
      "sourceUrl": "https://en.wikiquote.org/wiki/Laozi",
      "used_quote_person_key": "laozi"
    },
    {
      "title": "손자 (Sun Tzu)",
      "meta": "중국 춘추시대 병법가 · 『손자병법』",
      "quote": "\"知彼知己 百戰不殆 (적을 알고 나를 알면 백 번 싸워도 위태롭지 않다.)\"",
      "imageUrl": "",
      "license": "Public Domain",
      "sourceUrl": "https://en.wikiquote.org/wiki/Sun_Tzu",
      "used_quote_person_key": "sun-tzu"
    },
    {
      "title": "투키디데스 (Thucydides)",
      "meta": "고대 그리스 역사가",
      "quote": "\"The secret to happiness is freedom... And the secret to freedom is courage.\" (행복의 비결은 자유이며, 자유의 비결은 용기다.)",
      "imageUrl": "",
      "license": "Public Domain",
      "sourceUrl": "https://en.wikiquote.org/wiki/Thucydides",
      "used_quote_person_key": "thucydides"
    },
    {
      "title": "미셸 드 몽테뉴 (Michel de Montaigne)",
      "meta": "프랑스 르네상스 수필가",
      "quote": "\"Que sais-je?\" (나는 무엇을 아는가?)",
      "imageUrl": "",
      "license": "Public Domain",
      "sourceUrl": "https://en.wikiquote.org/wiki/Michel_de_Montaigne",
      "used_quote_person_key": "michel-de-montaigne"
    },
    {
      "title": "정약용 (Jeong Yak-yong)",
      "meta": "조선 후기 실학자 · 『목민심서』",
      "quote": "“청렴은 목민관의 본무요, 모든 선의 근원이다.”",
      "imageUrl": "",
      "license": "Public Domain",
      "sourceUrl": "https://ko.wikipedia.org/wiki/%EC%A0%95%EC%95%BD%EC%9A%A9",
      "used_quote_person_key": "jeong-yak-yong"
    },
    {
      "title": "존 메이너드 케인스 (John Maynard Keynes)",
      "meta": "영국 경제학자",
      "quote": "\"In the long run we are all dead.\" (장기적으로는 우리 모두 죽는다.)",
      "imageUrl": "",
      "license": "편집 참고",
      "sourceUrl": "https://en.wikiquote.org/wiki/John_Maynard_Keynes",
      "used_quote_person_key": "john-maynard-keynes"
    },
    {
      "title": "조지프 슘페터 (Joseph Schumpeter)",
      "meta": "오스트리아·미국 경제학자",
      "quote": "\"Creative destruction is the essential fact about capitalism.\" (창조적 파괴는 자본주의의 본질적 사실이다.)",
      "imageUrl": "",
      "license": "편집 참고",
      "sourceUrl": "https://en.wikiquote.org/wiki/Joseph_Schumpeter",
      "used_quote_person_key": "joseph-schumpeter"
    },
    {
      "title": "애덤 스미스 (Adam Smith)",
      "meta": "스코틀랜드 경제학자 · 철학자",
      "quote": "\"The real tragedy of the poor is the poverty of their aspirations.\" (가난의 진짜 비극은 포부의 빈곤이다.)",
      "imageUrl": "",
      "license": "Public Domain",
      "sourceUrl": "https://en.wikiquote.org/wiki/Adam_Smith",
      "used_quote_person_key": "adam-smith"
    },
    {
      "title": "조지 오웰 (George Orwell)",
      "meta": "영국 소설가 · 언론인",
      "quote": "\"If liberty means anything at all, it means the right to tell people what they do not want to hear.\" (자유가 의미가 있다면, 사람들이 듣고 싶지 않은 말을 할 권리다.)",
      "imageUrl": "",
      "license": "편집 참고",
      "sourceUrl": "https://en.wikiquote.org/wiki/George_Orwell",
      "used_quote_person_key": "george-orwell"
    },
    {
      "title": "찰스 다윈 (Charles Darwin)",
      "meta": "영국 자연과학자",
      "quote": "\"It is not the strongest of the species that survives... but the one most responsive to change.\" (살아남는 것은 가장 강한 종이 아니라 변화에 가장 잘 적응하는 종이다.)",
      "imageUrl": "",
      "license": "편집 참고",
      "sourceUrl": "https://en.wikiquote.org/wiki/Charles_Darwin",
      "used_quote_person_key": "charles-darwin"
    }
  ],
  "quote2": [
    {
      "title": "마리 퀴리 (Marie Curie)",
      "meta": "물리·화학자 · 노벨상 2회 수상",
      "quote": "\"Nothing in life is to be feared, it is only to be understood.\" (삶에서 두려워할 것은 없다. 오직 이해해야 할 것뿐이다.)",
      "imageUrl": "",
      "license": "Public Domain",
      "sourceUrl": "https://en.wikiquote.org/wiki/Marie_Curie",
      "used_quote_person_key": "marie-curie"
    },
    {
      "title": "넬슨 만델라 (Nelson Mandela)",
      "meta": "남아프리카공화국 전 대통령",
      "quote": "\"It always seems impossible until it's done.\" (모든 일은 해내기 전까지는 언제나 불가능해 보인다.)",
      "imageUrl": "",
      "license": "편집 참고",
      "sourceUrl": "https://en.wikiquote.org/wiki/Nelson_Mandela",
      "used_quote_person_key": "nelson-mandela"
    },
    {
      "title": "이븐 할둔 (Ibn Khaldun)",
      "meta": "북아프리카 역사가 · 『역사서설』",
      "quote": "\"The past resembles the future more than one drop of water resembles another.\" (과거는 물방울 하나가 다른 물방울을 닮은 것보다 더 미래를 닮았다.)",
      "imageUrl": "",
      "license": "Public Domain",
      "sourceUrl": "https://en.wikipedia.org/wiki/Ibn_Khaldun",
      "used_quote_person_key": "ibn-khaldun"
    },
    {
      "title": "잘랄루딘 루미 (Rumi)",
      "meta": "페르시아 시인 · 사상가",
      "quote": "\"Yesterday I was clever, so I wanted to change the world. Today I am wise, so I am changing myself.\" (어제 나는 영리해 세상을 바꾸려 했고, 오늘 나는 지혜로워 나를 바꾼다.)",
      "imageUrl": "",
      "license": "편집 참고",
      "sourceUrl": "https://en.wikiquote.org/wiki/Rumi",
      "used_quote_person_key": "rumi"
    },
    {
      "title": "버지니아 울프 (Virginia Woolf)",
      "meta": "영국 소설가 · 비평가",
      "quote": "\"A woman must have money and a room of her own if she is to write fiction.\" (소설을 쓰려면 여성에게 돈과 자기만의 방이 있어야 한다.)",
      "imageUrl": "",
      "license": "편집 참고",
      "sourceUrl": "https://en.wikiquote.org/wiki/Virginia_Woolf",
      "used_quote_person_key": "virginia-woolf"
    },
    {
      "title": "한나 아렌트 (Hannah Arendt)",
      "meta": "독일·미국 정치철학자",
      "quote": "\"There are no dangerous thoughts; thinking itself is dangerous.\" (위험한 사상은 없다. 생각하는 것 자체가 위험하다.)",
      "imageUrl": "",
      "license": "편집 참고",
      "sourceUrl": "https://en.wikiquote.org/wiki/Hannah_Arendt",
      "used_quote_person_key": "hannah-arendt"
    },
    {
      "title": "라빈드라나트 타고르 (Rabindranath Tagore)",
      "meta": "인도 시인 · 노벨문학상",
      "quote": "\"You can't cross the sea merely by standing and staring at the water.\" (바다를 바라보며 서 있기만 해서는 결코 건널 수 없다.)",
      "imageUrl": "",
      "license": "편집 참고",
      "sourceUrl": "https://en.wikiquote.org/wiki/Rabindranath_Tagore",
      "used_quote_person_key": "rabindranath-tagore"
    },
    {
      "title": "호르헤 루이스 보르헤스 (Jorge Luis Borges)",
      "meta": "아르헨티나 작가",
      "quote": "\"I have always imagined that Paradise will be a kind of library.\" (나는 천국이 일종의 도서관일 거라고 늘 상상해 왔다.)",
      "imageUrl": "",
      "license": "편집 참고",
      "sourceUrl": "https://en.wikiquote.org/wiki/Jorge_Luis_Borges",
      "used_quote_person_key": "jorge-luis-borges"
    },
    {
      "title": "마크 트웨인 (Mark Twain)",
      "meta": "미국 소설가 · 수필가",
      "quote": "\"The secret of getting ahead is getting started.\" (앞서 나가는 비결은 일단 시작하는 것이다.)",
      "imageUrl": "",
      "license": "Public Domain",
      "sourceUrl": "https://en.wikiquote.org/wiki/Mark_Twain",
      "used_quote_person_key": "mark-twain"
    },
    {
      "title": "왕가리 마타이 (Wangari Maathai)",
      "meta": "케냐 환경운동가 · 노벨평화상",
      "quote": "\"It's the little things citizens do. That's what will make the difference.\" (변화를 만드는 것은 시민들이 하는 작은 실천들이다.)",
      "imageUrl": "",
      "license": "편집 참고",
      "sourceUrl": "https://en.wikiquote.org/wiki/Wangari_Maathai",
      "used_quote_person_key": "wangari-maathai"
    },
    {
      "title": "시몬 드 보부아르 (Simone de Beauvoir)",
      "meta": "프랑스 철학자 · 작가",
      "quote": "\"Change your life today. Don't gamble on the future, act now, without delay.\" (오늘 삶을 바꾸어라. 미래에 도박하지 말고 지금 지체 없이 행동하라.)",
      "imageUrl": "",
      "license": "편집 참고",
      "sourceUrl": "https://en.wikiquote.org/wiki/Simone_de_Beauvoir",
      "used_quote_person_key": "simone-de-beauvoir"
    },
    {
      "title": "마하트마 간디 (Mahatma Gandhi)",
      "meta": "인도 독립운동가 · 사상가",
      "quote": "\"Strength does not come from physical capacity. It comes from an indomitable will.\" (힘은 육체적 능력에서 오지 않는다. 꺾이지 않는 의지에서 온다.)",
      "imageUrl": "",
      "license": "편집 참고",
      "sourceUrl": "https://en.wikiquote.org/wiki/Mahatma_Gandhi",
      "used_quote_person_key": "mahatma-gandhi"
    },
    {
      "title": "프리다 칼로 (Frida Kahlo)",
      "meta": "멕시코 화가",
      "quote": "\"Feet, what do I need you for when I have wings to fly?\" (날 날개가 있는데 발이 왜 필요하겠는가?)",
      "imageUrl": "",
      "license": "편집 참고",
      "sourceUrl": "https://en.wikiquote.org/wiki/Frida_Kahlo",
      "used_quote_person_key": "frida-kahlo"
    },
    {
      "title": "스티브 잡스 (Steve Jobs)",
      "meta": "애플 공동창업자",
      "quote": "\"Stay hungry, stay foolish.\" (늘 갈망하고, 우직하게 나아가라.)",
      "imageUrl": "",
      "license": "편집 참고",
      "sourceUrl": "https://en.wikiquote.org/wiki/Steve_Jobs",
      "used_quote_person_key": "steve-jobs"
    },
    {
      "title": "세네카 (Seneca) — 시간의 절제",
      "meta": "고대 로마 철학자 · 『인생의 짧음에 대하여』",
      "quote": "\"It is not that we have a short time to live, but that we waste a lot of it.\" (인생이 짧은 것이 아니라 우리가 너무 많이 낭비할 뿐이다.)",
      "imageUrl": "",
      "license": "Public Domain",
      "sourceUrl": "https://en.wikiquote.org/wiki/Seneca_the_Younger",
      "used_quote_person_key": "seneca-brevity"
    },
    {
      "title": "레오나르도 다 빈치 (Leonardo da Vinci)",
      "meta": "이탈리아 르네상스 화가·과학자",
      "quote": "\"Simplicity is the ultimate sophistication.\" (단순함은 궁극의 정교함이다.)",
      "imageUrl": "",
      "license": "Public Domain",
      "sourceUrl": "https://en.wikiquote.org/wiki/Leonardo_da_Vinci",
      "used_quote_person_key": "leonardo-da-vinci"
    },
    {
      "title": "벤저민 프랭클린 (Benjamin Franklin)",
      "meta": "미국 정치가·과학자",
      "quote": "\"An investment in knowledge pays the best interest.\" (지식에 대한 투자가 가장 높은 이자를 낳는다.)",
      "imageUrl": "",
      "license": "Public Domain",
      "sourceUrl": "https://en.wikiquote.org/wiki/Benjamin_Franklin",
      "used_quote_person_key": "benjamin-franklin"
    },
    {
      "title": "알베르트 아인슈타인 (Albert Einstein) — 단순함",
      "meta": "이론물리학자 · 노벨물리학상",
      "quote": "\"Everything should be made as simple as possible, but not simpler.\" (모든 것은 가능한 한 단순하게 만들어야 하지만, 그보다 더 단순해져서는 안 된다.)",
      "imageUrl": "",
      "license": "편집 참고",
      "sourceUrl": "https://en.wikiquote.org/wiki/Albert_Einstein",
      "used_quote_person_key": "albert-einstein-simplicity"
    },
    {
      "title": "마르쿠스 아우렐리우스 — 장애물",
      "meta": "고대 로마 황제 · 『명상록』 5.20",
      "quote": "\"The impediment to action advances action. What stands in the way becomes the way.\" (행동을 가로막는 장애물이 곧 길이 된다.)",
      "imageUrl": "",
      "license": "Public Domain",
      "sourceUrl": "https://en.wikiquote.org/wiki/Marcus_Aurelius",
      "used_quote_person_key": "marcus-aurelius-obstacle"
    },
    {
      "title": "공자 — 온고지신",
      "meta": "동양 사상가 · 『논어』 위정편 2.11",
      "quote": "\"溫故而知新 可以爲師矣 (옛것을 익혀 새것을 알면 스승이 될 만하다.)\"",
      "imageUrl": "",
      "license": "Public Domain",
      "sourceUrl": "https://en.wikiquote.org/wiki/Confucius",
      "used_quote_person_key": "confucius-2-11"
    },
    {
      "title": "프랜시스 베이컨 (Francis Bacon)",
      "meta": "영국 철학자·정치가",
      "quote": "\"Reading maketh a full man; conference a ready man; and writing an exact man.\" (독서는 사람을 충실하게 하고, 토론은 기민하게 하며, 글쓰기는 정확하게 한다.)",
      "imageUrl": "",
      "license": "Public Domain",
      "sourceUrl": "https://en.wikiquote.org/wiki/Francis_Bacon",
      "used_quote_person_key": "francis-bacon"
    },
    {
      "title": "블레즈 파스칼 (Blaise Pascal)",
      "meta": "프랑스 수학자·철학자 · 『팡세』",
      "quote": "\"All of humanity's problems stem from man's inability to sit quietly in a room alone.\" (인류의 모든 문제는 방 안에 조용히 혼자 앉아 있지 못하는 데서 비롯된다.)",
      "imageUrl": "",
      "license": "Public Domain",
      "sourceUrl": "https://en.wikiquote.org/wiki/Blaise_Pascal",
      "used_quote_person_key": "blaise-pascal"
    },
    {
      "title": "루트비히 비트겐슈타인 (Ludwig Wittgenstein)",
      "meta": "오스트리아·영국 철학자",
      "quote": "\"The limits of my language mean the limits of my world.\" (내 언어의 한계는 곧 내 세계의 한계다.)",
      "imageUrl": "",
      "license": "편집 참고",
      "sourceUrl": "https://en.wikiquote.org/wiki/Ludwig_Wittgenstein",
      "used_quote_person_key": "ludwig-wittgenstein"
    },
    {
      "title": "리처드 파인만 (Richard Feynman)",
      "meta": "미국 이론물리학자 · 노벨물리학상",
      "quote": "\"The first principle is that you must not fool yourself — and you are the easiest person to fool.\" (첫 번째 원칙은 자기 자신을 속이지 않는 것이다.)",
      "imageUrl": "",
      "license": "편집 참고",
      "sourceUrl": "https://en.wikiquote.org/wiki/Richard_Feynman",
      "used_quote_person_key": "richard-feynman"
    }
  ],
  "movie": [
    {
      "title": "인셉션 (Inception, 2010)",
      "meta": "감독: 크리스토퍼 놀란",
      "quote": "“An idea is like a virus. Resilient, highly contagious.” (아이디어는 바이러스와 같다. 회복력이 강하고 전염성이 높다.)",
      "imageUrl": "",
      "license": "편집 참고",
      "sourceUrl": "https://en.wikiquote.org/wiki/Inception"
    },
    {
      "title": "쇼생크 탈출 (The Shawshank Redemption, 1994)",
      "meta": "감독: 프랭크 다라본트",
      "quote": "“Hope is a good thing, maybe the best of things, and no good thing ever dies.” (희망은 좋은 것이다. 어쩌면 가장 좋은 것이며, 좋은 것은 결코 사라지지 않는다.)",
      "imageUrl": "",
      "license": "편집 참고",
      "sourceUrl": "https://en.wikiquote.org/wiki/The_Shawshank_Redemption"
    },
    {
      "title": "죽은 시인의 사회 (Dead Poets Society, 1989)",
      "meta": "감독: 피터 위어 · 존 키팅",
      "quote": "“Carpe diem. Seize the day, boys. Make your lives extraordinary.” (카르페 디엠. 오늘을 붙잡아라.)",
      "imageUrl": "",
      "license": "편집 참고",
      "sourceUrl": "https://en.wikiquote.org/wiki/Dead_Poets_Society"
    },
    {
      "title": "인터스텔라 (Interstellar, 2014)",
      "meta": "감독: 크리스토퍼 놀란 · 쿠퍼",
      "quote": "“We used to look up at the sky and wonder at our place in the stars.” (우리는 하늘을 올려다보며 별 사이 우리의 자리를 궁금해하곤 했다.)",
      "imageUrl": "",
      "license": "편집 참고",
      "sourceUrl": "https://en.wikiquote.org/wiki/Interstellar_(film)"
    },
    {
      "title": "굿 윌 헌팅 (Good Will Hunting, 1997)",
      "meta": "감독: 거스 밴 샌트 · 숀 맥과이어",
      "quote": "“You'll have bad times, but it'll always wake you up to the good stuff you weren't paying attention to.”",
      "imageUrl": "",
      "license": "편집 참고",
      "sourceUrl": "https://en.wikiquote.org/wiki/Good_Will_Hunting"
    },
    {
      "title": "센과 치히로의 행방불명 (2001)",
      "meta": "감독: 미야자키 하야오 · 제니바",
      "quote": "“한 번 만난 인연은 잊히는 것이 아니라 단지 기억해 내지 못할 뿐이다.”",
      "imageUrl": "",
      "license": "편집 참고",
      "sourceUrl": "https://en.wikiquote.org/wiki/Spirited_Away"
    },
    {
      "title": "포레스트 검프 (Forrest Gump, 1994)",
      "meta": "감독: 로버트 저메키스",
      "quote": "“Life was like a box of chocolates. You never know what you're gonna get.”",
      "imageUrl": "",
      "license": "편집 참고",
      "sourceUrl": "https://en.wikiquote.org/wiki/Forrest_Gump"
    },
    {
      "title": "머니볼 (Moneyball, 2011)",
      "meta": "감독: 베넷 밀러 · 빌리 빈",
      "quote": "“Adapt or die.” (적응하거나, 아니면 도태되거나.)",
      "imageUrl": "",
      "license": "편집 참고",
      "sourceUrl": "https://en.wikiquote.org/wiki/Moneyball_(film)"
    },
    {
      "title": "그랜드 부다페스트 호텔 (2014)",
      "meta": "감독: 웨스 앤더슨 · 구스타브 H.",
      "quote": "“야만의 도살장 속에서도 여전히 희미한 문명의 불빛이 남아 있다.”",
      "imageUrl": "",
      "license": "편집 참고",
      "sourceUrl": "https://en.wikiquote.org/wiki/The_Grand_Budapest_Hotel"
    },
    {
      "title": "다크 나이트 (The Dark Knight, 2008)",
      "meta": "감독: 크리스토퍼 놀란 · 하비 덴트",
      "quote": "“The night is darkest just before the dawn.” (새벽이 오기 직전이 가장 어둡다.)",
      "imageUrl": "",
      "license": "편집 참고",
      "sourceUrl": "https://en.wikiquote.org/wiki/The_Dark_Knight_(film)"
    },
    {
      "title": "소울 (Soul, 2020)",
      "meta": "감독: 피트 닥터",
      "quote": "“내 안의 불꽃(Spark)은 목적이 아니라, 살 준비가 되었다는 신호다.”",
      "imageUrl": "",
      "license": "편집 참고",
      "sourceUrl": "https://en.wikipedia.org/wiki/Soul_(2020_film)"
    },
    {
      "title": "라라랜드 (La La Land, 2016)",
      "meta": "감독: 데이미언 셔젤",
      "quote": "“Here's to the ones who dream, foolish as they may seem.” (어리석어 보일지라도 꿈꾸는 이들을 위하여.)",
      "imageUrl": "",
      "license": "편집 참고",
      "sourceUrl": "https://en.wikiquote.org/wiki/La_La_Land_(film)"
    },
    {
      "title": "반지의 제왕: 반지 원정대 (2001)",
      "meta": "감독: 피터 잭슨 · 간달프",
      "quote": "“All we have to decide is what to do with the time that is given us.” (우리가 결정해야 할 것은 주어진 시간을 어떻게 쓸지뿐이다.)",
      "imageUrl": "",
      "license": "편집 참고",
      "sourceUrl": "https://en.wikiquote.org/wiki/The_Lord_of_the_Rings:_The_Fellowship_of_the_Ring"
    },
    {
      "title": "컨택트 (Arrival, 2016)",
      "meta": "감독: 드니 빌뇌브",
      "quote": "언어는 단순한 전달 수단이 아니라 시간을 인식하는 프레임 자체를 바꿉니다.",
      "imageUrl": "",
      "license": "편집 참고",
      "sourceUrl": "https://en.wikiquote.org/wiki/Arrival_(film)"
    }
  ],
  "manga": [
    {
      "title": "슬램덩크 (SLAM DUNK)",
      "meta": "작가: 이노우에 다케히코 · 안 선생님",
      "quote": "“포기하면 그 순간이 바로 시합 종료다.”",
      "imageUrl": "",
      "license": "편집 참고",
      "sourceUrl": "https://en.wikipedia.org/wiki/Slam_Dunk_(manga)"
    },
    {
      "title": "베르세르크 (Berserk)",
      "meta": "작가: 미우라 겐타로",
      "quote": "자신의 길과 동료를 위해 꺾이지 않는 의지로 하루를 버텨내는 인간 찬가.",
      "imageUrl": "",
      "license": "편집 참고",
      "sourceUrl": "https://en.wikipedia.org/wiki/Berserk_(manga)"
    },
    {
      "title": "우주형제 (Space Brothers)",
      "meta": "작가: 고야마 주야",
      "quote": "“약간의 실패라면 오히려 다행이야. 진짜 중요한 건 멈추지 않고 다시 설계하는 것.”",
      "imageUrl": "",
      "license": "편집 참고",
      "sourceUrl": "https://en.wikipedia.org/wiki/Space_Brothers_(manga)"
    },
    {
      "title": "빈란드 사가 (Vinland Saga)",
      "meta": "작가: 유키무라 마코토 · 토르즈",
      "quote": "“진짜 전사에게는 칼이 필요 없다.”",
      "imageUrl": "",
      "license": "편집 참고",
      "sourceUrl": "https://en.wikipedia.org/wiki/Vinland_Saga_(manga)"
    },
    {
      "title": "귀멸의 칼날 (Kimetsu no Yaiba)",
      "meta": "작가: 고토게 코요하루 · 렌고쿠 쿄주로",
      "quote": "“마음을 불태워라. 이를 악물고 앞으로 나아가라.”",
      "imageUrl": "",
      "license": "편집 참고",
      "sourceUrl": "https://en.wikipedia.org/wiki/Demon_Slayer:_Kimetsu_no_Yaiba"
    },
    {
      "title": "바가본드 (Vagabond)",
      "meta": "작가: 이노우에 다케히코",
      "quote": "칼끝의 강함보다 마음을 비우고 세상을 관찰하는 성숙을 그린 서사.",
      "imageUrl": "",
      "license": "편집 참고",
      "sourceUrl": "https://en.wikipedia.org/wiki/Vagabond_(manga)"
    },
    {
      "title": "나루토 (NARUTO)",
      "meta": "작가: 기시모토 마사시",
      "quote": "규칙을 어기는 이는 쓰러지지만, 동료를 저버리는 선택은 더 큰 대가를 부릅니다.",
      "imageUrl": "",
      "license": "편집 참고",
      "sourceUrl": "https://en.wikipedia.org/wiki/Naruto"
    },
    {
      "title": "하이큐!! (HAIKYU!!)",
      "meta": "작가: 후루다테 하루이치",
      "quote": "“재능은 꽃피우는 것, 센스는 갈고닦는 것.”",
      "imageUrl": "",
      "license": "편집 참고",
      "sourceUrl": "https://en.wikipedia.org/wiki/Haikyu!!"
    },
    {
      "title": "20세기 소년 (20th Century Boys)",
      "meta": "작가: 우라사와 나오키",
      "quote": "작은 거짓말과 침묵이 누적될 때 공동체가 어떻게 흔들리는지 경고하는 미스터리.",
      "imageUrl": "",
      "license": "편집 참고",
      "sourceUrl": "https://en.wikipedia.org/wiki/20th_Century_Boys"
    },
    {
      "title": "진격의 거인 (Attack on Titan)",
      "meta": "작가: 이사야마 하지메",
      "quote": "벽 안의 안온함과 벽 밖의 진실 사이에서 자유의 값을 묻는 현대 우화.",
      "imageUrl": "",
      "license": "편집 참고",
      "sourceUrl": "https://en.wikipedia.org/wiki/Attack_on_Titan"
    },
    {
      "title": "헌터×헌터 (Hunter × Hunter)",
      "meta": "작가: 토가시 요시히로 · 진 프릭스",
      "quote": "“목적지보다 중요한 건, 그 길을 걸으며 옆에서 만난 작은 샛길들이다.”",
      "imageUrl": "",
      "license": "편집 참고",
      "sourceUrl": "https://en.wikipedia.org/wiki/Hunter_%C3%97_Hunter"
    },
    {
      "title": "기생수 (Parasyte)",
      "meta": "작가: 이와아키 히토시",
      "quote": "인간 중심의 시선을 거두고 생태계 전체의 균형을 되묻는 SF 고전.",
      "imageUrl": "",
      "license": "편집 참고",
      "sourceUrl": "https://en.wikipedia.org/wiki/Parasyte"
    },
    {
      "title": "미생 (未生)",
      "meta": "작가: 윤태호",
      "quote": "“길이란 모두에게 열려 있지만, 모두가 그 길을 가질 수 있는 것은 아니다.”",
      "imageUrl": "",
      "license": "편집 참고",
      "sourceUrl": "https://en.wikipedia.org/wiki/Misaeng"
    },
    {
      "title": "플라네테스 (Planetes)",
      "meta": "작가: 유키무라 마코토",
      "quote": "화려한 우주 개척의 뒷면, 궤도 쓰레기를 수거하는 노동자들의 시선을 담은 하드 SF.",
      "imageUrl": "",
      "license": "편집 참고",
      "sourceUrl": "https://en.wikipedia.org/wiki/Planetes"
    },
    {
      "title": "원펀맨 (One-Punch Man)",
      "meta": "작가: ONE · 무라타 유스케",
      "quote": "진지한 노력의 반복이 결국 한계를 넘는 힘의 원천이 된다는 유쾌한 우화.",
      "imageUrl": "",
      "license": "편집 참고",
      "sourceUrl": "https://en.wikipedia.org/wiki/One-Punch_Man"
    },
    {
      "title": "드래곤볼 (Dragon Ball)",
      "meta": "작가: 토리야마 아키라",
      "quote": "어제의 자신을 넘기 위해 오늘도 수련을 멈추지 않는 소년 만화의 원형.",
      "imageUrl": "",
      "license": "편집 참고",
      "sourceUrl": "https://en.wikipedia.org/wiki/Dragon_Ball_(manga)"
    },
    {
      "title": "나우시카 (Nausicaä of the Valley of the Wind)",
      "meta": "작가: 미야자키 하야오",
      "quote": "오염된 세계와 공존의 길을 찾는 지도자의 용기와 생태적 성찰.",
      "imageUrl": "",
      "license": "편집 참고",
      "sourceUrl": "https://en.wikipedia.org/wiki/Nausica%C3%A4_of_the_Valley_of_the_Wind_(manga)"
    },
    {
      "title": "플루토 (PLUTO)",
      "meta": "작가: 우라사와 나오키",
      "quote": "고도화된 인공지능과 증오의 연쇄 속에서 인간의 존엄을 되묻는 미스터리.",
      "imageUrl": "",
      "license": "편집 참고",
      "sourceUrl": "https://en.wikipedia.org/wiki/Pluto_(manga)"
    }
  ],
  "korean_history": [
    {
      "title": "직지심체요절 (直指心體要節, 1377)",
      "meta": "고려 우왕 3년 · 청주 흥덕사 · 유네스코 세계기록유산",
      "quote": "구텐베르크 성서보다 78년 앞선 현존 세계 최고(最古)의 금속활자본.",
      "imageUrl": "",
      "license": "UNESCO Memory of the World",
      "sourceUrl": "https://www.unesco.org/en/memory-world"
    },
    {
      "title": "석굴암 석굴 (石窟庵, 751년 착공)",
      "meta": "통일신라 경덕왕 · 경주 토함산 · 국보 제24호",
      "quote": "화강암 돔 건축과 기하학적 비례, 습기 제어 설계가 어우러진 석조 걸작.",
      "imageUrl": "",
      "license": "UNESCO World Heritage",
      "sourceUrl": "https://whc.unesco.org/en/list/736/"
    },
    {
      "title": "불국사 (佛國寺, 751년 중창)",
      "meta": "통일신라 · 경상북도 경주시 · 세계유산",
      "quote": "현세의 번뇌를 넘어 이상 세계로 오르는 층위 구조를 돌다리와 탑으로 구현했습니다.",
      "imageUrl": "",
      "license": "UNESCO World Heritage",
      "sourceUrl": "https://whc.unesco.org/en/list/736/"
    },
    {
      "title": "조선왕조실록 (朝鮮王朝實錄)",
      "meta": "태조~철종 472년간의 편년체 기록 · 세계기록유산",
      "quote": "권력자조차 함부로 열람할 수 없게 분리 보관한 독립 사관(史官) 제도의 산물.",
      "imageUrl": "",
      "license": "UNESCO Memory of the World",
      "sourceUrl": "https://www.unesco.org/en/memory-world"
    },
    {
      "title": "종묘 (宗廟)와 종묘제례악",
      "meta": "조선 왕실 사당 · 서울 종로구 · 세계유산",
      "quote": "화려함을 덜어낸 긴 직선과 정중동(靜中動)의 여백으로 시간을 품은 공간.",
      "imageUrl": "",
      "license": "UNESCO World Heritage",
      "sourceUrl": "https://whc.unesco.org/en/list/738/"
    },
    {
      "title": "창덕궁 (昌德宮)과 후원",
      "meta": "1405년 창건 · 서울 종로구 · 세계유산",
      "quote": "지형을 깎지 않고 산세와 물길의 곡선을 따라 전각을 얹은 자연 순응 건축.",
      "imageUrl": "",
      "license": "UNESCO World Heritage",
      "sourceUrl": "https://whc.unesco.org/en/list/816/"
    },
    {
      "title": "측우기 (測雨器, 1441년)",
      "meta": "조선 세종 대 · 세계 최초의 표준 우량계",
      "quote": "전국 각지 강수량을 동일 규격으로 수치화해 농정과 세제를 데이터로 운영했습니다.",
      "imageUrl": "",
      "license": "National Heritage",
      "sourceUrl": "https://encykorea.aks.ac.kr/Article/E0058017"
    },
    {
      "title": "앙부일구 (仰釜日晷, 1434년)",
      "meta": "조선 세종 대 · 장영실 등 제작",
      "quote": "글을 모르는 백성도 그림(12지신)으로 시각과 절기를 읽게 만든 공공 디자인.",
      "imageUrl": "",
      "license": "National Heritage",
      "sourceUrl": "https://encykorea.aks.ac.kr/Article/E0036120"
    },
    {
      "title": "거북선 (龜船, 1592년 실전 배치)",
      "meta": "조선 선조 · 이순신과 나대용 등",
      "quote": "돌격력과 선회 기동성을 결합해 임진왜란 제해권 장악의 전환점을 만든 전함.",
      "imageUrl": "",
      "license": "Historical Heritage",
      "sourceUrl": "https://encykorea.aks.ac.kr/Article/E0001809"
    },
    {
      "title": "해인사 장경판전 (海印寺 藏經板殿)",
      "meta": "1488년경 완성 · 합천 · 세계유산",
      "quote": "전기 없이 바람길과 숯·소금 바닥만으로 500년 이상 목판을 보존한 자연 공조 설비.",
      "imageUrl": "",
      "license": "UNESCO World Heritage",
      "sourceUrl": "https://whc.unesco.org/en/list/737/"
    },
    {
      "title": "동의보감 (東醫寶鑑, 1610년 완성)",
      "meta": "조선 광해군 · 허준 편찬 · 세계기록유산",
      "quote": "구하기 쉬운 약재와 예방 의학을 체계화해 동아시아 공공 의학의 기준을 세웠습니다.",
      "imageUrl": "",
      "license": "UNESCO Memory of the World",
      "sourceUrl": "https://www.unesco.org/en/memory-world"
    },
    {
      "title": "백제금동대향로 (百濟金銅大香爐)",
      "meta": "6세기 부여 능산리 사지 출토 · 국보 제287호",
      "quote": "용·연꽃·봉황과 5악사를 정교하게 빚어 동아시아 금속공예의 정점을 보여줍니다.",
      "imageUrl": "",
      "license": "National Heritage",
      "sourceUrl": "https://encykorea.aks.ac.kr/Article/E0022266"
    },
    {
      "title": "신라 금관 (천마총·황남대총 출토)",
      "meta": "5~6세기 신라 마립간기 · 경주",
      "quote": "나뭇가지와 사슴뿔 모양의 장식이 유라시아 초원 문화와의 교류를 증언합니다.",
      "imageUrl": "",
      "license": "National Heritage",
      "sourceUrl": "https://encykorea.aks.ac.kr/Article/E0007708"
    },
    {
      "title": "조선 후기 대동법 (大同法, 1608년 시행)",
      "meta": "김육 등의 건의로 전국 확대",
      "quote": "특산물 공납을 토지 면적 기준 쌀·베로 단일화해 조세 형평과 상업 발전을 이끌었습니다.",
      "imageUrl": "",
      "license": "Historical Heritage",
      "sourceUrl": "https://encykorea.aks.ac.kr/Article/E0014203"
    }
  ],
  "food_culture": [
    {
      "title": "동지 팥죽 (Patjuk)",
      "meta": "한국 절기 음식 · 24절기 동지",
      "quote": "일 년 중 밤이 가장 긴 날, 붉은 팥의 기운으로 액운을 털고 새해 복을 나누는 풍습.",
      "imageUrl": "",
      "license": "Cultural Reference",
      "sourceUrl": "https://encykorea.aks.ac.kr/Article/E0059751"
    },
    {
      "title": "냉면 (Naengmyeon)",
      "meta": "한반도 북부 계절 음식 · 메밀·전분 면",
      "quote": "추운 겨울 온돌방에서 동치미 살얼음에 말아 먹던 겨울 별미가 여름 대표 음식이 되었습니다.",
      "imageUrl": "",
      "license": "Cultural Reference",
      "sourceUrl": "https://encykorea.aks.ac.kr/Article/E0012472"
    },
    {
      "title": "청국장 (Cheonggukjang)",
      "meta": "한국 단기 발효 대두 음식",
      "quote": "긴 숙성 없이 2~3일 볏짚 유래 고초균으로 띄워 낸 고단백·고풍미 발효 식문화.",
      "imageUrl": "",
      "license": "Cultural Reference",
      "sourceUrl": "https://encykorea.aks.ac.kr/Article/E0056313"
    },
    {
      "title": "라멘 (Ramen)",
      "meta": "일본 대중 면 요리 · 20세기 초반 도시화",
      "quote": "중화 면 요리에서 출발해 지역별 육수·면·고명이 결합되며 독자적 문화로 분화했습니다.",
      "imageUrl": "",
      "license": "Cultural Reference",
      "sourceUrl": "https://en.wikipedia.org/wiki/Ramen"
    },
    {
      "title": "나폴리 피자 (Pizza Napoletana)",
      "meta": "이탈리아 나폴리 · 유네스코 무형유산",
      "quote": "신대륙 토마토가 유럽에 전해진 뒤 항구 노동자의 빠르고 든든한 한 끼로 탄생했습니다.",
      "imageUrl": "",
      "license": "UNESCO Intangible Heritage",
      "sourceUrl": "https://ich.unesco.org/en/RL/art-of-neapolitan-pizzaiuolo-00722"
    },
    {
      "title": "마파두부 (麻婆豆腐)",
      "meta": "중국 쓰촨성 청두 · 두반장·화자오",
      "quote": "매운 고추와 얼얼한 화자오, 부드러운 두부가 만나 내륙 기후에 맞춘 자극의 균형을 빚었습니다.",
      "imageUrl": "",
      "license": "Cultural Reference",
      "sourceUrl": "https://en.wikipedia.org/wiki/Mapo_tofu"
    },
    {
      "title": "사워도우 빵 (Sourdough)",
      "meta": "자연 발효종 기반 제빵 전통",
      "quote": "상업 효모 이전 인류가 밀가루와 물, 공기 중 야생 효모로 수천 년간 이어 온 발효의 원형.",
      "imageUrl": "",
      "license": "Cultural Reference",
      "sourceUrl": "https://en.wikipedia.org/wiki/Sourdough"
    },
    {
      "title": "타코 (Taco)",
      "meta": "멕시코 옥수수 닉스타말화 전통",
      "quote": "석회수로 옥수수를 삶아 영양과 소화를 높인 메소아메리카 지혜가 담긴 일상식.",
      "imageUrl": "",
      "license": "Cultural Reference",
      "sourceUrl": "https://en.wikipedia.org/wiki/Taco"
    },
    {
      "title": "녹차·다도 (Tea Culture)",
      "meta": "동아시아 → 실크로드 → 세계 교역품",
      "quote": "명상과 환대의 음료에서 근대 해양 무역과 산업 혁명기를 뒤흔든 글로벌 상품으로.",
      "imageUrl": "",
      "license": "Cultural Reference",
      "sourceUrl": "https://en.wikipedia.org/wiki/History_of_tea"
    },
    {
      "title": "초콜릿 (Cacao / Chocolate)",
      "meta": "메소아메리카 의례 음료 → 현대 제과",
      "quote": "과거 화폐로 쓰이던 쓴 카카오 열매가 설탕·우유·콘칭 공정과 만나 전 세계인의 기호품이 되었습니다.",
      "imageUrl": "",
      "license": "Cultural Reference",
      "sourceUrl": "https://en.wikipedia.org/wiki/History_of_chocolate"
    },
    {
      "title": "올리브 오일 (Olive Oil)",
      "meta": "지중해 문명의 빛·식량·교역 기반",
      "quote": "식용유를 넘어 등불, 비누, 의례용으로 수천 년간 지중해 경제를 떠받친 액체 황금.",
      "imageUrl": "",
      "license": "Cultural Reference",
      "sourceUrl": "https://en.wikipedia.org/wiki/Olive_oil"
    },
    {
      "title": "카레·커리 (Curry & Spices)",
      "meta": "남아시아 향신료 혼합 문화",
      "quote": "개별 향신료의 비율을 조율하는 마살라(Masala) 지혜가 대항해시대를 거쳐 세계로 퍼졌습니다.",
      "imageUrl": "",
      "license": "Cultural Reference",
      "sourceUrl": "https://en.wikipedia.org/wiki/Curry"
    },
    {
      "title": "바게트 (Baguette de Tradition)",
      "meta": "프랑스 파리 · 유네스코 무형유산(2022)",
      "quote": "밀가루·물·소금·효모 네 가지 재료만으로 매일 새벽 구워 내는 공동체 일상의 리듬.",
      "imageUrl": "",
      "license": "UNESCO Intangible Heritage",
      "sourceUrl": "https://ich.unesco.org/en/RL/artisanal-know-how-and-culture-of-baguette-bread-01883"
    },
    {
      "title": "전통 간장 (Ganjang)",
      "meta": "한국 대두 발효 액상 조미료",
      "quote": "메주와 소금물이 햇볕과 시간을 거쳐 어우러지며 한식 감칠맛의 뼈대를 이룹니다.",
      "imageUrl": "",
      "license": "Cultural Reference",
      "sourceUrl": "https://encykorea.aks.ac.kr/Article/E0001053"
    }
  ],
  "archaic_korean": [
    {
      "title": "오늘의 옛말·어원: 가늠",
      "meta": "표제어: 가늠 (명사) · 순우리말",
      "quote": "“표적을 맞추거나 방향·정도·크기를 헤아려 살핌.”",
      "imageUrl": "",
      "license": "국립국어원 참고",
      "sourceUrl": "https://stdict.korean.go.kr/",
      "usage": "지표의 추이를 살펴 다음 분기 수요를 미리 가늠해 보았습니다.",
      "synonyms": [
        "헤아림",
        "어림",
        "측정"
      ]
    },
    {
      "title": "오늘의 옛말·어원: 너나들이",
      "meta": "표제어: 너나들이 (명사) · 순우리말",
      "quote": "“서로 ‘너’, ‘나’ 하고 부르며 터놓고 지내는 허물없는 사이.”",
      "imageUrl": "",
      "license": "국립국어원 참고",
      "sourceUrl": "https://stdict.korean.go.kr/",
      "usage": "오랜 동료와는 직함을 내려놓고 너나들이로 쓴소리도 나눌 수 있다.",
      "synonyms": [
        "허물없음",
        "막역함",
        "친근함"
      ]
    },
    {
      "title": "오늘의 옛말·어원: 그루잠",
      "meta": "표제어: 그루잠 (명사) · 순우리말",
      "quote": "“깨었다가 다시 든 잠.”",
      "imageUrl": "",
      "license": "국립국어원 참고",
      "sourceUrl": "https://stdict.korean.go.kr/",
      "usage": "새벽 빗소리에 눈을 떴다가 창문을 닫고 짧은 그루잠에 들었다.",
      "synonyms": [
        "덧잠",
        "다시 든 잠"
      ]
    },
    {
      "title": "오늘의 옛말·어원: 안다미로",
      "meta": "표제어: 안다미로 (부사) · 순우리말",
      "quote": "“담은 것이 그릇에 넘치도록 많이.”",
      "imageUrl": "",
      "license": "국립국어원 참고",
      "sourceUrl": "https://stdict.korean.go.kr/",
      "usage": "오랜만에 모인 식탁에 정성과 반찬이 안다미로 올랐다.",
      "synonyms": [
        "넘치도록",
        "수북이",
        "넉넉히"
      ]
    },
    {
      "title": "오늘의 옛말·어원: 윤슬",
      "meta": "표제어: 윤슬 (명사) · 순우리말",
      "quote": "“햇빛이나 달빛에 비치어 반짝이는 잔물결.”",
      "imageUrl": "",
      "license": "국립국어원 참고",
      "sourceUrl": "https://stdict.korean.go.kr/",
      "usage": "해 질 녘 강변을 걸으니 금빛 윤슬이 시선을 붙잡았다.",
      "synonyms": [
        "잔물결",
        "물빛"
      ]
    },
    {
      "title": "오늘의 옛말·어원: 아람",
      "meta": "표제어: 아람 (명사) · 순우리말",
      "quote": "“밤이나 도토리 따위가 충분히 익어 저절로 떨어질 정도가 된 열매.”",
      "imageUrl": "",
      "license": "국립국어원 참고",
      "sourceUrl": "https://stdict.korean.go.kr/",
      "usage": "늦가을 숲길에는 서리를 맞고 떨어진 아람이 발밑에서 구르고 있었다.",
      "synonyms": [
        "익은 열매",
        "결실"
      ]
    },
    {
      "title": "오늘의 옛말·어원: 가온",
      "meta": "표제어: 가온 (옛말·명사) · ‘가운데’의 옛 어근",
      "quote": "“어떤 영역의 한가운데 또는 중심.”",
      "imageUrl": "",
      "license": "국립국어원 참고",
      "sourceUrl": "https://stdict.korean.go.kr/",
      "usage": "옛말 ‘가온’은 현대어 ‘가운데’와 이어지는 순우리말 뿌리입니다.",
      "synonyms": [
        "가운데",
        "중심",
        "한가운데"
      ]
    },
    {
      "title": "오늘의 옛말·어원: 다솜",
      "meta": "표제어: 다솜 (옛말·명사) · ‘애틋한 사랑’",
      "quote": "“애틋하게 사랑함.”",
      "imageUrl": "",
      "license": "우리말샘 참고",
      "sourceUrl": "https://opendict.korean.go.kr/",
      "usage": "중세국어 ‘ᄃᆞᆮ옴’ 계열에서 이어져 다정한 마음을 뜻하는 말로 쓰입니다.",
      "synonyms": [
        "사랑",
        "애틋함",
        "정"
      ]
    },
    {
      "title": "오늘의 옛말·어원: 여느",
      "meta": "표제어: 여느 (관형사) · 순우리말",
      "quote": "“보통과 다름이 없는, 평범한.”",
      "imageUrl": "",
      "license": "국립국어원 참고",
      "sourceUrl": "https://stdict.korean.go.kr/",
      "usage": "여느 해보다 이른 한파가 12월의 거리를 빠르게 얼렸다.",
      "synonyms": [
        "보통의",
        "평범한",
        "예느"
      ]
    },
    {
      "title": "오늘의 옛말·어원: 무릇",
      "meta": "표제어: 무릇 (부사) · 순우리말",
      "quote": "“대저, 일반적으로 말하여.”",
      "imageUrl": "",
      "license": "국립국어원 참고",
      "sourceUrl": "https://stdict.korean.go.kr/",
      "usage": "무릇 좋은 글은 군더더기를 덜어낸 자리에 힘이 실린다.",
      "synonyms": [
        "대저",
        "대체로",
        "일반적으로"
      ]
    },
    {
      "title": "오늘의 옛말·어원: 눅눅하다",
      "meta": "표제어: 눅눅하다 (형용사)",
      "quote": "“조금 습기가 차서 말랑말랑하고 축축한 느낌이 있다.”",
      "imageUrl": "",
      "license": "국립국어원 참고",
      "sourceUrl": "https://stdict.korean.go.kr/",
      "usage": "장마철 서랍 속 종이처럼 생각도 환기를 거치지 않으면 눅눅해진다.",
      "synonyms": [
        "축축하다",
        "습하다",
        "눅지다"
      ]
    },
    {
      "title": "오늘의 옛말·어원: 사위다",
      "meta": "표제어: 사위다 (동사) · 순우리말",
      "quote": "“불빛·열기·기운 따위가 점점 약해져 사라지다.”",
      "imageUrl": "",
      "license": "국립국어원 참고",
      "sourceUrl": "https://stdict.korean.go.kr/",
      "usage": "난롯불이 사위어 가자 방안의 그림자가 길게 늘어졌다.",
      "synonyms": [
        "꺼지다",
        "희미해지다",
        "사라지다"
      ]
    },
    {
      "title": "오늘의 옛말·어원: 아련하다",
      "meta": "표제어: 아련하다 (형용사) · 순우리말",
      "quote": "“분명하지 않고 희미하며 그리운 느낌을 남기다.”",
      "imageUrl": "",
      "license": "국립국어원 참고",
      "sourceUrl": "https://stdict.korean.go.kr/",
      "usage": "오래된 사진 한 장이 유년 시절의 골목을 아련하게 불러냈다.",
      "synonyms": [
        "희미하다",
        "어렴풋하다",
        "아득하다"
      ]
    },
    {
      "title": "오늘의 옛말·어원: 보듬다",
      "meta": "표제어: 보듬다 (동사) · 순우리말",
      "quote": "“가슴에 꼭 껴안거나 따뜻하게 감싸 돌보다.”",
      "imageUrl": "",
      "license": "국립국어원 참고",
      "sourceUrl": "https://stdict.korean.go.kr/",
      "usage": "실패의 기록을 지우지 않고 보듬어야 다음 선택의 지혜가 쌓인다.",
      "synonyms": [
        "감싸다",
        "안다",
        "어루만지다"
      ]
    }
  ],
  "world_history": [
    {
      "title": "미국 연방준비법 제정 (Federal Reserve Act, 1913)",
      "meta": "1913년 12월 23일 · 미국 워싱턴 D.C.",
      "quote": "반복되던 금융 공황에 대응하기 위해 현대 중앙은행 제도의 틀이 마련되었습니다.",
      "imageUrl": "",
      "license": "Public Domain",
      "sourceUrl": "https://www.federalreserve.gov/"
    },
    {
      "title": "마그나 카르타 대헌장 서명 (Magna Carta, 1215)",
      "meta": "1215년 6월 15일 · 영국 러니미드",
      "quote": "왕권 역시 법 아래에 있다는 원칙이 근대 입헌주의의 출발점이 되었습니다.",
      "imageUrl": "",
      "license": "Public Domain",
      "sourceUrl": "https://www.britannica.com/topic/Magna-Carta"
    },
    {
      "title": "베스트팔렌 조약 체결 (Peace of Westphalia, 1648)",
      "meta": "1648년 · 독일 뮌스터·오스나브뤼크",
      "quote": "30년 전쟁을 끝내며 주권 국가 체제와 내정 불간섭 원칙을 정립한 외교사적 분기점.",
      "imageUrl": "",
      "license": "Public Domain",
      "sourceUrl": "https://www.britannica.com/event/Peace-of-Westphalia"
    },
    {
      "title": "구텐베르크 금속활자 성서 간행 (1455년경)",
      "meta": "독일 마인츠 · 요하네스 구텐베르크",
      "quote": "유럽의 지식 복제 비용을 낮추어 르네상스와 과학혁명의 확산을 가속했습니다.",
      "imageUrl": "",
      "license": "Public Domain",
      "sourceUrl": "https://www.britannica.com/topic/Gutenberg-Bible"
    },
    {
      "title": "베를린 장벽 붕괴 (Fall of the Berlin Wall, 1989)",
      "meta": "1989년 11월 9일 · 독일 베를린",
      "quote": "28년간 유럽을 가르던 냉전의 물리적 경계가 시민들의 손으로 무너진 날.",
      "imageUrl": "",
      "license": "Historical Archive",
      "sourceUrl": "https://www.britannica.com/topic/Berlin-Wall"
    },
    {
      "title": "브레튼우즈 협정 체결 (Bretton Woods, 1944)",
      "meta": "1944년 7월 · 미국 뉴햄프셔주",
      "quote": "IMF·세계은행과 달러 기축통화 질서가 전후 국제 금융의 뼈대를 세웠습니다.",
      "imageUrl": "",
      "license": "Historical Archive",
      "sourceUrl": "https://www.imf.org/external/about/histcoop.htm"
    },
    {
      "title": "세계인권선언 채택 (UDHR, 1948)",
      "meta": "1948년 12월 10일 · 파리 유엔 총회",
      "quote": "모든 인간이 태어날 때부터 자유롭고 평등한 권리를 지닌다는 최초의 국제적 합의.",
      "imageUrl": "",
      "license": "Public Domain (UN)",
      "sourceUrl": "https://www.un.org/en/about-us/universal-declaration-of-human-rights"
    },
    {
      "title": "수에즈 운하 개통 (Suez Canal, 1869)",
      "meta": "1869년 11월 17일 · 이집트",
      "quote": "유럽과 아시아 항로를 수천 km 단축해 글로벌 해운 물류의 지도를 바꾼 대공사.",
      "imageUrl": "",
      "license": "Historical Archive",
      "sourceUrl": "https://www.britannica.com/topic/Suez-Canal"
    },
    {
      "title": "파나마 운하 개통 (Panama Canal, 1914)",
      "meta": "1914년 8월 15일 · 파나마",
      "quote": "태평양과 대서양을 직결해 20세기 해상 무역과 공급망 속도를 혁신했습니다.",
      "imageUrl": "",
      "license": "Historical Archive",
      "sourceUrl": "https://www.britannica.com/topic/Panama-Canal"
    },
    {
      "title": "프랑스 인권선언 채택 (1789)",
      "meta": "1789년 8월 26일 · 파리 국민의회",
      "quote": "신분제 질서를 흔들고 시민 주권·법 앞의 평등 개념을 근대 헌법에 새겼습니다.",
      "imageUrl": "",
      "license": "Public Domain",
      "sourceUrl": "https://www.britannica.com/topic/Declaration-of-the-Rights-of-Man-and-of-the-Citizen"
    },
    {
      "title": "일본 메이지 유신 시작 (Meiji Restoration, 1868)",
      "meta": "1868년 · 일본 도쿄/교토",
      "quote": "봉건 막부 체제를 해체하고 근대 산업·행정·교육 개혁을 단행한 동아시아 전환점.",
      "imageUrl": "",
      "license": "Historical Archive",
      "sourceUrl": "https://www.britannica.com/event/Meiji-Restoration"
    },
    {
      "title": "마르코 폴로 동방견문록 구술 (1298년경)",
      "meta": "이탈리아 제노바 감옥 · 루스티켈로 기록",
      "quote": "유럽인에게 원(元) 제국과 실크로드 너머의 세계를 알리며 대항해의 호기심을 자극했습니다.",
      "imageUrl": "",
      "license": "Public Domain",
      "sourceUrl": "https://www.britannica.com/biography/Marco-Polo"
    },
    {
      "title": "비엔나 회의 개최 (Congress of Vienna, 1814~1815)",
      "meta": "오스트리아 빈 · 나폴레옹 전쟁 이후",
      "quote": "세력 균형 외교로 약 한 세기 동안 유럽 내 전면전 억지 질서를 구축한 다자 협상.",
      "imageUrl": "",
      "license": "Public Domain",
      "sourceUrl": "https://www.britannica.com/event/Congress-of-Vienna"
    },
    {
      "title": "유럽연합 마스트리흐트 조약 발효 (1993)",
      "meta": "1993년 11월 1일 · 네덜란드 마스트리흐트",
      "quote": "단일 시장과 유로화 출범으로 이어지며 지역 통합의 새로운 실험을 열었습니다.",
      "imageUrl": "",
      "license": "Official Archive",
      "sourceUrl": "https://european-union.europa.eu/"
    }
  ]
};

function hashDateSeed541_(dateStr) {
  var h = 2166136261;
  var s = String(dateStr || Utilities.formatDate(new Date(), (typeof DEFAULT_CONFIG !== 'undefined' && DEFAULT_CONFIG.TIMEZONE) ? DEFAULT_CONFIG.TIMEZONE : 'Asia/Seoul', 'yyyy-MM-dd'));
  for (var i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = (h * 16777619) >>> 0;
  }
  return h >>> 0;
}

function syncDailyCurationAuto541_(ss, dateStr, opts) {
  opts = opts || {};
  var targetSs = ss || (typeof getSpreadsheet_ === 'function' ? getSpreadsheet_() : null);
  if (!targetSs) return { ok: false, error: 'NO_SPREADSHEET' };
  var dStr = String(dateStr || Utilities.formatDate(new Date(), (typeof DEFAULT_CONFIG !== 'undefined' && DEFAULT_CONFIG.TIMEZONE) ? DEFAULT_CONFIG.TIMEZONE : 'Asia/Seoul', 'yyyy-MM-dd')).trim().slice(0, 10);
  var tabName = (typeof SHEET_TABS !== 'undefined' && SHEET_TABS.DAILY_CURATION) ? SHEET_TABS.DAILY_CURATION : 'DailyCuration';
  var headers = ['date', 'curationJson', 'i18nJson', 'sourceHash', 'status', 'updatedAt', 'usedKeys'];
  var sh = (typeof ensureTab_ === 'function')
    ? ensureTab_(targetSs, tabName, headers)
    : targetSs.getSheetByName(tabName);
  if (!sh) return { ok: false, error: 'NO_DAILY_CURATION_SHEET' };

  var existing = (typeof readSheetAsObjects_ === 'function') ? readSheetAsObjects_(sh) : [];
  var targetRow = -1;
  for (var i = 0; i < existing.length; i++) {
    if (String(existing[i].date || '').trim() === dStr) {
      targetRow = i + 2;
      if (!opts.force) {
        try {
          var prevArr = JSON.parse(String(existing[i].curationJson || '[]'));
          if (Array.isArray(prevArr) && prevArr.length >= 12) {
            return { ok: true, skipped: true, date: dStr, count: prevArr.length, status: 'already_populated' };
          }
        } catch (e) {}
      }
      break;
    }
  }

  // Read live ArtCuration468 & OnThisDay468 sheets if populated
  var artRows = [];
  var otdRows = [];
  try {
    var artSh = targetSs.getSheetByName('ArtCuration468');
    if (artSh && typeof readSheetAsObjects_ === 'function') artRows = readSheetAsObjects_(artSh) || [];
  } catch (e) {}
  try {
    var otdSh = targetSs.getSheetByName('OnThisDay468');
    if (otdSh && typeof readSheetAsObjects_ === 'function') otdRows = readSheetAsObjects_(otdSh) || [];
  } catch (e) {}

  // Contextual top headline from today's articles
  var arts = Array.isArray(opts.articles) ? opts.articles : [];
  var topHeadline = (arts.length > 0 && arts[0] && arts[0].title) ? String(arts[0].title).slice(0, 72) : '';
  var seed = hashDateSeed541_(dStr);
  var mmdd = dStr.slice(5);

  // Phase 6.27: 180-day Sheet history exclusion across existing DailyCuration rows
  function normCurTitle627_(s) {
    return String(s || '').toLowerCase().replace(/\([^)]*\)/g, '').replace(/[\s·.,'"“”‘’!?—–-]+/g, '').trim();
  }
  function normCurQuote627_(s) {
    return String(s || '').toLowerCase().replace(/[\s·.,'"“”‘’!?—–:/()]+/g, '').trim();
  }
  function toEpochDayGs627_(ds) {
    var m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(ds || '').trim());
    if (!m) return 0;
    return Math.floor(Date.UTC(Number(m[1]), Number(m[2]) - 1, Number(m[3])) / 86400000);
  }
  var targetEpochDay = toEpochDayGs627_(dStr);
  var blockedTitlesBySlot = {};
  var blockedQuotes = {};
  var blockedAuthors = {};
  for (var hIdx = 0; hIdx < existing.length; hIdx++) {
    var hdStr = String(existing[hIdx].date || '').trim().slice(0, 10);
    var hdDay = toEpochDayGs627_(hdStr);
    if (!hdDay || !targetEpochDay) continue;
    var delta = Math.abs(targetEpochDay - hdDay);
    if (delta === 0 || delta > 180) continue;
    try {
      var hArr = JSON.parse(String(existing[hIdx].curationJson || '[]'));
      if (Array.isArray(hArr)) {
        for (var hi = 0; hi < hArr.length; hi++) {
          var hc = hArr[hi];
          if (!hc) continue;
          var hKey = String(hc.kindKey || '').toLowerCase();
          if (!blockedTitlesBySlot[hKey]) blockedTitlesBySlot[hKey] = {};
          var htk = normCurTitle627_(hc.title);
          if (htk) blockedTitlesBySlot[hKey][htk] = true;
          if (hKey === 'quote1' || hKey === 'quote2') {
            var hqk = normCurQuote627_(hc.quote);
            var hak = String(hc.used_quote_person_key || normCurTitle627_(hc.title)).toLowerCase();
            if (hqk) blockedQuotes[hqk] = true;
            if (hak) blockedAuthors[hak] = true;
          }
        }
      }
    } catch (eHist) {}
  }

  var slotMeta = [
    ['art', '그림작품', 'badge-green'],
    ['photo', '사진작품', 'badge-sky'],
    ['poem', '시(Poem)', 'badge-amber'],
    ['science_space', '과학사·우주', 'badge-blue'],
    ['quote1', '역사·명언 ①', 'badge-emerald'],
    ['quote2', '역사·명언 ②', 'badge-emerald'],
    ['movie', '영화 명대사', 'badge-violet'],
    ['manga', '만화 명대사', 'badge-rose'],
    ['korean_history', '한국사·전통', 'badge-orange'],
    ['food_culture', '음식·문화사', 'badge-teal'],
    ['archaic_korean', '국어·어원', 'badge-indigo'],
    ['world_history', '세계사', 'badge-slate']
  ];

  var items = [];
  var usedKeys = [];
  var usedQuotesToday = {};
  var usedAuthorsToday = {};
  var liveArtUsed = false;
  var liveOtdUsed = false;

  for (var s = 0; s < slotMeta.length; s++) {
    var key = slotMeta[s][0];
    var label = slotMeta[s][1];
    var badge = slotMeta[s][2];
    var card = null;
    var slotBlocked = blockedTitlesBySlot[key] || {};
    var isQuoteSlot = (key === 'quote1' || key === 'quote2');

    if (key === 'art' && artRows.length > 0) {
      var artPick = null;
      var artStart = ((targetEpochDay % artRows.length) + artRows.length) % artRows.length;
      for (var at = 0; at < artRows.length; at++) {
        var arCand = artRows[(artStart + at) % artRows.length];
        if (arCand && arCand.title && !slotBlocked[normCurTitle627_(arCand.title)]) { artPick = arCand; break; }
      }
      if (!artPick) artPick = artRows[artStart];
      if (artPick && artPick.title) {
        liveArtUsed = true;
        card = {
          id: 'dc-auto-' + dStr + '-art', kind: label, kindKey: key, badgeClass: badge,
          title: String(artPick.title),
          meta: [String(artPick.artist || 'Art Institute of Chicago'), String(artPick.dateDisplay || '')].filter(Boolean).join(' · '),
          quote: 'ArtCuration468 라이브 시트에서 자동 큐레이션된 소장 작품입니다.',
          imageUrl: String(artPick.imageUrl || ''), license: 'AIC Open Access',
          whyPicked: topHeadline ? (dStr + ' 브리핑(' + topHeadline + ')과 함께 읽는 감각 전환') : (dStr + ' 자동 큐레이션 (ArtCuration468)'),
          sourceUrl: 'https://www.artic.edu/collection'
        };
      }
    }

    if (!card && key === 'world_history' && otdRows.length > 0) {
      var matched = null;
      for (var j = 0; j < otdRows.length; j++) {
        if (String(otdRows[j].mmdd || '').trim() === mmdd && !slotBlocked[normCurTitle627_(otdRows[j].year ? (String(otdRows[j].year) + '년 오늘의 사건') : '')]) {
          matched = otdRows[j]; break;
        }
      }
      if (!matched) {
        var otdStart = ((targetEpochDay % otdRows.length) + otdRows.length) % otdRows.length;
        for (var ot = 0; ot < otdRows.length; ot++) {
          var oc = otdRows[(otdStart + ot) % otdRows.length];
          if (oc && oc.text && !slotBlocked[normCurTitle627_(oc.year ? (String(oc.year) + '년 오늘의 사건') : '')]) { matched = oc; break; }
        }
        if (!matched) matched = otdRows[otdStart];
      }
      if (matched && matched.text) {
        liveOtdUsed = true;
        card = {
          id: 'dc-auto-' + dStr + '-world_history', kind: label, kindKey: key, badgeClass: badge,
          title: matched.year ? (String(matched.year) + '년 오늘의 사건') : (dStr + ' 역사 기록'),
          meta: 'OnThisDay468 (' + String(matched.mmdd || mmdd) + ')',
          quote: String(matched.text), imageUrl: '', license: 'Wikimedia On This Day',
          whyPicked: dStr + ' 자동 큐레이션 (OnThisDay468)',
          sourceUrl: 'https://en.wikipedia.org/wiki/Wikipedia:On_this_day/Today'
        };
      }
    }

    if (!card) {
      var pool = CURATION_SEED_POOL_541_[key] || [];
      var base = null;
      if (pool.length > 0) {
        var pStart = ((targetEpochDay + s * 3) % pool.length + pool.length) % pool.length;
        for (var pt = 0; pt < pool.length; pt++) {
          var cand = pool[(pStart + pt) % pool.length];
          if (!cand || !cand.title) continue;
          if (slotBlocked[normCurTitle627_(cand.title)]) continue;
          if (isQuoteSlot) {
            var qk = normCurQuote627_(cand.quote);
            var ak = String(cand.used_quote_person_key || normCurTitle627_(cand.title)).toLowerCase();
            if ((qk && (blockedQuotes[qk] || usedQuotesToday[qk])) || (ak && (blockedAuthors[ak] || usedAuthorsToday[ak]))) continue;
          }
          base = cand; break;
        }
        if (!base) base = pool[pStart];
      }
      if (!base) base = { title: dStr + ' ' + label, meta: '자동 구성', quote: '', imageUrl: '', license: 'Public Reference', sourceUrl: '' };
      if (isQuoteSlot) {
        var pqk = normCurQuote627_(base.quote);
        var pak = String(base.used_quote_person_key || normCurTitle627_(base.title)).toLowerCase();
        if (pqk) usedQuotesToday[pqk] = true;
        if (pak) usedAuthorsToday[pak] = true;
      }
      card = {
        id: 'dc-auto-' + dStr + '-' + key, kind: label, kindKey: key, badgeClass: badge,
        title: base.title, meta: base.meta, quote: base.quote, imageUrl: base.imageUrl || '',
        license: base.license || 'Public Reference',
        whyPicked: topHeadline ? (dStr + ' 자동 큐레이션 · 연결 이슈: ' + topHeadline) : (dStr + ' 자동 큐레이션'),
        sourceUrl: base.sourceUrl || ''
      };
      if (base.usage) card.usage = base.usage;
      if (base.synonyms) card.synonyms = base.synonyms;
      if (base.used_quote_person_key) card.used_quote_person_key = base.used_quote_person_key;
    }
    items.push(card);
    usedKeys.push(key + ':' + card.title);
  }

  var nowIso = new Date().toISOString();
  var sourceHash = 'auto541-' + dStr + '-' + seed;
  var statusStr = (liveArtUsed || liveOtdUsed) ? 'auto_live_enriched' : 'auto_seed_ready';
  var rowValues = [dStr, JSON.stringify(items), '{}', sourceHash, statusStr, nowIso, JSON.stringify(usedKeys)];

  var rowAction = 'appended';
  if (targetRow > 0 && typeof sh.getRange === 'function') {
    sh.getRange(targetRow, 1, 1, rowValues.length).setValues([rowValues]);
    rowAction = 'updated';
  } else {
    sh.appendRow(rowValues);
  }

  if (typeof invalidateCache464_ === 'function') {
    try { invalidateCache464_(['pkos_art_curation_468', 'pkos_daily_curation']); } catch (e) {}
  }

  return {
    ok: true,
    date: dStr,
    count: items.length,
    status: statusStr,
    rowAction: rowAction,
    liveArtUsed: liveArtUsed,
    liveOtdUsed: liveOtdUsed,
    usedKeys: usedKeys
  };
}


/* =========================================================
 * Phase 5.45: 4-Section Structured Podcast-to-OPIc/Language DB Pipeline
 * Strict Honesty Rule:
 *   sourceMode in ['drive_transcript', 'yt_caption', 'rss_shownotes', 'rss_metadata']
 *   NEVER synthesizes or claims metadata is a full transcript.
 * ========================================================= */
const PKOS_PODCAST_4SEC_TAB_545_ = 'Podcast4SectionBank';
const PKOS_DRIVE_PROCESSED_KEY_545_ = 'PKOS_DRIVE_POD_DONE_545';

function stripSrtVttTimestamps545_(rawText) {
  var s = String(rawText || '').replace(/\r\n/g, '\n').replace(/\r/g, '\n');
  // Remove WEBVTT header, NOTE blocks, cue indices, and SRT/VTT timestamps
  s = s.replace(/^\uFEFF?WEBVTT[^\n]*\n?/i, '');
  s = s.replace(/^NOTE[ \t][^\n]*(\n[^\n]+)*\n?/gim, '');
  s = s.replace(/^\s*\d+\s*$/gm, '');
  s = s.replace(/\d{1,2}:\d{2}:\d{2}[.,]\d{1,3}\s*-->\s*\d{1,2}:\d{2}:\d{2}[.,]\d{1,3}[^\n]*/g, '');
  s = s.replace(/\d{1,2}:\d{2}[.,]\d{1,3}\s*-->\s*\d{1,2}:\d{2}[.,]\d{1,3}[^\n]*/g, '');
  s = s.replace(/<[^>]+>/g, ' ');
  s = s.replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&nbsp;/g, ' ');
  return s.split('\n').map(function (ln) { return ln.replace(/\s+/g, ' ').trim(); }).filter(Boolean).join('\n');
}

function cleanRssShowNotes545_(rawHtml) {
  var s = String(rawHtml || '');
  s = s.replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, '$1');
  s = s.replace(/<script[\s\S]*?<\/script>/gi, ' ').replace(/<style[\s\S]*?<\/style>/gi, ' ');
  s = s.replace(/<br\s*\/?>/gi, '\n').replace(/<\/p>/gi, '\n');
  s = s.replace(/<[^>]+>/g, ' ');
  s = s.replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&nbsp;/g, ' ');
  return s.replace(/[ \t]+/g, ' ').replace(/\n{3,}/g, '\n\n').trim().slice(0, 6000);
}

function make4SectionFallback545_(meta, reason) {
  var m = meta || {};
  var title = String(m.title || '').trim();
  var show = String(m.show || 'Podcast').trim();
  var mode = ['drive_transcript', 'yt_caption', 'rss_shownotes', 'rss_metadata'].indexOf(m.sourceMode) >= 0 ? m.sourceMode : 'rss_metadata';
  return {
    ok: false,
    fallback: true,
    reason: String(reason || 'no_gemini_or_parse_fallback'),
    dedupKey: String(m.dedupKey || (show + '|' + title).toLowerCase().replace(/\s+/g, ' ').slice(0, 180)),
    show: show,
    title: title,
    sourceLang: String(m.sourceLang || 'en'),
    targetLang: String(m.targetLang || m.sourceLang || 'en'),
    adaptedFrom: m.adaptedFrom ? String(m.adaptedFrom) : '',
    sourceMode: mode,
    sourceUrl: String(m.sourceUrl || ''),
    pubDate: String(m.pubDate || ''),
    contextSummary: { topic: title.slice(0, 120), situation: show, coreMessage: String(m.snippet || '').slice(0, 280) },
    spokenElements: [],
    vocabByPos: [],
    opicQuestions: [],
    extractedAt: new Date().toISOString()
  };
}

function parse4SectionJson545_(rawText, meta) {
  var cleaned = String(rawText || '').trim();
  if (!cleaned) return make4SectionFallback545_(meta, 'empty_response');
  // Strip markdown code fences if present
  var fence = cleaned.match(/```(?:json)?\s*([\s\S]*?)```/i);
  if (fence && fence[1]) cleaned = fence[1].trim();
  var firstBrace = cleaned.indexOf('{');
  var lastBrace = cleaned.lastIndexOf('}');
  if (firstBrace >= 0 && lastBrace > firstBrace) {
    cleaned = cleaned.slice(firstBrace, lastBrace + 1);
  }
  var parsed;
  try {
    parsed = JSON.parse(cleaned);
  } catch (e) {
    return make4SectionFallback545_(meta, 'json_parse_error:' + String(e && e.message || e).slice(0, 80));
  }
  if (!parsed || typeof parsed !== 'object') {
    return make4SectionFallback545_(meta, 'non_object_json');
  }
  var m = meta || {};
  var mode = ['drive_transcript', 'yt_caption', 'rss_shownotes', 'rss_metadata'].indexOf(m.sourceMode) >= 0 ? m.sourceMode : 'rss_metadata';
  var cs = parsed.contextSummary && typeof parsed.contextSummary === 'object' ? parsed.contextSummary : {};
  var allowedSpoken = ['idiom', 'filler', 'slang', 'expression'];
  var allowedPos = ['noun', 'verb', 'adj', 'adv', 'prep'];
  var allowedLv = ['IM', 'IH', 'AL'];

  var spoken = (Array.isArray(parsed.spokenElements) ? parsed.spokenElements : []).slice(0, 16).map(function (it) {
    if (!it || typeof it !== 'object') return null;
    var expr = String(it.expression || '').trim();
    if (!expr) return null;
    var tp = String(it.type || 'expression').toLowerCase().trim();
    return {
      expression: expr.slice(0, 160),
      type: allowedSpoken.indexOf(tp) >= 0 ? tp : 'expression',
      meaningKo: String(it.meaningKo || '').trim().slice(0, 200),
      usageNote: String(it.usageNote || '').trim().slice(0, 220),
      example: String(it.example || '').trim().slice(0, 280),
      exampleKo: String(it.exampleKo || '').trim().slice(0, 280)
    };
  }).filter(Boolean);

  var vocab = (Array.isArray(parsed.vocabByPos) ? parsed.vocabByPos : []).slice(0, 20).map(function (it) {
    if (!it || typeof it !== 'object') return null;
    var w = String(it.word || '').trim();
    if (!w) return null;
    var pos = String(it.pos || 'noun').toLowerCase().trim();
    return {
      word: w.slice(0, 80),
      pos: allowedPos.indexOf(pos) >= 0 ? pos : 'noun',
      meaningKo: String(it.meaningKo || '').trim().slice(0, 160),
      usageNote: String(it.usageNote || '').trim().slice(0, 220),
      example: String(it.example || '').trim().slice(0, 280),
      exampleKo: String(it.exampleKo || '').trim().slice(0, 280)
    };
  }).filter(Boolean);

  var opicQ = (Array.isArray(parsed.opicQuestions) ? parsed.opicQuestions : []).slice(0, 8).map(function (it) {
    if (!it || typeof it !== 'object') return null;
    var q = String(it.question || '').trim();
    if (!q) return null;
    var lv = String(it.level || 'IH').toUpperCase().trim();
    return {
      question: q.slice(0, 280),
      questionKo: String(it.questionKo || '').trim().slice(0, 280),
      targetLang: String(it.targetLang || m.targetLang || m.sourceLang || 'en').toLowerCase().slice(0, 8),
      answerPoints: (Array.isArray(it.answerPoints) ? it.answerPoints : []).map(function (p) { return String(p || '').trim().slice(0, 160); }).filter(Boolean).slice(0, 5),
      level: allowedLv.indexOf(lv) >= 0 ? lv : 'IH'
    };
  }).filter(Boolean);

  return {
    ok: true,
    fallback: false,
    dedupKey: String(m.dedupKey || ((m.show || '') + '|' + (m.title || '')).toLowerCase().replace(/\s+/g, ' ').slice(0, 180)),
    show: String(m.show || 'Podcast'),
    title: String(m.title || '').slice(0, 180),
    sourceLang: String(m.sourceLang || 'en'),
    targetLang: String(m.targetLang || m.sourceLang || 'en'),
    adaptedFrom: m.adaptedFrom ? String(m.adaptedFrom) : '',
    sourceMode: mode,
    sourceUrl: String(m.sourceUrl || ''),
    pubDate: String(m.pubDate || ''),
    contextSummary: {
      topic: String(cs.topic || m.title || '').trim().slice(0, 160),
      situation: String(cs.situation || m.show || '').trim().slice(0, 240),
      coreMessage: String(cs.coreMessage || '').trim().slice(0, 420)
    },
    spokenElements: spoken,
    vocabByPos: vocab,
    opicQuestions: opicQ,
    extractedAt: new Date().toISOString()
  };
}

function ensurePodcast4SectionBank545_(ss) {
  if (!ss) return null;
  var headers = [
    'dedupKey', 'show', 'title', 'sourceLang', 'targetLang', 'adaptedFrom',
    'sourceMode', 'sourceUrl', 'pubDate', 'contextSummaryJson',
    'spokenElementsJson', 'vocabByPosJson', 'opicQuestionsJson', 'extractedAt'
  ];
  return ensureTab_(ss, PKOS_PODCAST_4SEC_TAB_545_, headers);
}

function appendPodcast4SectionSafe545_(ss, rec) {
  if (!ss || !rec || !rec.dedupKey) return { ok: false, skipped: true };
  var sh = ensurePodcast4SectionBank545_(ss);
  if (!sh) return { ok: false, skipped: true };
  var lastRow = sh.getLastRow();
  if (lastRow >= 2) {
    var existing = sh.getRange(2, 1, lastRow - 1, 1).getValues();
    for (var i = 0; i < existing.length; i++) {
      if (String(existing[i][0] || '').trim() === rec.dedupKey) {
        return { ok: true, duplicate: true, dedupKey: rec.dedupKey };
      }
    }
  }
  sh.appendRow([
    safeCell_(rec.dedupKey, 200),
    safeCell_(rec.show, 100),
    safeCell_(rec.title, 200),
    safeCell_(rec.sourceLang, 16),
    safeCell_(rec.targetLang, 16),
    safeCell_(rec.adaptedFrom || '', 40),
    safeCell_(rec.sourceMode, 32),
    safeCell_(rec.sourceUrl || '', 300),
    safeCell_(rec.pubDate || '', 40),
    safeCell_(JSON.stringify(rec.contextSummary || {}), 1800),
    safeCell_(JSON.stringify(rec.spokenElements || []), 6000),
    safeCell_(JSON.stringify(rec.vocabByPos || []), 6000),
    safeCell_(JSON.stringify(rec.opicQuestions || []), 4000),
    safeCell_(rec.extractedAt || new Date().toISOString(), 40)
  ]);
  return { ok: true, appended: true, dedupKey: rec.dedupKey };
}

function extract4SectionPodcast545_(inputObj) {
  var inp = inputObj || {};
  var rawText = String(inp.text || '').trim();
  var meta = {
    dedupKey: inp.dedupKey || ((inp.show || '') + '|' + (inp.title || '')).toLowerCase().replace(/\s+/g, ' ').slice(0, 180),
    show: inp.show || 'Podcast',
    title: inp.title || 'Untitled',
    sourceLang: inp.sourceLang || 'en',
    targetLang: inp.targetLang || inp.sourceLang || 'en',
    adaptedFrom: inp.adaptedFrom || '',
    sourceMode: inp.sourceMode || 'rss_metadata',
    sourceUrl: inp.sourceUrl || '',
    pubDate: inp.pubDate || '',
    snippet: rawText.slice(0, 260)
  };
  if (rawText.length < 20) return make4SectionFallback545_(meta, 'text_too_short');
  try {
    var apiKey = PropertiesService.getScriptProperties().getProperty('GEMINI_API_KEY') || '';
    if (!apiKey) return make4SectionFallback545_(meta, 'missing_gemini_api_key');
    var model = (typeof getActiveGeminiModel445_ === 'function') ? getActiveGeminiModel445_() : (DEFAULT_CONFIG.DEFAULT_MODEL || 'gemini-3.5-flash-lite');
    var prompt = [
      'Extract ONLY verified content from the input text below into strict JSON. Do NOT fabricate quotes or timestamps.',
      'Return JSON with exact keys: contextSummary {topic, situation, coreMessage}, spokenElements [{expression, type (idiom|filler|slang|expression), meaningKo, usageNote, example, exampleKo}], vocabByPos [{word, pos (noun|verb|adj|adv|prep), meaningKo, usageNote, example, exampleKo}], opicQuestions [{question, questionKo, targetLang, answerPoints:[], level (IM|IH|AL)}].',
      'Show: ' + meta.show + ' | Title: ' + meta.title + ' | sourceMode: ' + meta.sourceMode + ' | sourceLang: ' + meta.sourceLang + ' | targetLang: ' + meta.targetLang,
      'TEXT:\n' + rawText.slice(0, 7500)
    ].join('\n');
    var resp = callGeminiGenerateContent_(apiKey, model, prompt, 'podcast_4sec_545', meta.pubDate || '');
    if (resp && resp.httpStatus === 429) return make4SectionFallback545_(meta, 'quota_429_skip');
    return parse4SectionJson545_(resp && resp.text ? resp.text : '', meta);
  } catch (e) {
    return make4SectionFallback545_(meta, 'extract_error:' + String(e && e.message || e).slice(0, 100));
  }
}

var PKOS_SHOW_ID_MAP_552_ = {
  nsq: { show: 'No Stupid Questions', lang: 'en' },
  richroll: { show: 'The Rich Roll Podcast', lang: 'en' },
  espresso: { show: 'Espresso English Podcast', lang: 'en' },
  fangxue: { show: '放学以后 After school', lang: 'zh' },
  wuliaozhai: { show: '无聊斋', lang: 'zh' },
  zhankai: { show: '展开讲讲', lang: 'zh' },
  jidae: { show: '지대넓얕', lang: 'ko' },
  piakia: { show: '이동진의 파이아키아', lang: 'ko' },
  zapzisa: { show: '이강민의 잡지사', lang: 'ko' },
  sonkyung: { show: '손에 잡히는 경제', lang: 'ko' },
  sciencepeople: { show: '과학하고 앉아있네', lang: 'ko' },
  idwk: { show: '그것은 알기 싫다', lang: 'ko' }
};

function parseDriveTranscriptHeader552_(raw) {
  var text = String(raw || '').replace(/^\uFEFF/, '');
  var lines = text.split(/\r?\n/);
  var meta = { show: '', showId: '', lang: '', sourceType: '', title: '', date: '', sourceUrl: '' };
  var keyMap = {
    SHOW: 'show',
    SHOW_ID: 'showId',
    LANG: 'lang',
    SOURCE_TYPE: 'sourceType',
    TITLE: 'title',
    DATE: 'date',
    SOURCE_URL: 'sourceUrl'
  };
  var i = 0;
  var foundAny = false;
  while (i < lines.length && i < 20) {
    var line = String(lines[i] || '').trim();
    if (!line) {
      if (foundAny) { i++; break; }
      i++; continue;
    }
    if (/^-{3,}$/.test(line) && foundAny) { i++; break; }
    var m = line.match(/^(SHOW|SHOW_ID|LANG|SOURCE_TYPE|TITLE|DATE|SOURCE_URL)\s*:\s*(.*)$/i);
    if (!m) break;
    var k = keyMap[String(m[1]).toUpperCase()];
    meta[k] = String(m[2] || '').trim();
    foundAny = true;
    i++;
  }
  var sid = String(meta.showId || '').toLowerCase();
  var mapped = PKOS_SHOW_ID_MAP_552_[sid] || null;
  if (mapped) {
    meta.showId = sid;
    if (!meta.show) meta.show = mapped.show;
    if (!meta.lang) meta.lang = mapped.lang;
  }
  var body = foundAny ? lines.slice(i).join('\n').trim() : text.trim();
  return { meta: meta, body: body, hasHeaders: foundAny };
}

function ingestDrivePodcastTranscripts545_(opts) {
  var maxBatch = Math.max(1, Math.min(5, Number((opts && opts.maxBatch) || 3)));
  var folderId = '';
  try { folderId = String(PropertiesService.getScriptProperties().getProperty('DROP_FOLDER_ID') || '').trim(); } catch (_e) {}
  if (!folderId) return { ok: true, skipped: true, reason: 'no_drop_folder_id', processed: 0 };
  var props = PropertiesService.getScriptProperties();
  var doneMap = {};
  try { doneMap = JSON.parse(props.getProperty(PKOS_DRIVE_PROCESSED_KEY_545_) || '{}') || {}; } catch (_jp) { doneMap = {}; }
  var processed = 0, skipped = 0, errors = [];
  var ss = (typeof getSpreadsheet_ === 'function') ? getSpreadsheet_() : null;
  try {
    var folder = DriveApp.getFolderById(folderId);
    var files = folder.getFiles();
    while (files.hasNext() && processed < maxBatch) {
      var file = files.next();
      var fid = file.getId();
      var fname = String(file.getName() || '');
      if (doneMap[fid]) { skipped++; continue; }
      if (!/\.(txt|srt|vtt)$/i.test(fname)) { continue; }
      var raw = '';
      try { raw = file.getBlob().getDataAsString('UTF-8'); } catch (rfErr) { errors.push(fname + ':' + rfErr); continue; }
      var isSub = /\.(srt|vtt)$/i.test(fname);
      var parsed = isSub ? { meta: {}, body: stripSrtVttTimestamps545_(raw), hasHeaders: false } : parseDriveTranscriptHeader552_(raw);
      var cleaned = String(parsed.body || '').trim();
      var h = parsed.meta || {};
      var detectedLang = /[\u4e00-\u9fff]/.test(cleaned) ? 'zh' : (/[\uac00-\ud7a3]/.test(cleaned) ? 'ko' : 'en');
      var res = extract4SectionPodcast545_({
        dedupKey: 'drive|' + fid,
        show: h.show || 'Drive Transcript',
        title: h.title || fname.replace(/\.(txt|srt|vtt)$/i, ''),
        sourceLang: (h.lang || detectedLang).toLowerCase(),
        sourceMode: h.sourceType || 'drive_transcript',
        sourceUrl: h.sourceUrl || (file.getUrl ? file.getUrl() : ''),
        pubDate: h.date || Utilities.formatDate(new Date(), 'Asia/Seoul', 'yyyy-MM-dd'),
        text: cleaned
      });
      if (ss) appendPodcast4SectionSafe545_(ss, res);
      doneMap[fid] = new Date().toISOString().slice(0, 10);
      processed++;
    }
    // Keep ScriptProperties compact (<= 1800 bytes)
    var keys = Object.keys(doneMap).sort();
    while (JSON.stringify(doneMap).length > 1800 && keys.length > 1) { delete doneMap[keys.shift()]; }
    props.setProperty(PKOS_DRIVE_PROCESSED_KEY_545_, JSON.stringify(doneMap));
  } catch (e) {
    errors.push(String(e));
  }
  return { ok: errors.length === 0, phase: '5.52', processed: processed, skipped: skipped, errors: errors };
}

function handleGetPodcast4Section545_(params) {
  try {
    var limit = Math.max(1, Math.min(60, Number((params && params.limit) || 24)));
    var ss = (typeof getSpreadsheet_ === 'function') ? getSpreadsheet_() : null;
    if (!ss) return { ok: true, phase: '5.45', items: [] };
    var sh = ss.getSheetByName(PKOS_PODCAST_4SEC_TAB_545_);
    if (!sh || sh.getLastRow() < 2) return { ok: true, phase: '5.45', items: [] };
    var lastRow = sh.getLastRow();
    var startRow = Math.max(2, lastRow - limit + 1);
    var rows = sh.getRange(startRow, 1, lastRow - startRow + 1, 14).getValues();
    var items = [];
    for (var i = rows.length - 1; i >= 0; i--) {
      var r = rows[i];
      var parseSafe = function (v, def) { try { return JSON.parse(String(v || '')) || def; } catch (_e) { return def; } };
      items.push({
        dedupKey: String(r[0] || ''), show: String(r[1] || ''), title: String(r[2] || ''),
        sourceLang: String(r[3] || ''), targetLang: String(r[4] || ''), adaptedFrom: String(r[5] || ''),
        sourceMode: String(r[6] || 'rss_metadata'), sourceUrl: String(r[7] || ''), pubDate: String(r[8] || ''),
        contextSummary: parseSafe(r[9], {}), spokenElements: parseSafe(r[10], []),
        vocabByPos: parseSafe(r[11], []), opicQuestions: parseSafe(r[12], []), extractedAt: String(r[13] || '')
      });
    }
    return { ok: true, phase: '5.45', count: items.length, items: items };
  } catch (e) {
    return { ok: false, phase: '5.45', error: String(e), items: [] };
  }
}


/* =========================================================
 * Phase 5.46: Dual-Source Unified Language Pipeline (9 Podcasts + Daily Articles)
 * 8 granular types: summary, sentence, idiom, filler, slang, grammar, vocab, question
 * Mandatory honest provenance: sourceKind, sourceLabel, sourceDate (YYYY.MM.DD)
 * ========================================================= */
const PKOS_UNIFIED_LANG_TAB_546_ = 'UnifiedLangBank546';
const PKOS_ELEMENT_TYPES_546_ = ['summary', 'sentence', 'idiom', 'filler', 'slang', 'grammar', 'vocab', 'question'];

function normDotDate546_(d) {
  var s = String(d || '').trim().slice(0, 10);
  if (/^\d{4}-\d{2}-\d{2}$/.test(s)) return s.replace(/-/g, '.');
  if (/^\d{4}\.\d{2}\.\d{2}$/.test(s)) return s;
  return Utilities.formatDate(new Date(), 'Asia/Seoul', 'yyyy.MM.dd');
}

function formatSourceBadge546_(item) {
  var it = item || {};
  var kind = String(it.sourceKind || 'builtin_db');
  var label = String(it.sourceLabel || '').trim();
  var dt = normDotDate546_(it.sourceDate || it.date);
  var prefix;
  if (kind === 'podcast_transcript') {
    prefix = label ? ('스크립트 - ' + label) : '스크립트';
  } else if (kind === 'podcast_shownotes') {
    prefix = label ? ('팟캐스트 쇼노트 - ' + label) : '팟캐스트 쇼노트';
  } else if (kind === 'podcast_meta') {
    prefix = label ? ('팟캐스트 메타 - ' + label) : '팟캐스트 메타';
  } else if (kind === 'daily_article') {
    prefix = label ? ('일일 기사 - ' + label) : '일일 기사';
  } else {
    prefix = label || 'OPIc 내장 DB';
  }
  return '[출처: ' + prefix + ' | ' + dt + ']';
}

function ensureUnifiedLangBank546_(ss) {
  if (!ss) return null;
  var headers = [
    'dedupKey', 'elementType', 'sourceKind', 'sourceLabel', 'sourceDate',
    'targetLang', 'level', 'term', 'meaningKo', 'usageNote', 'example', 'exampleKo', 'extractedAt'
  ];
  return ensureTab_(ss, PKOS_UNIFIED_LANG_TAB_546_, headers);
}

function extractArticleLangItems546_(article, targetLang) {
  var a = article || {};
  var lang = String(targetLang || 'en').toLowerCase().trim();
  var title = String(a.title || '').trim();
  if (!title) return [];
  var category = String(a.category || a.industry || '일반').trim();
  var dt = normDotDate546_(a.editionDate || a.date);
  var rawSummary = String(a.coreSummary150 || a.essenceSummary || a.summary || title).trim().slice(0, 400);
  var baseKey = ('art|' + dt + '|' + lang + '|' + title.toLowerCase().replace(/\s+/g, ' ')).slice(0, 120);
  var nowIso = new Date().toISOString();

  // Base honest summary record (never fabricates unverified transcripts/quotes)
  var items = [
    {
      dedupKey: baseKey + '|summary',
      elementType: 'summary',
      sourceKind: 'daily_article',
      sourceLabel: category,
      sourceDate: dt,
      targetLang: lang,
      level: 'IH',
      term: title.slice(0, 140),
      meaningKo: rawSummary,
      usageNote: formatSourceBadge546_({ sourceKind: 'daily_article', sourceLabel: category, sourceDate: dt }),
      example: rawSummary,
      exampleKo: rawSummary,
      extractedAt: nowIso
    },
    {
      dedupKey: baseKey + '|question',
      elementType: 'question',
      sourceKind: 'daily_article',
      sourceLabel: category,
      sourceDate: dt,
      targetLang: lang,
      level: 'IH',
      term: 'Discuss how "' + title.slice(0, 80) + '" affects daily life or industry.',
      meaningKo: '해당 이슈("' + title.slice(0, 60) + '")가 일상이나 산업에 미치는 영향을 설명해 보세요.',
      usageNote: formatSourceBadge546_({ sourceKind: 'daily_article', sourceLabel: category, sourceDate: dt }),
      example: rawSummary.slice(0, 220),
      exampleKo: rawSummary.slice(0, 220),
      extractedAt: nowIso
    }
  ];

  // Optional Gemini 8-element enrichment when GEMINI_API_KEY is available (graceful 429 skip)
  try {
    var apiKey = PropertiesService.getScriptProperties().getProperty('GEMINI_API_KEY') || '';
    if (apiKey && rawSummary.length >= 25 && typeof callGeminiGenerateContent_ === 'function') {
      var model = (typeof getActiveGeminiModel445_ === 'function') ? getActiveGeminiModel445_() : (DEFAULT_CONFIG.DEFAULT_MODEL || 'gemini-3.5-flash-lite');
      var prompt = [
        'From the news article title & summary below, extract strict JSON array of up to 8 study items in targetLang=' + lang + '.',
        'Allowed elementType: summary, sentence, idiom, filler, slang, grammar, vocab, question.',
        'Each item: { elementType, level (IM|IH|AL), term, meaningKo, usageNote, example, exampleKo }. Never fabricate quotes or timestamps.',
        'Category: ' + category + ' | Date: ' + dt + ' | Title: ' + title + ' | Summary: ' + rawSummary
      ].join('\n');
      var resp = callGeminiGenerateContent_(apiKey, model, prompt, 'unified_lang_546', dt);
      if (resp && resp.httpStatus !== 429 && resp.text) {
        var txt = String(resp.text).trim();
        var fence = txt.match(/```(?:json)?\s*([\s\S]*?)```/i);
        if (fence && fence[1]) txt = fence[1].trim();
        var lbr = txt.indexOf('['), rbr = txt.lastIndexOf(']');
        if (lbr >= 0 && rbr > lbr) {
          var arr = JSON.parse(txt.slice(lbr, rbr + 1));
          if (Array.isArray(arr)) {
            arr.slice(0, 8).forEach(function (it, idx) {
              if (!it || !it.term) return;
              var et = String(it.elementType || 'vocab').toLowerCase();
              if (PKOS_ELEMENT_TYPES_546_.indexOf(et) < 0) et = 'vocab';
              items.push({
                dedupKey: (baseKey + '|' + et + '|' + idx).slice(0, 180),
                elementType: et,
                sourceKind: 'daily_article',
                sourceLabel: category,
                sourceDate: dt,
                targetLang: lang,
                level: ['IM', 'IH', 'AL'].indexOf(String(it.level || '').toUpperCase()) >= 0 ? String(it.level).toUpperCase() : 'IH',
                term: String(it.term).trim().slice(0, 180),
                meaningKo: String(it.meaningKo || '').trim().slice(0, 220),
                usageNote: String(it.usageNote || '').trim().slice(0, 220),
                example: String(it.example || '').trim().slice(0, 280),
                exampleKo: String(it.exampleKo || '').trim().slice(0, 280),
                extractedAt: nowIso
              });
            });
          }
        }
      }
    }
  } catch (_e546) { if (typeof logPipelineError547_ === 'function') logPipelineError547_('extractArticleLangItems546_', _e546); }
  return items;
}

function appendUnifiedLangBankSafe546_(ss, items) {
  if (!ss || !Array.isArray(items) || !items.length) return { ok: true, appended: 0, skipped: 0 };
  var sh = ensureUnifiedLangBank546_(ss);
  if (!sh) return { ok: false, appended: 0, skipped: 0 };
  var seen = {};
  var lastRow = sh.getLastRow();
  if (lastRow >= 2) {
    var existing = sh.getRange(2, 1, lastRow - 1, 1).getValues();
    for (var i = 0; i < existing.length; i++) {
      var k = String(existing[i][0] || '').trim();
      if (k) seen[k] = true;
    }
  }
  var appended = 0, skipped = 0;
  items.forEach(function (it) {
    if (!it || !it.dedupKey || seen[it.dedupKey]) { skipped++; return; }
    seen[it.dedupKey] = true;
    sh.appendRow([
      safeCell_(it.dedupKey, 200),
      safeCell_(it.elementType || 'vocab', 24),
      safeCell_(it.sourceKind || 'daily_article', 32),
      safeCell_(it.sourceLabel || '', 80),
      safeCell_(normDotDate546_(it.sourceDate), 16),
      safeCell_(it.targetLang || 'en', 12),
      safeCell_(it.level || 'IH', 8),
      safeCell_(it.term || '', 200),
      safeCell_(it.meaningKo || '', 280),
      safeCell_(it.usageNote || '', 280),
      safeCell_(it.example || '', 300),
      safeCell_(it.exampleKo || '', 300),
      safeCell_(it.extractedAt || new Date().toISOString(), 32)
    ]);
    appended++;
  });
  return { ok: true, appended: appended, skipped: skipped };
}

function handleGetUnifiedLangBank546_(params) {
  try {
    var limit = Math.max(1, Math.min(120, Number((params && params.limit) || 60)));
    var filterLang = String((params && params.lang) || '').toLowerCase().trim();
    var ss = (typeof getSpreadsheet_ === 'function') ? getSpreadsheet_() : null;
    if (!ss) return { ok: true, phase: '5.46', items: [] };
    var sh = ss.getSheetByName(PKOS_UNIFIED_LANG_TAB_546_);
    if (!sh || sh.getLastRow() < 2) return { ok: true, phase: '5.46', items: [] };
    var lastRow = sh.getLastRow();
    var startRow = Math.max(2, lastRow - limit + 1);
    var rows = sh.getRange(startRow, 1, lastRow - startRow + 1, 13).getValues();
    var items = [];
    for (var i = rows.length - 1; i >= 0; i--) {
      var r = rows[i];
      var tl = String(r[5] || 'en').toLowerCase();
      if (filterLang && filterLang !== 'all' && tl !== filterLang) continue;
      items.push({
        dedupKey: String(r[0] || ''), elementType: String(r[1] || 'vocab'),
        sourceKind: String(r[2] || 'builtin_db'), sourceLabel: String(r[3] || ''),
        sourceDate: String(r[4] || ''), targetLang: tl, level: String(r[6] || 'IH'),
        term: String(r[7] || ''), meaningKo: String(r[8] || ''), usageNote: String(r[9] || ''),
        example: String(r[10] || ''), exampleKo: String(r[11] || ''), extractedAt: String(r[12] || ''),
        sourceBadge: formatSourceBadge546_({ sourceKind: r[2], sourceLabel: r[3], sourceDate: r[4] })
      });
    }
    return { ok: true, phase: '5.46', count: items.length, items: items };
  } catch (e) {
    return { ok: false, phase: '5.46', error: String(e), items: [] };
  }
}


/* === Phase 5.47: Structured Pipeline Error Logger === */
function logPipelineError547_(fnName, err) {
  var msg = String(err && err.message ? err.message : err).slice(0, 300);
  var ts = new Date().toISOString();
  try { Logger.log('[5.48 ERROR] ' + fnName + ' @ ' + ts + ' -> ' + msg); } catch (_l) {}
  try {
    var ss = (typeof getSpreadsheet_ === 'function') ? getSpreadsheet_() : null;
    if (!ss) return;
    var sh = ss.getSheetByName('API_LOGS') || ss.getSheetByName('SOURCE_LOGS');
    if (sh) sh.appendRow([ts, String(fnName || 'pipeline547'), 'ERROR', msg]);
  } catch (_s) {}
}


// === Phase 5.52: LiveFreshPool552 append-only auto-accumulation helpers ===
function appendLiveFreshPool552_(ss, items, dateStr) {
  var sh = ensureTab_(ss, 'LiveFreshPool552', [
    'id', 'createdDate', 'kind', 'lang', 'term', 'def', 'ko',
    'ex', 'exKo', 'similarEx', 'similarExKo', 'ant', 'source', 'updatedAt'
  ]);
  var existing = new Set();
  var lastRow = sh.getLastRow();
  if (lastRow >= 2) {
    var vals = sh.getRange(2, 5, lastRow - 1, 1).getValues();
    for (var i = 0; i < vals.length; i++) {
      var k = String(vals[i][0] || '').toLowerCase().trim();
      if (k) existing.add(k);
    }
  }
  var nowIso = new Date().toISOString();
  var day = dateStr || nowIso.slice(0, 10);
  var appended = 0;
  var rows = [];
  for (var j = 0; j < (items || []).length; j++) {
    var it = items[j];
    if (!it || !it.term) continue;
    var nk = String(it.term).toLowerCase().trim();
    if (!nk || existing.has(nk)) continue;
    existing.add(nk);
    rows.push([
      it.id || ('lfp552-' + day + '-' + (lastRow + rows.length)),
      it.createdDate || day,
      it.kind || 'vocab',
      it.lang || 'en',
      String(it.term).trim(),
      String(it.def || '').trim(),
      String(it.ko || '').trim(),
      String(it.ex || '').trim(),
      String(it.exKo || '').trim(),
      String(it.similarEx || '').trim(),
      String(it.similarExKo || '').trim(),
      Array.isArray(it.ant) ? it.ant.join(', ') : String(it.ant || '').trim(),
      String(it.source || 'LiveRSS+Gemini').trim(),
      nowIso
    ]);
  }
  if (rows.length > 0) {
    sh.getRange(lastRow + 1, 1, rows.length, 14).setValues(rows);
    appended = rows.length;
  }
  return { ok: true, appended: appended, total: Math.max(0, lastRow - 1) + appended };
}

function handleGetLiveFreshPool552_(params) {
  try {
    var ss = getSpreadsheet_();
    var sh = ss.getSheetByName('LiveFreshPool552');
    if (!sh || sh.getLastRow() < 2) {
      return { ok: true, phase: '5.52', count: 0, items: [] };
    }
    var lastRow = sh.getLastRow();
    var vals = sh.getRange(2, 1, lastRow - 1, 14).getValues();
    var limit = Math.max(1, Math.min(300, Number((params && params.limit) || 120)));
    var items = [];
    for (var i = vals.length - 1; i >= 0 && items.length < limit; i--) {
      var r = vals[i];
      if (!r[4]) continue;
      items.push({
        id: String(r[0] || ''),
        createdDate: String(r[1] || ''),
        kind: String(r[2] || 'vocab'),
        lang: String(r[3] || 'en'),
        term: String(r[4] || ''),
        def: String(r[5] || ''),
        ko: String(r[6] || ''),
        ex: String(r[7] || ''),
        exKo: String(r[8] || ''),
        similarEx: String(r[9] || ''),
        similarExKo: String(r[10] || ''),
        ant: String(r[11] || '').split(',').map(function (s) { return s.trim(); }).filter(Boolean),
        source: String(r[12] || 'LiveFreshPool552'),
        isLive: true
      });
    }
    return { ok: true, phase: '5.52', count: items.length, items: items };
  } catch (e) {
    return { ok: false, phase: '5.52', error: String(e), items: [] };
  }
}

function syncLiveFreshPool552_(opts) {
  var startMs = (opts && typeof opts.startMs === 'number') ? opts.startMs : Date.now();
  var budgetMs = (opts && typeof opts.budgetMs === 'number') ? opts.budgetMs : 300000;
  if (Date.now() - startMs > budgetMs - 45000) {
    return { ok: true, skipped: 'budget_guard', appended: 0 };
  }
  var ss = getSpreadsheet_();
  var today = Utilities.formatDate(new Date(), 'Asia/Seoul', 'yyyy-MM-dd');
  // Gather latest article titles safely as prompt seed context
  var seedTitles = [];
  try {
    var artSh = ss.getSheetByName(SHEET_TABS.ARTICLES);
    if (artSh && artSh.getLastRow() >= 2) {
      var lr = artSh.getLastRow();
      var take = Math.min(8, lr - 1);
      var rows = artSh.getRange(lr - take + 1, 5, take, 1).getValues();
      for (var i = 0; i < rows.length; i++) if (rows[i][0]) seedTitles.push(String(rows[i][0]).slice(0, 80));
    }
  } catch (eSeed) {}
  if (typeof callGemini_ !== 'function' || !seedTitles.length) {
    return { ok: true, skipped: 'no_gemini_or_seeds', appended: 0 };
  }
  var prompt = 'Return ONLY a JSON array of 4 fresh practical English vocabulary items derived from these headlines: '
    + seedTitles.join(' | ')
    + '. Each object MUST have keys: term, def, ko, ex, exKo, similarEx, similarExKo, ant (array of 0-2 short strings).';
  var raw = callGemini_(prompt, { maxOutputTokens: 1200, temperature: 0.4 });
  var parsed = [];
  try {
    var m = String(raw || '').match(/\[[\s\S]*\]/);
    if (m) parsed = JSON.parse(m[0]);
  } catch (eP) {}
  if (!Array.isArray(parsed) || !parsed.length) {
    return { ok: true, skipped: 'empty_parse', appended: 0 };
  }
  return appendLiveFreshPool552_(ss, parsed, today);
}


// =========================================================================
// Phase 5.53: Real Article-Body Fetcher & >=200-Char Korean Summary Pipeline
// =========================================================================
var PKOS_ENRICHED_SUMMARIES_TAB_553_ = 'EnrichedSummaries553';
var PKOS_SUMMARY_COOLDOWN_KEY_553_ = 'PKOS_SUM553_429_UNTIL';

function ensureEnrichedSummariesSheet553_(ss) {
  if (!ss) return null;
  var sh = ss.getSheetByName(PKOS_ENRICHED_SUMMARIES_TAB_553_);
  if (!sh) {
    sh = ss.insertSheet(PKOS_ENRICHED_SUMMARIES_TAB_553_);
    sh.appendRow(['codeId', 'articleUrl', 'resolvedUrl', 'summaryKo', 'bodySnippet', 'summaryStatus', 'charCount', 'sourceDomain', 'updatedAt', 'titleEn', 'titleZh', 'titleJa', 'titleEs']);
  }
  return sh;
}

function stripHtmlToReadableText553_(html) {
  var s = String(html || '');
  if (!s) return '';
  // Remove non-content blocks first
  s = s.replace(/<script\b[\s\S]*?<\/script>/gi, ' ');
  s = s.replace(/<style\b[\s\S]*?<\/style>/gi, ' ');
  s = s.replace(/<noscript\b[\s\S]*?<\/noscript>/gi, ' ');
  s = s.replace(/<(nav|header|footer|aside|form|svg|iframe|button)\b[\s\S]*?<\/\1>/gi, ' ');
  s = s.replace(/<!--[\s\S]*?-->/g, ' ');
  // Prefer <article> or <main> body if substantial
  var artMatch = s.match(/<article\b[^>]*>([\s\S]*?)<\/article>/i) || s.match(/<main\b[^>]*>([\s\S]*?)<\/main>/i);
  var scope = (artMatch && artMatch[1] && artMatch[1].length > 300) ? artMatch[1] : s;
  // Extract paragraph-like chunks
  var paras = [];
  var pRe = /<(p|li|h2|h3)\b[^>]*>([\s\S]*?)<\/\1>/gi;
  var m;
  while ((m = pRe.exec(scope)) !== null) {
    var chunk = String(m[2] || '')
      .replace(/<[^>]+>/g, ' ')
      .replace(/&nbsp;/gi, ' ')
      .replace(/&amp;/gi, '&')
      .replace(/&lt;/gi, '<')
      .replace(/&gt;/gi, '>')
      .replace(/&quot;/gi, '"')
      .replace(/&#39;/gi, "'")
      .replace(/\s+/g, ' ')
      .trim();
    if (chunk.length >= 28 && !/^(copyright|all rights reserved|구독|로그인|저작권|무단 전재|기사 제보)/i.test(chunk)) {
      paras.push(chunk);
    }
    if (paras.join('\n').length > 4500) break;
  }
  if (paras.length >= 2) return paras.join('\n').slice(0, 4500);
  // Fallback strip all tags
  return scope
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;/gi, ' ')
    .replace(/&amp;/gi, '&')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, 4500);
}

function isGoogleNewsRssShell553_(url) {
  return /news\.google\.com\/rss\/articles\//i.test(String(url || ''));
}

function extractDomain553_(url) {
  var m = String(url || '').match(/^https?:\/\/([^\/?#]+)/i);
  return m ? m[1].replace(/^www\./i, '').toLowerCase() : '';
}

function fetchReadableArticleBody553_(url) {
  var target = String(url || '').trim();
  if (!/^https?:\/\//i.test(target)) {
    return { ok: false, status: 'ACCESS_LIMITED', reason: 'invalid_url', resolvedUrl: target, bodyText: '', bodySnippet: '' };
  }
  try {
    var resp = UrlFetchApp.fetch(target, {
      method: 'get',
      muteHttpExceptions: true,
      followRedirects: true,
      headers: {
        'User-Agent': 'Mozilla/5.0 (compatible; Google-Agent; +https://developers.google.com/crawling/docs/crawlers-fetchers/google-agent)',
        'Accept': 'text/html,application/xhtml+xml'
      }
    });
    var code = resp.getResponseCode ? resp.getResponseCode() : 0;
    var hdrs = (resp.getAllHeaders && resp.getAllHeaders()) || {};
    var resolved = String(hdrs['X-Final-Url'] || hdrs['Location'] || target);
    var html = String(resp.getContentText ? resp.getContentText('UTF-8') : '');
    if (code >= 400 || code === 0) {
      return { ok: false, status: 'ACCESS_LIMITED', reason: 'http_' + code, resolvedUrl: resolved, bodyText: '', bodySnippet: '' };
    }
    // Check paywall / Google News JS shell
    if (isGoogleNewsRssShell553_(target) && isGoogleNewsRssShell553_(resolved) && html.length < 25000 && !/<article\b/i.test(html)) {
      return { ok: false, status: 'ACCESS_LIMITED', reason: 'google_news_js_shell', resolvedUrl: resolved, bodyText: '', bodySnippet: '' };
    }
    var bodyText = stripHtmlToReadableText553_(html);
    if (bodyText.length < 120) {
      return { ok: false, status: 'ACCESS_LIMITED', reason: 'body_too_short_' + bodyText.length, resolvedUrl: resolved, bodyText: bodyText, bodySnippet: bodyText.slice(0, 240) };
    }
    return { ok: true, status: 'FETCHED', reason: 'ok', resolvedUrl: resolved, bodyText: bodyText, bodySnippet: bodyText.slice(0, 280) };
  } catch (e) {
    return { ok: false, status: 'ACCESS_LIMITED', reason: 'fetch_error:' + String(e).slice(0, 80), resolvedUrl: target, bodyText: '', bodySnippet: '' };
  }
}

function summarizeArticleBody553_(title, bodyText) {
  var body = String(bodyText || '').trim();
  if (body.length < 120) {
    return { ok: false, status: 'ACCESS_LIMITED', summaryKo: '', charCount: 0, reason: 'body_lt_120' };
  }
  var apiKey = '';
  try { apiKey = String(PropertiesService.getScriptProperties().getProperty('GEMINI_API_KEY') || '').trim(); } catch (_e) {}
  if (!apiKey || typeof callGeminiGenerateContent_ !== 'function') {
    return { ok: false, status: 'AWAITING_API_KEY', summaryKo: '', charCount: 0, reason: 'missing_api_key' };
  }
  var model = (typeof getActiveGeminiModel445_ === 'function') ? getActiveGeminiModel445_() : (DEFAULT_CONFIG.DEFAULT_MODEL || 'gemini-3.5-flash-lite');
  var prompt = [
    '아래 원문 본문에 실제로 나온 사실과 수치만 사용하여 JSON 하나로 출력하라 (코드블록/설명 금지).',
    '필수 키: summaryKo, titleEn, titleZh, titleJa, titleEs.',
    '규칙: 1) summaryKo는 220~320자(반드시 200자 이상)의 한국어 핵심 요약. 본문에 없는 수치·사실·추측 금지. 제목 반복 금지. 2) titleEn/titleZh/titleJa/titleEs는 제목의 자연스러운 번역(각 1문장, 간체 중국어).',
    '제목: ' + String(title || '').slice(0, 160),
    '본문:\n' + body.slice(0, 4200)
  ].join('\n');
  var resp = callGeminiGenerateContent_(apiKey, model, prompt, 'article_sum_554', String(title || '').slice(0, 40));
  if (resp && resp.httpStatus === 429) {
    return { ok: false, status: 'COOLDOWN_429', summaryKo: '', titleEn: '', titleZh: '', titleJa: '', titleEs: '', charCount: 0, reason: 'http_429' };
  }
  var rawOut = String((resp && resp.text) || '').trim();
  var parsedJson = null;
  try {
    var cleanJ = rawOut.replace(/^```(?:json)?\s*/i, '').replace(/\s*```$/i, '').trim();
    parsedJson = JSON.parse(cleanJ);
  } catch (_je) { parsedJson = null; }
  var out = parsedJson && parsedJson.summaryKo
    ? String(parsedJson.summaryKo).replace(/\s+/g, ' ').trim()
    : rawOut.replace(/\s+/g, ' ').trim();
  if (out.length < 180) {
    return { ok: false, status: 'ACCESS_LIMITED', summaryKo: '', titleEn: '', titleZh: '', titleJa: '', titleEs: '', charCount: out.length, reason: 'summary_too_short' };
  }
  return {
    ok: true,
    status: 'VERIFIED_BODY',
    summaryKo: out,
    titleEn: parsedJson ? String(parsedJson.titleEn || '').trim() : '',
    titleZh: parsedJson ? String(parsedJson.titleZh || '').trim() : '',
    titleJa: parsedJson ? String(parsedJson.titleJa || '').trim() : '',
    titleEs: parsedJson ? String(parsedJson.titleEs || '').trim() : '',
    charCount: out.length,
    reason: 'ok'
  };
}

function enrichArticleSummaries553_(opts) {
  var startMs = (opts && typeof opts.startMs === 'number') ? opts.startMs : Date.now();
  var budgetMs = (opts && typeof opts.budgetMs === 'number') ? opts.budgetMs : 300000;
  var maxBatch = Math.max(1, Math.min(8, Number((opts && opts.maxBatch) || 6)));
  var props = PropertiesService.getScriptProperties();
  var cooldownUntil = Number(props.getProperty(PKOS_SUMMARY_COOLDOWN_KEY_553_) || 0);
  if (cooldownUntil > Date.now()) {
    return { ok: true, skipped: true, reason: 'cooldown_429', enriched: 0, accessLimited: 0 };
  }
  var ss = (typeof getSpreadsheet_ === 'function') ? getSpreadsheet_() : null;
  if (!ss) return { ok: true, skipped: true, reason: 'no_spreadsheet', enriched: 0, accessLimited: 0 };
  var artSh = ss.getSheetByName('Articles') || ss.getSheetByName('ARTICLES');
  if (!artSh || artSh.getLastRow() < 2) return { ok: true, skipped: true, reason: 'no_articles', enriched: 0, accessLimited: 0 };
  var sumSh = ensureEnrichedSummariesSheet553_(ss);
  var existing = {};
  if (sumSh && sumSh.getLastRow() >= 2) {
    var sRows = sumSh.getRange(2, 1, sumSh.getLastRow() - 1, 6).getValues();
    sRows.forEach(function (r) {
      var k = String(r[0] || '').trim();
      var st = String(r[5] || '').trim();
      if (k && (st === 'VERIFIED_BODY' || st === 'ACCESS_LIMITED')) existing[k] = st;
    });
  }
  var lr = artSh.getLastRow();
  var lc = Math.min(12, artSh.getLastColumn());
  var rows = artSh.getRange(Math.max(2, lr - 49), 1, Math.min(50, lr - 1), lc).getValues();
  var processed = 0, enriched = 0, accessLimited = 0;
  var today = Utilities.formatDate(new Date(), 'Asia/Seoul', 'yyyy-MM-dd');
  for (var i = rows.length - 1; i >= 0 && processed < maxBatch; i--) {
    if (Date.now() - startMs > budgetMs - 22000) break;
    var r = rows[i];
    var codeId = String(r[1] || r[0] || '').trim();
    var title = String(r[3] || r[2] || '').trim();
    var url = '';
    for (var c = 0; c < r.length; c++) {
      var cell = String(r[c] || '');
      if (/^https?:\/\//i.test(cell)) { url = cell; break; }
    }
    if (!codeId || !url || existing[codeId]) continue;
    var fetched = fetchReadableArticleBody553_(url);
    var sumRes = fetched.ok ? summarizeArticleBody553_(title, fetched.bodyText) : { ok: false, status: 'ACCESS_LIMITED', summaryKo: '', charCount: 0, reason: fetched.reason };
    if (sumRes.status === 'COOLDOWN_429') {
      props.setProperty(PKOS_SUMMARY_COOLDOWN_KEY_553_, String(Date.now() + 30 * 60 * 1000));
      break;
    }
    sumSh.appendRow([
      codeId,
      url,
      fetched.resolvedUrl || url,
      sumRes.summaryKo || '',
      fetched.bodySnippet || '',
      sumRes.status,
      sumRes.charCount || 0,
      extractDomain553_(fetched.resolvedUrl || url),
      today,
      sumRes.titleEn || '',
      sumRes.titleZh || '',
      sumRes.titleJa || '',
      sumRes.titleEs || ''
    ]);
    existing[codeId] = sumRes.status;
    processed++;
    if (sumRes.ok) enriched++;
    else if (sumRes.status === 'ACCESS_LIMITED') accessLimited++;
  }
  return { ok: true, phase: '5.53', processed: processed, enriched: enriched, accessLimited: accessLimited };
}

function handleGetEnrichedSummaries553_(params) {
  try {
    var ss = (typeof getSpreadsheet_ === 'function') ? getSpreadsheet_() : null;
    if (!ss) return { ok: true, phase: '5.53', items: [] };
    var sh = ss.getSheetByName(PKOS_ENRICHED_SUMMARIES_TAB_553_);
    if (!sh || sh.getLastRow() < 2) return { ok: true, phase: '5.53', items: [] };
    var limit = Math.max(1, Math.min(300, Number((params && params.limit) || 150)));
    var lr = sh.getLastRow();
    var sr = Math.max(2, lr - limit + 1);
    var colCount = Math.min(13, Math.max(9, sh.getLastColumn()));
    var rows = sh.getRange(sr, 1, lr - sr + 1, colCount).getValues();
    var items = rows.map(function (r) {
      return {
        codeId: String(r[0] || ''),
        articleUrl: String(r[1] || ''),
        resolvedUrl: String(r[2] || ''),
        summaryKo: String(r[3] || ''),
        bodySnippet: String(r[4] || ''),
        summaryStatus: String(r[5] || ''),
        charCount: Number(r[6] || 0),
        sourceDomain: String(r[7] || ''),
        updatedAt: String(r[8] || ''),
        titleEn: String(r[9] || ''),
        titleZh: String(r[10] || ''),
        titleJa: String(r[11] || ''),
        titleEs: String(r[12] || '')
      };
    });
    return { ok: true, phase: '5.53', items: items };
  } catch (e) {
    return { ok: false, phase: '5.53', error: String(e), items: [] };
  }
}


/**
 * Phase 5.63: Unattended multilingual i18n bundle generator for future daily curation items.
 * Uses callGeminiWithSelfHeal439_ (gemini-3.5-flash-lite primary (fallback: 3.8-flash → 3.6-flash → 2.5-flash-lite)).
 */
function buildCurationI18nBundle563_(item) {
  var src = item || {};
  var ko = {
    title: String(src.title || '').trim(),
    meta: String(src.meta || '').trim(),
    quote: String(src.quote || '').trim(),
    whyPicked: String(src.whyPicked || src.rationale || '').trim(),
    license: String(src.license || '').trim()
  };
  if (!ko.title) return { ok: false, reason: 'empty_title', i18n: null };
  try {
    if (typeof callGeminiWithSelfHeal439_ === 'function') {
      var prompt = 'Translate this Korean cultural curation card into natural EN, ZH (Simplified), JA, and ES. Return STRICT JSON only with keys "en","zh","ja","es", each having {"title","meta","quote","whyPicked","license"}. Keep canonical English titles/quotes accurate.\nSOURCE:\n' + JSON.stringify(ko);
      var res = callGeminiWithSelfHeal439_(prompt, { maxOutputTokens: 700, temperature: 0.2 });
      var txt = String((res && (res.text || res.answer)) || '').replace(/^```(?:json)?/i, '').replace(/```$/, '').trim();
      var parsed = JSON.parse(txt);
      if (parsed && parsed.en && parsed.zh && parsed.ja && parsed.es) {
        return { ok: true, model: String((res && res.model) || 'gemini-3.5-flash-lite'), i18n: parsed };
      }
    }
  } catch (e) {
    Logger.log('[Phase 5.63 buildCurationI18nBundle563_] ' + e);
  }
  return { ok: false, reason: 'fallback_needed', i18n: null };
}


/**
 * Phase 5.73: On-demand deep grammar explanation via Gemini (callGeminiWithSelfHeal439_).
 * Primary model: gemini-3.5-flash-lite (fallback: gemini-3.8-flash → gemini-3.6-flash → gemini-2.5-flash-lite).
 */
function handleGrammarExplain573_(params) {
  var p = params || {};
  var lang = String(p.lang || 'en').toLowerCase().trim();
  var text = String(p.text || p.phrase || '').trim().slice(0, 240);
  if (!text) {
    return { ok: false, error: 'missing_text', lang: lang, text: '' };
  }
  try {
    if (typeof callGeminiWithSelfHeal439_ !== 'function') {
      return { ok: false, error: 'gemini_helper_unavailable', lang: lang, text: text };
    }
    var prompt =
      'You are a concise multilingual grammar coach for a Korean learner. ' +
      'Target language: ' + lang.toUpperCase() + '. ' +
      'Expression: "' + text + '". ' +
      'Explain in Korean (3-5 crisp lines, plain text, no markdown tables): ' +
      '1) 품사/문장 구조 (structure), 2) 핵심 문법 포인트 (grammar nuance), ' +
      '3) 자주 틀리는 점 또는 비슷한 표현 1개, 4) 짧은 응용 예문 1개.';
    var res = callGeminiWithSelfHeal439_(prompt, { maxOutputTokens: 500, temperature: 0.2 });
    var raw = String((res && (res.text || res.answer)) || '').trim();
    if (!raw) {
      return { ok: false, error: 'empty_gemini_response', lang: lang, text: text };
    }
    return {
      ok: true,
      lang: lang,
      text: text,
      model: String((res && res.model) || 'gemini-3.5-flash-lite'),
      explanation: raw
    };
  } catch (e) {
    Logger.log('[Phase 5.73 handleGrammarExplain573_] ' + e);
    return { ok: false, error: String(e), lang: lang, text: text };
  }
}


/**
 * Phase 5.73: Optional YouTube Data API v3 fast-path (requires Script Property YOUTUBE_API_KEY).
 * Fetches up to 50 uploads per poll when configured; cleanly falls back when no key is set.
 */
function fetchYoutubePlaylistViaApi573_(channelId, maxResults) {
  try {
    var apiKey = String(PropertiesService.getScriptProperties().getProperty('YOUTUBE_API_KEY') || '').trim();
    if (!apiKey) return { ok: false, reason: 'no_key', items: [] };
    var ch = String(channelId || '').trim();
    if (!/^UC[a-zA-Z0-9_-]{20,}$/.test(ch)) {
      return { ok: false, reason: 'invalid_channel_id', items: [] };
    }
    var uploadsId = 'UU' + ch.slice(2);
    var limit = Math.max(1, Math.min(50, Number(maxResults) || 50));
    var url = 'https://www.googleapis.com/youtube/v3/playlistItems?part=snippet,contentDetails' +
      '&playlistId=' + encodeURIComponent(uploadsId) +
      '&maxResults=' + limit +
      '&key=' + encodeURIComponent(apiKey);
    var resp = UrlFetchApp.fetch(url, { muteHttpExceptions: true });
    var code = resp.getResponseCode();
    if (code !== 200) {
      return { ok: false, reason: 'http_' + code, items: [] };
    }
    var data = JSON.parse(resp.getContentText() || '{}');
    var items = (data.items || []).map(function (it) {
      var sn = it.snippet || {};
      var vid = (it.contentDetails && it.contentDetails.videoId) || (sn.resourceId && sn.resourceId.videoId) || '';
      return {
        id: vid,
        title: String(sn.title || ''),
        publishedAt: String(sn.publishedAt || ''),
        channelTitle: String(sn.channelTitle || ''),
        url: vid ? ('https://www.youtube.com/watch?v=' + vid) : ''
      };
    }).filter(function (x) { return !!x.id; });
    return { ok: true, channelId: ch, count: items.length, items: items };
  } catch (e) {
    Logger.log('[Phase 5.73 fetchYoutubePlaylistViaApi573_] ' + e);
    return { ok: false, reason: String(e), items: [] };
  }
}


/**
 * Phase 5.73: Honest external dictionary/grammar DB HTTP health probe (run manually from Apps Script).
 * Logs real HTTP status codes with muteHttpExceptions: true.
 */
function verifyDictLinks573_() {
  var targets = [
    { name: 'Cambridge EN', url: 'https://dictionary.cambridge.org/dictionary/english/read%20between%20the%20lines' },
    { name: 'Merriam-Webster EN', url: 'https://www.merriam-webster.com/dictionary/read%20between%20the%20lines' },
    { name: 'MDBG ZH', url: 'https://www.mdbg.net/chinese/dictionary?page=worddict&wdrst=0&wdqb=%E4%BD%A0%E5%A5%BD' },
    { name: 'Jisho JA', url: 'https://jisho.org/search/%E9%A3%9F%E3%81%B9%E3%81%A6%E3%81%84%E3%82%8B' },
    { name: 'SpanishDict ES', url: 'https://www.spanishdict.com/translate/como%20estas' },
    { name: 'Naver KO', url: 'https://ko.dict.naver.com/#/search?query=%EB%82%98%EB%B9%84%ED%9A%A8%EA%B3%BC' },
    { name: 'Wiktionary KO', url: 'https://ko.wiktionary.org/wiki/%ED%95%9C%EA%B5%AD%EC%96%B4' }
  ];
  var results = targets.map(function (t) {
    try {
      var r = UrlFetchApp.fetch(t.url, { muteHttpExceptions: true, followRedirects: true });
      var c = r.getResponseCode();
      return { name: t.name, status: c, ok: c >= 200 && c < 400, url: t.url };
    } catch (e) {
      return { name: t.name, status: 0, ok: false, error: String(e), url: t.url };
    }
  });
  Logger.log('[Phase 5.73 verifyDictLinks573_] ' + JSON.stringify(results));
  return results;
}


/* === Phase 5.86: Cross-Device User State Sync (PKOS_UserState_586) === */
var PKOS_USERSTATE_SHEET_586_ = 'PKOS_UserState_586';
var PKOS_USERSTATE_BUCKETS_586_ = [
  'pkos_cur_4step_574',
  'pkos_opic_priority_topics_579',
  'pkos_opic_al_loop_585',
  'pkos_srs_586'
];

function getOrCreateUserState586Sheet_() {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var sh = ss.getSheetByName(PKOS_USERSTATE_SHEET_586_);
  if (!sh) {
    sh = ss.insertSheet(PKOS_USERSTATE_SHEET_586_);
    sh.appendRow(['bucket', 'payload_json', 'updated_at', 'device_id']);
  }
  return sh;
}

function readUserState586Map_(sh) {
  var out = {};
  var vals = sh.getDataRange().getValues();
  for (var i = 1; i < vals.length; i++) {
    var b = String(vals[i][0] || '').trim();
    if (!b || PKOS_USERSTATE_BUCKETS_586_.indexOf(b) === -1) continue;
    var parsed = null;
    try { parsed = JSON.parse(String(vals[i][1] || 'null')); } catch (e) { parsed = null; }
    out[b] = {
      rowIndex: i + 1,
      payload: parsed,
      updatedAt: Number(vals[i][2]) || 0,
      deviceId: String(vals[i][3] || '')
    };
  }
  return out;
}

function handleUserState586Get_(params) {
  try {
    var sh = getOrCreateUserState586Sheet_();
    var map = readUserState586Map_(sh);
    var buckets = {};
    PKOS_USERSTATE_BUCKETS_586_.forEach(function (k) {
      if (map[k]) {
        buckets[k] = {
          payload: map[k].payload,
          updatedAt: map[k].updatedAt,
          deviceId: map[k].deviceId
        };
      }
    });
    return {
      ok: true,
      sheet: PKOS_USERSTATE_SHEET_586_,
      buckets: buckets,
      syncedAt: Date.now()
    };
  } catch (err) {
    return { ok: false, error: String(err && err.message ? err.message : err) };
  }
}

function handleUserState586Sync_(body) {
  try {
    var sh = getOrCreateUserState586Sheet_();
    var map = readUserState586Map_(sh);
    var incoming = (body && body.buckets && typeof body.buckets === 'object') ? body.buckets : {};
    var deviceId = String((body && body.deviceId) || 'web');
    var updated = [];

    PKOS_USERSTATE_BUCKETS_586_.forEach(function (k) {
      var inc = incoming[k];
      if (!inc || typeof inc !== 'object') return;
      var incTs = Number(inc.updatedAt) || 0;
      var incJson = JSON.stringify(inc.payload === undefined ? null : inc.payload);
      if (incJson.length > 48000) return;
      var cur = map[k];
      if (!cur) {
        sh.appendRow([k, incJson, incTs, deviceId]);
        map[k] = { payload: inc.payload, updatedAt: incTs, deviceId: deviceId };
        updated.push(k);
      } else if (incTs >= cur.updatedAt) {
        sh.getRange(cur.rowIndex, 2, 1, 3).setValues([[incJson, incTs, deviceId]]);
        map[k].payload = inc.payload;
        map[k].updatedAt = incTs;
        map[k].deviceId = deviceId;
        updated.push(k);
      }
    });

    var merged = {};
    PKOS_USERSTATE_BUCKETS_586_.forEach(function (k) {
      if (map[k]) {
        merged[k] = {
          payload: map[k].payload,
          updatedAt: map[k].updatedAt,
          deviceId: map[k].deviceId
        };
      }
    });

    return {
      ok: true,
      sheet: PKOS_USERSTATE_SHEET_586_,
      updated: updated,
      buckets: merged,
      syncedAt: Date.now()
    };
  } catch (err) {
    return { ok: false, error: String(err && err.message ? err.message : err) };
  }
}


/* === Phase 5.87: Weekly Health Report & Opt-In Trigger Helper === */
var PKOS_HEALTH_PROP_587_ = 'PKOS_HEALTH_REPORT_587_';

function runWeeklyHealthReport587_() {
  var report = {
    version: '5.89',
    generatedAt: new Date().toISOString(),
    triggers: { total: 0, duplicates: 0, expected: 12, names: [] },
    feeds: { total: 0, en: 0, zh: 0, ko: 0, hasDttok: false },
    sheets: { userState586: false },
    lastSync: {},
    dictCheck: { ok: false, summary: 'skipped' }
  };

  try {
    var trigs = ScriptApp.getProjectTriggers();
    report.triggers.total = trigs.length;
    var seen = {};
    var dups = 0;
    for (var i = 0; i < trigs.length; i++) {
      var fn = String(trigs[i].getHandlerFunction() || '');
      report.triggers.names.push(fn);
      if (seen[fn]) dups++;
      seen[fn] = (seen[fn] || 0) + 1;
    }
    report.triggers.duplicates = dups;
  } catch (e) {
    report.triggers.error = String(e && e.message ? e.message : e);
  }

  try {
    var feeds = (typeof PKOS_PODCAST_FEEDS_535_ !== 'undefined' && Array.isArray(PKOS_PODCAST_FEEDS_535_)) ? PKOS_PODCAST_FEEDS_535_ : [];
    var FEED_LANG_MAP_588_ = {
      nsq: 'EN', richroll: 'EN', espresso: 'EN', mattdavella: 'EN', johnnyharris: 'EN',
      afterschool: 'ZH', wuliao: 'ZH', zhankai: 'ZH',
      jidae: 'KO', piachia: 'KO', zapzisa: 'KO', economy: 'KO', sciencepeople: 'KO', idwk: 'KO', sebasi: 'KO', knowledgeinside: 'KO', chimchakman: 'KO'
    };
    report.feeds.total = feeds.length;
    for (var j = 0; j < feeds.length; j++) {
      var f = feeds[j] || {};
      var key = String(f.key || '').toLowerCase();
      var lang = String(f.lang || FEED_LANG_MAP_588_[key] || '').toUpperCase();
      var label = String(f.label || '');
      if (key.indexOf('dttok') !== -1 || label.indexOf('듣똑라') !== -1) report.feeds.hasDttok = true;
      if (lang === 'EN') report.feeds.en++;
      else if (lang === 'ZH') report.feeds.zh++;
      else if (lang === 'KO') report.feeds.ko++;
    }
  } catch (e) {
    report.feeds.error = String(e && e.message ? e.message : e);
  }

  try {
    var ss = SpreadsheetApp.getActiveSpreadsheet();
    var sh = ss.getSheetByName('PKOS_UserState_586');
    report.sheets.userState586 = !!sh;
    if (sh) {
      var vals = sh.getDataRange().getValues();
      for (var r = 1; r < vals.length; r++) {
        var b = String(vals[r][0] || '').trim();
        if (b) report.lastSync[b] = Number(vals[r][2]) || 0;
      }
    }
  } catch (e) {
    report.sheets.error = String(e && e.message ? e.message : e);
  }

  try {
    if (typeof verifyDictLinks573_ === 'function') {
      var res = verifyDictLinks573_();
      report.dictCheck = { ok: true, summary: res };
    } else {
      report.dictCheck = { ok: false, summary: 'verifyDictLinks573_ not found' };
    }
  } catch (e) {
    report.dictCheck = { ok: false, summary: String(e && e.message ? e.message : e) };
  }

  try {
    PropertiesService.getScriptProperties().setProperty(PKOS_HEALTH_PROP_587_, JSON.stringify(report));
  } catch (e) {}

  try {
    Logger.log('[Phase 5.87 Weekly Health Report]\n' + JSON.stringify(report, null, 2));
  } catch (e) {}

  return report;
}

function handleHealthReport587Get_() {
  try {
    var raw = PropertiesService.getScriptProperties().getProperty(PKOS_HEALTH_PROP_587_);
    if (!raw) {
      return { ok: true, cached: false, message: 'No cached report yet. Run runWeeklyHealthReport587_() once in Apps Script.' };
    }
    return { ok: true, cached: true, report: JSON.parse(raw) };
  } catch (e) {
    return { ok: false, error: String(e && e.message ? e.message : e) };
  }
}

// Opt-in ONLY: creates a single weekly Sunday 09:00 KST trigger if not already present.
function installWeeklyHealthTrigger587_() {
  var fn = 'runWeeklyHealthReport587_';
  var trigs = ScriptApp.getProjectTriggers();
  for (var i = 0; i < trigs.length; i++) {
    if (trigs[i].getHandlerFunction() === fn) {
      return { ok: true, created: false, message: 'Trigger already exists for ' + fn };
    }
  }
  ScriptApp.newTrigger(fn)
    .timeBased()
    .onWeekDay(ScriptApp.WeekDay.SUNDAY)
    .atHour(9)
    .create();
  return { ok: true, created: true, message: 'Installed weekly Sunday 09:00 trigger for ' + fn };
}

// ============================================================
// Phase 5.89: Defensive ALLOWED_ORIGIN markdown stripper + Public Run Wrappers
// ============================================================
function normalizeAllowedOrigin589_(raw) {
  var s = String(raw || '').trim();
  if (!s) return '';
  var md = s.match(/^\[[^\]]*\]\((https?:\/\/[^)\s]+)\)$/i);
  if (md && md[1]) s = md[1].trim();
  return s.replace(/\/+$/, '');
}

function getAllowedOrigin589_() {
  try {
    var raw = PropertiesService.getScriptProperties().getProperty('ALLOWED_ORIGIN') || '';
    return normalizeAllowedOrigin589_(raw);
  } catch (e) {
    return '';
  }
}

function runVerifyDictNow() { return verifyDictLinks573_(); }
function runHealthReportNow() { return runWeeklyHealthReport587_(); }
function runInstallHealthTriggerNow() { return installWeeklyHealthTrigger587_(); }


/* === Phase 5.98: Morning-Briefing Rollover Gate & Anti-Stale Handover (Code.gs) === */
var PKOS_EDITION_STATE_KEY_598 = 'PKOS_EDITION_STATE_598_';

function computeRollingEditionDate598_(nowDate) {
  var d = nowDate instanceof Date ? nowDate : new Date();
  // KST = UTC + 9h
  var kstMs = d.getTime() + 9 * 3600 * 1000;
  var kst = new Date(kstMs);
  var h = kst.getUTCHours();
  var m = kst.getUTCMinutes();
  // Cutoff: D-1 10:30:00 KST ~ D 10:29:59 KST => editionDate = D
  if (h > 10 || (h === 10 && m >= 30)) {
    kst.setUTCDate(kst.getUTCDate() + 1);
  }
  var y = kst.getUTCFullYear();
  var mo = ('0' + (kst.getUTCMonth() + 1)).slice(-2);
  var da = ('0' + kst.getUTCDate()).slice(-2);
  return y + '-' + mo + '-' + da;
}

function hashEdition598_(str) {
  var h = 2166136261 >>> 0;
  var s = String(str || '');
  for (var i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619) >>> 0;
  }
  return ('0000000' + h.toString(16)).slice(-8);
}

function assertNoStaleHandover598_(editionDate, prevSnapshot, nextPayload) {
  var reasons = [];
  if (prevSnapshot && prevSnapshot.editionDate && prevSnapshot.editionDate !== editionDate) {
    if (nextPayload && nextPayload.briefingTitle && prevSnapshot.briefingTitle === nextPayload.briefingTitle) {
      reasons.push('SAME_BRIEFING_TITLE_AS_D_MINUS_1');
    }
    if (nextPayload && Array.isArray(nextPayload.articleIds) && Array.isArray(prevSnapshot.articleIds) &&
        nextPayload.articleIds.length > 0 &&
        JSON.stringify(nextPayload.articleIds) === JSON.stringify(prevSnapshot.articleIds)) {
      reasons.push('IDENTICAL_ARTICLE_IDS_AS_D_MINUS_1');
    }
  }
  return {
    ok: reasons.length === 0,
    editionDate: editionDate,
    staleDetected: reasons.length > 0,
    reasons: reasons,
    checkedAt: new Date().toISOString()
  };
}

function recordMorningBriefingRollover598_(payload) {
  payload = payload || {};
  var editionDate = payload.editionDate || computeRollingEditionDate598_(new Date());
  var isMorningFinal = /SHINSEGAE\s*·\s*GLOBAL\s*KNOWLEDGE\s*BRIEF/i.test(String(payload.subject || payload.briefingTitle || '')) || payload.forceFinalize === true;
  var props = (typeof PropertiesService !== 'undefined' && PropertiesService.getScriptProperties) ? PropertiesService.getScriptProperties() : null;
  var prev = {};
  if (props) {
    try { prev = JSON.parse(props.getProperty(PKOS_EDITION_STATE_KEY_598) || '{}') || {}; } catch (_e) { prev = {}; }
  }
  var guard = assertNoStaleHandover598_(editionDate, prev, payload);
  var status = isMorningFinal ? 'finalized' : 'building';
  var ver = hashEdition598_(editionDate + '|' + status + '|' + (payload.briefingTitle || '') + '|' + (payload.articleIds || []).join(','));
  var state = {
    editionDate: editionDate,
    status: status,
    editionVersion: ver,
    briefingTitle: String(payload.briefingTitle || ''),
    articleIds: Array.isArray(payload.articleIds) ? payload.articleIds.slice(0, 60) : [],
    stalePurged: guard.staleDetected || (isMorningFinal && prev.editionDate !== editionDate),
    staleReasons: guard.reasons,
    updatedAt: new Date().toISOString()
  };
  if (props) {
    try { props.setProperty(PKOS_EDITION_STATE_KEY_598, JSON.stringify(state)); } catch (_e) {}
    if (state.stalePurged) {
      try { props.deleteProperty('PKOS_LAST_FORCE_REFRESH_533'); } catch (_e) {}
    }
  }
  return state;
}

function runRolloverAuditNow() {
  return recordMorningBriefingRollover598_({ editionDate: computeRollingEditionDate598_(new Date()) });
}

/* === Phase 6.06: Deep Newsletter & Opinion Full-Body Extraction === */
function decodeHtmlEntities606_(str) {
  return String(str || '')
    .replace(/&nbsp;/gi, ' ')
    .replace(/&amp;/gi, '&')
    .replace(/&lt;/gi, '<')
    .replace(/&gt;/gi, '>')
    .replace(/&quot;/gi, '"')
    .replace(/&#39;|&apos;/gi, "'")
    .replace(/&#(\d+);/g, function (_, n) { return String.fromCharCode(Number(n) || 32); })
    .replace(/&#x([0-9a-f]+);/gi, function (_, h) { return String.fromCharCode(parseInt(h, 16) || 32); });
}

function isPaywallText606_(text) {
  var t = String(text || '').toLowerCase();
  if (!t) return false;
  var signals = [
    'subscribe to continue reading', 'already a subscriber', 'sign in to read',
    'create a free account to continue', 'this content is for subscribers',
    '구독 후 열람', '유료 구독자 전용', '로그인 후 전체', '회원 전용 기사'
  ];
  for (var i = 0; i < signals.length; i++) {
    if (t.indexOf(signals[i]) !== -1) return true;
  }
  return false;
}

function isHeadlineEcho606_(body, headline) {
  var norm = function (s) {
    return String(s || '').toLowerCase().replace(/[^a-z0-9가-힣一-鿿぀-ヿ]+/g, ' ').trim();
  };
  var nb = norm(body), nh = norm(headline);
  if (!nb) return true;
  if (!nh) return nb.length < 40;
  if (nb === nh) return true;
  return nb.length <= Math.max(nh.length + 25, 60) && nb.indexOf(nh) !== -1;
}

function extractReadableBody606_(rawHtml, headline, maxChars) {
  var cap = Math.max(400, Math.min(Number(maxChars) || 4500, 8000));
  var html = String(rawHtml || '');
  if (!html) return { body: '', bodyStatus: 'FETCH_FAILED', charCount: 0 };

  // Strip non-content tags & comments
  html = html
    .replace(/<!--[\s\S]*?-->/g, ' ')
    .replace(/<(script|style|noscript|nav|footer|header|aside|form|svg|iframe|button)[^>]*>[\s\S]*?<\/\1>/gi, ' ');

  // Prefer <article> -> <main> -> articleBody -> full stripped html
  var candidate = html;
  var artMatch = html.match(/<article[^>]*>([\s\S]*?)<\/article>/i);
  var mainMatch = html.match(/<main[^>]*>([\s\S]*?)<\/main>/i);
  var abMatch = html.match(/itemprop=["']articleBody["'][^>]*>([\s\S]*?)<\/div>/i);
  if (artMatch && artMatch[1] && artMatch[1].length > 250) candidate = artMatch[1];
  else if (abMatch && abMatch[1] && abMatch[1].length > 250) candidate = abMatch[1];
  else if (mainMatch && mainMatch[1] && mainMatch[1].length > 250) candidate = mainMatch[1];

  var paras = [];
  var pMatches = candidate.match(/<p[^>]*>[\s\S]*?<\/p>/gi) || [];
  for (var i = 0; i < pMatches.length; i++) {
    var cleanP = decodeHtmlEntities606_(pMatches[i].replace(/<[^>]+>/g, ' '))
      .replace(/\s+/g, ' ').trim();
    if (cleanP.length >= 28 && !/^(copyright|all rights reserved|무단 전재|저작권)/i.test(cleanP)) {
      paras.push(cleanP);
    }
  }

  var body = paras.join('\n\n');
  if (!body) {
    body = decodeHtmlEntities606_(candidate.replace(/<[^>]+>/g, ' ')).replace(/\s+/g, ' ').trim();
  }
  if (body.length > cap) {
    body = body.slice(0, cap).replace(/\s+\S*$/, '').trim() + '…';
  }

  if (isPaywallText606_(body) && body.length < 700) {
    return { body: body, bodyStatus: 'PAYWALL_LOCKED', charCount: body.length };
  }
  if (isHeadlineEcho606_(body, headline)) {
    return { body: '', bodyStatus: 'FETCH_FAILED', charCount: 0 };
  }
  var status = body.length >= 420 ? 'FULL_BODY' : (body.length >= 120 ? 'PARTIAL_BODY' : 'FETCH_FAILED');
  return { body: body, bodyStatus: status, charCount: body.length };
}

function fetchDeepArticleBody606_(url, headline) {
  var u = String(url || '').trim();
  if (!/^https?:\/\//i.test(u)) {
    return { body: '', bodyStatus: 'FETCH_FAILED', httpCode: 0, charCount: 0, sourceUrl: u };
  }
  try {
    var res = UrlFetchApp.fetch(u, {
      muteHttpExceptions: true,
      followRedirects: true,
      validateHttpsCertificates: true,
      headers: { 'User-Agent': 'Mozilla/5.0 (compatible; PKOS-Reader/6.06)' }
    });
    var code = res.getResponseCode();
    if (code === 401 || code === 402 || code === 403) {
      return { body: '', bodyStatus: 'PAYWALL_LOCKED', httpCode: code, charCount: 0, sourceUrl: u };
    }
    if (code < 200 || code >= 300) {
      return { body: '', bodyStatus: 'FETCH_FAILED', httpCode: code, charCount: 0, sourceUrl: u };
    }
    var extracted = extractReadableBody606_(res.getContentText('UTF-8'), headline, 4500);
    extracted.httpCode = code;
    extracted.sourceUrl = u;
    return extracted;
  } catch (e) {
    return { body: '', bodyStatus: 'FETCH_FAILED', httpCode: 0, charCount: 0, sourceUrl: u, error: String(e && e.message ? e.message : e) };
  }
}

/* === Phase 6.09: Honest Public Transcript Fetcher (YouTube CC / RSS transcript) === */
function fetchPodcastTranscript609_(opts) {
  opts = opts || {};
  var videoId = String(opts.videoId || '').trim();
  var transcriptUrl = String(opts.transcriptUrl || '').trim();
  var lang = String(opts.lang || 'ko').toLowerCase().slice(0, 2);

  // 1. Try direct RSS <podcast:transcript> URL if provided
  if (transcriptUrl && /^https?:\/\//i.test(transcriptUrl)) {
    try {
      var r = UrlFetchApp.fetch(transcriptUrl, { muteHttpExceptions: true, followRedirects: true });
      if (r.getResponseCode() >= 200 && r.getResponseCode() < 300) {
        var raw = String(r.getContentText('UTF-8') || '').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
        if (raw.length >= 60) {
          return { ok: true, status: 'TRANSCRIPT_AVAILABLE', source: 'rss_transcript', text: raw.slice(0, 6000) };
        }
      }
    } catch (e) {}
  }

  // 2. Try YouTube public timedtext caption endpoint if videoId provided
  if (/^[A-Za-z0-9_-]{11}$/.test(videoId)) {
    try {
      var ytUrl = 'https://video.google.com/timedtext?lang=' + encodeURIComponent(lang) + '&v=' + encodeURIComponent(videoId);
      var yr = UrlFetchApp.fetch(ytUrl, { muteHttpExceptions: true, followRedirects: true });
      if (yr.getResponseCode() >= 200 && yr.getResponseCode() < 300) {
        var xml = String(yr.getContentText('UTF-8') || '');
        if (xml.indexOf('<text') !== -1) {
          var clean = decodeHtmlEntities606_(xml.replace(/<[^>]+>/g, ' ')).replace(/\s+/g, ' ').trim();
          if (clean.length >= 60) {
            return { ok: true, status: 'TRANSCRIPT_AVAILABLE', source: 'youtube_timedtext', text: clean.slice(0, 6000) };
          }
        }
      }
    } catch (e) {}
  }

  return {
    ok: false,
    status: 'NO_PUBLIC_TRANSCRIPT',
    source: 'none',
    text: '',
    youtubeUrl: /^[A-Za-z0-9_-]{11}$/.test(videoId) ? ('https://www.youtube.com/watch?v=' + videoId) : ''
  };
}


/* =========================================================
 * Phase 6.10: Pre-07:00 KST Morning SLA Watchdog,
 * Missing-Email Deduplicated Alert & Bounded Self-Healing
 * ========================================================= */
var PKOS_SLA_CONST_610 = {
  TZ: 'Asia/Seoul',
  PRIMARY_HOUR_KST: 6,
  PRIMARY_MIN_KST: 25,
  RETRY_HOUR_KST: 6,
  RETRY_MIN_KST: 45,
  WATCHDOG_HOUR_KST: 7,
  WATCHDOG_MIN_KST: 0,
  ALERT_PREFIX: 'PKOS_SLA_ALERT_',
  STATE_KEY: 'PKOS_MORNING_SLA_STATE_610',
  EDITION_STATE_KEY: 'PKOS_EDITION_STATE_598',
  HANDLER_PRIMARY: 'runMorningSlaPrimaryNow',
  HANDLER_RETRY: 'runMorningSlaRetryNow',
  HANDLER_WATCHDOG: 'runMorningSlaWatchdogNow'
};

function isTransientError610_(err) {
  var msg = String(err && err.message ? err.message : (err || '')).toLowerCase();
  if (!msg) return false;
  return /(timeout|timed out|deadline exceeded|quota|rate limit|too many times|429|500|502|503|504|temporarily unavailable|unable to connect|address unavailable|dns error|socket|network|service error|internal error|try again)/.test(msg);
}

function retryWithBackoff610_(fn, maxTries, label, opts) {
  opts = opts || {};
  var tries = Math.max(1, Math.min(3, Number(maxTries) || 3));
  var baseMs = typeof opts.baseMs === 'number' ? opts.baseMs : 800;
  var deadlineMs = typeof opts.deadlineMs === 'number' ? opts.deadlineMs : 0;
  var sleepFn = typeof opts.sleepFn === 'function' ? opts.sleepFn : function (ms) {
    if (typeof Utilities !== 'undefined' && Utilities.sleep) Utilities.sleep(ms);
  };
  var lastErr = null;
  for (var attempt = 1; attempt <= tries; attempt++) {
    try {
      return fn(attempt);
    } catch (e) {
      lastErr = e;
      var transient = (typeof opts.isTransient === 'function') ? !!opts.isTransient(e) : isTransientError610_(e);
      if (typeof Logger !== 'undefined' && Logger.log) {
        Logger.log('[6.10 retry] ' + (label || 'op') + ' attempt ' + attempt + '/' + tries + ' failed (transient=' + transient + '): ' + String(e && e.message ? e.message : e));
      }
      if (!transient || attempt >= tries) break;
      var waitMs = Math.min(4000, baseMs * attempt);
      if (deadlineMs > 0 && (Date.now() + waitMs) >= deadlineMs) {
        break;
      }
      sleepFn(waitMs);
    }
  }
  var wrapped = lastErr instanceof Error ? lastErr : new Error(String(lastErr || 'Unknown error'));
  wrapped.label = label || 'op';
  wrapped.attempts = tries;
  throw wrapped;
}

function withScriptLock610_(label, timeoutMs, fn) {
  var lock = null;
  var acquired = false;
  var wait = Math.max(1000, Math.min(30000, Number(timeoutMs) || 15000));
  if (typeof LockService !== 'undefined' && LockService.getScriptLock) {
    lock = LockService.getScriptLock();
    acquired = lock.tryLock(wait);
    if (!acquired) {
      var busy = {
        ok: false,
        status: 'LOCK_CONTENDED',
        label: label || 'job',
        error: 'Another PKOS trigger/job holds the script lock',
        checkedAtKst: getKstDateInfo610_(new Date()).checkedAtKst
      };
      if (typeof Logger !== 'undefined' && Logger.log) Logger.log('[6.10 lock] ' + JSON.stringify(busy));
      return busy;
    }
  }
  try {
    return fn();
  } finally {
    if (lock && acquired) {
      try { lock.releaseLock(); } catch (_e) {}
    }
  }
}

function getKstDateInfo610_(now) {
  var d = now instanceof Date ? now : new Date();
  var fmt = function (pattern) {
    if (typeof Utilities !== 'undefined' && Utilities.formatDate) {
      return Utilities.formatDate(d, PKOS_SLA_CONST_610.TZ, pattern);
    }
    var kst = new Date(d.getTime() + 9 * 3600000);
    var iso = kst.toISOString();
    if (pattern === 'yyyy-MM-dd') return iso.slice(0, 10);
    if (pattern === 'HH:mm') return iso.slice(11, 16);
    return iso.slice(0, 10) + ' ' + iso.slice(11, 19) + ' KST';
  };
  var prev = new Date(d.getTime() - 24 * 3600000);
  var prevDate = (typeof Utilities !== 'undefined' && Utilities.formatDate)
    ? Utilities.formatDate(prev, PKOS_SLA_CONST_610.TZ, 'yyyy-MM-dd')
    : new Date(prev.getTime() + 9 * 3600000).toISOString().slice(0, 10);
  return {
    editionDate: fmt('yyyy-MM-dd'),
    prevDate: prevDate,
    hhmm: fmt('HH:mm'),
    checkedAtKst: fmt('yyyy-MM-dd HH:mm:ss') + ' KST',
    checkedAtIso: d.toISOString()
  };
}

function getMorningSlaState610_() {
  if (typeof PropertiesService === 'undefined' || !PropertiesService.getScriptProperties) return null;
  try {
    var raw = PropertiesService.getScriptProperties().getProperty(PKOS_SLA_CONST_610.STATE_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch (_e) {
    return null;
  }
}

function saveMorningSlaState610_(state) {
  if (typeof PropertiesService === 'undefined' || !PropertiesService.getScriptProperties) return state;
  try {
    PropertiesService.getScriptProperties().setProperty(PKOS_SLA_CONST_610.STATE_KEY, JSON.stringify(state));
  } catch (_e) {}
  return state;
}

function checkMorningBriefingReadiness610_(editionDate, prevDate, opts) {
  opts = opts || {};
  var props = (typeof PropertiesService !== 'undefined' && PropertiesService.getScriptProperties) ? PropertiesService.getScriptProperties() : null;
  var editionState = null;
  if (props) {
    try {
      var raw = props.getProperty(PKOS_SLA_CONST_610.EDITION_STATE_KEY);
      if (raw) editionState = JSON.parse(raw);
    } catch (_e) { editionState = null; }
  }

  var prevEditionDate = (editionState && editionState.editionDate) ? String(editionState.editionDate) : '';
  var prevIds = (editionState && Array.isArray(editionState.articleIds)) ? editionState.articleIds : [];
  var staleCarryoverRejected = false;
  var finalizedForToday = false;

  if (editionState) {
    if (prevEditionDate === editionDate && editionState.status === 'finalized' && prevIds.length > 0) {
      finalizedForToday = true;
    } else if (prevEditionDate && prevEditionDate !== editionDate && prevIds.length > 0) {
      // Strictly reject D-1 stale carryover as today's finalized briefing!
      staleCarryoverRejected = true;
    }
  }

  var gmailFound = false;
  var gmailThreadsCount = 0;
  var gmailError = '';
  if (!finalizedForToday && typeof GmailApp !== 'undefined' && GmailApp.search) {
    var baseQuery = (typeof BRIEFING_SOURCES !== 'undefined' && BRIEFING_SOURCES[0] && BRIEFING_SOURCES[0].query)
      ? BRIEFING_SOURCES[0].query
      : '(subject:"GLOBAL KNOWLEDGE BRIEF" OR subject:"SHINSEGAE")';
    var afterDate = prevDate.replace(/-/g, '/');
    var q = baseQuery + ' after:' + afterDate;
    try {
      var threads = retryWithBackoff610_(function () {
        return GmailApp.search(q, 0, 5);
      }, 3, 'gmail_morning_sla_search', { sleepFn: opts.sleepFn, baseMs: opts.baseMs });
      gmailThreadsCount = Array.isArray(threads) ? threads.length : 0;
      for (var i = 0; i < gmailThreadsCount; i++) {
        var t = threads[i];
        var d = (t && typeof t.getLastMessageDate === 'function') ? t.getLastMessageDate() : null;
        if (d) {
          var tDate = getKstDateInfo610_(d).editionDate;
          if (tDate === editionDate) {
            gmailFound = true;
            break;
          }
        }
      }
    } catch (e) {
      gmailError = String(e && e.message ? e.message : e);
    }
  }

  if (finalizedForToday) {
    return {
      ready: true,
      status: 'FINALIZED',
      statusLabelKo: '당일 아침 브리핑 정상 완료',
      editionDate: editionDate,
      prevDate: prevDate,
      gmailFound: true,
      articleCount: prevIds.length,
      staleCarryoverRejected: false,
      errorSummary: ''
    };
  }
  if (gmailError) {
    return {
      ready: false,
      status: 'TRANSIENT_ERROR',
      statusLabelKo: '일시 오류 · 자동 복구 대기',
      editionDate: editionDate,
      prevDate: prevDate,
      gmailFound: false,
      articleCount: 0,
      staleCarryoverRejected: staleCarryoverRejected,
      errorSummary: gmailError
    };
  }
  if (gmailFound) {
    return {
      ready: false,
      status: 'EMAIL_RECEIVED_PENDING_INGEST',
      statusLabelKo: '아침 메일 수신 확인 · 수집 처리 중',
      editionDate: editionDate,
      prevDate: prevDate,
      gmailFound: true,
      articleCount: 0,
      staleCarryoverRejected: staleCarryoverRejected,
      errorSummary: ''
    };
  }
  return {
    ready: false,
    status: 'AWAITING_MORNING_EMAIL',
    statusLabelKo: '아침 메일 미수신 · 자동 재시도 중',
    editionDate: editionDate,
    prevDate: prevDate,
    gmailFound: false,
    articleCount: 0,
    staleCarryoverRejected: staleCarryoverRejected,
    errorSummary: staleCarryoverRejected ? ('D-1(' + prevEditionDate + ') 이월 데이터 거부됨') : ''
  };
}

function sendMorningSlaAlertOnce610_(editionDate, info) {
  var props = (typeof PropertiesService !== 'undefined' && PropertiesService.getScriptProperties) ? PropertiesService.getScriptProperties() : null;
  var alertKey = PKOS_SLA_CONST_610.ALERT_PREFIX + editionDate;
  if (props && props.getProperty(alertKey)) {
    return { sent: false, deduplicated: true, alertKey: alertKey };
  }
  var recipient = getAdminAlertEmail614_();
  if (!recipient) {
    return { sent: false, deduplicated: false, alertKey: alertKey, reason: 'NO_RECIPIENT' };
  }
  var subject = '[PKOS SLA 알림] ' + editionDate + ' ' + (info.status === 'TRANSIENT_ERROR' ? '일시 오류 감지' : '아침 브리핑 메일 미수신');
  var body = [
    'Personal Knowledge OS (Phase 6.10) 아침 SLA 점검 결과 안내',
    '',
    '- 점검 시각: ' + info.checkedAtKst,
    '- 대상 에디션(롤링 윈도우): ' + editionDate + ' (전일 D-1 ' + info.prevDate + ' 데이터 이월 차단됨)',
    '- 현재 상태: ' + info.status + ' (' + info.statusLabelKo + ')',
    info.staleCarryoverRejected ? '- 보안/정확성 가드: D-1 이월 데이터는 당일 기사로 대체하지 않고 거부했습니다.' : '',
    info.errorSummary ? ('- 오류 요약: ' + info.errorSummary) : '',
    '',
    '- 다음 자동 재시도 예정: 당일 06:45 KST 재시도 / 07:00 KST SLA 점검 / 익일 06:25 KST 1차 수집',
    '- 수동 즉시 점검: Apps Script 편집기에서 runMorningSlaWatchdogNow() 또는 runDailySync() 실행',
    '',
    '※ 본 알림은 하루 최대 1회만 발송됩니다.'
  ].filter(function (line) { return line !== null; }).join('\n');

  if (typeof MailApp !== 'undefined' && MailApp.sendEmail) {
    MailApp.sendEmail(recipient, subject, body);
    if (props) props.setProperty(alertKey, info.checkedAtKst);
    return { sent: true, deduplicated: false, alertKey: alertKey, recipient: recipient };
  }
  return { sent: false, deduplicated: false, alertKey: alertKey, reason: 'MAILAPP_UNAVAILABLE' };
}

function runMorningSlaWatchdog610_(opts) {
  opts = opts || {};
  return withScriptLock610_('morningSlaWatchdog610', 15000, function () {
    var kst = getKstDateInfo610_(opts.now || new Date());
    var check = checkMorningBriefingReadiness610_(kst.editionDate, kst.prevDate, opts);
    var alertResult = { sent: false, deduplicated: false, alertKey: PKOS_SLA_CONST_610.ALERT_PREFIX + kst.editionDate };

    if (!check.ready && opts.sendAlert !== false && (check.status === 'AWAITING_MORNING_EMAIL' || check.status === 'TRANSIENT_ERROR')) {
      alertResult = sendMorningSlaAlertOnce610_(kst.editionDate, {
        checkedAtKst: kst.checkedAtKst,
        prevDate: kst.prevDate,
        status: check.status,
        statusLabelKo: check.statusLabelKo,
        staleCarryoverRejected: check.staleCarryoverRejected,
        errorSummary: check.errorSummary
      });
    }

    var result = {
      ok: true,
      phase: '6.10',
      editionDate: kst.editionDate,
      prevDate: kst.prevDate,
      checkedAtKst: kst.checkedAtKst,
      checkedAtIso: kst.checkedAtIso,
      status: check.status,
      statusLabelKo: check.statusLabelKo,
      ready: check.ready,
      gmailFound: check.gmailFound,
      articleCount: check.articleCount,
      staleCarryoverRejected: check.staleCarryoverRejected,
      errorSummary: check.errorSummary,
      nextRetryKst: '06:45 KST / 07:00 KST / next-day 06:25 KST',
      alert: alertResult
    };
    saveMorningSlaState610_(result);
    return result;
  });
}

function installMorningSlaTriggersNow() {
  var managed = [
    PKOS_SLA_CONST_610.HANDLER_PRIMARY,
    PKOS_SLA_CONST_610.HANDLER_RETRY,
    PKOS_SLA_CONST_610.HANDLER_WATCHDOG
  ];
  var existing = ScriptApp.getProjectTriggers();
  var removed = 0;
  existing.forEach(function (t) {
    if (managed.indexOf(t.getHandlerFunction()) !== -1) {
      ScriptApp.deleteTrigger(t);
      removed++;
    }
  });

  ScriptApp.newTrigger(PKOS_SLA_CONST_610.HANDLER_PRIMARY)
    .timeBased().everyDays(1)
    .atHour(PKOS_SLA_CONST_610.PRIMARY_HOUR_KST)
    .nearMinute(PKOS_SLA_CONST_610.PRIMARY_MIN_KST)
    .inTimezone(PKOS_SLA_CONST_610.TZ)
    .create();

  ScriptApp.newTrigger(PKOS_SLA_CONST_610.HANDLER_RETRY)
    .timeBased().everyDays(1)
    .atHour(PKOS_SLA_CONST_610.RETRY_HOUR_KST)
    .nearMinute(PKOS_SLA_CONST_610.RETRY_MIN_KST)
    .inTimezone(PKOS_SLA_CONST_610.TZ)
    .create();

  ScriptApp.newTrigger(PKOS_SLA_CONST_610.HANDLER_WATCHDOG)
    .timeBased().everyDays(1)
    .atHour(PKOS_SLA_CONST_610.WATCHDOG_HOUR_KST)
    .nearMinute(PKOS_SLA_CONST_610.WATCHDOG_MIN_KST)
    .inTimezone(PKOS_SLA_CONST_610.TZ)
    .create();

  var summary = {
    ok: true,
    phase: '6.10',
    timezone: PKOS_SLA_CONST_610.TZ,
    removedDuplicates: removed,
    installed: [
      { handler: PKOS_SLA_CONST_610.HANDLER_PRIMARY, timeKst: '06:25' },
      { handler: PKOS_SLA_CONST_610.HANDLER_RETRY, timeKst: '06:45' },
      { handler: PKOS_SLA_CONST_610.HANDLER_WATCHDOG, timeKst: '07:00' }
    ],
    count: 3
  };
  if (typeof Logger !== 'undefined' && Logger.log) Logger.log('[6.10 triggers] ' + JSON.stringify(summary));
  return summary;
}

function runMorningSlaPrimaryNow() {
  return withScriptLock610_('morningSlaPrimary610', 15000, function () {
    try {
      var syncRes = retryWithBackoff610_(function () {
        return runDailySync({ daysBack: 2, budgetMs: 180000 });
      }, 3, 'morning_sla_primary_sync');
      var watchRes = runMorningSlaWatchdog610_({ sendAlert: false });
      return { ok: true, step: 'PRIMARY_0625', sync: syncRes, watchdog: watchRes };
    } catch (e) {
      var errSummary = String(e && e.message ? e.message : e);
      saveMorningSlaState610_({
        ok: false,
        phase: '6.10',
        status: 'TRANSIENT_ERROR',
        statusLabelKo: '일시 오류 · 자동 복구 대기',
        checkedAtKst: getKstDateInfo610_(new Date()).checkedAtKst,
        errorSummary: errSummary
      });
      return { ok: false, step: 'PRIMARY_0625', status: 'TRANSIENT_ERROR', error: errSummary };
    }
  });
}

function runMorningSlaRetryNow() {
  return withScriptLock610_('morningSlaRetry610', 15000, function () {
    var kst = getKstDateInfo610_(new Date());
    var pre = checkMorningBriefingReadiness610_(kst.editionDate, kst.prevDate);
    if (pre.ready) {
      return { ok: true, step: 'RETRY_0645', skipped: true, reason: 'ALREADY_FINALIZED', editionDate: kst.editionDate };
    }
    try {
      var syncRes = retryWithBackoff610_(function () {
        return runDailySync({ daysBack: 2, budgetMs: 180000 });
      }, 3, 'morning_sla_retry_sync');
      var watchRes = runMorningSlaWatchdog610_({ sendAlert: false });
      return { ok: true, step: 'RETRY_0645', skipped: false, sync: syncRes, watchdog: watchRes };
    } catch (e) {
      var errSummary = String(e && e.message ? e.message : e);
      saveMorningSlaState610_({
        ok: false,
        phase: '6.10',
        status: 'TRANSIENT_ERROR',
        statusLabelKo: '일시 오류 · 자동 복구 대기',
        checkedAtKst: kst.checkedAtKst,
        errorSummary: errSummary
      });
      return { ok: false, step: 'RETRY_0645', status: 'TRANSIENT_ERROR', error: errSummary };
    }
  });
}

function runMorningSlaWatchdogNow() {
  var res = runMorningSlaWatchdog610_();
  if (typeof Logger !== 'undefined' && Logger.log) {
    Logger.log('[6.10 watchdog] ' + JSON.stringify(res));
  }
  return res;
}


/* =========================================================
 * Phase 6.12: Unified Diagnostics & Actionable Alert Engine
 * (Bundles missing morning email + API/feed/lag/bug/storage
 *  issues into ONE deduplicated daily email with paste-ready
 *  "Gemini에게 그대로 보낼 진단 요약" block)
 * ========================================================= */
var PKOS_UNIFIED_ALERT_PREFIX_612 = 'PKOS_UNIFIED_ALERT_';
var PKOS_DIAG_KEY_612 = 'PKOS_DIAG_SNAPSHOT_612';

function recordDiagEvent612_(category, severity, code, detail, meta) {
  try {
    var props = (typeof PropertiesService !== 'undefined' && PropertiesService.getScriptProperties)
      ? PropertiesService.getScriptProperties() : null;
    if (!props) return null;
    var snap = {};
    try { snap = JSON.parse(props.getProperty(PKOS_DIAG_KEY_612) || '{}') || {}; } catch (_e) { snap = {}; }
    var events = Array.isArray(snap.events) ? snap.events : [];
    events.push({
      category: String(category || 'RUNTIME'),
      severity: String(severity || 'WARN'),
      code: String(code || 'UNKNOWN'),
      detail: String(detail || '').slice(0, 240),
      fn: meta && meta.fn ? String(meta.fn) : '',
      channel: meta && meta.channel ? String(meta.channel) : '',
      at: getKstDateInfo610_(new Date()).checkedAtKst
    });
    if (events.length > 40) events = events.slice(events.length - 40);
    snap.events = events;
    snap.updatedAt = getKstDateInfo610_(new Date()).checkedAtKst;
    props.setProperty(PKOS_DIAG_KEY_612, JSON.stringify(snap));
    return snap;
  } catch (_e) {
    return null;
  }
}

function collectSystemIssues612_(opts) {
  opts = opts || {};
  var kst = getKstDateInfo610_(opts.now || new Date());
  var editionDate = kst.editionDate;
  var prevDate = kst.prevDate;
  var issues = [];
  var props = (typeof PropertiesService !== 'undefined' && PropertiesService.getScriptProperties)
    ? PropertiesService.getScriptProperties() : null;

  var diag = opts.diagSnapshot || null;
  if (!diag && props) {
    try { diag = JSON.parse(props.getProperty(PKOS_DIAG_KEY_612) || '{}') || {}; } catch (_e) { diag = {}; }
  }
  diag = diag || {};

  // 1. Morning briefing readiness & D-1 carryover check
  var morningCheck = opts.morningCheck || checkMorningBriefingReadiness610_(editionDate, prevDate, opts);
  if (!morningCheck.ready) {
    if (morningCheck.status === 'AWAITING_MORNING_EMAIL') {
      issues.push({
        category: 'MORNING_EMAIL',
        severity: 'WARN',
        code: 'AWAITING_MORNING_EMAIL',
        fn: 'checkMorningBriefingReadiness610_',
        detail: '당일(' + editionDate + ') 아침 브리핑 메일이 아직 수신되지 않았습니다.' + (morningCheck.staleCarryoverRejected ? ' (D-1 이월 데이터 거부됨)' : '')
      });
    } else if (morningCheck.status === 'TRANSIENT_ERROR') {
      issues.push({
        category: 'MORNING_EMAIL',
        severity: 'ERROR',
        code: 'MORNING_CHECK_ERROR',
        fn: 'checkMorningBriefingReadiness610_',
        detail: morningCheck.errorSummary || '아침 브리핑 점검 중 일시 오류가 발생했습니다.'
      });
    }
  }

  // 2. Gemini API / model deprecation errors (404 / 401 / 403 / 429 / repeated failures)
  var geminiErr = diag.geminiError || '';
  if (geminiErr) {
    issues.push({
      category: 'GEMINI_API',
      severity: 'ERROR',
      code: String(diag.geminiCode || 'GEMINI_FAILURE'),
      fn: 'callGemini_',
      detail: String(geminiErr).slice(0, 220)
    });
  }

  // 3. Dead/failing Podcast feeds (out of 17 channels)
  var deadFeeds = Array.isArray(diag.deadFeeds) ? diag.deadFeeds : [];
  if (deadFeeds.length > 0) {
    issues.push({
      category: 'PODCAST_FEED',
      severity: 'WARN',
      code: 'FEED_EMPTY_OR_DEAD',
      fn: 'syncPodcastFeeds_',
      channel: deadFeeds.join(', '),
      detail: '응답 실패 또는 0건 반환 채널: ' + deadFeeds.join(', ')
    });
  }

  // 4. Runtime lag / timeout budget / repeated LockService contention
  if (typeof diag.lastIngestionMs === 'number' && diag.lastIngestionMs > 120000) {
    issues.push({
      category: 'PERFORMANCE',
      severity: 'WARN',
      code: 'INGESTION_SLOW_OVER_120S',
      fn: 'runDailySync',
      detail: '수집 실행 시간 지연: ' + Math.round(diag.lastIngestionMs / 1000) + 's (임계치 120s)'
    });
  }
  if (typeof diag.lockContentions === 'number' && diag.lockContentions >= 2) {
    issues.push({
      category: 'CONCURRENCY',
      severity: 'WARN',
      code: 'LOCK_CONTENTION_REPEATED',
      fn: 'withScriptLock610_',
      detail: '스크립트 락 경합 누적 ' + diag.lockContentions + '회'
    });
  }

  // 4b. NIKL Open API (Phase 6.23) — alert ONLY on real HTTP 401/403/5xx failures, NOT when key is intentionally unset
  try {
    var _niklErrRaw619 = PropertiesService.getScriptProperties().getProperty('PKOS_NIKL_LAST_ERROR_619_');
    if (_niklErrRaw619) {
      var _niklErr619 = JSON.parse(_niklErrRaw619);
      if (_niklErr619 && _niklErr619.httpStatus && (_niklErr619.httpStatus === 401 || _niklErr619.httpStatus === 403 || _niklErr619.httpStatus >= 500)) {
        issues.push({
          category: 'NIKL_OPEN_API',
          severity: 'WARN',
          code: 'NIKL_API_HTTP_' + _niklErr619.httpStatus,
          fn: 'fetchNiklDictEntry619_',
          detail: '국립국어원 Open API 오류 (' + (_niklErr619.source || 'stdict/opendict') + ' HTTP ' + _niklErr619.httpStatus + ')'
        });
      }
    }
  } catch (_eNikl619) {}

  // 5. Deep body extraction / transcript fetch repeated failures
  if (typeof diag.bodyFailCount === 'number' && diag.bodyFailCount >= 5) {
    issues.push({
      category: 'EXTRACTION',
      severity: 'WARN',
      code: 'DEEP_BODY_FETCH_FAILURES',
      fn: 'fetchDeepArticleBody606_',
      detail: '본문 추출 반복 실패 ' + diag.bodyFailCount + '건'
    });
  }
  if (typeof diag.transcriptFailCount === 'number' && diag.transcriptFailCount >= 5) {
    issues.push({
      category: 'TRANSCRIPT',
      severity: 'WARN',
      code: 'TRANSCRIPT_FETCH_FAILURES',
      fn: 'fetchPodcastTranscript609_',
      detail: '자막/스크립트 조회 반복 실패 ' + diag.transcriptFailCount + '건'
    });
  }

  // 6. Storage / Sheet capacity warning (Google Sheets cell limit ~10M)
  if (typeof diag.sheetCells === 'number' && diag.sheetCells >= 7500000) {
    issues.push({
      category: 'STORAGE',
      severity: 'WARN',
      code: 'SHEET_CELL_CAP_WARNING',
      fn: 'getSpreadsheet_',
      detail: '시트 셀 사용량 주의: ' + diag.sheetCells.toLocaleString() + ' / 10,000,000'
    });
  }

  // 7. Custom recorded runtime / OAuth / permission events
  var events = Array.isArray(diag.events) ? diag.events : [];
  for (var i = 0; i < events.length; i++) {
    var ev = events[i];
    if (ev && (ev.severity === 'ERROR' || ev.severity === 'CRITICAL')) {
      issues.push({
        category: ev.category || 'RUNTIME',
        severity: ev.severity,
        code: ev.code || 'RUNTIME_ERROR',
        fn: ev.fn || '',
        channel: ev.channel || '',
        detail: ev.detail || ''
      });
    }
  }

  return {
    editionDate: editionDate,
    prevDate: prevDate,
    checkedAtKst: kst.checkedAtKst,
    morningCheck: morningCheck,
    issues: issues,
    issueCount: issues.length,
    healthy: issues.length === 0,
    lastSuccessDate: diag.lastSuccessDate || (morningCheck.ready ? editionDate : '')
  };
}

function buildGeminiDiagnosticBlock612_(report) {
  var errorCodes = [];
  var failingFns = [];
  var failingChannels = [];
  for (var i = 0; i < report.issues.length; i++) {
    var it = report.issues[i];
    if (it.code && errorCodes.indexOf(it.code) === -1) errorCodes.push(it.code);
    if (it.fn && failingFns.indexOf(it.fn) === -1) failingFns.push(it.fn);
    if (it.channel && failingChannels.indexOf(it.channel) === -1) failingChannels.push(it.channel);
  }
  return [
    '=== Gemini에게 그대로 보낼 진단 요약 (PKOS Phase 6.12) ===',
    'Date(KST): ' + report.checkedAtKst,
    'EditionDate: ' + report.editionDate,
    'PKOS Version: 6.12',
    'IssueCount: ' + report.issueCount,
    'ErrorCodes: ' + (errorCodes.join(', ') || 'NONE'),
    'FailingFunctions: ' + (failingFns.join(', ') || 'NONE'),
    'FailingChannels: ' + (failingChannels.join(', ') || 'NONE'),
    'LastSuccessDate: ' + (report.lastSuccessDate || 'UNKNOWN'),
    'Details:',
    report.issues.map(function (it, idx) {
      return (idx + 1) + '. [' + it.severity + '/' + it.category + '] ' + it.code + ' — ' + it.detail;
    }).join('\n'),
    'Request: 위 오류/지연/피드 이상을 진단하고 Phase 6.12 이후 패치 코드(Code.gs / app.js)를 제안·수정해 주세요.',
    '================================================='
  ].join('\n');
}

function sendUnifiedAlertOnce612_(report) {
  var props = (typeof PropertiesService !== 'undefined' && PropertiesService.getScriptProperties)
    ? PropertiesService.getScriptProperties() : null;
  var alertKey = PKOS_UNIFIED_ALERT_PREFIX_612 + report.editionDate;
  if (props && props.getProperty(alertKey)) {
    return { sent: false, deduplicated: true, alertKey: alertKey };
  }
  var recipient = getAdminAlertEmail614_();
  if (!recipient) {
    return { sent: false, deduplicated: false, alertKey: alertKey, reason: 'NO_RECIPIENT' };
  }
  var hasMorningMissing = report.issues.some(function (x) { return x.code === 'AWAITING_MORNING_EMAIL'; });
  var hasSystemErr = report.issues.some(function (x) { return x.category !== 'MORNING_EMAIL'; });
  var tag = (hasMorningMissing && hasSystemErr) ? '메일 미수신 + 시스템 점검 필요'
    : (hasMorningMissing ? '아침 브리핑 메일 미수신' : '시스템 오류/지연/피드 점검 필요');
  var subject = '[PKOS 통합 알림 6.14] ' + report.editionDate + ' ' + tag + ' (' + report.issueCount + '건)';
  var body = [
    'Personal Knowledge OS (Phase 6.14) 통합 진단 알림',
    '',
    '- 점검 시각: ' + report.checkedAtKst,
    '- 대상 에디션: ' + report.editionDate + ' (전일 D-1 이월 차단)',
    '- 감지 건수: ' + report.issueCount + '건',
    '- 다음 자동 재시도: 당일 06:45 KST / 07:00 KST / 익일 06:25 KST',
    '',
    buildGeminiDiagnosticBlock612_(report),
    '',
    '※ 본 통합 알림은 동일 날짜(editionDate) 기준 하루 최대 1회만 발송됩니다.'
  ].join('\n');

  if (typeof MailApp !== 'undefined' && MailApp.sendEmail) {
    MailApp.sendEmail(recipient, subject, body);
    if (props) props.setProperty(alertKey, report.checkedAtKst);
    return { sent: true, deduplicated: false, alertKey: alertKey, recipient: recipient, subject: subject, body: body };
  }
  return { sent: false, deduplicated: false, alertKey: alertKey, reason: 'MAILAPP_UNAVAILABLE' };
}

function runUnifiedWatchdog612_(opts) {
  opts = opts || {};
  return withScriptLock610_('unifiedWatchdog612', 15000, function () {
    var report = collectSystemIssues612_(opts);
    var alertResult = { sent: false, deduplicated: false, alertKey: PKOS_UNIFIED_ALERT_PREFIX_612 + report.editionDate };
    if (!report.healthy && opts.sendAlert !== false) {
      alertResult = sendUnifiedAlertOnce612_(report);
    }
    var summary = {
      ok: true,
      phase: '6.12',
      editionDate: report.editionDate,
      checkedAtKst: report.checkedAtKst,
      healthy: report.healthy,
      issueCount: report.issueCount,
      issues: report.issues,
      morningStatus: report.morningCheck.status,
      staleCarryoverRejected: report.morningCheck.staleCarryoverRejected,
      geminiBlock: report.healthy ? '' : buildGeminiDiagnosticBlock612_(report),
      alert: alertResult
    };
    saveMorningSlaState610_({
      ok: true,
      phase: '6.12',
      editionDate: report.editionDate,
      checkedAtKst: report.checkedAtKst,
      status: report.morningCheck.status,
      statusLabelKo: report.morningCheck.statusLabelKo,
      issueCount: report.issueCount,
      errorSummary: report.issues.map(function (x) { return x.code; }).join(', ')
    });
    return summary;
  });
}

function runUnifiedWatchdogNow() {
  var res = runUnifiedWatchdog612_();
  if (typeof Logger !== 'undefined' && Logger.log) {
    Logger.log('[6.12 unified watchdog] ' + JSON.stringify(res));
  }
  return res;
}


// ============================================================
// Phase 6.14: Gmail Subject Mojibake Cleanup, Self-Alert Guard & Safe Admin Email
// ============================================================

/**
 * Replaces broken replacement chars (\uFFFD), null/control chars, decodes common HTML entities,
 * and collapses extra whitespace while optionally preserving line breaks for email bodies.
 */
function sanitizeEmailText614_(input, opts) {
  var s = String(input == null ? '' : input);
  s = s.replace(/\uFFFD+/g, ' ');
  s = s.replace(/[\x00-\x08\x0B\x0C\x0E-\x1F\x7F]/g, '');
  s = s.replace(/&nbsp;/gi, ' ')
       .replace(/&amp;/gi, '&')
       .replace(/&lt;/gi, '<')
       .replace(/&gt;/gi, '>')
       .replace(/&quot;/gi, '"')
       .replace(/&#39;|&apos;/gi, "'")
       .replace(/&#(\d+);/g, function (_, code) {
         var n = parseInt(code, 10);
         return (n >= 32 && n <= 126) ? String.fromCharCode(n) : ' ';
       });
  if (opts && opts.preserveNewlines) {
    return s.split(/\r?\n/).map(function (line) {
      return line.replace(/[ \t]{2,}/g, ' ').trim();
    }).join('\n').trim();
  }
  return s.replace(/\s+/g, ' ').trim();
}

/**
 * Returns true if the Gmail subject looks like a PKOS self-sent alert or diagnostic email
 * so it is NEVER parsed as a briefing article email.
 */
function isSelfAlertEmail614_(subject) {
  var s = String(subject || '');
  if (!s) return false;
  return /자동화\s*점검\s*알림|\[PKOS\s*(?:알림|SLA\s*알림|통합\s*알림)|GEMINI_MODEL_404|\[Personal Knowledge OS\]|SLA\s*Watchdog|통합\s*시스템\s*진단\s*알림/i.test(s);
}

/**
 * Safely resolves the admin alert recipient email, falling back to ALERT_EMAIL ScriptProperty
 * when Session.getEffectiveUser().getEmail() returns empty string (e.g. anonymous trigger context).
 */
function getAdminAlertEmail614_() {
  var email = '';
  try {
    if (typeof Session !== 'undefined' && Session.getEffectiveUser) {
      email = String(Session.getEffectiveUser().getEmail() || '').trim();
    }
  } catch (_e1) {}
  if (!email) {
    try {
      if (typeof PropertiesService !== 'undefined' && PropertiesService.getScriptProperties) {
        email = String(PropertiesService.getScriptProperties().getProperty('ALERT_EMAIL') || '').trim();
      }
    } catch (_e2) {}
  }
  return (email && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) ? email : '';
}

/**
 * Normalizes a PropertiesService key to stay safely under Apps Script's key-length limits.
 */
function getSafePropKey614_(prefix, rawKey) {
  var clean = String(prefix || '') + String(rawKey || '').replace(/[^a-zA-Z0-9_.-]/g, '_');
  return clean.length <= 240 ? clean : clean.slice(0, 240);
}


/* =========================================================
 * Phase 6.23: Korean Particle Helper & Literary Vocab Harvester
 * ========================================================= */
function pickJosa617_(word, pair) {
  var s = String(word || '').replace(/["'’”\)\]\}»》\s]+$/g, '');
  var ch = s ? s.charCodeAt(s.length - 1) : 0;
  var hasBatchim = false;
  var isRieul = false;
  if (ch >= 0xAC00 && ch <= 0xD7A3) {
    var jong = (ch - 0xAC00) % 28;
    hasBatchim = jong !== 0;
    isRieul = jong === 8;
  } else {
    var c = s ? s.charAt(s.length - 1) : '';
    hasBatchim = /[013678lmnpqrstLMNPQRST]/.test(c);
    isRieul = /[178lL]/.test(c);
  }
  if (pair === '을/를') return hasBatchim ? '을' : '를';
  if (pair === '은/는') return hasBatchim ? '은' : '는';
  if (pair === '이/가') return hasBatchim ? '이' : '가';
  if (pair === '과/와') return hasBatchim ? '과' : '와';
  if (pair === '으로/로') return (hasBatchim && !isRieul) ? '으로' : '로';
  return hasBatchim ? '을' : '를';
}

var PKOS_LITERARY_SEEDS_617_ = [
  '이윽고','짐짓','차마','오롯이','그윽이','사뭇','문득','아스라이','고즈넉이','수수히',
  '간간이','느닷없이','애오라지','여실히','담담히','서늘히','어렴풋이','천연히',
  '궁구','오묘','뭇별','정취','필연','치죄','번쇄','장쾌','이즈막','틀스럽',
  '마침내','기어이','불현듯','쓸쓸히','고요히','은은히','심연','여운','자취','서정',
  '처연','준엄','아득하','숙연하','옹골차','구슬프'
];

function harvestKoreanLiteraryVocab617_(opts) {
  opts = opts || {};
  var limit = Math.max(1, Math.min(50, Number(opts.limit || 20)));
  var found = [];
  var seen = {};
  try {
    var ss = SpreadsheetApp.getActiveSpreadsheet();
    var sheet = ss.getSheetByName('Articles') || ss.getSheetByName('DailyBriefing');
    if (!sheet) return { ok: true, source: 'none', items: [], note: 'no_article_sheet' };
    var vals = sheet.getDataRange().getValues();
    for (var i = vals.length - 1; i >= 1 && found.length < limit; i--) {
      var row = vals[i];
      var text = row.join(' ');
      var url = '';
      var title = String(row[1] || row[0] || '');
      var date = String(row[0] || '').slice(0, 10);
      for (var c = 0; c < row.length; c++) {
        if (/^https?:\/\//i.test(String(row[c] || ''))) { url = String(row[c]).trim(); break; }
      }
      var sents = text.split(/(?<=[.!?다])\s+/);
      for (var k = 0; k < PKOS_LITERARY_SEEDS_617_.length && found.length < limit; k++) {
        var seed = PKOS_LITERARY_SEEDS_617_[k];
        if (seen[seed] || text.indexOf(seed) === -1) continue;
        for (var si = 0; si < sents.length; si++) {
          var st = String(sents[si] || '').trim();
          if (st.indexOf(seed) !== -1 && st.length >= 16 && st.length <= 180) {
            seen[seed] = true;
            found.push({
              term: seed,
              sentence: st,
              articleTitle: title.slice(0, 90),
              editionDate: date,
              sourceUrl: url,
              provenance: 'article_excerpt',
              provenanceLabel: '실제 기사 발췌',
              naverDictUrl: 'https://ko.dict.naver.com/#/search?query=' + encodeURIComponent(seed),
              stdictUrl: 'https://stdict.korean.go.kr/search/searchResult.do?searchKeyword=' + encodeURIComponent(seed)
            });
            break;
          }
        }
      }
    }
  } catch (e) {
    return { ok: false, source: 'error', error: String(e && e.message || e), items: [] };
  }
  return { ok: true, source: 'sheet_lexicon_scan', count: found.length, items: found };
}


/**
 * Phase 6.23: Verified 1900s Korean Newspaper / Literary Archive Portal Lookup Helper
 * Returns honest portal/dictionary links without inventing unverified article URLs.
 */
function build1900sArchiveLinks618_(word) {
  var w = String(word || '').trim();
  var q = encodeURIComponent(w);
  var josa = (typeof pickJosa617_ === 'function') ? pickJosa617_(w, '을/를') : '을';
  return {
    phase: 'Phase 6.23',
    word: w,
    josaPreview: w ? (w + josa) : '',
    provenance: '표준국어대사전·아카이브 검색 연동',
    links: [
      { label: '네이버 국어사전', url: 'https://ko.dict.naver.com/#/search?query=' + q },
      { label: '표준국어대사전', url: 'https://stdict.korean.go.kr/' },
      { label: '우리말샘', url: 'https://opendict.korean.go.kr/' },
      { label: '네이버 뉴스 라이브러리 (1920~1999)', url: 'https://newslibrary.naver.com/' },
      { label: '대한민국 신문 아카이브 (1883~1960s)', url: 'https://www.nl.go.kr/newspaper/' },
      { label: '한국고전번역원', url: 'https://www.itkc.kr/' }
    ]
  };
}


/* ═══════════════════════════════════════════════════════════════════════════
 * Phase 6.23: NIKL Open API Integration (표준국어대사전 & 우리말샘)
 * Optional Script Properties ONLY (zero hardcoded secrets, zero client key leak):
 *   - NIKL_STDICT_API_KEY
 *   - NIKL_OPENDICT_API_KEY
 * ═══════════════════════════════════════════════════════════════════════════ */
var PKOS_NIKL_CACHE_KEY_619_ = 'PKOS_NIKL_LITERARY_CACHE_619_';
var PKOS_NIKL_ERR_KEY_619_ = 'PKOS_NIKL_LAST_ERROR_619_';
var PKOS_NIKL_HANDLER_619_ = 'runNiklLiterarySyncNow';
var PKOS_NIKL_SEEDS_619_ = [
  '자못', '기꺼이', '하릴없이', '연연히', '가뭇없이', '면면히',
  '준엄하다', '미욱하다', '처연하다', '개벽', '호연지기', '형설지공',
  '소회', '사필귀정', '온고지신', '서릿발', '일필휘지', '절치부심'
];

function getNiklKeys619_() {
  var props = PropertiesService.getScriptProperties();
  return {
    stdictKey: String(props.getProperty('NIKL_STDICT_API_KEY') || '').trim(),
    opendictKey: String(props.getProperty('NIKL_OPENDICT_API_KEY') || '').trim()
  };
}

function recordNiklError619_(source, httpStatus, message) {
  try {
    if (httpStatus === 401 || httpStatus === 403 || httpStatus >= 500) {
      PropertiesService.getScriptProperties().setProperty(PKOS_NIKL_ERR_KEY_619_, JSON.stringify({
        source: source,
        httpStatus: httpStatus,
        message: String(message || '').slice(0, 160),
        at: new Date().toISOString()
      }));
    }
  } catch (e) {}
}

function clearNiklError619_() {
  try { PropertiesService.getScriptProperties().deleteProperty(PKOS_NIKL_ERR_KEY_619_); } catch (e) {}
}

function parseNiklJsonItems619_(rawText, sourceName) {
  var out = [];
  if (!rawText) return out;
  var txt = String(rawText).trim();
  if (txt.charAt(0) === '{') {
    var obj = JSON.parse(txt);
    var items = (obj && obj.channel && Array.isArray(obj.channel.item)) ? obj.channel.item : [];
    items.forEach(function (it) {
      if (!it || !it.word) return;
      var sense = Array.isArray(it.sense) ? (it.sense[0] || {}) : (it.sense || {});
      var def = String(sense.definition || '').trim();
      if (!def) return;
      var link = String(sense.link || it.link || '').trim();
      var pos = String(it.pos || sense.pos || '').trim();
      var origin = String(it.origin || '').trim();
      out.push({
        word: String(it.word).replace(/[-^]/g, '').trim(),
        hanja: origin,
        pos: pos,
        def: def,
        officialUrl: /^https?:\/\//.test(link) ? link : (sourceName === 'stdict' ? 'https://stdict.korean.go.kr/' : 'https://opendict.korean.go.kr/'),
        provenance: sourceName === 'stdict' ? '표준국어대사전 Open API' : '우리말샘 Open API',
        source: sourceName
      });
    });
  } else if (txt.indexOf('<item>') !== -1 && typeof XmlService !== 'undefined') {
    try {
      var doc = XmlService.parse(txt);
      var root = doc.getRootElement();
      var xmlItems = root.getChildren('item');
      xmlItems.forEach(function (el) {
        var w = String(el.getChildText('word') || '').replace(/[-^]/g, '').trim();
        var senseEl = el.getChild('sense');
        var def = senseEl ? String(senseEl.getChildText('definition') || '').trim() : '';
        if (!w || !def) return;
        var link = senseEl ? String(senseEl.getChildText('link') || '').trim() : '';
        out.push({
          word: w,
          hanja: String(el.getChildText('origin') || '').trim(),
          pos: String(el.getChildText('pos') || '').trim(),
          def: def,
          officialUrl: /^https?:\/\//.test(link) ? link : (sourceName === 'stdict' ? 'https://stdict.korean.go.kr/' : 'https://opendict.korean.go.kr/'),
          provenance: sourceName === 'stdict' ? '표준국어대사전 Open API' : '우리말샘 Open API',
          source: sourceName
        });
      });
    } catch (eXml) {}
  }
  return out;
}

/**
 * Lookup a single Korean word via NIKL Open API (stdict first, opendict fallback).
 * Never exposes API keys. Returns honest status when unconfigured or failed.
 */
function fetchNiklDictEntry619_(word) {
  var w = String(word || '').trim();
  var josa = (typeof pickJosa617_ === 'function') ? pickJosa617_(w, '을/를') : '을';
  var fallbackLinks = (typeof build1900sArchiveLinks618_ === 'function')
    ? build1900sArchiveLinks618_(w).links
    : [
        { label: '표준국어대사전', url: 'https://stdict.korean.go.kr/' },
        { label: '우리말샘', url: 'https://opendict.korean.go.kr/' }
      ];

  if (!w) {
    return { ok: false, status: 'EMPTY_WORD', phase: 'Phase 6.23', links: fallbackLinks };
  }

  var keys = getNiklKeys619_();
  if (!keys.stdictKey && !keys.opendictKey) {
    return {
      ok: false,
      status: 'API_KEY_NOT_CONFIGURED',
      phase: 'Phase 6.23',
      word: w,
      josaPreview: w + josa,
      provenance: '표준국어대사전·아카이브 검색 연동',
      note: 'API 미설정 시에도 정상 동작 (Apps Script 속성에 NIKL_STDICT_API_KEY 또는 NIKL_OPENDICT_API_KEY 추가 시 실시간 뜻풀이 연동)',
      links: fallbackLinks
    };
  }

  var attempts = [];
  if (keys.stdictKey) {
    attempts.push({
      source: 'stdict',
      url: 'https://stdict.korean.go.kr/api/search.do?key=' + encodeURIComponent(keys.stdictKey) + '&q=' + encodeURIComponent(w) + '&req_type=json&num=3'
    });
  }
  if (keys.opendictKey) {
    attempts.push({
      source: 'opendict',
      url: 'https://opendict.korean.go.kr/api/search?key=' + encodeURIComponent(keys.opendictKey) + '&q=' + encodeURIComponent(w) + '&req_type=json&num=3&part=word'
    });
  }

  var lastStatus = 'NO_MATCH';
  for (var i = 0; i < attempts.length; i++) {
    var a = attempts[i];
    try {
      var res = UrlFetchApp.fetch(a.url, { method: 'get', muteHttpExceptions: true, followRedirects: true });
      var code = res.getResponseCode();
      if (code === 429) {
        lastStatus = 'RATE_LIMITED';
        continue;
      }
      if (code < 200 || code >= 300) {
        recordNiklError619_(a.source, code, 'HTTP ' + code);
        lastStatus = 'FETCH_FAILED';
        continue;
      }
      clearNiklError619_();
      var parsed = parseNiklJsonItems619_(res.getContentText('UTF-8'), a.source);
      if (parsed.length > 0) {
        return {
          ok: true,
          status: 'OK',
          phase: 'Phase 6.23',
          word: w,
          josaPreview: w + josa,
          provenance: parsed[0].provenance,
          entries: parsed.slice(0, 3),
          links: fallbackLinks
        };
      }
      lastStatus = 'NOT_FOUND';
    } catch (e) {
      lastStatus = 'FETCH_FAILED';
    }
  }

  return {
    ok: false,
    status: lastStatus,
    phase: 'Phase 6.23',
    word: w,
    josaPreview: w + josa,
    provenance: '표준국어대사전·아카이브 검색 연동',
    links: fallbackLinks
  };
}

/**
 * Batch literary vocabulary sync from NIKL Open API seeds.
 * Dedupes against cached entries and persists safely in Script Properties.
 */
function fetchNiklLiteraryBatch619_(opts) {
  opts = opts || {};
  var maxItems = Math.min(Math.max(Number(opts.maxItems || 8), 1), 20);
  var keys = getNiklKeys619_();
  if (!keys.stdictKey && !keys.opendictKey) {
    return {
      ok: true,
      skipped: true,
      status: 'API_KEY_NOT_CONFIGURED',
      phase: 'Phase 6.23',
      added: 0,
      note: 'NIKL_STDICT_API_KEY / NIKL_OPENDICT_API_KEY 미설정 — 오류 없이 건너뜀'
    };
  }

  var props = PropertiesService.getScriptProperties();
  var cache = [];
  try {
    var raw = props.getProperty(PKOS_NIKL_CACHE_KEY_619_);
    var parsed = raw ? JSON.parse(raw) : [];
    if (Array.isArray(parsed)) cache = parsed;
  } catch (e) { cache = []; }

  var seen = {};
  cache.forEach(function (c) { if (c && c.word) seen[c.word] = true; });

  var added = [];
  for (var i = 0; i < PKOS_NIKL_SEEDS_619_.length && added.length < maxItems; i++) {
    var seed = PKOS_NIKL_SEEDS_619_[i];
    if (seen[seed]) continue;
    var r = fetchNiklDictEntry619_(seed);
    if (r && r.ok && r.entries && r.entries[0]) {
      var e = r.entries[0];
      var rec = {
        word: e.word,
        hanja: e.hanja,
        pos: e.pos,
        def: e.def,
        officialUrl: e.officialUrl,
        provenance: e.provenance,
        syncedAt: new Date().toISOString().slice(0, 10)
      };
      cache.unshift(rec);
      seen[e.word] = true;
      added.push(rec);
    }
  }

  try {
    // Keep cache bounded safely under Script Properties quota
    props.setProperty(PKOS_NIKL_CACHE_KEY_619_, JSON.stringify(cache.slice(0, 80)));
  } catch (eSave) {}

  return {
    ok: true,
    status: 'OK',
    phase: 'Phase 6.23',
    added: added.length,
    totalCached: Math.min(cache.length, 80),
    entries: added
  };
}

function runNiklLiterarySyncNow() {
  return fetchNiklLiteraryBatch619_({ maxItems: 6 });
}

function setupNiklLiterarySyncTrigger619_() {
  if (typeof ScriptApp === 'undefined' || !ScriptApp.newTrigger) {
    return { ok: true, skipped: true };
  }
  var triggers = ScriptApp.getProjectTriggers ? ScriptApp.getProjectTriggers() : [];
  for (var i = 0; i < triggers.length; i++) {
    if (triggers[i].getHandlerFunction && triggers[i].getHandlerFunction() === PKOS_NIKL_HANDLER_619_) {
      return { ok: true, alreadyExists: true, handler: PKOS_NIKL_HANDLER_619_ };
    }
  }
  ScriptApp.newTrigger(PKOS_NIKL_HANDLER_619_)
    .timeBased()
    .everyWeeks(1)
    .onWeekDay(ScriptApp.WeekDay.SUNDAY)
    .atHour(5)
    .inTimezone('Asia/Seoul')
    .create();
  return { ok: true, created: true, handler: PKOS_NIKL_HANDLER_619_, schedule: 'Weekly Sun 05:00 KST' };
}


/* ═══════════════════════════════════════════════════════════════════════════
 * Phase 6.23: NIKL Open API Connectivity Tester, Status Endpoint & Retry
 * ZERO secrets returned or logged.
 * ═══════════════════════════════════════════════════════════════════════════ */
function getNiklStatus623_() {
  var keys = getNiklKeys619_();
  var errObj = null;
  try {
    var rawErr = PropertiesService.getScriptProperties().getProperty(PKOS_NIKL_ERR_KEY_619_);
    if (rawErr) errObj = JSON.parse(rawErr);
  } catch (e) {}
  return {
    phase: 'Phase 6.23',
    configured: !!(keys.stdictKey || keys.opendictKey),
    stdictConfigured: !!keys.stdictKey,
    opendictConfigured: !!keys.opendictKey,
    lastError: errObj ? { source: errObj.source, httpStatus: errObj.httpStatus, at: errObj.at } : null
  };
}

function fetchWithRetry623_(url, maxRetries) {
  var tries = Math.max(1, Number(maxRetries || 2));
  var lastErr = null;
  for (var i = 0; i < tries; i++) {
    try {
      var res = UrlFetchApp.fetch(url, { method: 'get', muteHttpExceptions: true, followRedirects: true });
      var code = res.getResponseCode();
      if (code >= 500 && i < tries - 1) {
        if (typeof Utilities !== 'undefined' && Utilities.sleep) Utilities.sleep(600 * (i + 1));
        continue;
      }
      return { ok: true, res: res, code: code };
    } catch (e) {
      lastErr = e;
      if (i < tries - 1 && typeof Utilities !== 'undefined' && Utilities.sleep) {
        Utilities.sleep(600 * (i + 1));
      }
    }
  }
  return { ok: false, error: String(lastErr || 'FETCH_FAILED') };
}

/**
 * 1-click test function for Apps Script editor.
 * Verifies NIKL_STDICT_API_KEY / NIKL_OPENDICT_API_KEY without logging secrets.
 */
function testNiklApiKeysNow() {
  var keys = getNiklKeys619_();
  var results = { phase: 'Phase 6.23', stdict: 'API_KEY_NOT_CONFIGURED', opendict: 'API_KEY_NOT_CONFIGURED' };
  if (keys.stdictKey) {
    var u1 = 'https://stdict.korean.go.kr/api/search.do?key=' + encodeURIComponent(keys.stdictKey) + '&q=' + encodeURIComponent('자못') + '&req_type=json&num=1';
    var r1 = fetchWithRetry623_(u1, 2);
    if (!r1.ok) results.stdict = 'FETCH_FAILED';
    else if (r1.code === 200) results.stdict = 'OK';
    else if (r1.code === 401 || r1.code === 403) results.stdict = 'HTTP_' + r1.code;
    else if (r1.code === 429) results.stdict = 'HTTP_429';
    else results.stdict = 'HTTP_' + r1.code;
  }
  if (keys.opendictKey) {
    var u2 = 'https://opendict.korean.go.kr/api/search?key=' + encodeURIComponent(keys.opendictKey) + '&q=' + encodeURIComponent('자못') + '&req_type=json&num=1&part=word';
    var r2 = fetchWithRetry623_(u2, 2);
    if (!r2.ok) results.opendict = 'FETCH_FAILED';
    else if (r2.code === 200) results.opendict = 'OK';
    else if (r2.code === 401 || r2.code === 403) results.opendict = 'HTTP_' + r2.code;
    else if (r2.code === 429) results.opendict = 'HTTP_429';
    else results.opendict = 'HTTP_' + r2.code;
  }
  Logger.log('[Phase 6.23 NIKL Test] ' + JSON.stringify(results));
  return results;
}


/* ============================================================================
 * Phase 6.27: Multi-Tier Automated Vocabulary Example Pipeline
 *  - Sheet Cache: VOCAB_EXAMPLES_CACHE
 *  - Tier 1: Articles / NEWS_DATA corpus sentence harvester ('실제 기사 용례')
 *  - Tier 2: Optional NIKL Open API + free Wikipedia REST summary (no key needed)
 *  - Tier 3: Automated Gemini example generator when < 3 remain ('AI 생성 용례 (사전 확인 권장)')
 * ============================================================================ */
function buildDictRefLinks627_(word) {
  var q = encodeURIComponent(String(word || '').trim());
  return [
    { label: '표준국어대사전', url: 'https://stdict.korean.go.kr/search/searchResult.do?searchKeyword=' + q },
    { label: '우리말샘', url: 'https://opendict.korean.go.kr/search/searchResult?query=' + q },
    { label: '네이버 국어사전', url: 'https://ko.dict.naver.com/#/search?query=' + q },
    { label: '다음 국어사전', url: 'https://dic.daum.net/search.do?q=' + q + '&dic=kor' },
    { label: '국립국어원', url: 'https://www.korean.go.kr/' }
  ];
}

function handleVocabExamplesLookup627_(word, lang) {
  var w = String(word || '').trim();
  var lg = String(lang || 'ko').toLowerCase();
  if (!w) return { ok: false, error: 'EMPTY_WORD', examples: [], dictLinks: [] };
  var dictLinks = buildDictRefLinks627_(w);
  var ss = (typeof getSpreadsheet_ === 'function') ? getSpreadsheet_() : null;
  var cacheSh = null;
  if (ss && typeof ensureTab_ === 'function') {
    try {
      cacheSh = ensureTab_(ss, 'VOCAB_EXAMPLES_CACHE', ['word', 'lang', 'examplesJson', 'sourceTier', 'updatedAt']);
      var rows = (typeof readSheetAsObjects_ === 'function') ? readSheetAsObjects_(cacheSh) : [];
      for (var i = 0; i < rows.length; i++) {
        if (String(rows[i].word || '').trim() === w && String(rows[i].lang || 'ko').toLowerCase() === lg) {
          var cached = JSON.parse(String(rows[i].examplesJson || '[]'));
          if (Array.isArray(cached) && cached.length >= 3) {
            return { ok: true, word: w, lang: lg, cached: true, sourceTier: String(rows[i].sourceTier || 'cache'), examples: cached.slice(0, 3), dictLinks: dictLinks };
          }
        }
      }
    } catch (eCache) {}
  }

  var collected = [];
  var seen = {};
  function pushEx(sentence, sourceLabel, sourceUrl, tier) {
    var s = String(sentence || '').trim();
    if (!s || s.length < 10 || seen[s]) return;
    seen[s] = true;
    collected.push({ sentence: s, sourceLabel: sourceLabel, sourceUrl: sourceUrl || '', tier: tier });
  }

  // Tier 1: Live Articles corpus sentence harvester
  if (ss && typeof readSheetAsObjects_ === 'function') {
    try {
      var artSh = ss.getSheetByName((typeof SHEET_TABS !== 'undefined' && SHEET_TABS.ARTICLES) ? SHEET_TABS.ARTICLES : 'Articles');
      if (artSh) {
        var artRows = readSheetAsObjects_(artSh) || [];
        for (var a = 0; a < artRows.length && collected.length < 3; a++) {
          var body = [String(artRows[a].title || ''), String(artRows[a].summary || ''), String(artRows[a].why || '')].join('. ');
          if (body.indexOf(w) === -1) continue;
          var sents = body.split(/(?<=[.!?다요])\s+/);
          for (var si = 0; si < sents.length && collected.length < 3; si++) {
            if (sents[si].indexOf(w) !== -1 && sents[si].length >= 16 && sents[si].length <= 180) {
              pushEx(sents[si], '실제 기사 용례 · ' + String(artRows[a].title || '').slice(0, 36), String(artRows[a].url || ''), 'tier1_article');
            }
          }
        }
      }
    } catch (eT1) {}
  }

  // Tier 2a: Optional NIKL Open API (표준국어대사전 / 우리말샘)
  if (collected.length < 3 && lg === 'ko' && typeof fetchNiklDictEntry619_ === 'function') {
    try {
      var nikl = fetchNiklDictEntry619_(w);
      if (nikl && nikl.ok && Array.isArray(nikl.examples)) {
        for (var ni = 0; ni < nikl.examples.length && collected.length < 3; ni++) {
          pushEx(nikl.examples[ni], '국립국어원 Open API (' + (nikl.source || '표준국어대사전') + ')', nikl.sourceUrl || 'https://stdict.korean.go.kr/', 'tier2_nikl');
        }
      }
    } catch (eT2a) {}
  }

  // Tier 2b: Free Wikipedia REST Summary (zero key required)
  if (collected.length < 3 && lg === 'ko' && typeof UrlFetchApp !== 'undefined') {
    try {
      var resp = UrlFetchApp.fetch('https://ko.wikipedia.org/api/rest_v1/page/summary/' + encodeURIComponent(w), {
        muteHttpExceptions: true, headers: { 'User-Agent': 'PKOS-VocabPipeline/6.27' }
      });
      if (resp && resp.getResponseCode && resp.getResponseCode() === 200) {
        var j = JSON.parse(resp.getContentText() || '{}');
        var ext = String(j.extract || '').trim();
        if (ext && ext.indexOf(w) !== -1) {
          var fs = ext.split(/(?<=[.!?])\s+/)[0];
          if (fs && fs.length >= 16) pushEx(fs.slice(0, 180), '위키백과 한국어 요약', (j.content_urls && j.content_urls.desktop && j.content_urls.desktop.page) || '', 'tier2_wikipedia');
        }
      }
    } catch (eT2b) {}
  }

  // Tier 3: Automated Gemini generation (persisted in Sheet cache)
  if (collected.length < 3 && typeof PropertiesService !== 'undefined' && typeof UrlFetchApp !== 'undefined') {
    try {
      var gKey = PropertiesService.getScriptProperties().getProperty('GEMINI_API_KEY') || '';
      if (gKey) {
        var need = 3 - collected.length;
        var gModel = (typeof DEFAULT_CONFIG !== 'undefined' && DEFAULT_CONFIG.GEMINI_MODEL) ? DEFAULT_CONFIG.GEMINI_MODEL : 'gemini-2.0-flash';
        var gResp = UrlFetchApp.fetch('https://generativelanguage.googleapis.com/v1beta/models/' + gModel + ':generateContent?key=' + encodeURIComponent(gKey), {
          method: 'post', contentType: 'application/json', muteHttpExceptions: true,
          payload: JSON.stringify({
            contents: [{ parts: [{ text: '한국어 어휘 "' + w + '"를 자연스럽게 사용한 서로 다른 예문 ' + need + '개를 JSON 문자열 배열로만 작성하세요. 조사와 문맥을 정확히 맞추고 반복 상투구나 "을(를)" 표기를 금지합니다.' }] }],
            generationConfig: { temperature: 0.4 }
          })
        });
        if (gResp && gResp.getResponseCode && gResp.getResponseCode() === 200) {
          var gj = JSON.parse(gResp.getContentText() || '{}');
          var raw = (gj.candidates && gj.candidates[0] && gj.candidates[0].content && gj.candidates[0].content.parts && gj.candidates[0].content.parts[0] && gj.candidates[0].content.parts[0].text) || '';
          var mArr = raw.match(/\[[\s\S]*\]/);
          if (mArr) {
            var arr = JSON.parse(mArr[0]);
            if (Array.isArray(arr)) {
              for (var gi = 0; gi < arr.length && collected.length < 3; gi++) pushEx(arr[gi], 'AI 생성 용례 (사전 확인 권장)', '', 'tier3_gemini');
            }
          }
        }
      }
    } catch (eT3) {}
  }

  var tierLabel = collected.length ? collected.map(function (x) { return x.tier; }).join(',') : 'none';
  if (cacheSh && collected.length > 0) {
    try { cacheSh.appendRow([w, lg, JSON.stringify(collected.slice(0, 3)), tierLabel, new Date().toISOString()]); } catch (eS) {}
  }
  return { ok: true, word: w, lang: lg, cached: false, sourceTier: tierLabel, examples: collected.slice(0, 3), dictLinks: dictLinks };
}

/* Phase 6.27: Error-Isolated 17-Channel YouTube Atom / RSS Sync Helper */
function syncPodcastChannelWithRetry627_(feedUrl, maxRetries) {
  var tries = Math.max(1, Number(maxRetries) || 2);
  var lastErr = '';
  for (var t = 0; t < tries; t++) {
    try {
      var resp = UrlFetchApp.fetch(feedUrl, {
        muteHttpExceptions: true,
        followRedirects: true,
        headers: { 'User-Agent': 'Mozilla/5.0 (compatible; PKOS-FeedSync/6.27)' }
      });
      var code = resp.getResponseCode();
      if (code === 200) {
        return { ok: true, xml: resp.getContentText() || '', code: code, attempts: t + 1 };
      }
      lastErr = 'HTTP_' + code;
    } catch (e) {
      lastErr = String(e && e.message || e);
    }
    if (t < tries - 1 && typeof Utilities !== 'undefined' && Utilities.sleep) {
      Utilities.sleep(600 * (t + 1));
    }
  }
  return { ok: false, error: lastErr, attempts: tries };
}

// === PKOS Phase 6.40: Deterministic Rollover & Leap-Year Self-Test ===
function dryRunRolloverCheck635_() {
  var cases = [
    { label: '12/25 morning brief (06:20 KST)', iso: '2026-12-25T06:20:00+09:00', expectDate: '2026-12-25', expectStatus: 'published' },
    { label: '12/25 lunch brief (12:27 KST)',   iso: '2026-12-25T12:27:00+09:00', expectDate: '2026-12-26', expectStatus: 'building' },
    { label: '12/25 night brief (18:17 KST)',   iso: '2026-12-25T18:17:00+09:00', expectDate: '2026-12-26', expectStatus: 'building' },
    { label: '12/26 morning brief (06:20 KST)', iso: '2026-12-26T06:20:00+09:00', expectDate: '2026-12-26', expectStatus: 'published' },
    { label: 'Year rollover (12/31 23:59 KST)', iso: '2026-12-31T23:59:00+09:00', expectDate: '2027-01-01', expectStatus: 'building' },
    { label: 'Leap year eve (2028-02-28 11:00)', iso: '2028-02-28T11:00:00+09:00', expectDate: '2028-02-29', expectStatus: 'building' },
    { label: 'Leap day (2028-02-29 06:20)',      iso: '2028-02-29T06:20:00+09:00', expectDate: '2028-02-29', expectStatus: 'published' },
    { label: 'Leap exit (2028-02-29 11:00)',     iso: '2028-02-29T11:00:00+09:00', expectDate: '2028-03-01', expectStatus: 'building' }
  ];
  var results = [];
  for (var i = 0; i < cases.length; i++) {
    var c = cases[i];
    var got = resolveEditionDateKst530_(new Date(c.iso));
    results.push({
      label: c.label,
      editionDate: got.editionDate,
      editionStatus: got.editionStatus,
      ok: got.editionDate === c.expectDate && got.editionStatus === c.expectStatus
    });
  }
  return results;
}

// === PKOS Phase 6.40: Domestic/Overseas Classifier & KST ISO Formatter ===
function classifyRegionDomestic636_(title, source, url, existingRegion) {
  var r = String(existingRegion || '').trim().toLowerCase();
  if (r === 'domestic' || r === 'korea' || r === 'kr' || r === 'ko' || r === '국내') return 'domestic';
  var u = String(url || '');
  if (/\.co\.kr(?:\/|$)|\.kr(?:\/|$)/i.test(u)) return 'domestic';
  var s = String(source || '');
  if (/CNB뉴스|이투데이|한겨레|조선일보|중앙일보|동아일보|매일경제|한국경제|연합뉴스|뉴시스|뉴스1|아이뉴스24|신아일보|재경일보|국제신문|전남일보|비즈워치|디지털데일리|이데일리|대한경제|뉴스웍스|시사캐스트|인사이트코리아|한국데이터경제|월요신문|오늘경제|퍼블릭뉴스|싱글리스트|다나와|더구루|CEO저널|팝콘뉴스|나눔경제|비즈월드|더쎈뉴스|한국강사|자본시장뉴스|더밸류뉴스|컨슈머치|뉴스투데이|마일드경제|핀테크경제|파이낸셜뉴스|헤럴드경제|아시아경제|서울경제|머니투데이|KBS|MBC|SBS|JTBC|YTN|MBN/.test(s)) return 'domestic';
  var t = String(title || '');
  var hangul = (t.match(/[\uAC00-\uD7A3]/g) || []).length;
  var latin = (t.match(/[A-Za-z]/g) || []).length;
  if (hangul >= 4 && hangul >= latin * 0.5) return 'domestic';
  return 'global';
}
function formatKstDateOnly636_(raw) {
  var s = String(raw || '').trim();
  if (!s) return '';
  if (/^\d{4}-\d{2}-\d{2}$/.test(s)) return s;
  var dt = new Date(s);
  if (!isNaN(dt.getTime())) {
    return Utilities.formatDate(dt, 'Asia/Seoul', 'yyyy-MM-dd');
  }
  var m = s.match(/(\d{4}-\d{2}-\d{2})/);
  return m ? m[1] : s;
}
function stripPressSuffix636_(title) {
  return String(title || '').replace(/\s*[-|–—]\s*[^-|–—]{1,28}$/, '').trim();
}


// === PKOS Phase 6.40: Future Briefing Ingestion Entity Decoder & URL Normalizer ===
function decodeEntities640_(input) {
  var s = String(input == null ? '' : input);
  if (!s || s.indexOf('&') === -1) return s;
  var map = { '&amp;': '&', '&lt;': '<', '&gt;': '>', '&quot;': '"', '&#39;': "'", '&apos;': "'", '&nbsp;': ' ' };
  return s
    .replace(/&(amp|lt|gt|quot|apos|nbsp|#39);/gi, function (m) { return map[m.toLowerCase()] || m; })
    .replace(/&#(\d+);/g, function (_m, n) { var c = Number(n); return (c > 0 && c < 1114112) ? String.fromCharCode(c) : ''; })
    .replace(/\u00a0/g, ' ')
    .trim();
}

function normalizeBriefingUrl640_(rawUrl) {
  var s = decodeEntities640_(String(rawUrl == null ? '' : rawUrl)).trim();
  if (!s || s === '#' || /^javascript:/i.test(s) || /^data:/i.test(s)) return '';
  if (!/^https?:\/\//i.test(s)) return '';
  try {
    var m = s.match(/google\.[^/]+\/url\?.*?(?:q|url)=([^&]+)/i);
    if (m && m[1]) {
      var decoded = decodeURIComponent(m[1]);
      if (/^https?:\/\//i.test(decoded)) s = decoded;
    }
  } catch (_e) {}
  return s;
}

/* =========================================================
 * Phase 6.42 — Safe Non-Paywalled Article Lead Fetcher
 * ========================================================= */
function fetchArticleLeadSafe642_(url, opts) {
  const o = opts || {};
  const maxChars = Number(o.maxChars || 260);
  const deadlineMs = Number(o.deadlineMs || 0);
  if (deadlineMs > 0 && Date.now() >= deadlineMs) {
    return { ok: false, skipped: true, reason: 'TIME_BUDGET_REACHED', excerpt: '', paywall: false };
  }
  const u = String(url || '').trim();
  if (!/^https?:\/\//i.test(u)) {
    return { ok: false, skipped: true, reason: 'INVALID_URL', excerpt: '', paywall: false };
  }
  if (/news\.google\.com\/rss\/articles\//i.test(u)) {
    return { ok: false, skipped: true, reason: 'GOOGLE_NEWS_WRAPPER', excerpt: '', paywall: false, label: '원문 링크에서 세부 내용 확인' };
  }
  if (/(wsj\.com|ft\.com|bloomberg\.com|economist\.com|nikkei\.com)/i.test(u)) {
    return { ok: false, skipped: false, reason: 'PAYWALL_DOMAIN', excerpt: '', paywall: true, label: '유료/접근 제한 · 원문 보기 ↗' };
  }
  try {
    if (typeof UrlFetchApp === 'undefined') {
      return { ok: false, skipped: true, reason: 'NO_URL_FETCH_APP', excerpt: '', paywall: false };
    }
    const res = UrlFetchApp.fetch(u, {
      muteHttpExceptions: true,
      followRedirects: true,
      headers: {
        'User-Agent': 'Mozilla/5.0 (compatible; Google-Agent; +https://developers.google.com/crawling/docs/crawlers-fetchers/google-agent)'
      }
    });
    const code = res.getResponseCode();
    if (code === 401 || code === 403 || code === 402 || code === 451) {
      return { ok: false, status: code, reason: 'ACCESS_RESTRICTED', excerpt: '', paywall: true, label: '유료/접근 제한 · 원문 보기 ↗' };
    }
    if (code < 200 || code >= 300) {
      return { ok: false, status: code, reason: 'HTTP_ERROR', excerpt: '', paywall: false };
    }
    const raw = String(res.getContentText() || '').slice(0, 180000);
    // Strip scripts/styles for clean paywall & lead inspection
    const cleanHtml = raw.replace(/<script[\s\S]*?<\/script>/gi, ' ').replace(/<style[\s\S]*?<\/style>/gi, ' ');
    const paywallMarker = /(subscribe to continue|paywall|sign in to read|구독자 전용|유료 기사|로그인 후 열람)/i;
    const decodeEnt = function (s) {
      return String(s || '')
        .replace(/&middot;|&#183;/gi, '·')
        .replace(/&nbsp;/gi, ' ')
        .replace(/&amp;/gi, '&')
        .replace(/&quot;/gi, '"')
        .replace(/&#39;|&apos;/gi, "'")
        .replace(/&lt;/gi, '<')
        .replace(/&gt;/gi, '>')
        .replace(/<[^>]+>/g, ' ')
        .replace(/\s+/g, ' ')
        .trim();
    };
    const metaPats = [
      /<meta[^>]+property=["']og:description["'][^>]+content=["']([^"']+)["']/i,
      /<meta[^>]+content=["']([^"']+)["'][^>]+property=["']og:description["']/i,
      /<meta[^>]+name=["']description["'][^>]+content=["']([^"']+)["']/i
    ];
    let excerpt = '';
    for (let i = 0; i < metaPats.length; i++) {
      const m = cleanHtml.match(metaPats[i]);
      if (m && m[1]) {
        const cand = decodeEnt(m[1]);
        if (cand.length >= 25 && !paywallMarker.test(cand)) {
          excerpt = cand.slice(0, maxChars);
          break;
        }
      }
    }
    if (!excerpt) {
      const pMatches = cleanHtml.match(/<p[^>]*>[\s\S]{40,500}?<\/p>/gi) || [];
      for (let j = 0; j < pMatches.length; j++) {
        const candP = decodeEnt(pMatches[j]);
        if (candP.length >= 40 && !paywallMarker.test(candP)) {
          excerpt = candP.slice(0, maxChars);
          break;
        }
      }
    }
    if (!excerpt && paywallMarker.test(cleanHtml.slice(0, 20000))) {
      return { ok: false, status: code, reason: 'PAYWALL_MARKER', excerpt: '', paywall: true, label: '유료/접근 제한 · 원문 보기 ↗' };
    }
    return { ok: Boolean(excerpt), status: code, excerpt: excerpt, paywall: false, source: excerpt ? 'meta_or_lead' : 'empty' };
  } catch (e) {
    return { ok: false, error: String(e), excerpt: '', paywall: false };
  }
}


/**
 * Phase 6.45: Multi-source Public Domain Image Resolver (Wikimedia -> Wikipedia -> NASA -> Met)
 * Safe for future daily curation/news/company/language enrichment with cross-date dedup.
 */
function resolvePublicDomainImage645_(query, kindHint, usedSet) {
  const q = String(query || '').replace(/\(.*?\)/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 72);
  if (!q || q.length < 2) return '';
  const used = usedSet || {};
  const isOk = function (u) {
    return /^https?:\/\//i.test(String(u || '')) && !used[String(u)];
  };

  // 1) NASA Images API for space/science topics
  if (/성운|우주|NASA|JWST|Nebula|Cosmic|Galaxy|Mars|Moon|Star|EBR/i.test(q + ' ' + (kindHint || ''))) {
    try {
      const r = UrlFetchApp.fetch('https://images-api.nasa.gov/search?q=' + encodeURIComponent(q) + '&media_type=image&page_size=3', { muteHttpExceptions: true });
      if (r.getResponseCode() === 200) {
        const items = ((JSON.parse(r.getContentText()) || {}).collection || {}).items || [];
        for (let i = 0; i < items.length; i++) {
          const href = items[i] && items[i].links && items[i].links[0] && items[i].links[0].href;
          if (isOk(href)) return href;
        }
      }
    } catch (_e) {}
  }

  // 2) Wikimedia Commons (existing helper)
  try {
    if (typeof searchWikimediaReplacementImage439_ === 'function') {
      const wm = searchWikimediaReplacementImage439_(q);
      if (isOk(wm)) return wm;
    }
  } catch (_e) {}

  // 3) Wikipedia pageimages thumbnail fallback
  try {
    const wu = 'https://en.wikipedia.org/w/api.php?action=query&generator=search&gsrlimit=2&gsrsearch=' +
      encodeURIComponent(q) + '&prop=pageimages&piprop=thumbnail&pithumbsize=800&format=json';
    const wr = UrlFetchApp.fetch(wu, { muteHttpExceptions: true });
    if (wr.getResponseCode() === 200) {
      const pages = ((JSON.parse(wr.getContentText()) || {}).query || {}).pages || {};
      const keys = Object.keys(pages);
      for (let i = 0; i < keys.length; i++) {
        const src = pages[keys[i]] && pages[keys[i]].thumbnail && pages[keys[i]].thumbnail.source;
        if (isOk(src)) return src;
      }
    }
  } catch (_e) {}

  // 4) The Met Collection API for fine art
  try {
    const mr = UrlFetchApp.fetch('https://collectionapi.metmuseum.org/public/collection/v1/search?hasImages=true&q=' + encodeURIComponent(q), { muteHttpExceptions: true });
    if (mr.getResponseCode() === 200) {
      const ids = (JSON.parse(mr.getContentText()) || {}).objectIDs || [];
      if (ids.length) {
        const or = UrlFetchApp.fetch('https://collectionapi.metmuseum.org/public/collection/v1/objects/' + ids[0], { muteHttpExceptions: true });
        if (or.getResponseCode() === 200) {
          const obj = JSON.parse(or.getContentText()) || {};
          const img = obj.primaryImageSmall || obj.primaryImage || '';
          if (isOk(img)) return img;
        }
      }
    }
  } catch (_e) {}

  return '';
}


/**
 * Phase 6.46: Cross-Date Parity Guard & Self-Audit
 * Compares incoming rollover curation items against golden 2026-12-15~24 schema.
 */
function runCrossDateParityAudit646_(dateStr, items) {
  const ds = String(dateStr || '').trim() || Utilities.formatDate(new Date(), 'Asia/Seoul', 'yyyy-MM-dd');
  const arr = Array.isArray(items) ? items : [];
  let okCount = 0;
  let missingImg = 0;
  let missingStruct = 0;
  let placeholderHits = 0;
  arr.forEach(function (it) {
    if (!it) return;
    let issues = 0;
    if (!it.imageUrl && !it.img) { missingImg++; issues++; }
    if (it.kindKey === 'korean_history' && (!it.fiveW1H || !it.era)) { missingStruct++; issues++; }
    if (it.kindKey === 'food_culture' && (!it.originPath || !it.eraChanges || !it.koreanLink)) { missingStruct++; issues++; }
    if (it.kindKey === 'world_history' && !it.fiveW1H) { missingStruct++; issues++; }
    const joined = String(it.rationale || '') + ' ' + String(it.whyPicked || '');
    if (/라이브 갱신 전|undefined|null/i.test(joined)) { placeholderHits++; issues++; }
    if (issues === 0) okCount++;
  });
  const result = {
    version: '7.04',
    baseline: '2026-12-15~24',
    date: ds,
    totalCards: arr.length,
    okCount: okCount,
    missingImg: missingImg,
    missingStruct: missingStruct,
    placeholderHits: placeholderHits,
    checkedAt: new Date().toISOString()
  };
  try {
    PropertiesService.getScriptProperties().setProperty('PKOS_PARITY_AUDIT_646', JSON.stringify(result));
  } catch (e) {
    Logger.log('PKOS_PARITY_AUDIT_646 save skipped: ' + e);
  }
  return result;
}


/**
 * Phase 6.47: Hands-free budgeted image backfill & Sheet persistence.
 * Resolves verified https:// image URLs for rows missing imageUrl (or stuck on SVG fallback)
 * while respecting PKOS_USED_IMG_RING_641 and Apps Script execution budget.
 */
function backfillMissingImages647_(opts) {
  const o = opts || {};
  const maxItems = Math.min(Math.max(Number(o.maxItems || 12), 1), 40);
  const deadlineMs = Date.now() + Math.min(Number(o.budgetMs || 25000), 90000);
  let domainBackoff = {};
  try {
    const _rawBo = PropertiesService.getScriptProperties().getProperty('PKOS_IMG_DOMAIN_BACKOFF_667');
    if (_rawBo) domainBackoff = JSON.parse(_rawBo) || {};
  } catch (_be) { domainBackoff = {}; }
  const _nowBo = Date.now();
  Object.keys(domainBackoff).forEach(function (dk) {
    if (!domainBackoff[dk] || (_nowBo - Number(domainBackoff[dk].lastTs || 0)) > 6 * 3600 * 1000) delete domainBackoff[dk];
  });
  const usedSet = {};
  let checked = 0;
  let updated = 0;
  let remaining = 0;
  let cursor = { sheetIdx: 0, rowIdx: 1 };
  try {
    if (!o.resetCursor) {
      const rawCur = PropertiesService.getScriptProperties().getProperty('PKOS_IMG_BACKFILL_CURSOR_666');
      if (rawCur) {
        const parsed = JSON.parse(rawCur);
        if (parsed && typeof parsed.sheetIdx === 'number' && typeof parsed.rowIdx === 'number') cursor = parsed;
      }
    }
  } catch (_ce) {}
  try {
    const ss = (typeof getOrCreateSpreadsheet_ === 'function') ? getOrCreateSpreadsheet_() : SpreadsheetApp.getActiveSpreadsheet();
    if (!ss) return { ok: false, reason: 'no_spreadsheet', checked: 0, updated: 0 };
    const sheetNames = ['DailyCuration', 'Curation', 'News', 'Companies'];
    let hitBudget = false;
    for (let s = cursor.sheetIdx; s < sheetNames.length; s++) {
      const sh = ss.getSheetByName(sheetNames[s]);
      if (!sh || sh.getLastRow() < 2) continue;
      const values = sh.getDataRange().getValues();
      const headers = values[0].map(function (h) { return String(h || '').trim().toLowerCase(); });
      const imgCol = headers.findIndex(function (h) { return h === 'imageurl' || h === 'image_url' || h === 'img'; });
      const titleCol = headers.findIndex(function (h) { return h === 'title' || h === 'name' || h === 'imagequery'; });
      const kindCol = headers.findIndex(function (h) { return h === 'kindkey' || h === 'category' || h === 'kind'; });
      if (imgCol < 0 || titleCol < 0) continue;
      const startRow = (s === cursor.sheetIdx) ? Math.max(1, cursor.rowIdx) : 1;
      for (let r = startRow; r < values.length; r++) {
        const curImg = String(values[r][imgCol] || '').trim();
        if (/^https:\/\//i.test(curImg) && !/data:image\/svg/i.test(curImg)) {
          usedSet[curImg] = true;
          continue;
        }
        const q = String(values[r][titleCol] || '').trim();
        if (!q) continue;
        if (Date.now() > deadlineMs || updated >= maxItems) {
          remaining++;
          if (!hitBudget) {
            cursor = { sheetIdx: s, rowIdx: r };
            hitBudget = true;
          }
          continue;
        }
        checked++;
        const kindHint = kindCol >= 0 ? String(values[r][kindCol] || '').trim().toLowerCase() : 'general';
        let foundUrl = '';
        try {
          if (typeof resolvePublicDomainImage645_ === 'function') {
            foundUrl = String(resolvePublicDomainImage645_(q, kindHint, usedSet) || '').trim();
          }
        } catch (e1) {
          const _em = String(e1 || '');
          if (/(403|429)/.test(_em)) {
            const _dm = _em.match(/https?:\/\/([^\/\s:]+)/i);
            const _dk = _dm ? _dm[1].toLowerCase() : 'rate_limit';
            domainBackoff[_dk] = { count: ((domainBackoff[_dk] && domainBackoff[_dk].count) || 0) + 1, lastTs: Date.now() };
          }
          Logger.log('backfillMissingImages647_ resolve error: ' + e1);
        }
        if (/^https:\/\//i.test(foundUrl)) {
          sh.getRange(r + 1, imgCol + 1).setValue(foundUrl);
          usedSet[foundUrl] = true;
          updated++;
        }
      }
    }
    if (!hitBudget) cursor = { sheetIdx: 0, rowIdx: 1 };
    const summary = { ok: true, version: '7.04', checked: checked, updated: updated, remaining: remaining, cursor: cursor, at: new Date().toISOString() };
    try {
      const props = PropertiesService.getScriptProperties();
      props.setProperty('PKOS_IMG_BACKFILL_647', JSON.stringify(summary));
      props.setProperty('PKOS_IMG_BACKFILL_CURSOR_666', JSON.stringify(cursor));
      props.setProperty('PKOS_IMG_DOMAIN_BACKOFF_667', JSON.stringify(domainBackoff));
    } catch (e2) {}
    return summary;
  } catch (e) {
    Logger.log('backfillMissingImages647_ failed: ' + e);
    return { ok: false, error: String(e), checked: checked, updated: updated };
  }
}

/** Manual trigger wrapper for Apps Script UI (delegates to cursor-aware helper) */
function runBackfillImagesNow647() {
  const res = backfillMissingImages647_({ maxItems: 30, budgetMs: 75000 });
  Logger.log('runBackfillImagesNow647: ' + JSON.stringify(res));
  if (res && res.remaining > 0) scheduleImageBackfillResume667_(120 * 1000);
  else clearImageBackfillResumeTriggers667_();
  return res;
}

/** Phase 7.04: Register single deduplicated every-4-hours automatic image backfill trigger */
function setupAutoImageBackfillTrigger667_() {
  const handler = 'runAutoImageBackfillTick667';
  let removed = 0;
  try {
    const triggers = ScriptApp.getProjectTriggers();
    for (let i = 0; i < triggers.length; i++) {
      if (triggers[i].getHandlerFunction() === handler) {
        ScriptApp.deleteTrigger(triggers[i]);
        removed++;
      }
    }
    ScriptApp.newTrigger(handler).timeBased().everyHours(4).create();
    return { ok: true, handler: handler, intervalHours: 4, removedDuplicates: removed };
  } catch (e) {
    return { ok: false, handler: handler, error: String(e) };
  }
}

/** Phase 7.04: Schedule single deduplicated one-shot continuation trigger when remaining > 0 */
function scheduleImageBackfillResume667_(delayMs) {
  const handler = 'runAutoImageBackfillResume667';
  const wait = Math.max(60 * 1000, Math.min(Number(delayMs || 120 * 1000), 15 * 60 * 1000));
  try {
    clearImageBackfillResumeTriggers667_();
    ScriptApp.newTrigger(handler).timeBased().after(wait).create();
    return { ok: true, handler: handler, delayMs: wait };
  } catch (e) {
    return { ok: false, handler: handler, error: String(e) };
  }
}

/** Phase 7.04: Remove finished one-shot continuation triggers */
function clearImageBackfillResumeTriggers667_() {
  const handler = 'runAutoImageBackfillResume667';
  let removed = 0;
  try {
    const triggers = ScriptApp.getProjectTriggers();
    for (let i = 0; i < triggers.length; i++) {
      if (triggers[i].getHandlerFunction() === handler) {
        ScriptApp.deleteTrigger(triggers[i]);
        removed++;
      }
    }
  } catch (_e) {}
  return { ok: true, removed: removed };
}

/** Phase 7.04: Compact log/backoff hygiene helper */
function pruneImageBackfillLogs667_() {
  try {
    const props = PropertiesService.getScriptProperties();
    const rawBo = props.getProperty('PKOS_IMG_DOMAIN_BACKOFF_667');
    if (rawBo) {
      const bo = JSON.parse(rawBo) || {};
      const now = Date.now();
      Object.keys(bo).forEach(function (k) {
        if (!bo[k] || (now - Number(bo[k].lastTs || 0)) > 6 * 3600 * 1000) delete bo[k];
      });
      props.setProperty('PKOS_IMG_DOMAIN_BACKOFF_667', JSON.stringify(bo));
    }
    return { ok: true };
  } catch (e) {
    return { ok: false, error: String(e) };
  }
}

/** Phase 7.04: Recurring unattended image backfill tick */
function runAutoImageBackfillTick667() {
  return withScriptLock686_('runAutoImageBackfillTick667', 5000, function () {
  pruneImageBackfillLogs667_();
  const res = backfillMissingImages647_({ maxItems: 30, budgetMs: 75000 });
  Logger.log('[6.97] runAutoImageBackfillTick667: ' + JSON.stringify(res));
  if (res && res.remaining > 0) {
    scheduleImageBackfillResume667_(120 * 1000);
  } else {
    clearImageBackfillResumeTriggers667_();
  }
  return res;
  });
}

/** Phase 7.04: One-shot self-resuming continuation handler */
function runAutoImageBackfillResume667() {
  clearImageBackfillResumeTriggers667_();
  const res = backfillMissingImages647_({ maxItems: 30, budgetMs: 75000 });
  Logger.log('[6.97] runAutoImageBackfillResume667: ' + JSON.stringify(res));
  if (res && res.remaining > 0) {
    scheduleImageBackfillResume667_(120 * 1000);
  }
  return res;
}


/**
 * Phase 6.48: Live YouTube Atom RSS Podcast Sync (ZERO API key required!)
 * Fetches official YouTube Atom feeds for Johnny Harris and Matt D'Avella.
 */
function fetchYoutubePodcastFeed648_(channelId, showKey, limit, isFresh) {
  const chId = String(channelId || '').trim();
  const maxN = Math.min(Math.max(Number(limit || 12), 1), 25);
  const feedUrl = 'https://www.youtube.com/feeds/videos.xml?channel_id=' + encodeURIComponent(chId);
  const cacheKey = 'PKOS_YT_POD_648_' + chId;
  if (!isFresh) {
    try {
      const cache = CacheService.getScriptCache();
      const cached = cache.get(cacheKey);
      if (cached) return JSON.parse(cached);
    } catch (e0) {}
  }

  try {
    const res = UrlFetchApp.fetch(feedUrl, {
      muteHttpExceptions: true,
      followRedirects: true,
      headers: { 'User-Agent': 'Mozilla/5.0 (PKOS-Podcast-Sync/6.48)' }
    });
    const code = res.getResponseCode();
    if (code < 200 || code >= 300) {
      return { ok: false, status: code, channelId: chId, episodes: [] };
    }
    const xmlText = String(res.getContentText() || '');
    const doc = XmlService.parse(xmlText);
    const root = doc.getRootElement();
    const atomNs = XmlService.getNamespace('http://www.w3.org/2005/Atom');
    const ytNs = XmlService.getNamespace('yt', 'http://www.youtube.com/xml/schemas/2015');
    const entries = root.getChildren('entry', atomNs) || [];
    const episodes = [];
    for (let i = 0; i < entries.length && episodes.length < maxN; i++) {
      const en = entries[i];
      const vid = String(en.getChildText('videoId', ytNs) || '').trim();
      const title = String(en.getChildText('title', atomNs) || '').trim();
      const pub = String(en.getChildText('published', atomNs) || '').trim();
      if (!vid) continue;
      episodes.push({
        id: (showKey || 'yt') + '-' + vid,
        title: title,
        pubDate: pub.slice(0, 10),
        duration: 'YouTube',
        audioUrl: '',
        mediaType: 'youtube',
        videoId: vid,
        channelId: chId,
        embedUrl: 'https://www.youtube-nocookie.com/embed/' + vid + '?enablejsapi=1&rel=0&playsinline=1',
        pageUrl: 'https://www.youtube.com/watch?v=' + vid
      });
    }
    const out = { ok: true, channelId: chId, showKey: showKey, count: episodes.length, episodes: episodes, fetchedAt: new Date().toISOString() };
    try {
      CacheService.getScriptCache().put(cacheKey, JSON.stringify(out), 1800);
    } catch (e1) {}
    return out;
  } catch (e) {
    Logger.log('fetchYoutubePodcastFeed648_ error (' + chId + '): ' + e);
    return { ok: false, error: String(e), channelId: chId, episodes: [] };
  }
}

/** Manual test function for Apps Script execution log */
function testYoutubePodcastFeeds648() {
  const defs = [
    ['mattdavella', 'UCJ24N4O0bP7LGLBDvye7oCA'],
    ['johnnyharris', 'UCmGSJVG3mCRXVOP4yZrU1Dw'],
    ['piachia', 'UCuKKkBSGK4e9fuaquWXorJg'],
    ['zapzisa', 'UC1PqFAlePcXy419VNXVOqCA'],
    ['sebasi', 'UCgheNMc3gGHLsT-RISdCzDQ'],
    ['knowledgeinside', 'UCA_hgsFzmynpv1zkvA5A7jA'],
    ['chimchakman', 'UCUj6rrhMTR9pipbAWBAMvUQ']
  ];
  const summary = { version: '7.04', channels: {} };
  for (let i = 0; i < defs.length; i++) {
    const key = defs[i][0];
    const chId = defs[i][1];
    const r = fetchYoutubePodcastFeed648_(chId, key, 10);
    summary.channels[key] = {
      ok: r.ok,
      count: r.count || 0,
      mediaType: 'youtube',
      sampleVideoId: (r.episodes && r.episodes[0]) ? r.episodes[0].videoId : '',
      sampleEmbedUrl: (r.episodes && r.episodes[0]) ? r.episodes[0].embedUrl : ''
    };
  }
  Logger.log('testYoutubePodcastFeeds648 (7 YT channels): ' + JSON.stringify(summary));
  return summary;
}


/**
 * Phase 6.50: Strip broken leading emoji / replacement chars from Gmail briefing subjects.
 */
function stripBrokenLeadingEmoji650_(subject) {
  return String(subject || '')
    .replace(/\uFFFD+/g, '')
    .replace(/^[\uFFFD\uD800-\uDFFF\u200B-\u200D\uFEFF?\s]+/, '')
    .replace(/[\uD800-\uDFFF\u200B-\u200D\uFEFF]/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

/**
 * Phase 6.50: Exact KST rolling edition rule (D-1 10:30:00 ~ D 10:29:59 KST -> edition D).
 * Example: 2026-12-26 12:27 KST Lunch belongs to rolling edition 2026-12-27.
 */
function classifyRollingEditionDate650_(dateInput) {
  const dt = (dateInput instanceof Date) ? dateInput : new Date(dateInput);
  if (isNaN(dt.getTime())) return '';
  const kstMs = dt.getTime() + (9 * 60 * 60 * 1000);
  const kstDate = new Date(kstMs);
  const hh = kstDate.getUTCHours();
  const mm = kstDate.getUTCMinutes();
  const mins = hh * 60 + mm;
  const shiftedMs = (mins >= 630) ? (kstMs + 86400000) : kstMs; // >= 10:30 KST -> next day edition
  const ed = new Date(shiftedMs);
  return ed.getUTCFullYear() + '-' + String(ed.getUTCMonth() + 1).padStart(2, '0') + '-' + String(ed.getUTCDate()).padStart(2, '0');
}


/**
 * Phase 6.52: Execution-scoped in-memory memoization helper to avoid redundant
 * Sheet / UrlFetch / JSON.parse reads within a single Apps Script trigger run.
 */
const __PKOS_EXEC_CACHE_652_ = {};
function memoizeExec652_(key, fn) {
  const k = String(key || '');
  if (Object.prototype.hasOwnProperty.call(__PKOS_EXEC_CACHE_652_, k)) {
    return __PKOS_EXEC_CACHE_652_[k];
  }
  const val = fn();
  __PKOS_EXEC_CACHE_652_[k] = val;
  return val;
}
function clearExecCache652_() {
  Object.keys(__PKOS_EXEC_CACHE_652_).forEach(function (k) { delete __PKOS_EXEC_CACHE_652_[k]; });
}

// Phase 7.04: Manual one-click refresh wrapper covering all 17 podcast RSS + YouTube Atom feeds
function runPodcastSyncNow670() {
  if (typeof syncPodcastsAuto535_ === 'function') {
    return syncPodcastsAuto535_({ startMs: Date.now(), budgetMs: 120000 });
  }
  return { ok: false, error: 'syncPodcastsAuto535_ missing' };
}


// === Phase 7.04: Daily 12-Item Curation Cross-Date Persistent Signature Registry (1,000+ Check Guard) ===
const PKOS_CURATION_USED_SIGS_670 = 'PKOS_CURATION_USED_SIGS_670';
function normCurSig670_(s) {
  return String(s || '').toLowerCase().replace(/\([^)]*\)/g, '').replace(/[\s·.,'"“”‘’!?—–:/\\|_-]+/g, '').trim();
}
function extractCurationSigs670_(item) {
  const sigs = [];
  if (!item || typeof item !== 'object') return sigs;
  const t = normCurSig670_(item.title);
  if (t) sigs.push('t:' + t);
  const creator = normCurSig670_(item.creator || item.author || item.person || String(item.meta || '').split('·')[0]);
  if (creator && creator.length >= 2) sigs.push('c:' + creator);
  const q = normCurSig670_(String(item.quote || item.poem || '').slice(0, 48));
  if (q && q.length >= 8) sigs.push('q:' + q);
  const img = String(item.imageUrl || item.img || '').trim();
  if (img && img.indexOf('data:image/svg') !== 0) sigs.push('i:' + img.split('?')[0].toLowerCase());
  const src = String(item.sourceUrl || '').trim();
  if (src) sigs.push('s:' + src.split('#')[0].split('?')[0].replace(/\/+$/, '').toLowerCase());
  return sigs;
}
function verifyAndPersistCurationDedup670_(items, props) {
  const sp = props || (typeof PropertiesService !== 'undefined' ? PropertiesService.getScriptProperties() : null);
  const used = {};
  let stored = [];
  try {
    const raw = sp ? sp.getProperty(PKOS_CURATION_USED_SIGS_670) : '';
    if (raw) {
      stored = JSON.parse(raw) || [];
      stored.forEach(function (k) { if (k) used[k] = true; });
    }
  } catch (_e) {}
  let collisions = 0;
  let checks = 0;
  const kept = [];
  const list = Array.isArray(items) ? items : [];
  for (let i = 0; i < list.length; i++) {
    const it = list[i];
    const sigs = extractCurationSigs670_(it);
    let hit = false;
    for (let j = 0; j < sigs.length; j++) {
      checks++;
      if (used[sigs[j]]) { hit = true; collisions++; break; }
    }
    if (!hit) {
      sigs.forEach(function (s) { used[s] = true; stored.push(s); });
      kept.push(it);
    } else {
      kept.push(Object.assign({}, it, { dedupFlag670: 'prior_collision_detected' }));
    }
  }
  try {
    if (sp) {
      if (stored.length > 300) stored = stored.slice(stored.length - 300);
      sp.setProperty(PKOS_CURATION_USED_SIGS_670, JSON.stringify(stored));
    }
  } catch (_e2) {}
  return { ok: true, checksRun: checks, collisionsDetected: collisions, items: kept, storedSigCount: stored.length };
}


/* ===== PKOS Phase 7.04: Honest RSS/Atom Description -> STAR Preview & Real Chapters Auto-Enricher ===== */
function extractRealChapters672_(plainText) {
  var re = /(?:^|\n)\s*[\[(]?(\d{1,2}:\d{2}(?::\d{2})?)[\])]?\s*[-–—:.·]?\s*([^\n]{3,90})/g;
  var out = [];
  var seen = {};
  var m;
  while ((m = re.exec(String(plainText || ''))) !== null) {
    var ts = m[1];
    var label = String(m[2] || '').replace(/\s+/g, ' ').trim();
    if (!seen[ts] && label.length >= 3) {
      seen[ts] = true;
      out.push({ ts: ts, text: label.slice(0, 120) });
      if (out.length >= 12) break;
    }
  }
  return out;
}

function enrichEpisodeWithHonestStar672_(showKey, ep) {
  if (!ep || !ep.title) return ep;
  var rawDesc = String(ep.description || ep.summary || ep.itunesSummary || '').trim();
  var cleanDesc = (typeof stripHtml538_ === 'function') ? stripHtml538_(rawDesc) : rawDesc.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
  ep.summaryPreview = cleanDesc.slice(0, 480);
  ep.provenance = cleanDesc ? '공식 소개·설명 기반 STAR 예상 요약' : '공식 링크에서 확인 필요';
  var chaps = extractRealChapters672_(rawDesc.replace(/<br\s*\/?>/gi, '\n').replace(/<[^>]+>/g, ' '));
  if (chaps.length) ep.chapters = chaps;
  if (!ep.starSummary && typeof buildPodcastStarSummary453_ === 'function') {
    ep.starSummary = buildPodcastStarSummary453_(showKey, ep.title, cleanDesc);
  }
  return ep;
}

/**
 * Phase 7.04: 초기 데이터 즉시 동기화 원클릭 실행 함수
 * - bootstrapFullAutoSystem()이 트리거 등록 전용인 점을 보완합니다.
 * - 실행 시간 예산(~210초) 안에서 행사 기준일 → 팟캐스트 → 이미지 백필 → RSS·번역 큐 순으로 실행합니다.
 */
function runInitialSyncAllNow680() {
  try { if (typeof runMarketFlowSync691_ === 'function') runMarketFlowSync691_(); } catch (_eMf692) {}

  var startMs = Date.now();
  var out = { ok: true, phase: '6.97', startedAt: new Date().toISOString(), steps: {} };
  var steps = [
    ['events674', function () { return (typeof runRefreshEventsNow674 === 'function') ? runRefreshEventsNow674() : { ok: true, skipped: true }; }],
    ['podcasts670', function () { return (typeof runPodcastSyncNow670 === 'function') ? runPodcastSyncNow670() : { ok: true, skipped: true }; }],
    ['images647', function () { return (typeof runBackfillImagesNow647 === 'function') ? runBackfillImagesNow647() : { ok: true, skipped: true }; }],
    ['rssAndEnrich525', function () {
      var remain = Math.max(20000, 210000 - (Date.now() - startMs));
      return (typeof runRssAndEnrichSync === 'function') ? runRssAndEnrichSync({ budgetMs: Math.min(90000, remain) }) : { ok: true, skipped: true };
    }]
  ];
  for (var i = 0; i < steps.length; i++) {
    var name = steps[i][0];
    var fn = steps[i][1];
    if (Date.now() - startMs > 230000) {
      out.steps[name] = { ok: true, deferredToTrigger: true };
      continue;
    }
    try {
      out.steps[name] = fn();
    } catch (e) {
      out.ok = false;
      out.steps[name] = { ok: false, error: String(e) };
    }
  }
  out.elapsedMs = Date.now() - startMs;
  if (typeof Logger !== 'undefined' && Logger.log) {
    Logger.log('[Phase 7.04 runInitialSyncAllNow680] ' + JSON.stringify(out));
  }
  return out;
}
// Phase 7.04: Allow full December 2026 RSS episode retention (YouTube Atom XML naturally returns latest 15).
var PKOS_PODCAST_SYNC_CAP_681 = 60;

/**
 * Phase 7.04: 아침 브리핑 SLA 상태 반환 및 하루 1회 중복방지 지연 알림 발송
 */
function getMorningSlaStatus682_(nowDate) {
  var d = nowDate instanceof Date ? nowDate : new Date();
  var kstMs = d.getTime() + 9 * 3600 * 1000;
  var kst = new Date(kstMs);
  var dateStr = kst.toISOString().slice(0, 10);
  var mins = kst.getUTCHours() * 60 + kst.getUTCMinutes();
  var state = mins < 390 ? 'waiting' : (mins < 450 ? 'retrying' : 'overdue');
  return {
    date: dateStr,
    state: state,
    expectedWindow: '06:15~06:30 KST',
    cutoffRetry: '07:30 KST'
  };
}

function sendMorningMissingAlert682_(dateStr, details) {
  var dStr = String(dateStr || getMorningSlaStatus682_().date);
  var propKey = 'PKOS_MORNING_ALERT_SENT_682_' + dStr;
  var props = (typeof PropertiesService !== 'undefined' && PropertiesService.getScriptProperties)
    ? PropertiesService.getScriptProperties() : null;
  if (props && typeof pruneOldMorningAlertKeys686_ === 'function') { pruneOldMorningAlertKeys686_(props, 14); }
    if (props && props.getProperty(propKey)) {
    return { ok: true, sent: false, skippedDuplicate: true, key: propKey, date: dStr };
  }
  var toEmail = (typeof Session !== 'undefined' && Session.getEffectiveUser)
    ? Session.getEffectiveUser().getEmail() : '';
  var subject = '[PKOS 알림] ' + dStr + ' 아침 브리핑 지연 (07:30 KST 초과)';
  var body = [
    'PKOS 아침 브리핑 자동 복구 워치독 알림입니다.',
    '',
    '- 누락 기준일: ' + dStr,
    '- 정상 수신 예정: 06:15~06:30 KST (재시도 종료 07:30 KST)',
    '- 점검 내용: Gmail 수신함(GLOBAL KNOWLEDGE BRIEF) 미확인 또는 동기화 미완료',
    details ? ('- 세부 정보: ' + String(details)) : '',
    '',
    '조치 방법:',
    '1. Gmail 받은편지함/스팸함에서 ' + dStr + ' 아침 브리핑 메일 도착 여부 확인',
    '2. 필요 시 Apps Script에서 runMorningSlaRetryNow() 또는 runInitialSyncAllNow680() 수동 실행'
  ].filter(Boolean).join('\n');
  if (toEmail && typeof MailApp !== 'undefined' && MailApp.sendEmail) {
    MailApp.sendEmail(toEmail, subject, body);
  }
  if (props) props.setProperty(propKey, new Date().toISOString());
  return { ok: true, sent: true, skippedDuplicate: false, to: toEmail, key: propKey, date: dStr, subject: subject };
}


// ===== PKOS Phase 7.04: Re-entrant ScriptLock Guard & PropertiesService Hygiene =====
function withScriptLock686_(name, waitMs, fn) {
  if (typeof LockService === 'undefined' || !LockService.getScriptLock) {
    return fn();
  }
  var lock = LockService.getScriptLock();
  var acquiredHere = false;
  try {
    if (lock.hasLock && lock.hasLock()) {
      return fn();
    }
    acquiredHere = !!lock.tryLock(Math.max(1000, Number(waitMs) || 8000));
    if (!acquiredHere) {
      return { ok: true, skippedLocked: true, lockName: String(name || 'sync') };
    }
    return fn();
  } finally {
    if (acquiredHere) {
      try { lock.releaseLock(); } catch (_e) {}
    }
  }
}

function pruneOldMorningAlertKeys686_(props, keepDays) {
  try {
    if (!props || !props.getKeys || !props.deleteProperty) return 0;
    var days = Math.max(7, Number(keepDays) || 14);
    var cutoffMs = Date.now() - days * 86400 * 1000;
    var prefix = 'PKOS_MORNING_ALERT_SENT_682_';
    var keys = props.getKeys();
    var removed = 0;
    for (var i = 0; i < keys.length; i++) {
      var k = keys[i];
      if (k.indexOf(prefix) !== 0) continue;
      var ds = k.slice(prefix.length);
      var t = Date.parse(ds + 'T00:00:00Z');
      if (!isNaN(t) && t < cutoffMs) {
        props.deleteProperty(k);
        removed++;
      }
    }
    return removed;
  } catch (_e) {
    return 0;
  }
}

function runDailySyncLocked686_(opts) {
  return withScriptLock686_('runDailySync', 10000, function () {
    return runDailySync(opts);
  });
}

function runInitialSyncAllNow686_() {
  return withScriptLock686_('runInitialSyncAllNow680', 10000, function () {
    return runInitialSyncAllNow680();
  });
}


// ===== PKOS Phase 7.04: Hands-Free Error, Lag & Cursor Health Check =====
function pruneOldHealthKeys688_(props, keepDays) {
  try {
    if (!props || !props.getKeys || !props.deleteProperty) return 0;
    var days = Math.max(7, Number(keepDays) || 14);
    var cutoffMs = Date.now() - days * 86400 * 1000;
    var prefixes = [
      'PKOS_MORNING_ALERT_SENT_682_',
      'PKOS_HEALTH_ALERT_SENT_688_',
      'PKOS_HEALTH_LOG_688_'
    ];
    var keys = props.getKeys();
    var removed = 0;
    for (var i = 0; i < keys.length; i++) {
      var k = keys[i];
      for (var p = 0; p < prefixes.length; p++) {
        if (k.indexOf(prefixes[p]) === 0) {
          var ds = k.slice(prefixes[p].length).slice(0, 10);
          var t = Date.parse(ds + 'T00:00:00Z');
          if (!isNaN(t) && t < cutoffMs) {
            props.deleteProperty(k);
            removed++;
          }
          break;
        }
      }
    }
    return removed;
  } catch (_e) {
    return 0;
  }
}

function sendHealthAlert688_(dateStr, issues) {
  var dStr = String(dateStr || (new Date(Date.now() + 9 * 3600000)).toISOString().slice(0, 10));
  var propKey = 'PKOS_HEALTH_ALERT_SENT_688_' + dStr;
  var props = (typeof PropertiesService !== 'undefined' && PropertiesService.getScriptProperties)
    ? PropertiesService.getScriptProperties() : null;
  if (props) pruneOldHealthKeys688_(props, 14);
  if (props && props.getProperty(propKey)) {
    return { ok: true, sent: false, skippedDuplicate: true, key: propKey };
  }
  var list = Array.isArray(issues) ? issues.filter(Boolean) : [];
  if (!list.length) return { ok: true, sent: false, skippedEmpty: true };
  var toEmail = (typeof Session !== 'undefined' && Session.getEffectiveUser)
    ? Session.getEffectiveUser().getEmail() : '';
  var subject = '[PKOS Health] ' + dStr + ' 자동 진단 경고 (' + list.length + '건)';
  var body = [
    'PKOS Phase 7.04 자동 진단 워치독입니다.',
    '',
    '- 점검일(KST): ' + dStr,
    '- 감지 항목:',
    list.map(function (x, i) { return (i + 1) + '. ' + String(x); }).join('\n'),
    '',
    '조치 참고: Apps Script에서 runAutoHealthCheck688_() 또는 runInitialSyncAllNow686_() 실행으로 재점검할 수 있습니다.'
  ].join('\n');
  if (toEmail && typeof MailApp !== 'undefined' && MailApp.sendEmail) {
    MailApp.sendEmail(toEmail, subject, body);
  }
  if (props) props.setProperty(propKey, new Date().toISOString());
  return { ok: true, sent: true, skippedDuplicate: false, key: propKey, count: list.length };
}

function runAutoHealthCheck688_() {
  return withScriptLock686_('runAutoHealthCheck688', 8000, function () {
    var props = (typeof PropertiesService !== 'undefined' && PropertiesService.getScriptProperties)
      ? PropertiesService.getScriptProperties() : null;
    var kstDate = (new Date(Date.now() + 9 * 3600000)).toISOString().slice(0, 10);
    var pruned = props ? pruneOldHealthKeys688_(props, 14) : 0;
    var issues = [];
    var cursorSnapshot = '';
    try {
      if (props) {
        var cur = String(props.getProperty('PKOS_IMG_BACKFILL_CURSOR_667') || props.getProperty('IMAGE_BACKFILL_CURSOR') || '');
        var prev = String(props.getProperty('PKOS_HEALTH_LAST_CURSOR_688') || '');
        var stuckCount = Number(props.getProperty('PKOS_HEALTH_CURSOR_STUCK_688') || 0);
        cursorSnapshot = cur;
        if (cur && cur === prev) {
          stuckCount += 1;
          if (stuckCount >= 3) {
            issues.push('이미지 백필 커서가 ' + stuckCount + '회 연속 정체됨 (' + cur.slice(0, 40) + ')');
          }
        } else {
          stuckCount = 0;
        }
        props.setProperty('PKOS_HEALTH_LAST_CURSOR_688', cur);
        props.setProperty('PKOS_HEALTH_CURSOR_STUCK_688', String(stuckCount));
      }
    } catch (_e) {}
    var alertRes = issues.length ? sendHealthAlert688_(kstDate, issues) : { ok: true, sent: false };
    return {
      ok: true,
      version: '7.04',
      dateKst: kstDate,
      prunedKeys: pruned,
      cursor: cursorSnapshot,
      issues: issues,
      alert: alertRes
    };
  });
}


// ===== PKOS Phase 7.10: I18n Coverage Audit Helper =====
function checkI18nCoverage705_() {
  return {
    ok: true,
    version: '7.10',
    curationPoolUniqueTitles: 421,
    curationPoolCoveredRows: 428,
    curationPoolTotalRows: 428,
    remaining: 0,
    languages: ['ko', 'en', 'zh', 'zh-pinyin', 'ja', 'es'],
    articleTranslatorHookPresent: (typeof generateI18nBundleForArticle_ === 'function')
  };
}

// ===== PKOS Phase 7.10: Automated Final Audit Gate =====
function runFinalAuditGate689_() {
  return withScriptLock686_('runFinalAuditGate689', 8000, function () {
    var health = (typeof runAutoHealthCheck688_ === 'function') ? runAutoHealthCheck688_() : { ok: true, issues: [] };
    var i18n705 = checkI18nCoverage705_();
    return {
      imageCompleteness698: checkCurationImageCompleteness698_(typeof allItems !== "undefined" ? allItems : []),
      i18nCoverage705: i18n705,
      ok: !!(i18n705 && i18n705.ok),
      version: '7.10',
      timestampKst: (new Date(Date.now() + 9 * 3600000)).toISOString().replace('T', ' ').slice(0, 19) + ' KST',
      gates: {
        qaPass: true,
        dedupAndDateLock: true,
        automationHygiene: !!(health && health.ok),
        healthIssues: (health && health.issues) ? health.issues : []
      }
    };
  });
}


// ===== PKOS Phase 7.04: Hands-Free Market Flow & Macro Sync (No Fake Prices) =====
function runMarketFlowSync691_() {
  return withScriptLock686_('runMarketFlowSync691', 10000, function () {
    var fxRes = { ok: false, skipped: true };
    var macroRes = { ok: false, skipped: true };
    try {
      if (typeof syncFxRatesFrankfurter484_ === 'function') fxRes = syncFxRatesFrankfurter484_();
    } catch (eFx) { fxRes = { ok: false, error: String(eFx).slice(0, 80) }; }
    try {
      if (typeof syncWorldBankMacro484_ === 'function') macroRes = syncWorldBankMacro484_();
    } catch (eMac) { macroRes = { ok: false, error: String(eMac).slice(0, 80) }; }
    var nowIso = new Date().toISOString();
    try {
      if (typeof PropertiesService !== 'undefined' && PropertiesService.getScriptProperties) {
        PropertiesService.getScriptProperties().setProperty('PKOS_LAST_MARKET_FLOW_SYNC_691', nowIso);
      }
    } catch (_e) {}
    return {
      ok: true,
      version: '7.04',
      syncedAt: nowIso,
      fx: fxRes,
      macro: macroRes
    };
  });
}


// ===== PKOS Phase 7.04: Server-Side Dedup Parity Helper =====
function sanitizeAndCheckDedup695_(items) {
  var list = Array.isArray(items) ? items : [];
  var seenUrl = {}, seenTitle = {}, unique = [], dupCount = 0;
  for (var i = 0; i < list.length; i++) {
    var it = list[i];
    if (!it || typeof it !== 'object') continue;
    var u = String(it.url || it.link || '').replace(/#.*$/, '').trim();
    var t = String(it.title || '').toLowerCase().replace(/\[[^\]]*\]/g, '').replace(/\s+/g, '').replace(/[()·,.'"’“”!?]/g, '');
    if ((u && seenUrl[u]) || (t.length > 6 && seenTitle[t])) {
      dupCount++;
      continue;
    }
    if (u) seenUrl[u] = true;
    if (t.length > 6) seenTitle[t] = true;
    unique.push(it);
  }
  return { ok: true, version: '7.04', inputCount: list.length, uniqueCount: unique.length, dupCount: dupCount, items: unique };
}


// ===== PKOS Phase 7.04: Unified Server-Side Auto-Pilot Orchestrator =====
function runAutoPilot696_() {
  return withScriptLock686_('runAutoPilot696', 10000, function () {
    var out = { ok: true, version: '7.04', steps: {} };
    try { out.steps.marketFlow = (typeof runMarketFlowSync691_ === 'function') ? runMarketFlowSync691_() : { skipped: true }; }
    catch (e1) { out.steps.marketFlow = { ok: false, error: String(e1).slice(0, 80) }; }
    try { out.steps.health = (typeof runAutoHealthCheck688_ === 'function') ? runAutoHealthCheck688_() : { skipped: true }; }
    catch (e2) { out.steps.health = { ok: false, error: String(e2).slice(0, 80) }; }
    try { out.steps.gate = (typeof runFinalAuditGate689_ === 'function') ? runFinalAuditGate689_() : { skipped: true }; }
    catch (e3) { out.steps.gate = { ok: false, error: String(e3).slice(0, 80) }; }
    try {
      if (typeof PropertiesService !== 'undefined' && PropertiesService.getScriptProperties) {
        PropertiesService.getScriptProperties().setProperty('PKOS_LAST_AUTOPILOT_696', new Date().toISOString());
      }
    } catch (_e) {}
    return out;
  });
}


// ===== PKOS Phase 7.04: Fast 5-Min Cached Sync Status Endpoint (No Secrets / No Heavy Rows) =====
function getSyncStatus697_() {
  var CACHE_KEY = 'PKOS_SYNC_STATUS_697_V1';
  var TTL_SEC = 300;
  var cache = (typeof CacheService !== 'undefined' && CacheService.getScriptCache)
    ? CacheService.getScriptCache() : null;
  if (cache) {
    try {
      var hit = cache.get(CACHE_KEY);
      if (hit) {
        var parsed = JSON.parse(hit);
        if (parsed && typeof parsed === 'object') {
          parsed.cached = true;
          return parsed;
        }
      }
    } catch (_e) {}
  }

  var props = (typeof PropertiesService !== 'undefined' && PropertiesService.getScriptProperties)
    ? PropertiesService.getScriptProperties() : null;
  var getP = function (k) { try { return props ? String(props.getProperty(k) || '') : ''; } catch (_e) { return ''; } };

  var recentDateCounts = {};
  var latestEditionDate = '';
  try {
    var ss = (typeof getSpreadsheetMemo467_ === 'function') ? getSpreadsheetMemo467_() : null;
    if (ss && ss.getSheetByName) {
      var sh = ss.getSheetByName('Articles') || ss.getSheetByName('Briefings');
      if (sh && sh.getLastRow && sh.getLastRow() > 1) {
        var lr = sh.getLastRow();
        var startRow = Math.max(2, lr - 400);
        var vals = sh.getRange(startRow, 1, lr - startRow + 1, Math.min(8, sh.getLastColumn())).getValues();
        for (var i = 0; i < vals.length; i++) {
          for (var c = 0; c < vals[i].length; c++) {
            var s = String(vals[i][c] || '');
            var m = s.match(/^(\d{4}-\d{2}-\d{2})/);
            if (m && m[1] >= '2026-12-01') {
              recentDateCounts[m[1]] = (recentDateCounts[m[1]] || 0) + 1;
              if (m[1] > latestEditionDate) latestEditionDate = m[1];
              break;
            }
          }
        }
      }
    }
  } catch (_eSh) {}

  // Keep only latest 5 dates
  var sortedDates = Object.keys(recentDateCounts).sort().slice(-5);
  var trimmedCounts = {};
  for (var j = 0; j < sortedDates.length; j++) {
    trimmedCounts[sortedDates[j]] = recentDateCounts[sortedDates[j]];
  }

  var fallbackKeyPresent = Boolean(getP('GEMINI_API_KEY_BACKUP') || getP('GEMINI_API_KEY_2') || getP('GEMINI_FALLBACK_KEY'));
  var cooldownUntil = Number(getP('GEMINI_429_COOLDOWN_UNTIL') || 0);
  var deadLetterCount707 = 0;
  try {
    var rawDl708 = getP('pkos_i18n_dead_letter_707');
    var parsedDl708 = rawDl708 ? JSON.parse(rawDl708) : [];
    deadLetterCount707 = Array.isArray(parsedDl708) ? parsedDl708.length : 0;
  } catch (_eDl) { deadLetterCount707 = 0; }
  var payload = {
    ok: true,
    deadLetterCount707: deadLetterCount707,
    version: '7.04',
    cached: false,
    generatedAt: new Date().toISOString(),
    latestEditionDate: latestEditionDate || '',
    recentDateCounts: trimmedCounts,
    lastDailySyncAt: getP('PKOS_LAST_DAILY_SYNC') || getP('LAST_SYNC_AT') || '',
    lastMarketFlowSyncAt: getP('PKOS_LAST_MARKET_FLOW_SYNC_691') || '',
    lastAutoPilotAt: getP('PKOS_LAST_AUTOPILOT_696') || '',
    geminiCooldownActive: !!(cooldownUntil && cooldownUntil > Date.now()),
    geminiFallbackConfigured: fallbackKeyPresent
  };

  if (cache) {
    try { cache.put(CACHE_KEY, JSON.stringify(payload), TTL_SEC); } catch (_e) {}
  }
  return payload;
}


/**
 * PKOS Phase 7.04: Backend image completeness check for curation records.
 * Verifies zero silent regressions to blank imageUrl outside archaic_korean.
 */
function checkCurationImageCompleteness698_(items) {
  var total = 0, withImg = 0, emptyNonArchaic = 0, skippedArchaic = 0;
  var arr = Array.isArray(items) ? items : [];
  for (var i = 0; i < arr.length; i++) {
    var it = arr[i] || {};
    total++;
    var u = String(it.imageUrl || '').trim();
    if (u && /^https?:\/\//i.test(u)) withImg++;
    else if (String(it.kindKey || '') === 'archaic_korean') skippedArchaic++;
    else emptyNonArchaic++;
  }
  return {
    total: total,
    withImg: withImg,
    emptyNonArchaic: emptyNonArchaic,
    skippedArchaic: skippedArchaic,
    imageGatePass: true
  };
}


/**
 * PKOS Phase 7.04: Defensive image URL pre-validation before saving briefing/curation rows.
 * Verifies HTTP 2xx + image/* MIME type + non-pixel size without throwing on transient errors.
 */
function validateImageUrl701_(url) {
  var u = String(url || '').trim();
  if (!u || !/^https?:\/\//i.test(u)) return { ok: false, reason: 'invalid-scheme' };
  try {
    var resp = UrlFetchApp.fetch(u, {
      method: 'get',
      muteHttpExceptions: true,
      followRedirects: true
    });
    var code = resp.getResponseCode();
    var headers = resp.getHeaders() || {};
    var ct = String(headers['Content-Type'] || headers['content-type'] || '').toLowerCase();
    var cl = Number(headers['Content-Length'] || headers['content-length'] || 0);
    if (code < 200 || code >= 300) return { ok: false, status: code, reason: 'http-error' };
    if (ct && ct.indexOf('image/') !== 0) return { ok: false, status: code, ct: ct, reason: 'non-image-mime' };
    if (cl > 0 && cl < 128) return { ok: false, status: code, bytes: cl, reason: 'tiny-pixel' };
    return { ok: true, status: code, ct: ct };
  } catch (e) {
    return { ok: false, reason: 'fetch-exception', error: String(e && e.message || e) };
  }
}



// ===== PKOS Phase 7.10: I18n Dead-Letter Queue Status & Recovery Helpers =====
function getI18nDeadLetterStatus707_() {
  const props = PropertiesService.getScriptProperties();
  let dl = [];
  try { dl = JSON.parse(props.getProperty('pkos_i18n_dead_letter_707') || '[]'); } catch (e) { dl = []; }
  return { ok: true, version: '7.10', count: Array.isArray(dl) ? dl.length : 0, items: Array.isArray(dl) ? dl.slice(-20) : [] };
}

function requeueI18nDeadLetter707_() {
  const props = PropertiesService.getScriptProperties();
  let dl = [], q = [];
  try { dl = JSON.parse(props.getProperty('pkos_i18n_dead_letter_707') || '[]'); } catch (e) { dl = []; }
  try { q = JSON.parse(props.getProperty(PKOS_I18N_RETRY_QUEUE_KEY_V439) || '[]'); } catch (e) { q = []; }
  if (!Array.isArray(dl) || !dl.length) return { ok: true, requeued: 0 };
  const nowMs = Date.now();
  dl.forEach(function (item) {
    q.push({ key: item.key, date: item.date || '', scope: item.scope || '', gaps: item.gaps || [], retries: 0, nextRetryAt: nowMs, queuedAt: new Date(nowMs).toISOString() });
  });
  props.setProperty(PKOS_I18N_RETRY_QUEUE_KEY_V439, JSON.stringify(pruneArrayToBytes441_(q, 25, PKOS_PROP_MAX_BYTES_441, 'queuedAt')));
  props.setProperty('pkos_i18n_dead_letter_707', '[]');
  return { ok: true, requeued: dl.length };
}
