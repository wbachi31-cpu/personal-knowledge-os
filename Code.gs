/**
 * Code.gs — Personal Knowledge OS (Phase 3 Backend)
 *
 * Gmail 5종 브리핑 자동 수집 -> URL 정규화 중복 제거(SOURCE_LOGS 원본 보존)
 * -> 하이브리드 분석(심층 18항목 / 압축) -> 일간/주간/월간 리포트 -> Google Sheets 저장
 * -> (선택) Notion DB 동기화 -> Web App JSON API
 *
 * [필수 스크립트 속성 (프로젝트 설정 > 스크립트 속성) — 코드 내 하드코딩 절대 금지!]
 * - GEMINI_API_KEY       : Google AI Studio 무료 티어 API 키
 * - GEMINI_MODEL         : (선택) 기본값 'gemini-3.8-flash' (폴백 'gemini-3.5-flash-lite')
 * - SHEET_ID             : 저장용 Google Sheets 파일 ID
 * - DEEP_ANALYSIS_LIMIT  : (선택) 일일 심층 분석 건수 (기본 12)
 * - NOTION_TOKEN         : (선택) Notion 연동 시 Internal Integration Secret
 * - NOTION_DATABASE_ID   : (선택) Notion 연동 시 대상 데이터베이스 ID
 * - ALLOWED_ORIGIN       : (선택) GitHub Pages 도메인 (예: https://username.github.io)
 */

const DEFAULT_CONFIG = {
  DEEP_ANALYSIS_LIMIT: 12,
  DAYS_LOOKBACK: 7,
  MAX_RETRIES: 3,
  INITIAL_BACKOFF_MS: 2000,
  CACHE_TTL_SECONDS: 1800,
  DEFAULT_MODEL: 'gemini-3.8-flash',
  FALLBACK_MODEL: 'gemini-3.5-flash-lite',
  TIMEZONE: 'Asia/Seoul',
  SRS_INTERVALS: [1, 3, 7, 14, 30, 60, 90]
};

const BRIEFING_SOURCES = [
  { key: 'morning', label: 'SHINSEGAE GLOBAL KNOWLEDGE BRIEF', query: 'subject:"GLOBAL KNOWLEDGE BRIEF"' },
  { key: 'lunch',   label: 'LUNCH EXPLORE 2.0',                 query: 'subject:"LUNCH EXPLORE"' },
  { key: 'night',   label: 'COMPETITOR & GLOBAL NIGHT BRIEF 2.0', query: 'subject:"NIGHT BRIEF"' },
  { key: 'sat',     label: 'SATURDAY · INDUSTRY, TECH & EDU',   query: 'subject:"SATURDAY"' },
  { key: 'sun',     label: 'SUNDAY_NEWS_DATA',                  query: 'subject:"SUNDAY"' }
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
  CONTEXT_SNAPSHOT: 'CONTEXT_SNAPSHOT'
};

/* =========================================================
 * 1. 초기 시트 탭 생성 (Phase 1 + Phase 2 전체 탭)
 * ========================================================= */
function setupSheets() {
  const ss = getSpreadsheet_();
  ensureTab_(ss, SHEET_TABS.ARTICLES, [
    'id', 'canonicalUrl', 'archiveDate', 'pubDate', 'title', 'source', 'author',
    'category', 'tier', 'score', 'priority', 'codeIds', 'sourceCount',
    'summaryJson', 'analysisJson', 'status', 'createdAt', 'updatedAt'
  ]);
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
  Logger.log('Phase 1 + Phase 2 + Phase 3 시트 탭 초기화 완료');
}

function installDailyTriggers() {
  ScriptApp.getProjectTriggers()
    .filter(function (t) { return ['runDailySync'].indexOf(t.getHandlerFunction()) !== -1; })
    .forEach(function (t) { ScriptApp.deleteTrigger(t); });

  ScriptApp.newTrigger('runDailySync')
    .timeBased()
    .everyDays(1)
    .atHour(7)
    .create();
  Logger.log('매일 오전 7시(KST) 자동 수집 트리거 등록 완료');
}

/* =========================================================
 * 2. 메인 수집·중복제거·하이브리드 분석 파이프라인
 * ========================================================= */
function runDailySync() {
  const runId = 'RUN-' + Utilities.formatDate(new Date(), DEFAULT_CONFIG.TIMEZONE, 'yyyyMMdd-HHmmss');
  const props = PropertiesService.getScriptProperties();
  const deepLimit = Number(props.getProperty('DEEP_ANALYSIS_LIMIT') || DEFAULT_CONFIG.DEEP_ANALYSIS_LIMIT);
  const ss = getSpreadsheet_();
  setupSheets();

  const rawItems = collectGmailBriefings_(DEFAULT_CONFIG.DAYS_LOOKBACK);
  if (rawItems.length === 0) return { status: 'empty', count: 0 };

  const deduped = deduplicateArticles_(rawItems, ss);
  deduped.unique.forEach(function (a) {
    const scoreObj = scoreArticle_(a);
    a.score = scoreObj.total;
    a.priority = scoreObj.total >= 80 ? 'HIGH' : (scoreObj.total >= 65 ? 'MEDIUM' : 'LOW');
  });
  deduped.unique.sort(function (a, b) { return b.score - a.score; });

  const todayStr = Utilities.formatDate(new Date(), DEFAULT_CONFIG.TIMEZONE, 'yyyy-MM-dd');
  let quotaExhausted = false;

  deduped.unique.forEach(function (article, idx) {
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
  });

  persistArticlesAndLogs_(ss, deduped.unique, deduped.sourceLogs);

  // 선택 사항: NOTION_TOKEN 및 NOTION_DATABASE_ID가 모두 설정된 경우에만 상위 핵심 기사 Notion 동기화
  if (props.getProperty('NOTION_TOKEN') && props.getProperty('NOTION_DATABASE_ID')) {
    syncTopArticlesToNotion_(deduped.unique.slice(0, 5), runId, todayStr);
  }

  CacheService.getScriptCache().remove('pkos_latest_payload');
  return { status: quotaExhausted ? 'partial_quota_fallback' : 'ok', count: deduped.unique.length };
}

function collectGmailBriefings_(daysBack) {
  const items = [];
  BRIEFING_SOURCES.forEach(function (src) {
    const threads = GmailApp.search(src.query + ' newer_than:' + daysBack + 'd', 0, 10);
    threads.forEach(function (th) {
      const msgs = th.getMessages();
      const msg = msgs[msgs.length - 1];
      const receivedDate = Utilities.formatDate(msg.getDate(), DEFAULT_CONFIG.TIMEZONE, 'yyyy-MM-dd');
      const subject = msg.getSubject();
      const body = msg.getPlainBody() || '';
      parseBriefingLines_(body, src, th.getId(), subject, receivedDate).forEach(function (p) { items.push(p); });
    });
  });
  return items;
}

function parseBriefingLines_(plainBody, src, threadId, subject, receivedDate) {
  const results = [];
  const lines = plainBody.split(/\r?\n/);
  const codeRe = /\[([A-Z]+-\d{6}-[A-Z0-9]+)\]\s*(.+)/;
  const urlRe = /(https?:\/\/[^\s)>"']+)/;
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
      pubDate: receivedDate
    });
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
        pubDate: item.pubDate,
        title: item.title,
        source: item.source,
        author: '확인 불가',
        category: inferCategory_(item.title),
        codeIds: [item.codeId],
        sources: [{ briefingKey: item.briefingKey, codeId: item.codeId, receivedDate: item.receivedDate }],
        alreadyProcessed: !!(canon && existing[canon])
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
  const model = props.getProperty('GEMINI_MODEL') || DEFAULT_CONFIG.DEFAULT_MODEL;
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
  const now = new Date().toISOString();
  articles.forEach(function (a) {
    if (a.alreadyProcessed) return;
    artSh.appendRow([
      a.id, a.canonicalUrl, a.archiveDate, a.pubDate, a.title, a.source, a.author,
      a.category, a.tier, a.score, a.priority, a.codeIds.join(','), a.sources.length,
      JSON.stringify(a.analysis.summary4 || a.analysis.summary2to3 || []),
      JSON.stringify(a.analysis), 'active', now, now
    ]);
  });
  if (sourceLogs.length > 0) logSh.getRange(logSh.getLastRow() + 1, 1, sourceLogs.length, sourceLogs[0].length).setValues(sourceLogs);
}

function loadExistingProcessedKeys_(ss) {
  const sh = ss.getSheetByName(SHEET_TABS.ARTICLES);
  const map = {};
  if (!sh || sh.getLastRow() < 2) return map;
  sh.getRange(2, 2, sh.getLastRow() - 1, 1).getValues().forEach(function (r) { if (r[0]) map[String(r[0])] = true; });
  return map;
}

/* =========================================================
 * 5. Web App JSON API (Phase 2)
 * ========================================================= */
function doGet(e) {
  const cache = CacheService.getScriptCache();
  const cached = cache.get('pkos_latest_payload');
  if (cached && !(e && e.parameter && e.parameter.fresh === '1')) return jsonResponse_(JSON.parse(cached));

  try {
    const ss = getSpreadsheet_();
    const payload = {
      meta: { updatedAt: new Date().toISOString(), phase: 3, source: 'apps-script-sheets' },
      articles: readSheetAsObjects_(ss.getSheetByName(SHEET_TABS.ARTICLES)),
      knowledgeLinks: readSheetAsObjects_(ss.getSheetByName(SHEET_TABS.KNOWLEDGE_LINKS)),
      knowledgeMap: readSheetAsObjects_(ss.getSheetByName(SHEET_TABS.KNOWLEDGE_MAP)),
      srsReviews: readSheetAsObjects_(ss.getSheetByName(SHEET_TABS.SRS_REVIEWS)),
      apiLogs: readSheetAsObjects_(ss.getSheetByName(SHEET_TABS.API_LOGS)).slice(-50)
    };
    cache.put('pkos_latest_payload', JSON.stringify(payload), DEFAULT_CONFIG.CACHE_TTL_SECONDS);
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
      ss.getSheetByName(SHEET_TABS.KNOWLEDGE_LINKS).appendRow([l.id, l.articleId, l.articleTitle, l.knowledgeB, l.insightC, (l.tags || []).join(','), l.createdAt, new Date().toISOString()]);
      CacheService.getScriptCache().remove('pkos_latest_payload');
      return jsonResponse_({ ok: true, id: l.id });
    }
    if (body.action === 'saveSrsReview' && body.card) {
      const c = body.card;
      ss.getSheetByName(SHEET_TABS.SRS_REVIEWS).appendRow([c.id, c.question, c.answer, c.intervalIndex, c.intervalDays, c.dueDate, c.lastRating, new Date().toISOString()]);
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
    if (body.action === 'saveContextSnapshot' && body.item) {
      const x = body.item;
      const sh = ensureTab_(ss, SHEET_TABS.CONTEXT_SNAPSHOT, ['snapshotId', 'format', 'summaryText', 'createdAt']);
      sh.appendRow([x.id || ('CTX-' + Date.now()), x.format || 'md', String(x.summaryText || '').slice(0, 45000), new Date().toISOString()]);
      return jsonResponse_({ ok: true });
    }
    // Phase 3: Optional live Gemini 10-step debate coach (secret key stays strictly in Script Properties)
    if (body.action === 'debate') {
      return jsonResponse_(handleDebateCoach_(body));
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
    '규칙: (1) 단순 키워드 개수 나열 금지 (2) 원문에 없는 사실·수치 창작 금지 (3) [FACT]/[INTERPRETATION]/[INFERENCE]/[UNCERTAIN] 구분 필수',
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
  const model = PropertiesService.getScriptProperties().getProperty('GEMINI_MODEL') || DEFAULT_CONFIG.DEFAULT_MODEL;

  if (!apiKey) {
    return {
      ok: true,
      mode: 'offline_fallback',
      reply: '[오프라인 가이드] GEMINI_API_KEY가 스크립트 속성에 없어 구조화 질문으로 대신합니다: "' + stepLabel + '" 단계에서 주장과 근거 중 검증 가능한 [FACT]는 무엇이며, 반대 입장이 가장 먼저 공격할 전제는 무엇인가요?'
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
