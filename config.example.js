/**
 * config.example.js — Personal Knowledge OS (Phase 2)
 *
 * [보안 원칙]
 * - GEMINI_API_KEY, NOTION_TOKEN, NOTION_DATABASE_ID, SHEET_ID, OAuth 토큰 등 모든 비밀값은
 *   절대로 이 파일이나 HTML/JS/CSS에 넣지 마세요.
 * - 비밀값은 오직 Google Apps Script [프로젝트 설정 > 스크립트 속성]에만 저장합니다.
 */
window.PKOS_CONFIG = {
  // 배포한 Google Apps Script 웹 앱 URL (선택 사항)
  // 비워두면 내장 검증 스냅샷 + 브라우저 localStorage 캐시 모드로 안전하게 동작합니다.
  APPS_SCRIPT_WEBAPP_URL: 'https://script.google.com/macros/s/AKfycbzS33i--OwIXoU0J2q6oCKtKGWWorBrCiBG12whQXxJqn8pYItIyCzxtS35lG812JUo/exec',

  // 캐시 유효 시간(분). 연동 실패 시 이전 캐시/스냅샷으로 자동 폴백됩니다.
  CACHE_TTL_MINUTES: 60,

  // 기본 UI 설정
  DEFAULT_DATE: '2026-12-19',
  DEFAULT_PACE: 'core',   // 'core' (핵심 20분) | 'full' (전체 45~60분)
  DEFAULT_MODE: 'prep',   // 'prep' (취업 준비) | 'work' (재직자 전환)

  // 하이브리드 분석 기준 (Code.gs와 동일)
  DEEP_ANALYSIS_LIMIT: 12,

  // 간격 반복 복습(SRS) 주기 (일)
  SRS_INTERVALS_DAYS: [1, 3, 7, 14, 30, 60, 90],

  // 연동 대상 Obsidian 보관함 기준 (My_Growth_OS_v3.2.zip)
  OBSIDIAN_VAULT_NAME: 'My_Growth_OS',
  OBSIDIAN_FOLDERS: {
    inbox: '00_Inbox/',
    moc: '01_MOC/',
    career: '02_Career/',
    english: '03_English/',
    insights: '04_Insights/',
    daily: '05_Daily/',
    templates: '99_Templates/'
  },

  // 자동 동기화 여부 (APPS_SCRIPT_WEBAPP_URL 입력 시에만 true로 변경)
  ENABLE_REMOTE_SYNC: false,

  // 단일 진실 원천(Single Source of Truth) GitHub Pages 배포 파일 목록
  SOURCE_FILES: [
    'index.html',
    'styles.css',
    'app.js',
    'Code.gs',
    'config.example.js',
    'README.md'
  ]
};
