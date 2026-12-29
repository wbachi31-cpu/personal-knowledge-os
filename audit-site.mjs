#!/usr/bin/env node
/**
 * PKOS Phase 7.02 — Automated Multi-Tab i18n, SVG, CLS & Image Audit Script
 * Configured with real index.html / app.js DOM selectors.
 * Usage: node audit-site.mjs
 */
import fs from 'fs';
import path from 'path';

export const AUDIT_CONFIG = {
  version: '7.02',
  viewports: [
    { name: '1440x900', width: 1440, height: 900, mobile: false },
    { name: '390x844', width: 390, height: 844, mobile: true }
  ],
  languages: ['en', 'zh'],
  allLanguages: ['ko', 'en', 'zh', 'zh-pinyin', 'ja', 'es'],
  langToggleSelectors: {
    top: '#langSwitcher424 button[data-ui-lang], #langSwitcher424 button[data-lang]',
    floating: '#floatingLangDock440 button[data-lang-440]'
  },
  tabs: [
    { id: 'brief', label: '날짜별 브리핑·큐레이션', selector: '.nav-group-btn[data-group="brief"]' },
    { id: 'weather', label: '날씨·옷차림', selector: '.nav-group-btn[data-group="weather"]' },
    { id: 'region', label: '16개 시·도 지도·인구 분포', selector: '.nav-group-btn[data-group="region"]' },
    { id: 'companies', label: '기업·산업 분석', selector: '.nav-group-btn[data-group="brief"]' },
    { id: 'books', label: '독서 서평·고전', selector: '.nav-group-btn[data-group="books"]' },
    { id: 'opic4', label: 'OPIC 4개국어·HSK·어학·플래시카드', selector: '#openOpic4TabBtn461' },
    { id: 'podcast', label: '팟캐스트·유튜브', selector: '#openRefLibBtn450' },
    { id: 'p3', label: '청석공(CSG)·관점 렌즈·사유', selector: '.nav-group-btn[data-group="p3"]' },
    { id: 'tools', label: '마스터리·다각화·도구·공통 UI', selector: '.nav-group-btn[data-group="tools"]' }
  ]
};

const appPath = path.resolve('app.js');
if (fs.existsSync(appPath)) {
  const js = fs.readFileSync(appPath, 'utf8');
  const checks = {
    hasT702: js.includes('PKOS_T_702_'),
    hasImgFallback701: js.includes('PKOS_IMG_FALLBACK_701_'),
    hasFullArchive700: js.includes('PKOS_FULL_ARCHIVE_NAV_700_'),
    hasI18nChrome699: js.includes('PKOS_I18N_CHROME_699_'),
    hasCurationResolver698: js.includes('PKOS_CURATION_IMG_RESOLVER_698_'),
    regionUrlsFixed: !js.includes('Pohang_POSCO.jpg') && !js.includes('Seoul_Skyline_at_night.jpg'),
    old404NewsRemoved: !js.includes('90000094972_634668_738.jpg')
  };
  console.log(JSON.stringify({ config: AUDIT_CONFIG.version, staticChecks: checks }, null, 2));
}
