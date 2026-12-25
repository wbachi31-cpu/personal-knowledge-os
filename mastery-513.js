/* Phase 5.34: 2주 마스터리 & 아웃풋 OS (14-Day Sprint) + 14대 핵심 아웃풋 역량 + 나의 18원칙 + YouTube 학습 슬롯 */
(function initMastery513_() {
  'use strict';
  if (window.__pkosMastery513Ready) return;
  window.__pkosMastery513Ready = true;

  const LS_KEY = 'pkos_mastery_513_state_v1';

  function getKstToday() {
    if (typeof window.getKstToday483_ === 'function') return window.getKstToday483_();
    try {
      const parts = new Intl.DateTimeFormat('en-CA', {
        timeZone: 'Asia/Seoul', year: 'numeric', month: '2-digit', day: '2-digit'
      }).formatToParts(new Date());
      const m = {};
      parts.forEach(p => { m[p.type] = p.value; });
      return m.year + '-' + m.month + '-' + m.day;
    } catch (_) {
      return new Date(Date.now() + 9 * 3600 * 1000).toISOString().slice(0, 10);
    }
  }

  const DOMAINS = [
    { id: 'lang', label: '언어' },
    { id: 'econ', label: '경제' },
    { id: 'pol', label: '정치' },
    { id: 'ind', label: '특정 산업' },
    { id: 'custom', label: '커스텀 확장' }
  ];

  const SPRINT_PHASES = [
    {
      id: 'p1', days: 'Day 1–3', title: '본질·지도 그리기',
      tasks: [
        '핵심 질문 3개와 끝판왕 결과물(아웃풋) 1개 정의',
        '1차 공식 자료·입문 지도 1장으로 큰 그림 파악',
        '꼭 알아야 할 핵심 개념 15개만 추려 백지 도식화'
      ]
    },
    {
      id: 'p2', days: 'Day 4–7', title: '핵심 인풋·체득',
      tasks: [
        '검증된 영상·팟캐스트·기사 2건으로 핵심 메커니즘 흡수',
        '번역·요약 대신 내 말 3줄로 재진술(인출 연습)',
        '반복 출현 표현·숫자·사례를 카드/메모로 구조화'
      ]
    },
    {
      id: 'p3', days: 'Day 8–11', title: '체화·압축 암기·실전 시뮬레이션',
      tasks: [
        '1장 압축 치트시트 제작(비본질 과감히 제거)',
        '타이머 켜고 3분 설명·반론 방어 실전 리허설',
        '막히는 구간·약한 근거 3곳만 집중 보완'
      ]
    },
    {
      id: 'p4', days: 'Day 12–14', title: '아웃풋 완성·피드백·검증',
      tasks: [
        '최종 결과물(글/발표안/시트/음성) 완성 및 공개 수준 점검',
        '자기 점검표 또는 타인/AI 비평으로 1차 수정',
        '다음 14일 스프린트로 넘길 핵심 자산 3개 저장'
      ]
    }
  ];

  const OUTPUT_SKILLS = [
    { id: 'speak', name: '말하기', drill: '15분간 핵심 주제 1개를 2분 음성 녹음 후 1회 재녹음' },
    { id: 'write', name: '쓰기', drill: '결론 1줄 + 근거 3줄 + 행동 1줄의 단락 초안 완성' },
    { id: 'read', name: '읽기', drill: '원문 1편 읽고 주장·근거·반론 각 1줄씩 추출' },
    { id: 'memorize', name: '암기하기', drill: '빈칸 인출 카드 10개 백지 복기(힌트 없이)' },
    { id: 'present', name: '발표하기', drill: '핵심 장표 3장 스토리라인을 서서 3분 시연' },
    { id: 'plan', name: '기획하기', drill: '문제→가설→실행안→지표 1장 원페이저 작성' },
    { id: 'market', name: '마케팅하기', drill: '타깃 1명·후킹 헤드라인 3안·CTA 1안 작성' },
    { id: 'operate', name: '운영하기', drill: '반복 업무 1개를 체크리스트 5단계 SOP로 표준화' },
    { id: 'manage', name: '경영하기', drill: '매출·비용·리스크·우선순위 4칸 의사결정 메모' },
    { id: 'explore', name: '탐색하기', drill: '낯선 영역 질문 5개를 만들고 1차 공식 출처 2곳 확인' },
    { id: 'debate', name: '토론하기', drill: '찬성·반대 핵심 논거 각 2개와 재반박 1개 구성' },
    { id: 'excel', name: '엑셀 다루기', drill: '수식·피벗·조건부 서식 중 1가지로 샘플 표 정리' },
    { id: 'doc', name: '문서 작업하기', drill: '제목·요약·표·다음 액션 구조로 깔끔한 1장 문서화' },
    { id: 'ai', name: 'AI 활용하기', drill: '역할·맥락·제약·검증 기준을 넣은 프롬프트 1개 실전 테스트' }
  ];

  const PRINCIPLES_18 = [
    '1. 팔짱끼지 않기 — 관찰자로 머물지 않고 직접 손을 움직여 검증한다.',
    '2. 본질과 비본질 구분 — 지금 승부를 가르는 20%에 시간과 에너지를 쏟는다.',
    '3. 되는 방법 찾기 — 안 되는 이유를 나열하기 전에 가능한 우회로를 2개 찾는다.',
    '4. 페이커/무릎 수준의 영역 장악 — 기본기를 무의식 수준까지 반복해 압도한다.',
    '5. 아웃풋 우선 원칙 — 인풋 1시간이면 반드시 최소 15분의 산출물로 마무리한다.',
    '6. 백지 인출로 확인 — 눈으로 아는 것과 말·글로 꺼낼 수 있는 것은 다르다.',
    '7. 매일 작게, 끊김 없이 — 완벽한 하루보다 연속된 15분 루틴이 더 강하다.',
    '8. 숫자와 사실로 말하기 — 느낌이나 추측 대신 검증 가능한 근거를 붙인다.',
    '9. 질문의 질을 높이기 — 막히면 좋은 답을 찾기 전에 질문부터 다시 쓴다.',
    '10. 기록은 미래의 나에게 보내는 자산 — 다시 찾을 수 있는 구조로 남긴다.',
    '11. 즉시 피드백 수용 — 실수를 숨기지 않고 다음 시도의 수정 지점으로 쓴다.',
    '12. 에너지와 컨디션 관리 — 수면·운동·호흡이 무너지면 판단력도 무너진다.',
    '13. 단순함과 명료함 — 복잡한 생각을 누구나 이해할 수 있는 짧은 문장으로 바꾼다.',
    '14. 장기 신뢰 우선 — 단기 편의보다 약속·품질·정직을 지킨다.',
    '15. 도구에 휘둘리지 않기 — AI·앱은 속도를 높이는 조교, 판단 주체는 나다.',
    '16. 비교는 어제의 나와 — 남의 결과보다 어제 대비 오늘의 1% 진전을 본다.',
    '17. 마무리와 정리 습관 — 시작한 일은 체크·저장·다음 단계 지정으로 닫는다.',
    '18. 즐기며 오래 가기 — 호기심과 재미를 잃지 않는 지속 가능한 페이스를 지킨다.'
  ];

  // Real verified YouTube links already present inside app.js (zero fabricated URLs)
  const VERIFIED_YT_LINKS = [
    { title: 'Fluent Forever 핵심 — 번역가J in NY', url: 'https://www.youtube.com/watch?v=fF4Jz9wFFHU' },
    { title: 'Fluent Forever 핵심 — 쏘로그 | Tholog', url: 'https://www.youtube.com/watch?v=RbjgxCl9B98' },
    { title: 'Fluent Forever 핵심 — 이기는 법 | 리차드', url: 'https://www.youtube.com/watch?v=844J4_dkyT0' },
    { title: '리듬·최소 교정·A2~B1 — 김원샷 × Laura 코치', url: 'https://www.youtube.com/watch?v=pikd43bPxNc&t=546s' },
    { title: '돈 한 푼 안 쓰고 영어 정복하기: 무료 사이트 BEST 10', url: 'https://www.youtube.com/watch?v=Wf5t9ww2bFg' },
    { title: 'The Modern Middle East, Explained', url: 'https://www.youtube.com/watch?v=bLOEhycMG78' }
  ];

  function loadState() {
    try {
      const raw = localStorage.getItem(LS_KEY);
      if (raw) return JSON.parse(raw);
    } catch (_) {}
    return {
      domain: 'lang',
      customDomain: '',
      currentDay: 1,
      phaseChecks: {},
      outputNote: '',
      skillChecks: {},
      principlesByDate: {},
      customYtItems: []
    };
  }

  function saveState(st) {
    try { localStorage.setItem(LS_KEY, JSON.stringify(st)); } catch (_) {}
    syncCoachSummary(st);

  }

  function injectStyles() {
    if (document.getElementById('pkosMastery513Styles')) return;
    const style = document.createElement('style');
    style.id = 'pkosMastery513Styles';
    style.textContent = `
      #pkosMastery513Panel {
        position: relative; z-index: 20; scroll-margin-top: 90px;
        max-width: 1080px; margin: 16px auto 32px; padding: 20px;
        border-radius: 16px; border: 1px solid rgba(15,118,110,.22);
        background: var(--card, #fffdf8); color: var(--ink, #1f2937);
        box-shadow: 0 8px 24px rgba(15,23,42,.06);
      }
      @media (min-width: 1180px) {
        #pkosMastery513Panel {
          max-width: calc(100% - 370px);
          margin: 16px 260px 32px 104px;
        }
      }
      #pkosMastery513Panel[hidden] { display: none !important; }
      .m513-head { display:flex; flex-wrap:wrap; align-items:center; justify-content:space-between; gap:10px; margin-bottom:14px; }
      .m513-kicker { font-size:11px; font-weight:800; letter-spacing:.03em; color:#0f766e; background:rgba(15,118,110,.1); padding:3px 9px; border-radius:999px; display:inline-block; margin-bottom:4px; }
      .m513-title { margin:0; font-size:20px; font-weight:800; }
      .m513-row { display:flex; flex-wrap:wrap; gap:6px; align-items:center; }
      .m513-chip { border:1px solid rgba(15,23,42,.15); background:#fff; color:#1f2937; border-radius:999px; padding:5px 11px; font-size:12px; font-weight:600; cursor:pointer; }
      .m513-chip.is-active { background:#0f766e; color:#fff; border-color:#0f766e; }
      .m513-grid { display:grid; grid-template-columns:repeat(auto-fit, minmax(240px, 1fr)); gap:10px; margin-top:10px; }
      .m513-card { border:1px solid rgba(15,23,42,.1); border-radius:12px; padding:12px; background:rgba(255,255,255,.72); }
      .m513-card h4 { margin:0 0 8px; font-size:13px; font-weight:800; color:#0f766e; }
      .m513-check { display:flex; align-items:flex-start; gap:7px; font-size:12px; line-height:1.45; margin-bottom:6px; cursor:pointer; }
      .m513-check input { margin-top:2px; accent-color:#0f766e; }
      .m513-sec { margin-top:18px; padding-top:14px; border-top:1px dashed rgba(15,23,42,.14); }
      .m513-sec-head { display:flex; flex-wrap:wrap; justify-content:space-between; align-items:center; gap:8px; margin-bottom:8px; }
      .m513-sec-head h3 { margin:0; font-size:15px; font-weight:800; }
      .m513-stat { font-size:12px; font-weight:700; color:#0f766e; background:rgba(15,118,110,.09); padding:2px 9px; border-radius:999px; }
      .m513-input, .m513-textarea {
        width:100%; box-sizing:border-box; border:1px solid rgba(15,23,42,.18);
        border-radius:8px; padding:7px 9px; font-size:12px; background:#fff; color:#1f2937;
      }
      .m513-textarea { min-height:66px; resize:vertical; }
      .m513-yt-list { display:grid; grid-template-columns:repeat(auto-fit, minmax(260px, 1fr)); gap:8px; margin-top:8px; }
      .m513-yt-item { border:1px solid rgba(15,23,42,.1); border-radius:10px; padding:8px 10px; font-size:12px; background:#fff; }
      .m513-yt-item a { color:#0f766e; font-weight:700; text-decoration:none; }
      .m513-yt-item a:hover { text-decoration:underline; }
      .m513-coach-box { margin-top:8px; padding:7px 9px; border-radius:8px; background:rgba(15,118,110,.08); border:1px solid rgba(15,118,110,.2); font-size:11px; line-height:1.45; }
      #navMasteryBtn513.is-active { background:#0f766e !important; color:#fff !important; border-color:#0f766e !important; }
      [data-theme="dark"] #pkosMastery513Panel, body.dark-mode #pkosMastery513Panel { background:#1e1c1a; color:#f3f4f6; border-color:rgba(45,212,191,.28); }
      [data-theme="dark"] .m513-card, [data-theme="dark"] .m513-yt-item, [data-theme="dark"] .m513-input, [data-theme="dark"] .m513-textarea, [data-theme="dark"] .m513-chip:not(.is-active) {
        background:#292524; color:#f3f4f6; border-color:rgba(255,255,255,.16);
      }
      @media (max-width: 640px) {
        #pkosMastery513Panel { margin: 10px 8px 24px; padding: 12px; }
        .m513-title { font-size: 17px; }
      }
    `;
    document.head.appendChild(style);
  }

  function syncCoachSummary(st) {
    const today = getKstToday();
    const skillDone = OUTPUT_SKILLS.filter(s => st.skillChecks && st.skillChecks[s.id]).length;
    const pToday = (st.principlesByDate && st.principlesByDate[today]) || {};
    const pDone = PRINCIPLES_18.filter((_, i) => pToday[i]).length;
    const dom = DOMAINS.find(d => d.id === st.domain)?.label || '언어';
    const domTxt = st.domain === 'custom' && st.customDomain ? st.customDomain : dom;

    const rail = document.querySelector('#studyCoachRail, .study-coach-rail, [id*="studyCoach"], .sc-i18n-note-424')?.parentElement;
    if (!rail) return;
    let box = document.getElementById('m513CoachSync');
    if (!box) {
      box = document.createElement('div');
      box.id = 'm513CoachSync';
      box.className = 'm513-coach-box';
      rail.appendChild(box);
    }
    box.innerHTML = `<strong>⚡ v${esc(window.PKOS_VERSION || "5.21")} · 2주 마스터리 (${domTxt})</strong><br>Day ${st.currentDay}/14 · 아웃풋 역량 <strong>${skillDone}/14</strong> · 18원칙 <strong>${pDone}/18</strong>`;
  }

  function esc(s) {
    return String(s || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }

  function renderPanel() {
    const panel = document.getElementById('pkosMastery513Panel');
    if (!panel) return;
    const st = loadState();
    const today = getKstToday();
    const pToday = (st.principlesByDate && st.principlesByDate[today]) || {};
    const skillDone = OUTPUT_SKILLS.filter(s => st.skillChecks && st.skillChecks[s.id]).length;
    const pDone = PRINCIPLES_18.filter((_, i) => pToday[i]).length;

    const domainChips = DOMAINS.map(d =>
      `<button type="button" class="m513-chip ${st.domain === d.id ? 'is-active' : ''}" data-m513-domain="${d.id}">${d.label}</button>`
    ).join('');

    const dayOptions = Array.from({ length: 14 }, (_, i) =>
      `<option value="${i + 1}" ${Number(st.currentDay) === i + 1 ? 'selected' : ''}>Day ${i + 1}</option>`
    ).join('');

    const phaseHtml = SPRINT_PHASES.map(ph => {
      const items = ph.tasks.map((t, ti) => {
        const key = `${st.domain}|${ph.id}|${ti}`;
        const checked = !!(st.phaseChecks && st.phaseChecks[key]);
        return `<label class="m513-check"><input type="checkbox" data-m513-phase="${esc(key)}" ${checked ? 'checked' : ''}><span>${esc(t)}</span></label>`;
      }).join('');
      return `<div class="m513-card"><h4>${ph.days} · ${ph.title}</h4>${items}</div>`;
    }).join('');

    const skillsHtml = OUTPUT_SKILLS.map(s => {
      const checked = !!(st.skillChecks && st.skillChecks[s.id]);
      return `<label class="m513-card m513-check" style="margin:0;"><input type="checkbox" data-m513-skill="${s.id}" ${checked ? 'checked' : ''}><span><strong>${s.name}</strong><br><span style="opacity:.82;">${esc(s.drill)}</span></span></label>`;
    }).join('');

    const principlesHtml = PRINCIPLES_18.map((txt, idx) => {
      const checked = !!pToday[idx];
      return `<label class="m513-check" style="margin:0;"><input type="checkbox" data-m513-principle="${idx}" ${checked ? 'checked' : ''}><span>${esc(txt)}</span></label>`;
    }).join('');

    const customYtHtml = (st.customYtItems || []).map((it, idx) =>
      `<div class="m513-yt-item"><a href="${esc(it.url)}" target="_blank" rel="noopener noreferrer">${esc(it.title || it.url)} ↗</a><br><span style="opacity:.82;">${esc((it.note || '').slice(0, 120))}</span> <button type="button" data-m513-del-yt="${idx}" style="margin-left:6px;font-size:11px;cursor:pointer;">삭제</button></div>`
    ).join('');

    const repoYtHtml = VERIFIED_YT_LINKS.map(it =>
      `<div class="m513-yt-item"><a href="${esc(it.url)}" target="_blank" rel="noopener noreferrer">${esc(it.title)} ↗</a><br><span style="opacity:.72;">기존 앱 검증 링크</span></div>`
    ).join('');

    panel.innerHTML = `
      <div class="m513-head">
        <div>
          <span class="m513-kicker">v${esc(window.PKOS_VERSION || "5.21")} · 2주 마스터리 &amp; 아웃풋 OS</span>
          <h2 class="m513-title">14일 스프린트 · 14대 역량 · 나의 18원칙</h2>
        </div>
        <div class="m513-row">
          <select id="m513DaySel" class="m513-chip" aria-label="현재 스프린트 일차">${dayOptions}</select>
          <button type="button" class="m513-chip" id="m513CloseBtn">닫기 ✕</button>
        </div>
      </div>

      <div class="m513-row" style="margin-bottom:8px;justify-content:space-between;">
        <div class="m513-row">
          ${domainChips}
          ${st.domain === 'custom' ? `<input id="m513CustomDom" class="m513-input" style="max-width:220px;" placeholder="커스텀 도메인명 입력" value="${esc(st.customDomain)}">` : ''}
        </div>
        <div class="m513-row">
          <button type="button" class="m513-chip" id="m519BackupBtn">☁ 시트 백업</button>
          <button type="button" class="m513-chip" id="m519RestoreBtn">↻ 시트 복원</button>
          <span class="m513-stat" id="m519SyncStatus" style="font-size:11px;opacity:.8;">localStorage 저장 중</span>
        </div>
      </div>

      ${(() => {
        const curDomObj = DOMAINS.find(d => d.id === st.domain);
        const curDomLbl = st.domain === 'custom' ? (st.customDomain || '커스텀') : (curDomObj ? curDomObj.label : '언어');
        const headEl = document.querySelector('#appMain h2, #appMain .card-title, #appMain article h3');
        const liveHeadline = headEl ? String(headEl.textContent || '').replace(/\s+/g, ' ').trim().slice(0, 72) : '';
        const langPick = (typeof window.pickLangCards514_ === 'function') ? (window.pickLangCards514_(today) || [])[0] : null;
        const liveShadow = (typeof window.pickLivePodcastShadow516_ === 'function') ? window.pickLivePodcastShadow516_(today) : null;
        return `<div class="m513-card" id="m519AutoMissionBox" style="margin-bottom:10px;border-left:3px solid #0f766e;">
          <div class="m513-row" style="justify-content:space-between;margin-bottom:4px;">
            <strong style="font-size:13px;">🎯 오늘의 자동 스프린트 미션 · Day ${st.currentDay}/14 (${esc(curDomLbl)} · ${today})</strong>
            <span class="m513-stat">실데이터 자동 연동</span>
          </div>
          <div style="font-size:12px;line-height:1.55;">
            <div>• <strong>오늘의 브리핑 연결:</strong> ${esc(liveHeadline || (langPick ? langPick.theme : '오늘 브리핑 핵심 문장 1개 요약'))}</div>
            <div>• <strong>3열 핵심 테마:</strong> ${esc(langPick ? (langPick.theme + ' — ' + langPick.ko.slice(0, 48)) : '오늘의 다국어 비교 카드 1장 인출')}</div>
            <div>• <strong>실전 스크립트 섀도잉:</strong> ${esc(liveShadow ? (liveShadow.label + ': ' + liveShadow.sentence.slice(0, 68)) : (VERIFIED_YT_LINKS[st.currentDay % VERIFIED_YT_LINKS.length].title + ' 핵심 문장 3회 낭독'))}</div>
          </div>
        </div>`;
      })()}

      <div class="m513-grid">${phaseHtml}</div>
      <div style="margin-top:10px;">
        <textarea id="m513OutputNote" class="m513-textarea" placeholder="오늘의 핵심 아웃풋 메모(자동 저장 · localStorage)">${esc(st.outputNote)}</textarea>
      </div>

      <div class="m513-sec">
        <div class="m513-sec-head">
          <h3>14대 핵심 아웃풋 역량 (일일 15분 훈련)</h3>
          <span class="m513-stat" id="m513SkillStat">${skillDone}/14 완료</span>
        </div>
        <div class="m513-grid">${skillsHtml}</div>
      </div>

      <div class="m513-sec">
        <div class="m513-sec-head">
          <h3>나의 18원칙 (Identity Charter · ${today})</h3>
          <div class="m513-row">
            <span class="m513-stat" id="m513PStat">${pDone}/18 체크</span>
            <button type="button" class="m513-chip" id="m513CheckAllP">오늘 전체 체크</button>
          </div>
        </div>
        <div class="m513-grid" style="grid-template-columns:repeat(auto-fit, minmax(300px, 1fr));">${principlesHtml}</div>
      </div>

      <div class="m513-sec">
        <div class="m513-sec-head">
          <h3>YouTube 학습 링크·스크립트 인풋 슬롯</h3>
          <span class="m513-stat">저장소 검증 링크 ${VERIFIED_YT_LINKS.length}건 연동</span>
        </div>
        <div class="m513-row" style="gap:8px;margin-bottom:6px;">
          <input id="m513YtUrl" class="m513-input" style="flex:1 1 220px;" placeholder="YouTube 영상 주소 붙여넣기 (예: youtube.com/watch?v=영상ID)">
          <input id="m513YtTitle" class="m513-input" style="flex:1 1 180px;" placeholder="제목(선택)">
        </div>
        <div class="m513-row" style="gap:8px;">
          <textarea id="m513YtNote" class="m513-textarea" style="min-height:46px;flex:1;" placeholder="스크립트 발췌 / 핵심 표현 3개 / 아웃풋 훈련 메모 붙여넣기"></textarea>
          <button type="button" class="m513-chip is-active" id="m513AddYtBtn" style="white-space:nowrap;padding:10px 14px;">+ 로컬 추가</button>
        </div>
        <div class="m513-yt-list">${customYtHtml}${repoYtHtml}</div>
      </div>

      <div class="m513-sec" id="m519QuickAddSec">
        <div class="m513-sec-head">
          <h3>⚡ 유튜브/팟캐스트 스크립트 빠른 추가 (실시간 풀 즉시 반영)</h3>
          <span class="m513-stat" id="m519QuickStatus">오프라인 즉시 반영</span>
        </div>
        <div class="m513-row" style="gap:6px;margin-bottom:6px;">
          <input id="m519QuickTitle" class="m513-input" style="flex:1 1 200px;" placeholder="제목 (필수)">
          <input id="m519QuickChannel" class="m513-input" style="flex:1 1 140px;" placeholder="채널명 (예: 파이아키아)">
          <select id="m519QuickLang" class="m513-chip" aria-label="언어">
            <option value="ko">KO</option>
            <option value="en">EN</option>
            <option value="zh">ZH</option>
            <option value="ja">JA</option>
            <option value="es">ES</option>
          </select>
        </div>
        <div class="m513-row" style="gap:6px;margin-bottom:6px;">
          <input id="m519QuickUrl" class="m513-input" style="flex:1 1 240px;" placeholder="https:// 영상·에피소드 URL (선택)">
        </div>
        <div class="m513-row" style="gap:6px;">
          <textarea id="m519QuickSnippet" class="m513-textarea" style="min-height:48px;flex:1;" placeholder="스크립트 발췌 문장 / 핵심 표현"></textarea>
          <button type="button" class="m513-chip is-active" id="m519QuickAddBtn" style="white-space:nowrap;padding:10px 14px;">+ 풀에 추가</button>
        </div>
      </div>
    `;

    panel.querySelectorAll('[data-m513-domain]').forEach(btn => {
      btn.addEventListener('click', () => {
        st.domain = btn.getAttribute('data-m513-domain');
        saveState(st);
        renderPanel();
      });
    });
    const cd = panel.querySelector('#m513CustomDom');
    if (cd) cd.addEventListener('input', () => { st.customDomain = cd.value; saveState(st); });
    const ds = panel.querySelector('#m513DaySel');
    if (ds) ds.addEventListener('change', () => { st.currentDay = Number(ds.value) || 1; saveState(st); });
    const note = panel.querySelector('#m513OutputNote');
    if (note) note.addEventListener('input', () => { st.outputNote = note.value; saveState(st); });

    panel.querySelectorAll('[data-m513-phase]').forEach(cb => {
      cb.addEventListener('change', () => {
        st.phaseChecks = st.phaseChecks || {};
        st.phaseChecks[cb.getAttribute('data-m513-phase')] = cb.checked;
        saveState(st);
      });
    });
    panel.querySelectorAll('[data-m513-skill]').forEach(cb => {
      cb.addEventListener('change', () => {
        st.skillChecks = st.skillChecks || {};
        st.skillChecks[cb.getAttribute('data-m513-skill')] = cb.checked;
        saveState(st);
        const done = OUTPUT_SKILLS.filter(s => st.skillChecks[s.id]).length;
        const el = panel.querySelector('#m513SkillStat');
        if (el) el.textContent = `${done}/14 완료`;
      });
    });
    panel.querySelectorAll('[data-m513-principle]').forEach(cb => {
      cb.addEventListener('change', () => {
        st.principlesByDate = st.principlesByDate || {};
        st.principlesByDate[today] = st.principlesByDate[today] || {};
        st.principlesByDate[today][cb.getAttribute('data-m513-principle')] = cb.checked;
        saveState(st);
        const done = PRINCIPLES_18.filter((_, i) => st.principlesByDate[today][i]).length;
        const el = panel.querySelector('#m513PStat');
        if (el) el.textContent = `${done}/18 체크`;
      });
    });
    const allP = panel.querySelector('#m513CheckAllP');
    if (allP) allP.addEventListener('click', () => {
      st.principlesByDate = st.principlesByDate || {};
      st.principlesByDate[today] = {};
      PRINCIPLES_18.forEach((_, i) => { st.principlesByDate[today][i] = true; });
      saveState(st);
      renderPanel();
    });
    const addYt = panel.querySelector('#m513AddYtBtn');
    if (addYt) addYt.addEventListener('click', () => {
      const url = (panel.querySelector('#m513YtUrl')?.value || '').trim();
      const title = (panel.querySelector('#m513YtTitle')?.value || '').trim();
      const ynote = (panel.querySelector('#m513YtNote')?.value || '').trim();
      if (!/^https:\/\/(www\.)?(youtube\.com|youtu\.be)\//i.test(url)) return;
      st.customYtItems = st.customYtItems || [];
      st.customYtItems.unshift({ url, title: title || url, note: ynote, savedAt: new Date().toISOString() });
      saveState(st);
      renderPanel();
    });
    panel.querySelectorAll('[data-m513-del-yt]').forEach(btn => {
      btn.addEventListener('click', () => {
        const idx = Number(btn.getAttribute('data-m513-del-yt'));
        if (Array.isArray(st.customYtItems)) st.customYtItems.splice(idx, 1);
        saveState(st);
        renderPanel();
      });
    });

    const getWebAppUrl519 = () => {
      const cfg = window.PKOS_CONFIG || window.CONFIG || {};
      const u = String(cfg.WEB_APP_URL || cfg.APPS_SCRIPT_URL || cfg.apiUrl || '').trim();
      return /^https:\/\//.test(u) ? u : '';
    };
    const setSyncStatus = txt => {
      const el = document.getElementById('m519SyncStatus');
      if (el) el.textContent = txt;
    };

    const bkBtn = document.getElementById('m519BackupBtn');
    if (bkBtn) bkBtn.addEventListener('click', async () => {
      const url = getWebAppUrl519();
      if (!url) { setSyncStatus('오프라인(URL 미설정) · 로컬 저장 유지'); return; }
      try {
        setSyncStatus('시트 백업 중…');
        const r = await fetch(url, {
          method: 'POST',
          headers: { 'Content-Type': 'text/plain;charset=utf-8' },
          body: JSON.stringify({ action: 'saveMasteryState', state: { key: 'default', data: loadState() } })
        });
        const j = r.ok ? await r.json() : null;
        setSyncStatus(j && j.ok ? '시트 백업 완료 ✓' : '백업 실패 · 로컬 저장 유지');
      } catch (_e) {
        setSyncStatus('오프라인/네트워크 오류 · 로컬 저장 유지');
      }
    });

    const rsBtn = document.getElementById('m519RestoreBtn');
    if (rsBtn) rsBtn.addEventListener('click', async () => {
      const url = getWebAppUrl519();
      if (!url) { setSyncStatus('오프라인(URL 미설정) · 로컬 데이터 유지'); return; }
      try {
        setSyncStatus('시트 복원 중…');
        const sep = url.includes('?') ? '&' : '?';
        const r = await fetch(url + sep + 'action=masteryState&key=default');
        const j = r.ok ? await r.json() : null;
        if (j && j.ok && j.found && j.state && j.state.data) {
          saveState(j.state.data);
          renderPanel();
          setSyncStatus('시트 복원 완료 ✓');
        } else {
          setSyncStatus('저장된 시트 백업 없음');
        }
      } catch (_e) {
        setSyncStatus('오프라인/복원 실패 · 로컬 데이터 유지');
      }
    });

    const qaBtn = document.getElementById('m519QuickAddBtn');
    if (qaBtn) qaBtn.addEventListener('click', async () => {
      const title = String((document.getElementById('m519QuickTitle') || {}).value || '').replace(/\s+/g, ' ').trim();
      const channel = String((document.getElementById('m519QuickChannel') || {}).value || '직접 추가').replace(/\s+/g, ' ').trim();
      const lang = String((document.getElementById('m519QuickLang') || {}).value || 'ko').trim();
      const rawUrl = String((document.getElementById('m519QuickUrl') || {}).value || '').trim();
      const videoUrl = /^https:\/\//.test(rawUrl) ? rawUrl : '';
      const snippet = String((document.getElementById('m519QuickSnippet') || {}).value || title).replace(/\s+/g, ' ').trim();
      const stEl = document.getElementById('m519QuickStatus');
      if (!title || title.length < 2) {
        if (stEl) stEl.textContent = '제목을 2자 이상 입력하세요';
        return;
      }
      const item = {
        id: 'qa519-' + Date.now(),
        date: getKstToday(),
        channel,
        lang,
        title,
        videoUrl,
        transcriptSnippet: snippet,
        expressions: [title.slice(0, 28)],
        keywords: title.split(/\s+/).filter(w => w.length >= 2).slice(0, 4)
      };
      let addedMsg = '로컬 저장 완료';
      if (typeof window.mergeLiveYouTubePool517_ === 'function') {
        const res = window.mergeLiveYouTubePool517_([item], true);
        addedMsg = `반영 완료 (시각:${res.visualTotal}·3열:${res.langTotal}·섀도잉:${res.shadowTotal})`;
      }
      if (stEl) stEl.textContent = addedMsg;
      const url = getWebAppUrl519();
      if (url) {
        try {
          fetch(url, {
            method: 'POST',
            headers: { 'Content-Type': 'text/plain;charset=utf-8' },
            body: JSON.stringify({ action: 'saveYoutubeScript', item })
          }).catch(() => {});
        } catch (_e) {}
      }
      ['m519QuickTitle', 'm519QuickChannel', 'm519QuickUrl', 'm519QuickSnippet'].forEach(id => {
        const el = document.getElementById(id);
        if (el) el.value = '';
      });
    });
    const closeBtn = panel.querySelector('#m513CloseBtn');
    if (closeBtn) closeBtn.addEventListener('click', () => togglePanel(false));

    syncCoachSummary(st);
  }

  function togglePanel(show) {
    const panel = document.getElementById('pkosMastery513Panel');
    const navBtn = document.getElementById('navMasteryBtn513');
    if (!panel) return;
    const next = (typeof show === 'boolean') ? show : panel.hidden;
    panel.hidden = !next;
    if (navBtn) navBtn.classList.toggle('is-active', next);
    if (next) {
      renderPanel();
      panel.scrollIntoView({ behavior: 'instant', block: 'start' });
    }
  }

  function mount() {
    injectStyles();
    const navBar = document.getElementById('navGroupsBar418');
    if (navBar && !document.getElementById('navMasteryBtn513')) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.id = 'navMasteryBtn513';
      btn.className = navBar.querySelector('button')?.className || '';
      btn.textContent = '2주 마스터리';
      btn.addEventListener('click', () => togglePanel());
      navBar.appendChild(btn);
      if (!navBar.__pkosMastery520AutoClose) {
        navBar.__pkosMastery520AutoClose = true;
        navBar.addEventListener('click', ev => {
          const clickedBtn = ev.target && ev.target.closest ? ev.target.closest('button') : null;
          if (!clickedBtn || clickedBtn.id === 'navMasteryBtn513') return;
          const p = document.getElementById('pkosMastery513Panel');
          if (p && !p.hidden) togglePanel(false);
        }, true);
      }
    }
    if (!document.getElementById('pkosMastery513Panel')) {
      const panel = document.createElement('section');
      panel.id = 'pkosMastery513Panel';
      panel.hidden = true;
      const mainEl = document.getElementById('appMain') || document.querySelector('main');
      if (mainEl && mainEl.parentElement) mainEl.parentElement.insertBefore(panel, mainEl);
      else document.body.appendChild(panel);
    }
    syncCoachSummary(loadState());
  }

  window.pkosToggleMastery513_ = togglePanel;
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => setTimeout(mount, 450));
  } else {
    setTimeout(mount, 450);
  }
})();
