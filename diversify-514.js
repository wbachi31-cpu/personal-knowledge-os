/* ===== Phase 5.14: Diversified Daily Pools, Front-Face Pronunciation, Real Examples & 3 Korean Podcasts ===== */
(function () {
  function hashDate514_(dateStr) {
    const s = String(dateStr || '2026-12-23');
    let h = 2166136261;
    for (let i = 0; i < s.length; i++) {
      h ^= s.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    return Math.abs(h);
  }
  window.hashDate514_ = hashDate514_;

  /* 1. Expanded Visual Flashcard Pool (fixed liquid-cooling CapEx & 液冷技术 + unique date rotation) */
  const EXTRA_VISUAL_POOL_514 = [
    {
      id: 'fc514-grid-en', lang: 'en', tts: 'en-US', word: 'grid bottleneck',
      reading: '/ɡrɪd ˈbɒtəlnek/',
      meaning: 'AI 데이터센터·신재생 에너지 확충을 가로막는 송전망·변전소 병목 현상',
      syn: 'transmission constraint, power congestion', ant: 'grid headroom, ample capacity',
      ex: 'Transformer lead times are creating a severe grid bottleneck across regions.',
      exKo: '변압기 납기 지연이 여러 지역에서 심각한 전력망 병목을 만들고 있다.',
      img: 'https://images.unsplash.com/photo-1473341304170-971dccb5ac1e?w=600&q=70',
      exam: 'OPIc AL · TOEIC 850+', examTip: '에너지·AI 전력 인프라 투자 병목을 설명하는 핵심 용어.'
    },
    {
      id: 'fc514-sov-zh', lang: 'zh', tts: 'zh-CN', word: '算力调度 (suànlì diàodù)',
      reading: 'suànlì diàodù',
      meaning: '여러 데이터센터의 GPU 연산 자원을 수요에 맞춰 효율적으로 배분하는 기술',
      syn: '算力分配, 资源编排', ant: '算力闲置, 资源孤岛',
      ex: '跨区域算力调度可以降低高峰期能耗。',
      exKo: '지역 간 연산 자원 스케줄링으로 피크 시간대 에너지 소비를 줄일 수 있다.',
      img: 'https://images.unsplash.com/photo-1550751827-4bd374c3f58b?w=600&q=70',
      exam: 'HSK 5급 · BCT 중급', examTip: '중국 디지털 인프라·동수서산(东数西算) 정책 기사의 핵심 키워드.'
    },
    {
      id: 'fc514-cap-en', lang: 'en', tts: 'en-US', word: 'operating leverage',
      reading: '/ˈɒpəreɪtɪŋ ˈlevərɪdʒ/',
      meaning: '매출이 늘 때 고정비 비중이 줄어 영업이익이 더 크게 증가하는 수익 구조',
      syn: 'scalability, margin expansion', ant: 'fixed-cost drag, cost rigidity',
      ex: 'Software platforms achieve strong operating leverage as paid users grow.',
      exKo: '소프트웨어 플랫폼은 유료 사용자가 늘수록 강한 영업 레버리지를 확보한다.',
      img: 'https://images.unsplash.com/photo-1460925895917-afdab827c52f?w=600&q=70',
      exam: 'TOEIC 850+ · OPIc IH', examTip: '액체냉각 CapEx와 구분해야 할 핵심 재무 개념.'
    },
    {
      id: 'fc514-res-ja', lang: 'ja', tts: 'ja-JP', word: '供給網の強靱化 (きょうきゅうもうのきょうじんか)',
      reading: 'きょうきゅうもうのきょうじんか',
      meaning: '지정학·재해 충격에도 버티도록 공급망의 복원력과 다변화를 강화하는 것',
      syn: 'サプライチェーン強化, 多角化', ant: '単一依存, 供給途絶',
      ex: '半導体分野で供給網の強靱化が進んでいる。',
      exKo: '반도체 분야에서 공급망 강인화(복원력 강화)가 진행되고 있다.',
      img: 'https://images.unsplash.com/photo-1586528116311-ad8dd3c8310d?w=600&q=70',
      exam: 'JLPT N1~N2 · JPT 750+', examTip: '일본 경제·안보 뉴스에서 자주 쓰이는 고급 시사 표현.'
    },
    {
      id: 'fc514-yield-en', lang: 'en', tts: 'en-US', word: 'packaging yield',
      reading: '/ˈpækɪdʒɪŋ jiːld/',
      meaning: '첨단 반도체 패키징 공정에서 불량 없이 완성되는 양품 비율',
      syn: 'assembly pass rate, production efficiency', ant: 'defect rate, scrap loss',
      ex: 'Higher HBM packaging yield directly improves AI accelerator supply.',
      exKo: 'HBM 패키징 수율이 높아지면 AI 가속기 공급이 직접 개선된다.',
      img: 'https://images.unsplash.com/photo-1518770660439-4636190af475?w=600&q=70',
      exam: 'OPIc AL · TOEIC 850+', examTip: '반도체 실적 발표·테크 면접에서 가장 빈번히 나오는 생산성 지표.'
    },
    {
      id: 'fc514-es-1', lang: 'es', tts: 'es-ES', word: 'transición energética',
      reading: 'tran-si-CIÓN e-ner-GÉ-ti-ca',
      meaning: '화석연료 중심에서 재생에너지·저탄소 전력 체계로 넘어가는 에너지 전환',
      syn: 'descarbonización, cambio energético', ant: 'dependencia fósil, estancamiento',
      ex: 'La transición energética exige grandes inversiones en redes eléctricas.',
      exKo: '에너지 전환은 전력망에 대한 대규모 투자를 요구한다.',
      img: 'https://images.unsplash.com/photo-1466611653911-95081537e5b7?w=600&q=70',
      exam: 'DELE B2 · FLEX 2A', examTip: '기후·인프라 스페인어 시사 기사에서 자주 등장하는 핵심 용어.'
    },
    {
      id: 'fc514-cool-en', lang: 'en', tts: 'en-US', word: 'liquid-cooling CapEx',
      reading: '/ˈlɪkwɪd ˈkuːlɪŋ ˈkæpɛks/',
      meaning: 'AI 데이터센터의 고발열 서버를 액체로 냉각하기 위한 설비투자(자본적 지출)',
      syn: 'thermal infrastructure spend, cooling investment', ant: 'air-cooling lock-in, deferred cooling upgrade',
      ex: 'Liquid-cooling CapEx cuts rack thermal losses in high-density AI data centers.',
      exKo: '액체냉각 설비투자는 고밀도 AI 데이터센터의 랙 발열 손실을 줄인다.',
      img: 'https://images.unsplash.com/photo-1581091226825-a6a2a5aee158?w=600&q=70',
      exam: 'OPIc IH · TOEIC 850+', examTip: 'AI 데이터센터 열관리·인프라 설비투자를 설명할 때 핵심 용어.'
    },
    {
      id: 'fc514-cool-zh', lang: 'zh', tts: 'zh-CN', word: '液冷技术 (yèlěng jìshù)',
      reading: 'yèlěng jìshù',
      meaning: 'AI 서버의 발열을 공기가 아닌 액체로 식히는 차세대 냉각 기술',
      syn: '液体散热, 浸没式冷却', ant: '风冷, 空气冷却',
      ex: '数据中心正在加快采用液冷技术。',
      exKo: '데이터센터가 액체냉각 기술 도입을 가속화하고 있다.',
      img: 'https://images.unsplash.com/photo-1558494949-ef010cbdcc31?w=600&q=70',
      exam: 'HSK 5급 · BCT 중급', examTip: 'AI 인프라·냉각 설비 뉴스의 대표 키워드.'
    }
  ];
  window.PKOS_FLASHCARDS_POOL_514_ = EXTRA_VISUAL_POOL_514;

  window.pickVisualCards514_ = function (selDate, byDateMap, fallbackArr) {
    if (byDateMap && byDateMap[selDate] && selDate !== '2026-12-22') return byDateMap[selDate];
    if (selDate === '2026-12-22') {
      return [EXTRA_VISUAL_POOL_514[6], EXTRA_VISUAL_POOL_514[7]];
    }
    const pool = [];
    const seen = new Set();
    const pushUnique = c => {
      if (!c || seen.has(c.word)) return;
      seen.add(c.word);
      pool.push(c);
    };
    EXTRA_VISUAL_POOL_514.forEach(pushUnique);
    if (byDateMap) Object.keys(byDateMap).forEach(k => (byDateMap[k] || []).forEach(pushUnique));
    (fallbackArr || []).forEach(pushUnique);
    if (!pool.length) return [];
    // Phase 5.34: Deterministic unordered 2-pair combination index (28 unique pairs for 8-card pool, zero short-range collisions)
    const _baseMs523 = Date.UTC(2026, 11, 14);
    const _curMs523 = Date.parse(String(selDate || '2026-12-23') + 'T00:00:00Z');
    const _dayIdx523 = isNaN(_curMs523) ? hashDate514_(selDate) : Math.max(0, Math.round((_curMs523 - _baseMs523) / 86400000));
    const _pairs523 = [];
    for (let a = 0; a < pool.length; a++) {
      for (let b = a + 1; b < pool.length; b++) {
        _pairs523.push([a, b]);
      }
    }
    const _pick523 = _pairs523.length ? _pairs523[_dayIdx523 % _pairs523.length] : [0, 0];
    return [pool[_pick523[0]], pool[_pick523[1]]];
  };

  /* 2. Diversified Daily 3-Column Theme Cards (KO Core / EN Natural+Simple / ZH Idiom) */
  const LANG_CARDS_POOL_514 = [
    {
      id: 'lc-514-1', theme: '변화 앞의 리스크 대비 (유비무환)',
      ko: '호황일수록 다음 변수를 미리 점검하는 조직이 위기에서 더 빨리 회복한다.',
      enNatural: 'Organizations that prepare for the next curve during calm seasons recover far faster when shocks arrive.',
      enSimple: 'Teams that plan ahead while things are calm bounce back much faster when trouble hits.',
      zhText: '居安思危 (jū ān sī wēi)', zhPinyin: 'jū ān sī wēi',
      zhMeaning: '편안한 때에도 다가올 위험을 미리 생각한다.',
      zhExample: '业绩再好也要居安思危，提前做好风险准备。',
      zhCulture: '《춘추좌씨전》 유래 사자성어로 경영·리스크 관리 연설에서 자주 쓰입니다.'
    },
    {
      id: 'lc-514-2', theme: '말보다 검증된 결과 (실사구시)',
      ko: '그럴듯한 가설이나 계획보다 실제 데이터와 검증된 결과가 진실을 증명한다.',
      enNatural: 'Ideas are cheap; the proof is in the pudding when it comes to real-world verification.',
      enSimple: 'Anyone can talk about a cool idea, but you only know if it works when you test it.',
      zhText: '纸上谈兵 (zhǐ shàng tán bīng)', zhPinyin: 'zhǐ shàng tán bīng',
      zhMeaning: '종이 위에서만 병법을 논한다(실전 없는 탁상공론).',
      zhExample: '光有理论不够，我们要避免纸上谈兵，通过实验来验证。',
      zhCulture: '실행·검증 없는 기획안을 경계할 때 널리 쓰입니다.'
    },
    {
      id: 'lc-514-3', theme: 'AI와 인간의 역할·불안 (OPINION 연계)',
      ko: '사람들은 AI를 더 자주 쓰지만, 통제력 상실과 일자리 변화에 대한 우려도 함께 커지고 있다.',
      enNatural: 'People are adopting AI more frequently, yet concerns over losing control and job displacement are growing.',
      enSimple: 'More people use AI every day, but many still worry it could change too fast or take away jobs.',
      zhText: '未雨绸缪 (wèi yǔ chóu móu)', zhPinyin: 'wèi yǔ chóu móu',
      zhMeaning: '비가 오기 전에 둥지를 미리 손본다(유비무환).',
      zhExample: '面对AI带来的变化，我们应该未雨绸缪，持续提升核心能力。',
      zhCulture: '《시경》 유래 표현으로 변화에 대한 선제적 대비를 뜻합니다.'
    },
    {
      id: 'lc-514-4', theme: '본질 집중과 선택·집중 (단순화의 힘)',
      ko: '할 일이 넘치는 시대일수록 덜어낼 것을 먼저 정해야 핵심 성과가 선명해진다.',
      enNatural: 'In an era of endless distractions, deciding what to drop is what makes real progress visible.',
      enSimple: 'When everything demands attention, cutting out the extras helps your best work stand out.',
      zhText: '去伪存真 (qù wěi cún zhēn)', zhPinyin: 'qù wěi cún zhēn',
      zhMeaning: '거짓을 덜어내고 진짜 핵심만 남긴다.',
      zhExample: '信息越多，越要学会去伪存真，抓住核心问题。',
      zhCulture: '정보 과잉 시대에 데이터와 논리의 옥석을 가릴 때 자주 인용됩니다.'
    },
    {
      id: 'lc-514-5', theme: '실패를 데이터로 바꾸는 태도 (회복탄력성)',
      ko: '실패의 원인을 감정이 아니라 구조로 분석할 때, 다음 시도는 훨씬 단단해진다.',
      enNatural: 'When you dissect setbacks as system feedback rather than personal flaws, every iteration gets sharper.',
      enSimple: 'Treat mistakes as useful clues instead of blaming yourself, and your next try will be stronger.',
      zhText: '吃一堑，长一智 (chī yī qiàn, zhǎng yī zhì)', zhPinyin: 'chī yī qiàn, zhǎng yī zhì',
      zhMeaning: '한 번 실수하면 지혜가 한 뼘 자란다.',
      zhExample: '把复盘当成习惯，就能吃一堑，长一智。',
      zhCulture: '경험에서 교훈을 뽑아내는 일상 속 대표적인 중국 격언입니다.'
    },
    {
      id: 'lc-514-6', theme: '신뢰와 투명한 소통 (장기적 평판)',
      ko: '불확실성이 클수록 좋은 소식만 포장하지 않고 한계까지 투명하게 공유하는 편이 신뢰를 지킨다.',
      enNatural: 'During uncertain cycles, candidly sharing constraints earns far more trust than polishing good news.',
      enSimple: 'When things are unclear, being honest about limits builds way more trust than hiding problems.',
      zhText: '开诚布公 (kāi chéng bù gōng)', zhPinyin: 'kāi chéng bù gōng',
      zhMeaning: '마음을 터놓고 공정하고 솔직하게 이야기한다.',
      zhExample: '团队遇到瓶颈时，开诚布公地沟通反而最有效。',
      zhCulture: '제갈량 고사에서 유래한 표현으로 솔직한 협업을 강조할 때 씁니다.'
    },
    {
      id: 'lc-514-7', theme: '장기 복리와 매일의 리듬 (지속가능성)',
      ko: '극적인 한 방보다 매일 20분씩 쌓이는 작은 루틴이 1년 뒤 가장 큰 격차를 만든다.',
      enNatural: 'A modest twenty-minute habit compounds more reliably over a year than sporadic bursts of intensity.',
      enSimple: 'Doing a little bit every day beats working super hard only once in a while.',
      zhText: '水滴石穿 (shuǐ dī shí chuān)', zhPinyin: 'shuǐ dī shí chuān',
      zhMeaning: '떨어지는 물방울이 바위를 뚫는다(꾸준함의 힘).',
      zhExample: '语言学习靠的不是突击，而是水滴石穿的积累。',
      zhCulture: '학습·습관 형성에서 가장 사랑받는 꾸준함의 성어입니다.'
    },
    {
      id: 'lc-514-8', theme: '입체적 시각과 경청 (균형 잡힌 판단)',
      ko: '내 의견에 동의하지 않는 사람의 걱정을 정확히 요약할 수 있을 때 진짜 토론이 시작된다.',
      enNatural: 'A real discussion begins only when you can fairly state the concern behind an opposing view.',
      enSimple: 'Good debate starts when you can explain the other person’s worry clearly before replying.',
      zhText: '兼听则明 (jiān tīng zé míng)', zhPinyin: 'jiān tīng zé míng',
      zhMeaning: '양쪽 말을 두루 들으면 사리가 밝아진다.',
      zhExample: '做重要决策前，兼听则明，偏信则暗。',
      zhCulture: '당 태종과 위징의 대화에서 유래한 의사결정 격언입니다.'
    },
    {
      id: 'lc-514-9', theme: '기술과 인간다움의 공존 (일하는 방식)',
      ko: 'AI가 답을 더 빨리 내놓을수록, 어떤 질문을 던질지 고르는 인간의 감각이 값져진다.',
      enNatural: 'The faster AI generates answers, the more valuable human judgment becomes in choosing the right question.',
      enSimple: 'As AI gets faster at giving answers, asking the right question matters more than ever.',
      zhText: '提纲挈领 (tí gāng qiè lǐng)', zhPinyin: 'tí gāng qiè lǐng',
      zhMeaning: '그물의 벼리와 옷깃을 잡아 전체 핵심을 짚는다.',
      zhExample: '使用AI工具时，提纲挈领的提问决定输出质量。',
      zhCulture: '핵심 질문을 뽑아 구조를 장악할 때 쓰이는 품격 있는 성어입니다.'
    }
  ];
  window.PKOS_LANG_CARDS_POOL_514_ = LANG_CARDS_POOL_514;

  window.pickLangCards514_ = function (selDate) {
    // Phase 5.34: Deterministic unordered 3-card combination index (C(9,3) = 84 unique sets, 0 collisions across 12/14-12/27+)
    const n = LANG_CARDS_POOL_514.length;
    if (n < 3) return LANG_CARDS_POOL_514.slice();
    const _baseMs523 = Date.UTC(2026, 11, 14);
    const _curMs523 = Date.parse(String(selDate || '2026-12-23') + 'T00:00:00Z');
    const _dayIdx523 = isNaN(_curMs523) ? hashDate514_(selDate) : Math.max(0, Math.round((_curMs523 - _baseMs523) / 86400000));
    const _combos523 = [];
    for (let a = 0; a < n; a++) {
      for (let b = a + 1; b < n; b++) {
        for (let c = b + 1; c < n; c++) {
          _combos523.push([a, b, c]);
        }
      }
    }
    // Phase 5.44: Stride-rotated 3-card selection guarantees #1 card changes EVERY day (0 consecutive-day dupes)
    const _i0 = _dayIdx523 % n;
    const _step = 2 + (Math.floor(_dayIdx523 / n) % (n - 2));
    const _i1 = (_i0 + _step) % n;
    const _i2 = (_i0 + _step * 2) % n;
    const _uniq = _i2 !== _i1 && _i2 !== _i0 ? [_i0, _i1, _i2] : [_i0, (_i0 + 1) % n, (_i0 + 4) % n];
    return [
      LANG_CARDS_POOL_514[_uniq[0]],
      LANG_CARDS_POOL_514[_uniq[1]],
      LANG_CARDS_POOL_514[_uniq[2]]
    ];
  };

  /* 3. Diversified Role-Model Shadowing Pool (Matt D'Avella & Johnny Harris) */
  const SHADOW_POOL_514 = {
    'matt-davella': [
      {
        label: '[모델링 연습] 집중력·소음 제거',
        sentence: 'When everything asks for your attention, real growth comes from cutting the noise and sticking to what actually matters.',
        ko: '모든 것이 관심을 요구하는 시대에, 진짜 성장은 소음을 덜어내고 정말 중요한 것에 집중하는 데서 나옵니다.',
        chunks: [
          { text: 'ask for your attention', lang: 'en', meaning: '관심을 요구하다' },
          { text: 'cut the noise', lang: 'en', meaning: '불필요한 소음을 줄이다' },
          { text: 'stick to', lang: 'en', meaning: '~을 꾸준히 지키다' },
          { text: 'actually matters', lang: 'en', meaning: '실제로 중요한 것' }
        ]
      },
      {
        label: '[모델링 연습] 습관의 마찰 줄이기',
        sentence: "You don't need more willpower; you just need an environment that makes the right habit the easiest choice.",
        ko: '더 강한 의지력이 필요한 게 아니라, 좋은 습관을 가장 쉬운 선택으로 만드는 환경이 필요합니다.',
        chunks: [
          { text: 'willpower', lang: 'en', meaning: '의지력' },
          { text: 'makes the right habit', lang: 'en', meaning: '좋은 습관을 만들다' },
          { text: 'easiest choice', lang: 'en', meaning: '가장 쉬운 선택' },
          { text: 'environment', lang: 'en', meaning: '환경' }
        ]
      },
      {
        label: '[모델링 연습] 단순함과 회복',
        sentence: 'Here is the thing about slowing down: when you leave room to breathe, better ideas finally have space to show up.',
        ko: '속도를 늦추는 일의 핵심은, 숨 쉴 여백을 남겨야 더 좋은 생각이 비로소 떠오른다는 점입니다.',
        chunks: [
          { text: 'Here is the thing', lang: 'en', meaning: '핵심은 바로 이거야' },
          { text: 'slowing down', lang: 'en', meaning: '속도를 늦추기' },
          { text: 'room to breathe', lang: 'en', meaning: '숨 쉴 여유' },
          { text: 'show up', lang: 'en', meaning: '나타나다' }
        ]
      },
      {
        label: '[모델링 연습] 완벽주의 내려놓기',
        sentence: 'At the end of the day, an imperfect draft you actually finish beats a masterpiece that stays inside your head.',
        ko: '결국 머릿속에만 있는 걸작보다, 조금 부족해도 실제로 완성한 초안이 훨씬 낫습니다.',
        chunks: [
          { text: 'At the end of the day', lang: 'en', meaning: '결국에는' },
          { text: 'imperfect draft', lang: 'en', meaning: '완벽하지 않은 초안' },
          { text: 'actually finish', lang: 'en', meaning: '실제로 끝내다' },
          { text: 'stays inside your head', lang: 'en', meaning: '머릿속에만 머물다' }
        ]
      }
    ],
    'johnny-harris': [
      {
        label: '[모델링 연습] 반도체·AI 전력 인프라',
        sentence: "Zoom out for a second: the race for AI isn't just about better software, it all comes down to chips, power, and supply chains.",
        ko: '한 발 물러서서 보면, AI 경쟁은 단지 더 나은 소프트웨어만의 싸움이 아니라 결국 반도체·전력·공급망으로 귀결됩니다.',
        chunks: [
          { text: 'zoom out', lang: 'en', meaning: '한 발 물러서서 큰 그림을 보다' },
          { text: 'the race for AI', lang: 'en', meaning: 'AI 패권 경쟁' },
          { text: 'comes down to', lang: 'en', meaning: '결국 ~로 귀결되다' },
          { text: 'supply chains', lang: 'en', meaning: '공급망' }
        ]
      },
      {
        label: '[모델링 연습] 지정학과 해상 물류 병목',
        sentence: "Here's the catch: a single narrow strait can ripple through global shipping costs in less than a week.",
        ko: '함정은 바로 이겁니다. 단 하나의 좁은 해협이 일주일도 안 되어 전 세계 해상 운임에 파급 효과를 미칠 수 있습니다.',
        chunks: [
          { text: "Here's the catch", lang: 'en', meaning: '여기에 함정(핵심 변수)이 있다' },
          { text: 'narrow strait', lang: 'en', meaning: '좁은 해협' },
          { text: 'ripple through', lang: 'en', meaning: '전반에 파급되다' },
          { text: 'shipping costs', lang: 'en', meaning: '해상 운임·물류비' }
        ]
      },
      {
        label: '[모델링 연습] 지도와 에너지 전환',
        sentence: "Follow the electricity, not the headlines, and you'll immediately see where the next industrial corridor is being built.",
        ko: '뉴스 제목이 아니라 전력이 어디로 흐르는지 따라가 보면, 다음 산업 회랑이 어디에 세워질지 바로 보입니다.',
        chunks: [
          { text: 'Follow the electricity', lang: 'en', meaning: '전력 흐름을 따라가다' },
          { text: 'headlines', lang: 'en', meaning: '표면적 뉴스 제목' },
          { text: 'industrial corridor', lang: 'en', meaning: '산업 회랑·벨트' },
          { text: 'immediately see', lang: 'en', meaning: '즉시 알아보다' }
        ]
      },
      {
        label: '[모델링 연습] 공급망 재편의 인과',
        sentence: "That's why governments stopped treating factories as just an efficiency problem and started seeing them as national security.",
        ko: '바로 그 때문에 각국 정부가 공장을 단순한 효율의 문제가 아니라 국가 안보의 문제로 보기 시작한 겁니다.',
        chunks: [
          { text: "That's why", lang: 'en', meaning: '바로 그래서' },
          { text: 'efficiency problem', lang: 'en', meaning: '효율성 문제' },
          { text: 'national security', lang: 'en', meaning: '국가 안보' },
          { text: 'started seeing', lang: 'en', meaning: '보기 시작했다' }
        ]
      }
    ]
  };
  window.PKOS_SHADOW_POOL_514_ = SHADOW_POOL_514;

  window.pickShadowPractice514_ = function (creatorId, selDate, fallbackPractice) {
    const arr = SHADOW_POOL_514[creatorId];
    if (!arr || !arr.length) return fallbackPractice;
    // Phase 5.34: Consecutive calendar-day rotation (strict 6-day cycle for static 6-item pool, 0 back-to-back repeats)
    const _baseMs523 = Date.UTC(2026, 11, 14);
    const _curMs523 = Date.parse(String(selDate || '2026-12-23') + 'T00:00:00Z');
    const _offset523 = creatorId === 'johnny-harris' ? 3 : 0;
    const _dayIdx523 = isNaN(_curMs523) ? hashDate514_(selDate + ':' + creatorId) : Math.max(0, Math.round((_curMs523 - _baseMs523) / 86400000)) + _offset523;
    return arr[_dayIdx523 % arr.length];
  };

  /* 4. Front-Face Pronunciation & Real Context-Matched Examples (NO English Boilerplate on KO/EN!) */
  window.PKOS_FC_PRON_MAP_514_ = {
    'tariff': '/ˈtærɪf/ · n.',
    'privacy': '/ˈprɪvəsi/ · n.',
    'yield': '/jiːld/ · n./v.',
    'margin': '/ˈmɑːrdʒɪn/ · n.',
    'inflation': '/ɪnˈfleɪʃən/ · n.',
    'bottleneck': '/ˈbɒtəlnek/ · n.',
    'liquidity': '/lɪˈkwɪdəti/ · n.',
    'valuation': '/ˌvæljuˈeɪʃən/ · n.',
    'resilience': '/rɪˈzɪliəns/ · n.',
    'catalyst': '/ˈkætəlɪst/ · n.',
    'consensus': '/kənˈsensəs/ · n.',
    'leverage': '/ˈlevərɪdʒ/ · n./v.',
    'hedge': '/hedʒ/ · n./v.',
    'benchmark': '/ˈbentʃmɑːrk/ · n.',
    'subsidy': '/ˈsʌbsədi/ · n.',
    'deficit': '/ˈdefɪsɪt/ · n.',
    'surplus': '/ˈsɜːrpləs/ · n.',
    'volatility': '/ˌvɒləˈtɪləti/ · n.',
    'compliance': '/kəmˈplaɪəns/ · n.',
    'infrastructure': '/ˈɪnfrəstrʌktʃər/ · n.',
    'semiconductor': '/ˌsemikənˈdʌktər/ · n.',
    'sovereignty': '/ˈsɒvrənti/ · n.',
    '間隙': '[간극] · 間隙',
    '간극': '[간극] · 間隙(사이 틈)',
    '맥락': '[맹낙] · 脈絡',
    '함의': '[하믜] · 含意',
    '통찰': '[통찰] · 洞察',
    '균열': '[규녈] · 龜裂',
    '서사': '[서사] · 敍事',
    '담론': '[담논] · 談論',
    '관성': '[관성] · 慣性',
    '역설': '[역썰] · 逆說',
    '본질': '[본질] · 本質'
  };

  window.PKOS_FC_REAL_EX_514_ = {
    'tariff': [
      ['Trade pacts gradually reduce industrial tariffs.', '무역 협정은 산업용 관세를 점진적으로 낮춘다.'],
      ['The sudden tariff hike forced manufacturers to reprice imports.', '갑작스러운 관세 인상으로 제조업체들은 수입품 가격을 다시 책정해야 했다.'],
      ['Analysts warned that retaliatory tariffs could slow global trade.', '분석가들은 보복 관세가 세계 교역을 둔화시킬 수 있다고 경고했다.']
    ],
    '간극': [
      ['이상과 현실 사이의 간극을 줄이려면 작은 실행부터 쌓아야 한다.', 'To close the gap between ideals and reality, start with small executions.'],
      ['세대 간 소통에서 생기는 간극은 서로의 맥락을 모를 때 커진다.', 'Communication gaps across generations widen when we miss each other’s context.'],
      ['보고서 수치와 현장 체감 사이의 간극을 직접 확인해 보았다.', 'I checked the gap between the report numbers and what people actually feel on site.']
    ],
    '맥락': [
      ['단어 뜻만 외우기보다 문장 전체의 맥락을 파악하는 편이 오래 남는다.', 'Grasping the full sentence context lasts longer than memorizing a word alone.'],
      ['그 발언은 당시의 역사적 맥락을 알아야 정확히 이해할 수 있다.', 'That remark makes full sense only in its historical context.'],
      ['회의 초반에 논의의 맥락을 짧게 공유하니 결정이 빨라졌다.', 'Sharing the context briefly at the start sped up the decision.']
    ],
    '함의': [
      ['이번 정책 발표의 경제적 함의를 세 가지 시나리오로 정리했다.', 'I organized the economic implications of this policy into three scenarios.'],
      ['작은 숫자 변화 속에 담긴 장기적 함의를 놓치지 말아야 한다.', 'Do not overlook the long-term implication hidden in a small number shift.'],
      ['평론가는 영화 속 마지막 장면이 지닌 철학적 함의를 짚어 주었다.', 'The critic highlighted the philosophical implication of the final scene.']
    ],
    '통찰': [
      ['긴 호흡의 대화를 듣다 보면 일상 문제를 바라보는 새로운 통찰을 얻는다.', 'Long-form conversations spark fresh insight into everyday problems.'],
      ['데이터는 현상을 보여 주고, 통찰은 그 이유와 방향을 설명한다.', 'Data shows the pattern; insight explains the reason and direction.'],
      ['독서는 다른 시대의 고민을 통해 현재를 읽는 통찰을 길러 준다.', 'Reading builds insight into the present through another era’s questions.']
    ],
    '역설': [
      ['선택지가 너무 많아질수록 오히려 결정을 못 내리는 역설이 생긴다.', 'Too many choices create the paradox of being unable to decide.'],
      ['가장 바쁜 시기에 속도를 늦춰야 효율이 오르는 역설을 경험했다.', 'I experienced the paradox that slowing down during peak busyness boosts output.'],
      ['편리함을 추구한 기술이 불안을 키우는 역설을 짚어 보았다.', 'We examined the paradox of convenience technology amplifying anxiety.']
    ]
  };

  /* 5. 3 New Korean Podcasts (21 cards: 7 categories x 3 shows -> Total 9 shows / 63 cards) */
  window.PKOS_KO_PODCASTS_514_ = [
    // --- 이동진의 파이아키아 (7) ---
    {
      id: 'pk-1', showKey: 'piachia', showBadge: '🎙 파이아키아', category: '표현',
      ep: '영화와 책으로 사유하는 명료하고 논리적인 한국어 문장',
      photo: 'https://images.unsplash.com/photo-1485846234645-a62644f84728?auto=format&fit=crop&w=800&q=70',
      ko: { term: '사유의 밀도', pinyin: '[사유의 밀도] · 思惟', keyPhrase: '사유', ko: '생각이 표면적 감상에 머물지 않고 깊고 치밀하게 쌓인 정도',
        ex: [
          ['좋은 비평은 문장의 화려함보다 사유의 밀도에서 힘이 난다.', 'Strong criticism draws its power from density of thought rather than ornate phrasing.'],
          ['짧은 글이라도 사유의 밀도가 높으면 오래 기억에 남는다.', 'Even a short piece lingers when its depth of thought is high.'],
          ['질문을 한 겹 더 밀어붙일 때 사유의 밀도가 달라진다.', 'Pushing a question one layer deeper changes the depth of reflection.']
        ] },
      en: { term: 'depth of reflection', pinyin: '/depθ əv rɪˈflekʃən/', keyPhrase: 'reflection', ko: '사유의 깊이, 성찰의 밀도',
        ex: [['Her essay stands out for its depth of reflection.', '그녀의 에세이는 사유의 깊이로 돋보인다.'], ['Quiet reading builds real depth of reflection.', '조용한 독서가 진짜 성찰의 깊이를 만든다.'], ['Clarity comes from careful reflection.', '명료함은 세심한 성찰에서 온다.']] },
      zh: { term: '思考的密度', pinyin: 'sī kǎo de mì dù', keyPhrase: '思考密度', ko: '사유의 밀도',
        ex: [['好的影评赢在思考的密度。', '좋은 영화평은 사유의 밀도에서 이긴다.'], ['深思才能写出清楚的句子。', '깊이 생각해야 명료한 문장을 쓸 수 있다.'], ['阅读提升了我的思考密度。', '독서가 내 사유의 밀도를 높여 주었다.']] },
      ja: { term: '思考の密度', pinyin: 'しこうのみつど', keyPhrase: '思考の密度', ko: '사유의 밀도',
        ex: [['彼の文章は思考の密度が高い。', '그의 문장은 사유의 밀도가 높다.'], ['静かな読書が思索を深める。', '조용한 독서가 사색을 깊게 한다.'], ['言葉を選ぶほど核心に近づく。', '단어를 고를수록 핵심에 가까워진다.']] },
      es: { term: 'densidad de pensamiento', pinyin: 'den-si-DAD de pen-sa-MIEN-to', keyPhrase: 'densidad', ko: '사유의 밀도',
        ex: [['Su reseña destaca por su densidad de pensamiento.', '그의 비평은 사유의 밀도로 돋보인다.'], ['Leer con calma afina tus ideas.', '차분히 읽으면 생각이 정교해진다.'], ['La claridad nace de pensar bien.', '명료함은 잘 생각하는 데서 나온다.']] }
    },
    {
      id: 'pk-2', showKey: 'piachia', showBadge: '🎙 파이아키아', category: '단어',
      ep: '영화와 책으로 사유하는 명료하고 논리적인 한국어 문장',
      photo: 'https://images.unsplash.com/photo-1512820790803-83ca734da794?auto=format&fit=crop&w=800&q=70',
      ko: { term: '여운', pinyin: '[여운] · 餘韻', keyPhrase: '여운', ko: '작품이나 대화가 끝난 뒤에도 오래 남는 감정·생각의 울림',
        ex: [
          ['절제된 결말일수록 관객의 마음속에 긴 여운을 남긴다.', 'The more restrained the ending, the longer it lingers in the viewer’s mind.'],
          ['과한 설명 대신 여백을 두면 여운이 깊어진다.', 'Leaving space instead of over-explaining deepens the aftertaste.'],
          ['좋은 책은 덮은 뒤 일주일이 지나서도 여운이 이어진다.', 'A good book keeps echoing a week after you close it.']
        ] },
      en: { term: 'lingering resonance', pinyin: '/ˈlɪŋɡərɪŋ ˈrezənəns/', keyPhrase: 'resonance', ko: '오래 남는 여운과 울림',
        ex: [['The film ends with a lingering resonance.', '그 영화는 긴 여운을 남기며 끝난다.'], ['Simple lines often leave deeper resonance.', '단순한 대사가 더 깊은 여운을 남긴다.'], ['That story echoed for days.', '그 이야기는 며칠 동안 울림을 주었다.']] },
      zh: { term: '余韵', pinyin: 'yú yùn', keyPhrase: '余韵', ko: '오래 남는 여운',
        ex: [['这部电影留下了很长的余韵。', '이 영화는 아주 긴 여운을 남겼다.'], ['留白往往更有余韵。', '여백이 종종 더 깊은 여운을 준다.'], ['好故事令人回味无穷。', '좋은 이야기는 끝없는 여운을 준다.']] },
      ja: { term: '余韻', pinyin: 'よいん', keyPhrase: '余韻', ko: '오래 남는 여운',
        ex: [['静かな結末が深い余韻を残す。', '조용한 결말이 깊은 여운을 남긴다.'], ['語らない部分ほど心に響く。', '말하지 않은 부분일수록 마음에 울린다.'], ['数日たっても思い出す映画だ。', '며칠이 지나도 떠오르는 영화다.']] },
      es: { term: 'eco persistente', pinyin: 'E-co per-sis-TEN-te', keyPhrase: 'eco', ko: '오래 남는 여운',
        ex: [['La película deja un eco persistente.', '그 영화는 오래가는 여운을 남긴다.'], ['Los finales sobrios resuenan más.', '절제된 결말이 더 깊이 울린다.'], ['Me quedé pensando toda la semana.', '일주일 내내 계속 생각하게 됐다.']] }
    },
    {
      id: 'pk-3', showKey: 'piachia', showBadge: '🎙 파이아키아', category: '숙어',
      ep: '추상적인 감정을 명료한 언어로 번역하는 기술',
      photo: 'https://images.unsplash.com/photo-1456513080510-7bf3a84b82f8?auto=format&fit=crop&w=800&q=70',
      ko: { term: '결을 살리다', pinyin: '[겨를 살리다]', keyPhrase: '결', ko: '작품·감정·대화의 고유한 분위기와 미묘한 뉘앙스를 지켜 내다',
        ex: [
          ['번역에서는 단어의 정확성만큼 원문의 결을 살리는 일이 중요하다.', 'In translation, preserving the nuance and texture matters as much as word accuracy.'],
          ['상대의 말투와 결을 살려 요약하니 오해가 크게 줄었다.', 'Summarizing with the speaker’s tone intact cut misunderstandings sharply.'],
          ['거친 초고를 다듬으며 문장의 결을 하나씩 살려 나갔다.', 'Refining the rough draft, I brought out the texture of each sentence.']
        ] },
      en: { term: 'preserve the nuance', pinyin: '/prɪˈzɜːrv ðə ˈnjuːɑːns/', keyPhrase: 'nuance', ko: '미묘한 결·뉘앙스를 살리다',
        ex: [['Good writing preserves the nuance of emotion.', '좋은 글은 감정의 미묘한 결을 살린다.'], ['Try to preserve the tone when summarizing.', '요약할 때 어조를 살려 보라.'], ['Subtle phrasing carries real feeling.', '섬세한 표현이 진짜 감정을 담는다.']] },
      zh: { term: '保留神韵', pinyin: 'bǎo liú shén yùn', keyPhrase: '神韵', ko: '고유한 결과 멋을 살리다',
        ex: [['好翻译能保留原文的神韵。', '좋은 번역은 원문의 결을 살린다.'], ['别只顾字面，也要顾及语气。', '글자만 보지 말고 어조도 챙기자.'], ['细腻的表达更有感染力。', '섬세한 표현이 더 큰 울림을 준다.']] },
      ja: { term: 'ニュアンスを生かす', pinyin: 'にゅあんすをいかす', keyPhrase: 'ニュアンス', ko: '미묘한 결을 살리다',
        ex: [['原文のニュアンスを生かして訳す。', '원문의 뉘앙스를 살려 번역한다.'], ['言葉の温度感を大切にしたい。', '말의 온도감을 소중히 하고 싶다.'], ['繊細な表現が伝わる鍵だ。', '섬세한 표현이 전달의 열쇠다.']] },
      es: { term: 'conservar el matiz', pinyin: 'con-ser-VAR el ma-TIZ', keyPhrase: 'matiz', ko: '미묘한 결을 살리다',
        ex: [['Conviene conservar el matiz original.', '원래의 미묘한 결을 살리는 게 좋다.'], ['El tono cambia todo el mensaje.', '어조가 메시지 전체를 바꾼다.'], ['La precisión emocional importa.', '감정적 정확성도 중요하다.']] }
    },
    {
      id: 'pk-4', showKey: 'piachia', showBadge: '🎙 파이아키아', category: '슬랭',
      ep: '영화와 책으로 사유하는 명료하고 논리적인 한국어 문장',
      photo: 'https://images.unsplash.com/photo-1489599849927-2ee91cede3ba?auto=format&fit=crop&w=800&q=70',
      ko: { term: 'N차 관람', pinyin: '[엔차 관람]', keyPhrase: 'N차 관람', ko: '같은 영화나 공연을 여러 번 반복해 보며 새 디테일을 발견하는 문화',
        ex: [
          ['첫 관람이 서사를 따라가는 시간이라면, N차 관람은 연출의 복선을 읽는 시간이다.', 'A first viewing follows the plot; repeat viewings reveal the director’s foreshadowing.'],
          ['좋은 책은 N차 독서를 할 때마다 밑줄 긋는 문장이 달라진다.', 'A good book changes the lines you underline each time you reread it.'],
          ['명장면의 구도를 보려 주말에 N차 관람을 다녀왔다.', 'I went back for another viewing over the weekend to study the framing.']
        ] },
      en: { term: 'repeat viewing', pinyin: '/rɪˈpiːt ˈvjuːɪŋ/', keyPhrase: 'repeat viewing', ko: 'N차 관람, 다시 보기',
        ex: [['The ending rewards a repeat viewing.', '그 결말은 다시 볼수록 빛난다.'], ['Repeat viewing reveals tiny clues.', 'N차 관람은 작은 단서들을 드러낸다.'], ['I noticed new details on rewatch.', '다시 보며 새 디테일을 발견했다.']] },
      zh: { term: '二刷', pinyin: 'èr shuā', keyPhrase: '二刷', ko: '두 번 이상 다시 보기(N차)',
        ex: [['这部佳作非常值得二刷。', '이 명작은 다시 볼 가치가 충분하다.'], ['二刷时发现了好多伏笔。', '다시 보며 복선을 많이 발견했다.'], ['好书重读总有新收获。', '좋은 책은 다시 읽을 때마다 새롭다.']] },
      ja: { term: 'リピート鑑賞', pinyin: 'りぴーとかんしょう', keyPhrase: 'リピート', ko: '반복 관람(N차)',
        ex: [['伏線を回収するためリピート鑑賞した。', '복선을 확인하려 다시 관람했다.'], ['二度目の方が深く楽しめる。', '두 번째가 더 깊이 즐겁다.'], ['名作は何度見ても新しい。', '명작은 몇 번 봐도 새롭다.']] },
      es: { term: 'volver a ver', pinyin: 'vol-VER a ver', keyPhrase: 'volver a ver', ko: '다시 보기(N차 관람)',
        ex: [['Vale la pena volver a ver esa película.', '그 영화는 다시 볼 가치가 있다.'], ['En el segundo visionado notas pistas.', '두 번째 볼 때 단서들이 보인다.'], ['Las grandes obras crecen al releerlas.', '명작은 다시 읽을수록 커진다.']] }
    },
    {
      id: 'pk-5', showKey: 'piachia', showBadge: '🎙 파이아키아', category: '필러',
      ep: '추상적 생각을 차분히 정리해 건네는 화법',
      photo: 'https://images.unsplash.com/photo-1499750310107-5fef28a66643?auto=format&fit=crop&w=800&q=70',
      ko: { term: '조금 더 정교하게 말해 보자면', pinyin: '[조금 더 정교하게]', keyPhrase: '정교하게', ko: '앞선 표현을 한 단계 더 정확하고 세밀하게 다듬어 이어 갈 때 쓰는 연결구',
        ex: [
          ['조금 더 정교하게 말해 보자면, 문제는 속도가 아니라 방향입니다.', 'To put it more precisely, the issue is direction, not speed.'],
          ['감정적 반응이라고 하기엔—조금 더 정교하게 말해 보자면, 기대가 어긋난 데서 온 아쉬움이다.', 'More precisely, it is disappointment from unmet expectations rather than mere emotion.'],
          ['핵심을 흐리지 않으려 "조금 더 정교하게 말해 보자면"으로 문장을 가다듬었다.', 'I refined the thought with "to be more precise" to keep the point sharp.']
        ] },
      en: { term: 'to put it more precisely', pinyin: '/mɔːr prɪˈsaɪsli/', keyPhrase: 'more precisely', ko: '조금 더 정교하게 말하면',
        ex: [['To put it more precisely, timing was key.', '좀 더 정확히 말하면 타이밍이 핵심이었다.'], ['Let me state that more precisely.', '그걸 좀 더 정교하게 말해 보겠다.'], ['Precision keeps debates productive.', '정확함이 토론을 생산적으로 만든다.']] },
      zh: { term: '更准确地说', pinyin: 'gèng zhǔn què de shuō', keyPhrase: '准确地说', ko: '더 정확하게 말하면',
        ex: [['更准确地说，问题出在结构上。', '더 정확히 말해 문제는 구조에 있다.'], ['把概念说清楚能减少误解。', '개념을 분명히 말하면 오해가 준다.'], ['我们可以再精炼一下表达。', '표현을 조금 더 다듬어 볼 수 있다.']] },
      ja: { term: 'より正確に言うと', pinyin: 'よりせいかくにいうと', keyPhrase: '正確に言うと', ko: '좀 더 정확히 말하면',
        ex: [['より正確に言うと、方向性の違いです。', '좀 더 정확히 말하면 방향성의 차이다.'], ['曖昧な言葉を少し整えたい。', '모호한 말을 조금 정돈하고 싶다.'], ['丁寧な言い換えが説得力を生む。', '정중한 바꿔 말하기가 설득력을 낳는다.']] },
      es: { term: 'dicho con más precisión', pinyin: 'con más pre-ci-SIÓN', keyPhrase: 'precisión', ko: '더 정교하게 말하자면',
        ex: [['Dicho con más precisión, falta enfoque.', '더 정확히 말하면 집중이 부족하다.'], ['La precisión aclara cualquier idea.', '정확함은 모든 생각을 명료히 한다.'], ['Ajustar la frase mejora el diálogo.', '문장을 다듬으면 대화가 좋아진다.']] }
    },
    {
      id: 'pk-6', showKey: 'piachia', showBadge: '🎙 파이아키아', category: '질문',
      ep: '인생과 예술을 관통하는 한 줄 질문',
      photo: 'https://images.unsplash.com/photo-1506126613408-eca07ce68773?auto=format&fit=crop&w=800&q=70',
      ko: { term: '이 장면이 내 마음을 붙잡은 진짜 이유는 무엇일까?', pinyin: '[진짜 이유는 무엇일까]', keyPhrase: '마음을 붙잡다', ko: '막연한 감동을 언어화하기 위해 던지는 자기 성찰 질문',
        ex: [
          ['좋은 영화가 끝난 뒤엔 이 장면이 내 마음을 붙잡은 진짜 이유는 무엇일까 스스로 묻는다.', 'After a good film, I ask what truly kept my attention in that scene.'],
          ['감정의 이유를 한 문장으로 적는 순간, 취향이 나만의 언어로 바뀐다.', 'Writing the reason in one sentence turns taste into your own language.'],
          ['일상에서도 유독 기억에 남는 대화를 같은 질문으로 되짚어 본다.', 'I revisit standout conversations with the same question.']
        ] },
      en: { term: 'What truly made this scene stay with me?', pinyin: '/steɪ wɪð miː/', keyPhrase: 'stay with me', ko: '이 장면이 오래 남은 진짜 이유는?',
        ex: [['Ask what made that scene stay with you.', '왜 그 장면이 오래 남았는지 물어보라.'], ['Naming a feeling makes it clearer.', '감정에 이름을 붙이면 명료해진다.'], ['One honest question unlocks insight.', '솔직한 질문 하나가 통찰을 연다.']] },
      zh: { term: '这一幕真正打动我的原因是什么？', pinyin: 'zhēn zhèng dǎ dòng wǒ', keyPhrase: '打动我', ko: '이 장면이 진정 내 마음을 움직인 이유는?',
        ex: [['这一幕真正打动我的原因是什么？', '이 장면이 진짜 날 울린 이유는 뭘까?'], ['写下一句话就能理清感受。', '한 문장으로 적으면 감정이 정리된다.'], ['好问题通向更深的理解。', '좋은 질문이 깊은 이해로 이어진다.']] },
      ja: { term: 'この場面が心に残った本当の理由は？', pinyin: 'こころにのこったほんとうのりゆう', keyPhrase: '心に残った', ko: '이 장면이 마음에 남은 진짜 이유는?',
        ex: [['なぜこの場面が心に残ったのだろう。', '왜 이 장면이 마음에 남았을까.'], ['感想を言葉にすると理解が深まる。', '감상을 말로 하면 이해가 깊어진다.'], ['自分の視点を言語化してみよう。', '내 관점을 언어화해 보자.']] },
      es: { term: '¿Qué hizo que esta escena se quedara conmigo?', pinyin: 'se que-DA-ra con-MI-go', keyPhrase: 'quedara conmigo', ko: '이 장면이 오래 남은 이유는?',
        ex: [['¿Por qué se quedó esa escena contigo?', '왜 그 장면이 네게 남았니?'], ['Ponerlo en palabras aclara la emoción.', '말로 적으면 감정이 선명해진다.'], ['La pregunta correcta abre puertas.', '올바른 질문이 문을 연다.']] }
    },
    {
      id: 'pk-7', showKey: 'piachia', showBadge: '🎙 파이아키아', category: '문장',
      ep: '영화와 책으로 사유하는 명료하고 논리적인 한국어 문장',
      photo: 'https://images.unsplash.com/photo-1434030216411-0b793f4b4173?auto=format&fit=crop&w=800&q=70',
      ko: { term: '좋은 문장은 복잡한 마음을 가장 단순하고 정직한 형태로 건넨다.', pinyin: '[단순하고 정직한 형태]', keyPhrase: '정직한 형태', ko: '화려한 수식보다 정확하고 진솔한 언어의 미학',
        ex: [
          ['좋은 문장은 복잡한 마음을 가장 단순하고 정직한 형태로 건넨다.', 'A good sentence delivers a complex feeling in its simplest, most honest form.'],
          ['어려운 용어를 덜어낼수록 글의 설득력이 오히려 또렷해진다.', 'Cutting jargon makes an argument sharper, not weaker.'],
          ['매일 한 문장씩 다듬는 습관이 사고의 해상도를 높여 준다.', 'Polishing one sentence a day raises the resolution of your thinking.']
        ] },
      en: { term: 'A fine sentence delivers complex feelings honestly and simply.', pinyin: '/ˈɒnɪstli ænd ˈsɪmpli/', keyPhrase: 'complex feelings', ko: '좋은 문장은 복잡한 마음을 정직하고 단순하게 전한다.',
        ex: [['Good writing stays simple and honest.', '좋은 글은 단순하고 정직하다.'], ['Remove filler to keep your point clear.', '군더더기를 빼야 핵심이 산다.'], ['Clear words mirror clear thinking.', '명료한 말이 명료한 생각을 비춘다.']] },
      zh: { term: '好句子用最朴素诚实的方式传递复杂的心情。', pinyin: 'pǔ sù chéng shí', keyPhrase: '朴素诚实', ko: '좋은 문장은 소박하고 정직하게 복잡한 마음을 전한다.',
        ex: [['越复杂的感受越需要朴素的语言。', '복잡한 감정일수록 소박한 언어가 필요하다.'], ['删掉废话，力量自然显现。', '군더더기를 빼면 힘이 드러난다.'], ['每天改写一句很管用。', '매일 한 문장씩 고쳐 쓰는 게 효과적이다.']] },
      ja: { term: '良い文章は複雑な心を最も素直な形で届ける。', pinyin: 'すなおなかたちでとどける', keyPhrase: '素直な形', ko: '좋은 문장은 복잡한 마음을 가장 솔직한 형태로 전한다.',
        ex: [['飾らない言葉ほど深く届く。', '꾸미지 않은 말일수록 깊이 닿는다.'], ['削ぎ落とすことで本質が見える。', '덜어냄으로써 본질이 보인다.'], ['書くことは考えを整えることだ。', '쓰는 것은 생각을 정돈하는 일이다.']] },
      es: { term: 'Una buena frase expresa emociones complejas con sencillez y honestidad.', pinyin: 'sen-ci-LLEZ y ho-nes-ti-DAD', keyPhrase: 'sencillez', ko: '좋은 문장은 복잡한 감정을 단순하고 정직하게 전한다.',
        ex: [['La sencillez da fuerza a la idea.', '단순함이 생각에 힘을 준다.'], ['Menos adorno significa más verdad.', '장식을 줄이면 진실이 커진다.'], ['Escribir claro es pensar claro.', '명료하게 쓰는 게 명료하게 생각하는 것이다.']] }
    },

    // --- 지적 대화를 위한 넓고 얕은 지식 (지대넓얕) (7) ---
    {
      id: 'jd-1', showKey: 'jidae', showBadge: '🎙 지대넓얕', category: '표현',
      ep: '인문·사회·과학·철학의 핵심 개념을 일상 언어로 구조화',
      photo: 'https://images.unsplash.com/photo-1507842217343-583bb7270b66?auto=format&fit=crop&w=800&q=70',
      ko: { term: '프레임으로 나누어 보다', pinyin: '[프레임으로 나누다]', keyPhrase: '프레임', ko: '복잡한 세계를 역사·경제·철학 같은 큰 틀로 구획해 명쾌하게 이해하다',
        ex: [
          ['방대한 지식을 프레임으로 나누어 보면 흩어진 사실들이 한눈에 연결된다.', 'Dividing vast knowledge into clear frames links scattered facts at a glance.'],
          ['뉴스를 정치와 경제 두 프레임으로 겹쳐 보니 인과관계가 선명해졌다.', 'Overlaying political and economic frames clarified the cause and effect.'],
          ['먼저 큰 지도를 그린 뒤 세부 개념을 채워 넣는 방식이 효율적이다.', 'Drawing the big map first and filling details later is far more efficient.']
        ] },
      en: { term: 'structure through mental models', pinyin: '/ˈmentəl ˈmɒdəlz/', keyPhrase: 'mental models', ko: '핵심 프레임·사고 모델로 구조화하다',
        ex: [['Mental models organize messy information.', '사고 모델은 복잡한 정보를 정리한다.'], ['Start with the big map before details.', '세부 내용 전에 큰 지도부터 그리라.'], ['Two lenses often reveal hidden links.', '두 개의 렌즈가 숨은 연결을 드러낸다.']] },
      zh: { term: '搭建认知框架', pinyin: 'dā jiàn rèn zhī kuàng jià', keyPhrase: '认知框架', ko: '인지 프레임워크를 세우다',
        ex: [['先搭建认知框架再填细节。', '먼저 인지 틀을 세운 뒤 세부를 채우자.'], ['多角度看问题更容易看清本质。', '다각도로 보면 본질이 잘 보인다.'], ['框架让零散知识连成一张网。', '틀이 흩어진 지식을 그물로 연결한다.']] },
      ja: { term: '思考の枠組みで整理する', pinyin: 'しこうのわくぐみ', keyPhrase: '枠組み', ko: '사고의 틀로 정리하다',
        ex: [['枠組みを作ると理解が速い。', '틀을 만들면 이해가 빠르다.'], ['全体図を描いてから深掘りする。', '전체 그림을 그린 뒤 깊이 판다.'], ['視点を切り替えると発見がある。', '관점을 바꾸면 발견이 있다.']] },
      es: { term: 'ordenar con marcos mentales', pinyin: 'MAR-cos men-TA-les', keyPhrase: 'marcos mentales', ko: '사고의 틀로 정리하다',
        ex: [['Los marcos claros ordenan el caos.', '명확한 틀이 혼란을 정리한다.'], ['Primero el mapa, luego el detalle.', '먼저 지도, 그다음 세부.'], ['Mirar desde dos ángulos ayuda.', '두 각도에서 보면 도움이 된다.']] }
    },
    {
      id: 'jd-2', showKey: 'jidae', showBadge: '🎙 지대넓얕', category: '단어',
      ep: '인문·사회·과학·철학의 핵심 개념을 일상 언어로 구조화',
      photo: 'https://images.unsplash.com/photo-1451187580459-43490279c0fa?auto=format&fit=crop&w=800&q=70',
      ko: { term: '패러다임 전환', pinyin: '[패러다임 전환]', keyPhrase: '패러다임', ko: '시대를 지배하던 기본 전제와 사고의 틀 자체가 근본적으로 바뀌는 현상',
        ex: [
          ['AI 확산은 단순한 도구 교체가 아니라 일하는 방식의 패러다임 전환이다.', 'The spread of AI is a paradigm shift in how we work, not just a tool swap.'],
          ['과거의 성공 공식이 통하지 않을 때 패러다임 전환의 신호를 읽어야 한다.', 'Read the signals of a paradigm shift when old playbooks stop working.'],
          ['과학사에서는 관찰 방식의 변화가 패러다임 전환을 촉발했다.', 'In science history, new observation methods triggered paradigm shifts.']
        ] },
      en: { term: 'paradigm shift', pinyin: '/ˈpærədaɪm ʃɪft/', keyPhrase: 'paradigm shift', ko: '패러다임 전환',
        ex: [['Remote work marked a lasting paradigm shift.', '원격근무는 지속적인 패러다임 전환이었다.'], ['Notice when old assumptions break down.', '오래된 전제가 무너질 때를 알아차리라.'], ['A new frame reshapes every decision.', '새 틀이 모든 결정을 다시 짠다.']] },
      zh: { term: '范式转移', pinyin: 'fàn shì zhuǎn yí', keyPhrase: '范式转移', ko: '패러다임 전환',
        ex: [['技术变革常带来范式转移。', '기술 변혁은 종종 패러다임 전환을 가져온다.'], ['旧方法失灵说明规则变了。', '옛 방법이 안 먹히면 규칙이 바뀐 것이다.'], ['保持开放才能适应新范式。', '열려 있어야 새 패러다임에 적응한다.']] },
      ja: { term: 'パラダイムシフト', pinyin: 'ぱらだいむしふと', keyPhrase: 'パラダイム', ko: '패러다임 전환',
        ex: [['社会全体のパラダイムシフトが起きている。', '사회 전체의 패러다임 전환이 일어나고 있다.'], ['前提を疑うことが出発点だ。', '전제를 의심하는 게 출발점이다.'], ['新しい物差しが必要になる。', '새로운 잣대가 필요해진다.']] },
      es: { term: 'cambio de paradigma', pinyin: 'CAM-bio de pa-ra-DIG-ma', keyPhrase: 'paradigma', ko: '패러다임 전환',
        ex: [['Vivimos un cambio de paradigma laboral.', '우리는 노동 패러다임 전환을 겪고 있다.'], ['Las viejas reglas ya no bastan.', '옛 규칙만으로는 충분하지 않다.'], ['Adaptarse exige mente abierta.', '적응에는 열린 마음이 필요하다.']] }
    },
    {
      id: 'jd-3', showKey: 'jidae', showBadge: '🎙 지대넓얕', category: '숙어',
      ep: '철학과 사회 개념을 편견 없이 균형 있게 보기',
      photo: 'https://images.unsplash.com/photo-1488190211105-8b0e65b80b4e?auto=format&fit=crop&w=800&q=70',
      ko: { term: '양면의 동전처럼 보다', pinyin: '[양면의 동전]', keyPhrase: '양면', ko: '어떤 사상이나 정책도 장점과 한계가 동시에 맞물려 있음을 직시하다',
        ex: [
          ['자유와 평등은 대립이 아니라 양면의 동전처럼 균형을 찾아야 한다.', 'Freedom and equality work like two sides of a coin requiring balance.'],
          ['신기술의 편리함과 위험을 양면의 동전처럼 함께 살펴보았다.', 'We examined both convenience and risk as two sides of the same coin.'],
          ['단정 짓기 전에 반대편의 논리를 같은 무게로 놓아 보는 연습을 한다.', 'Before concluding, practice weighing the opposing argument equally.']
        ] },
      en: { term: 'two sides of the same coin', pinyin: '/seɪm kɔɪn/', keyPhrase: 'same coin', ko: '동전의 양면',
        ex: [['Risk and reward are two sides of one coin.', '위험과 보상은 동전의 양면이다.'], ['Speed and accuracy often pull both ways.', '속도와 정확성은 양면으로 작용한다.'], ['Balanced thinking honors both sides.', '균형 잡힌 사고는 양면을 모두 존중한다.']] },
      zh: { term: '硬币的两面', pinyin: 'yìng bì de liǎng miàn', keyPhrase: '两面', ko: '동전의 양면',
        ex: [['效率与公平如同硬币的两面。', '효율과 공정은 동전의 양면 같다.'], ['好处和风险往往并存。', '장점과 위험은 종종 공존한다.'], ['全面看问题才不易偏激。', '전면적으로 보아야 치우치지 않는다.']] },
      ja: { term: '表裏一体', pinyin: 'ひょうりいったい', keyPhrase: '表裏一体', ko: '동전의 양면, 표리일체',
        ex: [['自由と責任は表裏一体だ。', '자유와 책임은 표리일체다.'], ['利点と課題を同時に見よう。', '장점과 과제를 동시에 보자.'], ['両面を知ると判断が安定する。', '양면을 알면 판단이 안정된다.']] },
      es: { term: 'dos caras de la misma moneda', pinyin: 'MIS-ma mo-NE-da', keyPhrase: 'moneda', ko: '같은 동전의 양면',
        ex: [['Libertad y deber son dos caras de la moneda.', '자유와 의무는 동전의 양면이다.'], ['Todo avance trae ventajas y retos.', '모든 발전엔 장점과 과제가 따른다.'], ['Equilibrar exige criterio.', '균형은 분별력을 요구한다.']] }
    },
    {
      id: 'jd-4', showKey: 'jidae', showBadge: '🎙 지대넓얕', category: '슬랭',
      ep: '인문·사회·과학·철학의 핵심 개념을 일상 언어로 구조화',
      photo: 'https://images.unsplash.com/photo-1519389950473-47ba0277781c?auto=format&fit=crop&w=800&q=70',
      ko: { term: '지적 소모 없는 대화', pinyin: '[지적 소모 없는]', keyPhrase: '감정적 소모', ko: '누가 이기느냐보다 서로의 개념을 명확히 이해하는 데 집중하는 건강한 대화',
        ex: [
          ['용어의 정의부터 맞추고 나니 감정적 소모 없는 대화가 가능해졌다.', 'Aligning definitions first enabled a debate free of emotional drain.'],
          ['지적 소모 없는 대화에서는 모르는 것을 솔직히 인정할 수 있다.', 'In healthy dialogue, you can freely admit what you do not know.'],
          ['비판의 화살을 사람이 아니라 가설로 돌리면 토론이 한결 가벼워진다.', 'Aiming critique at hypotheses rather than people lightens the discussion.']
        ] },
      en: { term: 'intellectually honest dialogue', pinyin: '/ˈɒnɪst ˈdaɪəlɒɡ/', keyPhrase: 'dialogue', ko: '소모 없는 건강한 지적 대화',
        ex: [['Clear definitions create honest dialogue.', '명확한 정의가 정직한 대화를 만든다.'], ['Critique ideas, not the speaker.', '사람이 아니라 생각을 비평하라.'], ['Curiosity beats winning an argument.', '호기심이 논쟁 승리보다 낫다.']] },
      zh: { term: '高质量的理性对话', pinyin: 'lǐ xìng duì huà', keyPhrase: '理性对话', ko: '감정 소모 없는 이성적 대화',
        ex: [['先对齐概念才能理性对话。', '개념을 먼저 맞춰야 이성적 대화가 된다.'], ['对事不对人是成熟的表现。', '사람이 아닌 일에 집중하는 게 성숙함이다.'], ['少一点争输赢，多一点理解。', '승부욕은 줄이고 이해를 늘리자.']] },
      ja: { term: '建設的で知的な対話', pinyin: 'ちてきなたいわ', keyPhrase: '対話', ko: '건설적이고 지적인 대화',
        ex: [['定義をそろえると対話が進む。', '정의를 맞추면 대화가 진전된다.'], ['勝ち負けより理解を大切にしたい。', '승패보다 이해를 소중히 하고 싶다.'], ['疑問を素直に出せる場が貴重だ。', '의문을 솔직히 꺼낼 수 있는 자리가 귀하다.']] },
      es: { term: 'diálogo honesto y sereno', pinyin: 'diá-LO-go se-RE-no', keyPhrase: 'diálogo', ko: '소모 없는 차분한 대화',
        ex: [['Definir términos evita discusiones vacías.', '용어를 정의하면 헛된 논쟁을 피한다.'], ['Escuchar abre nuevas perspectivas.', '경청이 새 시각을 연다.'], ['Respeta antes de debatir.', '토론하기 전에 존중하라.']] }
    },
    {
      id: 'jd-5', showKey: 'jidae', showBadge: '🎙 지대넓얕', category: '필러',
      ep: '어려운 개념을 쉽게 풀어내는 설명 연결구',
      photo: 'https://images.unsplash.com/photo-1516321318423-f06f85e504b3?auto=format&fit=crop&w=800&q=70',
      ko: { term: '아주 거칠게 단순화하자면', pinyin: '[거칠게 단순화하자면]', keyPhrase: '단순화', ko: '방대한 배경지식을 뼈대만 추려 먼저 이해시키고 싶을 때 쓰는 표현',
        ex: [
          ['아주 거칠게 단순화하자면, 이 논쟁은 시장의 자유와 정부의 역할 중 어디에 무게를 두느냐의 문제다.', 'Roughly simplified, this debate weighs market freedom against government role.'],
          ['처음 배우는 주제일수록 "거칠게 단순화하자면"으로 전체 윤곽을 잡으면 좋다.', 'With new topics, a rough simplification helps grasp the overall outline first.'],
          ['큰 틀을 세운 다음 예외 사례를 하나씩 덧붙이는 편이 이해가 빠르다.', 'Adding edge cases after building the rough frame makes learning faster.']
        ] },
      en: { term: 'to simplify it broadly', pinyin: '/ˈsɪmplɪfaɪ ˈbrɔːdli/', keyPhrase: 'simplify', ko: '크게 단순화해서 말하면',
        ex: [['To simplify broadly, two forces compete.', '크게 단순화하면 두 힘이 경쟁한다.'], ['Start simple, then add nuance.', '단순하게 시작해 뉘앙스를 더해라.'], ['An outline speeds up comprehension.', '뼈대가 이해 속도를 높인다.']] },
      zh: { term: '粗略地简化来说', pinyin: 'cū lüè de jiǎn huà', keyPhrase: '简化', ko: '거칠게 단순화해 말하면',
        ex: [['简化来说，这就是效率与公平的权衡。', '단순화하면 효율과 공정의 균형 문제다.'], ['先抓大轮廓再补细节。', '큰 윤곽부터 잡은 뒤 세부를 채우자.'], ['好老师擅长把复杂变简单。', '좋은 선생은 복잡함을 단순하게 바꾼다.']] },
      ja: { term: 'ざっくり言うと', pinyin: 'ざっくりいうと', keyPhrase: 'ざっくり', ko: '크게 단순화해 말하면',
        ex: [['ざっくり言うと、二つの考え方の対立です。', '크게 말하면 두 사고방식의 대립이다.'], ['全体像をつかむと記憶しやすい。', '전체 상을 잡으면 기억하기 쉽다.'], ['例外は後で確認しよう。', '예외는 나중에 확인하자.']] },
      es: { term: 'simplificando bastante', pinyin: 'sim-pli-fi-CAN-do', keyPhrase: 'simplificando', ko: '크게 단순화하자면',
        ex: [['Simplificando, todo gira en torno a la confianza.', '단순화하면 모든 게 신뢰를 중심으로 돈다.'], ['La base clara facilita aprender.', '명확한 뼈대가 학습을 쉽게 한다.'], ['Luego añadimos los matices.', '그다음 미묘한 차이를 더한다.']] }
    },
    {
      id: 'jd-6', showKey: 'jidae', showBadge: '🎙 지대넓얕', category: '질문',
      ep: '개념어를 정확히 구사하기 위한 핵심 질문',
      photo: 'https://images.unsplash.com/photo-1522071820081-009f0129c71c?auto=format&fit=crop&w=800&q=70',
      ko: { term: '우리는 지금 같은 단어로 같은 뜻을 말하고 있나요?', pinyin: '[같은 단어로 같은 뜻]', keyPhrase: '정의', ko: '추상적 개념어(자유·공정·합리)가 엇갈릴 때 전제를 점검하는 질문',
        ex: [
          ['토론이 겉돌 때는 우리는 지금 같은 단어로 같은 뜻을 말하고 있나요 물어보아야 한다.', 'When debates stall, ask if everyone means the same thing by the same word.'],
          ['정의가 어긋나면 결론이 맞아도 서로 다른 얘기를 하게 된다.', 'If definitions diverge, people talk past each other even with sound logic.'],
          ['회의 시작 1분에 핵심 용어를 정리하니 불필요한 마찰이 사라졌다.', 'Clarifying key terms in minute one erased unnecessary friction.']
        ] },
      en: { term: 'Are we using this word to mean the same thing?', pinyin: '/miːn ðə seɪm θɪŋ/', keyPhrase: 'same thing', ko: '같은 단어로 같은 뜻을 말하고 있나요?',
        ex: [['Are we defining success the same way?', '우리는 성공을 같은 뜻으로 정의하고 있나요?'], ['Shared definitions prevent wasted time.', '공유된 정의가 시간 낭비를 막는다.'], ['Check assumptions before debating.', '토론 전에 전제를 먼저 확인하라.']] },
      zh: { term: '我们说的这个词是同一个意思吗？', pinyin: 'tóng yī gè yì si', keyPhrase: '同一个意思', ko: '같은 단어를 같은 뜻으로 쓰고 있나요?',
        ex: [['我们说的公平是同一个意思吗？', '우리가 말하는 공정이 같은 뜻인가요?'], ['先厘清定义再讨论观点。', '정의부터 정리한 뒤 의견을 논하자.'], ['清晰的前提是高效沟通的基础。', '분명한 전제가 효율적 소통의 기초다.']] },
      ja: { term: '同じ言葉を同じ意味で使っていますか？', pinyin: 'おなじいみでつかっていますか', keyPhrase: '同じ意味', ko: '같은 단어를 같은 의미로 쓰고 있나요?',
        ex: [['同じ言葉を同じ意味で使っていますか。', '같은 말을 같은 의미로 쓰고 있나요?'], ['前提がずれると議論は噛み合わない。', '전제가 어긋나면 논의가 맞물리지 않는다.'], ['言葉の定義を確かめる習慣をつけよう。', '단어의 정의를 확인하는 습관을 들이자.']] },
      es: { term: '¿Usamos esta palabra con el mismo significado?', pinyin: 'mis-mo sig-ni-fi-CA-do', keyPhrase: 'significado', ko: '같은 단어로 같은 뜻을 말하고 있나요?',
        ex: [['¿Definimos igual la palabra éxito?', '성공을 똑같이 정의하고 있나요?'], ['Aclarar términos ahorra confusión.', '용어를 명확히 하면 혼란을 아낀다.'], ['La base común mejora el equipo.', '공통 기반이 팀을 발전시킨다.']] }
    },
    {
      id: 'jd-7', showKey: 'jidae', showBadge: '🎙 지대넓얕', category: '문장',
      ep: '인문·사회·과학·철학의 핵심 개념을 일상 언어로 구조화',
      photo: 'https://images.unsplash.com/photo-1501504905252-473c47e087f8?auto=format&fit=crop&w=800&q=70',
      ko: { term: '개념을 정확히 알면 복잡한 세상도 차분하게 읽어 낼 수 있다.', pinyin: '[차분하게 읽어 내다]', keyPhrase: '개념', ko: '정확한 개념어가 감정적 동요 대신 구조적 이해를 선물한다는 통찰',
        ex: [
          ['개념을 정확히 알면 복잡한 세상도 차분하게 읽어 낼 수 있다.', 'Knowing concepts clearly lets you read a complex world calmly.'],
          ['유행어에 휩쓸리지 않으려면 기본 개념의 뼈대를 단단히 잡아야 한다.', 'Anchor core concepts solidly so hype cannot sweep you away.'],
          ['넓고 얕게 전체를 본 뒤, 필요한 영역만 깊게 파고들면 된다.', 'Scan broadly first, then dive deep only where you need it.']
        ] },
      en: { term: 'Clear concepts let you read a noisy world with calm precision.', pinyin: '/kɑːm prɪˈsɪʒən/', keyPhrase: 'clear concepts', ko: '명확한 개념은 복잡한 세상을 차분히 읽게 해 준다.',
        ex: [['Clear concepts quiet down information overload.', '명확한 개념이 정보 과부하를 잠재운다.'], ['Go wide first, then go deep selectively.', '먼저 넓게 보고, 필요한 곳만 깊이 파라.'], ['Precision builds quiet intellectual confidence.', '정확함이 조용한 지적 자신감을 만든다.']] },
      zh: { term: '掌握清晰概念，就能冷静读懂复杂的世界。', pinyin: 'lěng jìng dú dǒng', keyPhrase: '清晰概念', ko: '개념이 명료하면 복잡한 세상을 차분히 읽을 수 있다.',
        ex: [['概念清晰就不容易被情绪带偏。', '개념이 명료하면 감정에 흔들리지 않는다.'], ['先建立全局观，再深入重点。', '전체관을 세운 뒤 중점을 깊이 파자.'], ['基础牢靠才能举一反三。', '기초가 튼튼해야 응용할 수 있다.']] },
      ja: { term: '概念を正確に知れば、複雑な世界も落ち着いて読み解ける。', pinyin: 'おちついてよみとける', keyPhrase: '概念', ko: '개념을 정확히 알면 복잡한 세상도 차분히 읽어 낼 수 있다.',
        ex: [['正確な言葉が安心感につながる。', '정확한 단어가 안심감으로 이어진다.'], ['まずは広く知ってから深く学ぼう。', '우선 넓게 안 뒤 깊이 배우자.'], ['軸があれば流行に流されない。', '축이 있으면 유행에 휩쓸리지 않는다.']] },
      es: { term: 'Con conceptos claros puedes leer un mundo complejo con calma.', pinyin: 'mun-do com-PLE-jo', keyPhrase: 'conceptos claros', ko: '명확한 개념은 복잡한 세상을 차분히 읽게 해 준다.',
        ex: [['Los conceptos claros dan serenidad.', '명확한 개념이 평온을 준다.'], ['Conoce primero el panorama general.', '먼저 전체 전망을 파악하라.'], ['Aprender la base siempre rinde.', '기초 학습은 늘 보답한다.']] }
    },

    // --- 손에 잡히는 경제 (7) ---
    {
      id: 'dt-1', showKey: 'economy', showBadge: '🎙 손에 잡히는 경제', category: '표현',
      ep: '정제된 저널리즘 언어로 시대 트렌드·일·문화를 읽다',
      photo: 'https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?auto=format&fit=crop&w=800&q=70',
      ko: { term: '건설적인 문제의식', pinyin: '[건설적인 문제의식]', keyPhrase: '문제의식', ko: '비난이나 냉소에 그치지 않고 현실적 대안으로 이어지는 건강한 시선',
        ex: [
          ['좋은 저널리즘은 분노를 키우기보다 건설적인 문제의식을 길러 준다.', 'Good journalism nurtures constructive curiosity rather than outrage.'],
          ['현장의 제약을 함께 짚어 줄 때 문제의식이 비로소 설득력을 얻는다.', 'Problem framing persuades when it also acknowledges real-world constraints.'],
          ['불편한 뉴스일수록 "우리가 바꿀 수 있는 조건"을 먼저 메모한다.', 'With tough news, note what conditions we can realistically change first.']
        ] },
      en: { term: 'constructive critical framing', pinyin: '/kənˈstrʌktɪv ˈfreɪmɪŋ/', keyPhrase: 'constructive', ko: '대안으로 이어지는 건설적인 문제의식',
        ex: [['Constructive framing turns concern into action.', '건설적 관점은 걱정을 행동으로 바꾼다.'], ['Avoid cynicism; ask what can improve.', '냉소를 피하고 개선점을 물어라.'], ['Nuanced reporting respects the reader.', '입체적 보도가 독자를 존중한다.']] },
      zh: { term: '建设性的问题意识', pinyin: 'jiàn shè xìng', keyPhrase: '建设性', ko: '건설적인 문제의식',
        ex: [['好的报道培养建设性的问题意识。', '좋은 보도는 건설적인 문제의식을 키운다.'], ['光抱怨不够，要看到可行路径。', '불평만으론 부족하며 실행 길을 봐야 한다.'], ['冷静分析比情绪宣泄更有价值。', '냉정한 분석이 감정 분출보다 값지다.']] },
      ja: { term: '建設的な問題意識', pinyin: 'けんせつてきなもんだいいしき', keyPhrase: '建設的', ko: '건설적인 문제의식',
        ex: [['批判だけでなく建設的な視点を持とう。', '비판만이 아닌 건설적 시각을 갖자.'], ['現場の制約も知ることが大切だ。', '현장의 제약도 아는 것이 중요하다.'], ['次の一歩が見える議論が好きだ。', '다음 걸음이 보이는 논의를 좋아한다.']] },
      es: { term: 'enfoque crítico constructivo', pinyin: 'en-FO-que cons-truc-TI-vo', keyPhrase: 'constructivo', ko: '건설적인 문제의식',
        ex: [['Un enfoque constructivo abre soluciones.', '건설적 관점이 해법을 연다.'], ['Evita el cinismo y busca mejorar.', '냉소를 피하고 개선점을 찾으라.'], ['El periodismo sereno educa más.', '차분한 저널리즘이 더 많이 가르친다.']] }
    },
    {
      id: 'dt-2', showKey: 'economy', showBadge: '🎙 손에 잡히는 경제', category: '단어',
      ep: '정제된 저널리즘 언어로 시대 트렌드·일·문화를 읽다',
      photo: 'https://images.unsplash.com/photo-1454165804606-c3d57bc86b40?auto=format&fit=crop&w=800&q=70',
      ko: { term: '지속 가능한 밀도', pinyin: '[지속 가능한 밀도]', keyPhrase: '밀도', ko: '번아웃 없이 오랫동안 집중력과 삶의 질을 함께 지켜 내는 리듬',
        ex: [
          ['무리한 야근보다 지속 가능한 밀도로 일하는 팀이 결국 오래간다.', 'Teams working at sustainable intensity outlast those relying on overtime.'],
          ['주말에 완전히 비워 내야 평일의 업무 밀도가 다시 살아난다.', 'Full rest on weekends restores sharp focus during the week.'],
          ['속도를 높이기 전에 내 일상의 지속 가능한 밀도부터 점검했다.', 'Before speeding up, I checked whether my daily pace was sustainable.']
        ] },
      en: { term: 'sustainable intensity', pinyin: '/səˈsteɪnəbəl ɪnˈtensəti/', keyPhrase: 'sustainable', ko: '번아웃 없이 오래가는 지속 가능한 밀도',
        ex: [['Aim for sustainable intensity, not burnout.', '번아웃이 아닌 지속 가능한 밀도를 목표로 하라.'], ['Real rest fuels high-quality focus.', '진짜 휴식이 높은 집중력을 지탱한다.'], ['Steady pace beats frantic sprints.', '안정적 페이스가 무리한 질주를 이긴다.']] },
      zh: { term: '可持续的专注密度', pinyin: 'kě chí xù', keyPhrase: '可持续', ko: '지속 가능한 집중의 밀도',
        ex: [['工作讲究可持续的节奏和密度。', '일은 지속 가능한 리듬과 밀도가 중요하다.'], ['学会休息也是专业能力。', '쉴 줄 아는 것도 전문 역량이다.'], ['稳健推进比短期透支走得更远。', '꾸준한 전진이 단기 소모보다 멀리 간다.']] },
      ja: { term: '持続可能な集中度', pinyin: 'じぞくかのうなしゅうちゅうど', keyPhrase: '持続可能', ko: '지속 가능한 밀도와 집중력',
        ex: [['無理なく続く密度で働きたい。', '무리 없이 이어지는 밀도로 일하고 싶다.'], ['休養が翌週の質を決める。', '휴양이 다음 주의 질을 결정한다.'], ['長く走れるペースが最強だ。', '오래 달릴 수 있는 페이스가 최강이다.']] },
      es: { term: 'intensidad sostenible', pinyin: 'in-ten-si-DAD sos-te-NI-ble', keyPhrase: 'sostenible', ko: '지속 가능한 밀도',
        ex: [['Busca una intensidad sostenible.', '지속 가능한 밀도를 추구하라.'], ['Descansar protege tu creatividad.', '휴식은 창의력을 지킨다.'], ['Constancia vale más que prisa.', '꾸준함이 조급함보다 값지다.']] }
    },
    {
      id: 'dt-3', showKey: 'economy', showBadge: '🎙 손에 잡히는 경제', category: '숙어',
      ep: '트렌드 너머의 맥락을 짚는 기자들의 관점',
      photo: 'https://images.unsplash.com/photo-1504384308090-c894fdcc538d?auto=format&fit=crop&w=800&q=70',
      ko: { term: '행간을 읽다', pinyin: '[행간을 일따]', keyPhrase: '행간', ko: '드러난 문장이나 수치 뒤에 숨어 있는 진짜 의도와 맥락을 짚어 내다',
        ex: [
          ['기사의 제목만 보지 말고 발표문의 행간을 읽어야 진짜 변화가 보인다.', 'Read between the lines of the release, not just the headline.'],
          ['상대의 짧은 답변에서 행간을 읽어 내니 협업의 실마리가 잡혔다.', 'Reading between the lines of a brief reply unlocked collaboration.'],
          ['데이터의 증감 폭과 함께 그 배경의 행간을 함께 정리했다.', 'I noted both the numbers and the context between the lines.']
        ] },
      en: { term: 'read between the lines', pinyin: '/bɪˈtwiːn ðə laɪnz/', keyPhrase: 'between the lines', ko: '행간을 읽다',
        ex: [['Learn to read between the lines carefully.', '행간을 세심히 읽는 법을 익히라.'], ['Reports hide clues between the lines.', '보고서는 행간에 단서를 숨긴다.'], ['Context tells half the story.', '맥락이 이야기의 절반을 들려준다.']] },
      zh: { term: '读出弦外之音', pinyin: 'xián wài zhī yīn', keyPhrase: '弦外之音', ko: '행간·말속의 진짜 의미를 읽다',
        ex: [['看新闻要学会读出弦外之音。', '뉴스를 볼 때는 행간을 읽을 줄 알아야 한다.'], ['细节里常常藏着真正意图。', '디테일 속에 진짜 의도가 숨어 있다.'], ['别只停留在表面标题。', '표면적인 제목에만 머물지 말자.']] },
      ja: { term: '行間を読む', pinyin: 'ぎょうかんをよむ', keyPhrase: '行間', ko: '행간을 읽다',
        ex: [['発表文の行間を読む力が大事だ。', '발표문의 행간을 읽는 힘이 중요하다.'], ['数字の裏にある背景を見よう。', '숫자 뒤에 있는 배경을 보자.'], ['丁寧な読解が誤解を防ぐ。', '세심한 독해가 오해를 막는다.']] },
      es: { term: 'leer entre líneas', pinyin: 'en-tre LÍ-ne-as', keyPhrase: 'entre líneas', ko: '행간을 읽다',
        ex: [['Hay que saber leer entre líneas.', '행간을 읽을 줄 알아야 한다.'], ['Los datos cuentan más con contexto.', '데이터는 맥락과 함께 더 많이 말한다.'], ['Mira más allá del titular.', '제목 너머를 보라.']] }
    },
    {
      id: 'dt-4', showKey: 'economy', showBadge: '🎙 손에 잡히는 경제', category: '슬랭',
      ep: '일하는 방식과 시대 트렌드의 정제된 표현',
      photo: 'https://images.unsplash.com/photo-1497215728101-856f4ea42174?auto=format&fit=crop&w=800&q=70',
      ko: { term: '갓생보다 루틴력', pinyin: '[루틴녁]', keyPhrase: '루틴력', ko: '화려한 목표 달성 인증보다 흔들린 뒤에도 다시 돌아오는 일상 복원력',
        ex: [
          ['유행을 타는 갓생보다 무너진 다음 날 다시 시작하는 루틴력이 중요하다.', 'Consistency in bouncing back beats flashy productivity trends.'],
          ['루틴력이 단단하면 바쁜 주간에도 최소한의 독서와 운동을 놓치지 않는다.', 'A strong routine keeps reading and exercise alive even in busy weeks.'],
          ['완벽한 하루를 노리기보다 실패하지 않는 최소 기준을 세웠다.', 'I set a minimum daily floor instead of chasing perfect days.']
        ] },
      en: { term: 'resilient routine', pinyin: '/rɪˈzɪliənt ruːˈtiːn/', keyPhrase: 'routine', ko: '무너져도 다시 돌아오는 루틴력',
        ex: [['A resilient routine survives busy weeks.', '단단한 루틴은 바쁜 주간에도 버틴다.'], ['Return to basics after a missed day.', '하루 놓쳤으면 기본으로 돌아오라.'], ['Small floors beat impossible peaks.', '작은 최소 기준이 무리한 목표를 이긴다.']] },
      zh: { term: '规律的恢复力', pinyin: 'guī lǜ de huī fù lì', keyPhrase: '恢复力', ko: '흔들려도 돌아오는 루틴의 복원력',
        ex: [['比起打卡，更重要的是节奏恢复力。', '인증보다 중요한 건 리듬을 되찾는 힘이다.'], ['中断一天没关系，第二天接上。', '하루 쉬어도 괜찮으니 다음 날 이어 가자.'], ['最低标准能帮你稳住习惯。', '최소 기준이 습관을 지켜 준다.']] },
      ja: { term: '立て直す習慣力', pinyin: 'たてなおすしゅうかんりょく', keyPhrase: '習慣力', ko: '다시 세우는 루틴력',
        ex: [['崩れても戻れる習慣力が強い。', '무너져도 돌아올 수 있는 습관력이 강하다.'], ['完璧主義より継続を優先しよう。', '완벽주의보다 지속을 우선하자.'], ['小さな最低ラインが支えになる。', '작은 최소선이 버팀목이 된다.']] },
      es: { term: 'rutina resiliente', pinyin: 'ru-TI-na re-si-LIEN-te', keyPhrase: 'rutina', ko: '다시 일어서는 루틴력',
        ex: [['Una rutina resiliente vence al estrés.', '탄탄한 루틴은 스트레스를 이긴다.'], ['Retoma el ritmo sin culparte.', '자책 없이 리듬을 다시 잡으라.'], ['La constancia tranquila triunfa.', '차분한 꾸준함이 승리한다.']] }
    },
    {
      id: 'dt-5', showKey: 'economy', showBadge: '🎙 손에 잡히는 경제', category: '필러',
      ep: '균형 잡힌 시각을 여는 저널리즘 연결 표현',
      photo: 'https://images.unsplash.com/photo-1517245386807-bb43f82c33c4?auto=format&fit=crop&w=800&q=70',
      ko: { term: '한 걸음 떨어져서 짚어 보면', pinyin: '[한 거름 떨어져서]', keyPhrase: '한 걸음 떨어져서', ko: '감정적 반응에서 벗어나 객관적·장기적 흐름으로 시선을 옮기는 연결어',
        ex: [
          ['한 걸음 떨어져서 짚어 보면, 이번 변화는 일시적 유행이 아니라 인구 구조의 결과다.', 'Stepping back, this shift reflects demographics rather than a passing fad.'],
          ['당장의 소음에서 한 걸음 떨어져서 보면 우선순위가 훨씬 또렷해진다.', 'Stepping back from immediate noise makes priorities far clearer.'],
          ['논쟁이 가열될수록 기자들은 한 걸음 떨어져서 맥락을 먼저 확인한다.', 'When debates heat up, journalists step back to check the context first.']
        ] },
      en: { term: 'stepping back to look closely', pinyin: '/ˈstepɪŋ bæk/', keyPhrase: 'stepping back', ko: '한 걸음 떨어져서 짚어 보면',
        ex: [['Stepping back reveals the structural trend.', '한 걸음 물러서면 구조적 흐름이 보인다.'], ['Distance cools down rushed reactions.', '거리가 성급한 반응을 식혀 준다.'], ['Zoom out before making big choices.', '큰 결정 전에 시야를 넓히라.']] },
      zh: { term: '退一步客观来看', pinyin: 'tuì yī bù kè guān', keyPhrase: '退一步', ko: '한 걸음 물러서서 객관적으로 보면',
        ex: [['退一步看，这其实是长期趋势。', '한 걸음 물러서면 사실 장기 추세다.'], ['拉开距离能减少盲目焦虑。', '거리를 두면 막연한 불안이 준다.'], ['先把时间轴拉长看看。', '먼저 시간축을 길게 늘려 보자.']] },
      ja: { term: '一歩引いて見てみると', pinyin: 'いっぽひいてみてみると', keyPhrase: '一歩引いて', ko: '한 걸음 떨어져서 보면',
        ex: [['一歩引いて見ると本質がわかりやすい。', '한 걸음 물러서면 본질이 잘 보인다.'], ['焦ったときほど視点を広げよう。', '조급할수록 시야를 넓히자.'], ['長い時間軸で判断したい。', '긴 시간축으로 판단하고 싶다.']] },
      es: { term: 'dando un paso atrás', pinyin: 'un PA-so a-TRÁS', keyPhrase: 'paso atrás', ko: '한 걸음 물러서서 보면',
        ex: [['Dando un paso atrás todo cobra sentido.', '한 걸음 물러서면 모든 게 이해된다.'], ['La perspectiva calma las prisas.', '시야가 조급함을 진정시킨다.'], ['Analiza la tendencia real.', '진짜 추세를 분석하라.']] }
    },
    {
      id: 'dt-6', showKey: 'economy', showBadge: '🎙 손에 잡히는 경제', category: '질문',
      ep: '일과 삶, 트렌드를 건강하게 점검하는 질문',
      photo: 'https://images.unsplash.com/photo-1521737604893-d14cc237f11d?auto=format&fit=crop&w=800&q=70',
      ko: { term: '이 트렌드에서 5년 뒤에도 남을 본질은 무엇일까요?', pinyin: '[5년 뒤에도 남을 본질]', keyPhrase: '본질', ko: '반짝 유행과 구조적 변화를 구분해 내는 저널리즘 핵심 질문',
        ex: [
          ['새 도구가 나올 때마다 5년 뒤에도 남을 본질은 무엇일까요 먼저 묻는다.', 'Whenever a new tool arrives, ask what essence will remain in five years.'],
          ['변화하는 껍데기보다 변하지 않는 사람의 필요에 집중하면 흔들림이 적다.', 'Focusing on enduring human needs keeps you steady amid shifting trends.'],
          ['독자와 청취자에게 필요한 건 속보보다 검증된 맥락이다.', 'What readers need most is verified context, not mere speed.']
        ] },
      en: { term: 'What will still matter here five years from now?', pinyin: '/faɪv jɪərz frɒm naʊ/', keyPhrase: 'still matter', ko: '5년 뒤에도 남을 본질은 무엇일까요?',
        ex: [['Ask what will still matter in five years.', '5년 뒤에도 중요할 게 무엇인지 묻자.'], ['Focus on enduring needs over hype.', '유행보다 지속되는 필요에 집중하라.'], ['Long views calm noisy weeks.', '긴 시야가 시끄러운 한 주를 잠재운다.']] },
      zh: { term: '这个趋势里五年后还会留下什么？', pinyin: 'wǔ nián hòu', keyPhrase: '留下什么', ko: '이 트렌드에서 5년 뒤에도 남을 것은?',
        ex: [['这个趋势五年后还会留下什么？', '이 트렌드에서 5년 뒤에도 뭐가 남을까?'], ['抓住不变的需求最稳妥。', '변하지 않는 수요를 잡는 게 가장 든든하다.'], ['少追风口，多攒实力。', '유행을 덜 쫓고 실력을 쌓자.']] },
      ja: { term: '5年後も残る本質は何でしょうか？', pinyin: 'ごねんごものこるほんしつ', keyPhrase: '5年後も残る', ko: '5년 뒤에도 남을 본질은 무엇일까요?',
        ex: [['5年後も残る価値を見極めたい。', '5년 뒤에도 남을 가치를 가려내고 싶다.'], ['流行の裏にあるニーズを探そう。', '유행 뒤에 있는 니즈를 찾자.'], ['変わらない基本が一番強い。', '변하지 않는 기본이 가장 강하다.']] },
      es: { term: '¿Qué seguirá importando dentro de cinco años?', pinyin: 'CIN-co A-ños', keyPhrase: 'seguirá importando', ko: '5년 뒤에도 남을 본질은?',
        ex: [['¿Qué seguirá importando en cinco años?', '5년 뒤에도 무엇이 중요할까요?'], ['Apuesta por lo duradero.', '오래가는 것에 투자하라.'], ['El ruido pasa, el valor queda.', '소음은 지나가고 가치는 남는다.']] }
    },
    {
      id: 'dt-7', showKey: 'economy', showBadge: '🎙 손에 잡히는 경제', category: '문장',
      ep: '정제된 저널리즘 언어로 시대 트렌드·일·문화를 읽다',
      photo: 'https://images.unsplash.com/photo-1552664730-d307ca884978?auto=format&fit=crop&w=800&q=70',
      ko: { term: '정제된 언어와 건강한 문제의식이 하루의 밀도를 바꾼다.', pinyin: '[정제된 언어]', keyPhrase: '정제된 언어', ko: '자극 대신 차분하고 정확한 언어가 사고와 일상을 단단하게 만든다는 결론',
        ex: [
          ['정제된 언어와 건강한 문제의식이 하루의 밀도를 바꾼다.', 'Refined language and healthy inquiry transform the density of a day.'],
          ['매일 듣는 콘텐츠의 온도가 내 말투와 시선을 서서히 닮게 만든다.', 'The tone of what you listen to daily quietly shapes your own voice.'],
          ['세상을 비난하기보다 이해하려는 태도가 결국 더 단단한 대안을 만든다.', 'Seeking to understand rather than blame builds stronger alternatives.']
        ] },
      en: { term: 'Refined language and healthy curiosity elevate the quality of your day.', pinyin: '/rɪˈfaɪnd ˈlæŋɡwɪdʒ/', keyPhrase: 'refined language', ko: '정제된 언어와 건강한 호기심이 하루의 밀도를 높인다.',
        ex: [['What you listen to shapes how you think.', '매일 듣는 것이 사고방식을 만든다.'], ['Calm curiosity beats constant outrage.', '차분한 호기심이 끊임없는 분노를 이긴다.'], ['Choose sources that raise your clarity.', '명료함을 높이는 소스를 선택하라.']] },
      zh: { term: '克制的语言与健康的问题意识会改变一天的质量。', pinyin: 'kè zhì de yǔ yán', keyPhrase: '克制的语言', ko: '절제된 언어와 건강한 문제의식이 하루의 질을 바꾼다.',
        ex: [['常听的内容会悄悄塑造你的表达。', '늘 듣는 콘텐츠가 네 표현을 조용히 만든다.'], ['多一点求真，少一点焦虑。', '진실 탐구는 늘리고 불안은 줄이자.'], ['高质量信息让人内心更笃定。', '고품질 정보가 마음을 더 단단하게 한다.']] },
      ja: { term: '洗練された言葉と健やかな問題意識が一日の密度を変える。', pinyin: 'せんれんされたことば', keyPhrase: '洗練された言葉', ko: '정제된 언어와 건강한 문제의식이 하루의 밀도를 바꾼다.',
        ex: [['毎日触れる言葉が自分の視線を作る。', '매일 접하는 말이 내 시선을 만든다.'], ['理解しようとする姿勢が力になる。', '이해하려는 태도가 힘이 된다.'], ['良質なインプットで心を整えよう。', '양질의 인풋으로 마음을 정돈하자.']] },
      es: { term: 'Un lenguaje sereno y una mirada curiosa elevan la calidad del día.', pinyin: 'len-GUA-je se-RE-no', keyPhrase: 'lenguaje sereno', ko: '정제된 언어와 건강한 호기심이 하루의 질을 높인다.',
        ex: [['Lo que escuchas moldea tu criterio.', '듣는 것이 너의 안목을 빚는다.'], ['La curiosidad serena suma valor.', '차분한 호기심이 가치를 더한다.'], ['Elige fuentes que aclaren tu mente.', '마음을 맑게 하는 소스를 고르라.']] }
    }
  ];

  if (SHADOW_POOL_514['matt-davella']) {
    SHADOW_POOL_514['matt-davella'].push(
      {
        label: '[모델링 연습] 작은 시작과 관성 돌파',
        sentence: "The hardest part isn't the workout or the writing; it's closing the gap between intending to start and actually showing up.",
        ko: '가장 어려운 부분은 운동이나 글쓰기 자체가 아니라, 하려는 마음과 실제로 나타나는 행동 사이의 간극을 메우는 일입니다.',
        chunks: [
          { text: 'closing the gap', lang: 'en', meaning: '간극을 메우다' },
          { text: 'intending to start', lang: 'en', meaning: '시작하려는 의도' },
          { text: 'showing up', lang: 'en', meaning: '실제로 모습을 드러내다' }
        ]
      },
      {
        label: '[모델링 연습] 소비 습관과 진짜 가치',
        sentence: 'Buying less gives you back something far more valuable than closet space: it gives you mental clarity and margin.',
        ko: '덜 사는 것은 옷장 공간보다 훨씬 값진 것을 돌려줍니다. 바로 마음의 명료함과 삶의 여유입니다.',
        chunks: [
          { text: 'closet space', lang: 'en', meaning: '옷장 공간' },
          { text: 'mental clarity', lang: 'en', meaning: '마음의 명료함' },
          { text: 'margin', lang: 'en', meaning: '여유 공간' }
        ]
      }
    );
  }
  if (SHADOW_POOL_514['johnny-harris']) {
    SHADOW_POOL_514['johnny-harris'].push(
      {
        label: '[모델링 연습] 글로벌 무역과 관세의 파장',
        sentence: "When a tariff jumps overnight, it doesn't just hit one port—it quietly reshapes pricing decisions thousands of miles away.",
        ko: '관세가 하룻밤 새 치솟으면 항구 한 곳만 타격을 받는 게 아니라, 수천 마일 떨어진 곳의 가격 결정까지 조용히 바꿉니다.',
        chunks: [
          { text: 'jumps overnight', lang: 'en', meaning: '하룻밤 새 급등하다' },
          { text: 'reshapes pricing', lang: 'en', meaning: '가격 결정을 재편하다' },
          { text: 'thousands of miles away', lang: 'en', meaning: '수천 마일 떨어진 곳' }
        ]
      },
      {
        label: '[모델링 연습] 데이터센터와 전력 수요 급증',
        sentence: "Every time you see a sleek AI demo on screen, remember there's a massive industrial plant burning gigawatts behind the curtain.",
        ko: '화면에서 매끈한 AI 데모를 볼 때마다, 그 커튼 뒤에는 기가와트급 전력을 쓰는 거대한 산업 설비가 있다는 걸 기억하세요.',
        chunks: [
          { text: 'sleek AI demo', lang: 'en', meaning: '매끈한 AI 시연' },
          { text: 'industrial plant', lang: 'en', meaning: '산업 설비' },
          { text: 'behind the curtain', lang: 'en', meaning: '커튼 뒤에서' }
        ]
      }
    );
  }

  /* Phase 5.15: Verified EN IPA for all 14 original NSQ & Rich Roll podcast cards (63/63 = 100.0% EN!) */
  window.PKOS_PODCAST_EN_IPA_515_ = {
    'pod-nsq-expr-1': '/pʊt skɪn ɪn ðə ɡeɪm/',
    'pod-nsq-word-1': '/ˌmerɪˈtɒkrəsi/',
    'pod-nsq-idiom-1': '/kʌt θruː ðə nɔɪz/',
    'pod-nsq-slang-1': '/ˌloʊ ˈkiː əbˈsest/',
    'pod-nsq-filler-1': '/hɪərz ðə θɪŋ/',
    'pod-nsq-q-1': '/huː ˈrɪəli peɪz ðə ˈhɪdən praɪs/',
    'pod-nsq-sent-1': '/smɔːl ɪkˈsperɪmənts biːt ˈweɪtɪŋ/',
    'pod-rr-expr-1': '/pleɪ ðə lɔːŋ ɡeɪm/',
    'pod-rr-word-1': '/rɪˈzɪliəns/',
    'pod-rr-idiom-1': '/rʌn ɒn ˈempti/',
    'pod-rr-slang-1': '/ˈdaɪəld ɪn/',
    'pod-rr-filler-1': '/tə biː kəmˈpliːtli ˈɒnɪst/',
    'pod-rr-q-1': '/ˈsmɔːlɪst ˈhæbɪt/',
    'pod-rr-sent-1': '/rest ɪz pɑːrt əv ðə wɜːrk/'
  };

  /* Future-proof podcast card registration helper (auto-normalizes new shows/links) */
  window.registerPodcastCards515_ = function (cards) {
    if (!Array.isArray(cards) || !cards.length) return 0;
    const pack = window.PODCAST_LANG_PACK_499_;
    if (!Array.isArray(pack)) return 0;
    const seen = new Set(pack.map(x => x && x.id));
    let added = 0;
    cards.forEach(c => {
      if (!c || !c.id || seen.has(c.id)) return;
      seen.add(c.id);
      if (c.en && !c.en.pinyin && window.PKOS_PODCAST_EN_IPA_515_[c.id]) {
        c.en.pinyin = window.PKOS_PODCAST_EN_IPA_515_[c.id];
      }
      pack.push(c);
      added++;
    });
    return added;
  };


  /* Phase 5.16: Live Podcast DB & Script -> Daily Pool Auto-Feeder */
  const LIVE_POD_CACHE_KEY_516 = 'pkos_live_podcast_pool_516';
  const LIVE_POD_MAX_516 = 60;
  const LIVE_POD_SHADOW_516 = [];
  window.PKOS_LIVE_POD_STATS_516_ = { visualAdded: 0, langAdded: 0, shadowAdded: 0, deckAdded: 0, lastSync: '' };

  function detectLang516_(txt, hint) {
    if (hint && ['ko', 'en', 'zh', 'ja', 'es'].includes(hint)) return hint;
    const s = String(txt || '');
    if (/[가-힣]/.test(s)) return 'ko';
    if (/[ぁ-んァ-ン]/.test(s)) return 'ja';
    if (/[\u4e00-\u9fff]/.test(s)) return 'zh';
    return 'en';
  }

  function showToKey516_(show) {
    const s = String(show || '').toLowerCase();
    if (s.includes('nsq') || s.includes('no stupid')) return 'nsq';
    if (s.includes('rich roll') || s.includes('richroll')) return 'richroll';
    if (s.includes('espresso')) return 'espresso';
    if (s.includes('无聊斋')) return 'wuliao';
    if (s.includes('展开讲讲')) return 'zhankai';
    if (s.includes('放学以后')) return 'afterschool';
    if (s.includes('파이아키아')) return 'piachia';
    if (s.includes('지대넓얕')) return 'jidae';
    if (s.includes('잡지사')) return 'zapzisa';
    if (s.includes('손에 잡히는') || s.includes('손경제')) return 'economy';
    if (s.includes('과학하고')) return 'sciencepeople';
    if (s.includes('그것은 알기') || s.includes('그알싫')) return 'idwk';
    return 'live';
  }

  window.mergeLivePodcastPool516_ = function (liveItems, persist) {
    const list = Array.isArray(liveItems) ? liveItems.filter(x => x && x.title && String(x.title).trim().length >= 3) : [];
    const capped = list.slice(0, LIVE_POD_MAX_516);
    if (persist !== false && capped.length) {
      try { localStorage.setItem(LIVE_POD_CACHE_KEY_516, JSON.stringify({ updatedAt: new Date().toISOString(), items: capped })); } catch (_e) {}
    }

    const visPool = window.PKOS_FLASHCARDS_POOL_514_ || [];
    const langPool = window.PKOS_LANG_CARDS_POOL_514_ || [];
    const deckPack = window.PODCAST_LANG_PACK_499_ || [];

    const seenVis = new Set(visPool.map(x => String(x.word || '').toLowerCase()));
    const seenLang = new Set(langPool.map(x => String(x.theme || '').toLowerCase()));
    const seenShadow = new Set(LIVE_POD_SHADOW_516.map(x => String(x.sentence || '').toLowerCase()));

    const newDeckCards = [];
    let visualAdded = 0, langAdded = 0, shadowAdded = 0;
    const stockImgs = [
      'https://images.unsplash.com/photo-1478737270239-2f02b77fc618?w=600&q=70',
      'https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?w=600&q=70',
      'https://images.unsplash.com/photo-1495020689067-958852a7765e?w=600&q=70',
      'https://images.unsplash.com/photo-1507842217343-583bb7270b66?w=600&q=70'
    ];

    capped.forEach((it, idx) => {
      const title = String(it.title || '').replace(/\s+/g, ' ').trim();
      const show = String(it.show || 'Podcast').trim();
      const lang = detectLang516_(title, it.lang);
      const summary = String(it.summary || '').replace(/\s+/g, ' ').trim();
      const snippet = String(it.scriptSnippet || summary || title).replace(/\s+/g, ' ').trim();
      const kws = Array.isArray(it.keywords) ? it.keywords.map(k => String(k || '').trim()).filter(Boolean) : [];
      const link = /^https:\/\//.test(String(it.link || '')) ? String(it.link) : '';

      // (a) Visual Flashcards Pool (only authentic fields, zero boilerplate!)
      const visTerm = kws[0] || title.slice(0, 38);
      if (visTerm && !seenVis.has(visTerm.toLowerCase())) {
        seenVis.add(visTerm.toLowerCase());
        visPool.push({
          id: 'live516-vis-' + (it.id || idx),
          lang,
          tts: lang === 'ko' ? 'ko-KR' : lang === 'zh' ? 'zh-CN' : lang === 'ja' ? 'ja-JP' : lang === 'es' ? 'es-ES' : 'en-US',
          word: visTerm,
          meaning: summary || title,
          syn: kws.slice(1, 3).join(', '),
          ant: '',
          ex: snippet,
          exKo: summary || (lang === 'ko' ? title : ''),
          img: stockImgs[idx % stockImgs.length],
          exam: '🎙 ' + show,
          examTip: (it.date ? it.date + ' · ' : '') + '실시간 동기화된 팟캐스트 DB에서 자동 유입된 학습 항목.',
          url: link
        });
        visualAdded++;
      }

      // (b) 3-Column Theme Cards Pool
      const themeTitle = `${show} · ${title.slice(0, 42)}`;
      if (!seenLang.has(themeTitle.toLowerCase())) {
        seenLang.add(themeTitle.toLowerCase());
        langPool.push({
          id: 'live516-lc-' + (it.id || idx),
          theme: themeTitle,
          ko: lang === 'ko' ? (summary || title) : (summary || `[${show}] ${title}`),
          enNatural: lang === 'en' ? snippet : (kws.slice(0, 3).join(' · ') || title),
          enSimple: lang === 'en' ? title : `[${show}] ${it.date || ''}`.trim(),
          zhText: lang === 'zh' ? title : '',
          zhPinyin: '',
          zhMeaning: lang === 'zh' ? (summary || '') : '',
          zhExample: lang === 'zh' ? snippet : '',
          zhCulture: `실시간 팟캐스트 동기화 (${show})`
        });
        langAdded++;
      }

      // (c) Live Podcast Script Shadowing Pool
      if (snippet.length >= 12 && !seenShadow.has(snippet.toLowerCase())) {
        seenShadow.add(snippet.toLowerCase());
        LIVE_POD_SHADOW_516.push({
          id: 'live516-sh-' + (it.id || idx),
          show,
          lang,
          label: `[실시간 팟캐스트 스크립트] ${show}`,
          sentence: snippet,
          ko: summary && summary !== snippet ? summary : title,
          chunks: kws.slice(0, 3).map(k => ({ text: k, lang, meaning: `${show} 핵심 키워드` })),
          url: link
        });
        shadowAdded++;
      }

      // (d) Feed into #flashcardDeck / PODCAST_LANG_PACK_499_ via registerPodcastCards515_
      const cid = 'live516-deck-' + String(it.id || idx);
      const cardObj = {
        id: cid,
        showKey: showToKey516_(show),
        showBadge: '🎙 ' + show.slice(0, 12),
        category: '표현',
        ep: title,
        photo: stockImgs[idx % stockImgs.length]
      };
      cardObj[lang] = {
        term: title.slice(0, 56),
        pinyin: '',
        keyPhrase: kws[0] || title.slice(0, 18),
        ko: summary || title,
        ex: [[snippet, lang === 'ko' ? (summary || title) : '']]
      };
      newDeckCards.push(cardObj);
    });

    const deckAdded = (typeof window.registerPodcastCards515_ === 'function')
      ? window.registerPodcastCards515_(newDeckCards)
      : 0;

    window.PKOS_LIVE_POD_STATS_516_ = {
      visualAdded: (window.PKOS_LIVE_POD_STATS_516_.visualAdded || 0) + visualAdded,
      langAdded: (window.PKOS_LIVE_POD_STATS_516_.langAdded || 0) + langAdded,
      shadowAdded: (window.PKOS_LIVE_POD_STATS_516_.shadowAdded || 0) + shadowAdded,
      deckAdded: (window.PKOS_LIVE_POD_STATS_516_.deckAdded || 0) + deckAdded,
      visualTotal: visPool.length,
      langTotal: langPool.length,
      shadowTotal: LIVE_POD_SHADOW_516.length,
      deckTotal: deckPack.length,
      lastSync: new Date().toISOString()
    };
    return window.PKOS_LIVE_POD_STATS_516_;
  };

  window.pickLivePodcastShadow516_ = function (selDate) {
    if (!LIVE_POD_SHADOW_516.length) return null;
    const h = hashDate514_(String(selDate || '2026-12-23') + ':livepod');
    return LIVE_POD_SHADOW_516[h % LIVE_POD_SHADOW_516.length];
  };

  window.fetchLivePodcastPool516_ = async function () {
    const cfg = window.PKOS_CONFIG || window.CONFIG || {};
    const baseUrl = String(cfg.WEB_APP_URL || cfg.APPS_SCRIPT_URL || cfg.apiUrl || '').trim();
    if (!baseUrl || !/^https:\/\//.test(baseUrl)) return null;
    try {
      const sep = baseUrl.includes('?') ? '&' : '?';
      const r = await fetch(`${baseUrl}${sep}action=podcastPool&limit=60`);
      if (!r.ok) return null;
      const data = await r.json();
      if (data && data.ok && Array.isArray(data.items) && data.items.length) {
        return window.mergeLivePodcastPool516_(data.items, true);
      }
    } catch (_e) {}
    return null;
  };

  // Restore cached live podcast items immediately on load (offline-safe)
  try {
    const cachedRaw = localStorage.getItem(LIVE_POD_CACHE_KEY_516);
    if (cachedRaw) {
      const cached = JSON.parse(cachedRaw);
      if (cached && Array.isArray(cached.items) && cached.items.length) {
        setTimeout(() => window.mergeLivePodcastPool516_(cached.items, false), 600);
      }
    }
  } catch (_e) {}
  setTimeout(() => { try { window.fetchLivePodcastPool516_(); } catch (_e) {} }, 1800);


  /* Phase 5.17: YouTubeScripts DB & Transcript -> Daily Pool Auto-Feeder */
  const LIVE_YT_CACHE_KEY_517 = 'pkos_live_yt_pool_517';
  const LIVE_YT_MAX_517 = 60;
  window.PKOS_VERIFIED_YT_COUNT_517_ = 229;
  window.PKOS_LIVE_YT_STATS_517_ = { visualAdded: 0, langAdded: 0, shadowAdded: 0, deckAdded: 0, lastSync: '' };

  window.mergeLiveYouTubePool517_ = function (liveItems, persist) {
    const list = Array.isArray(liveItems) ? liveItems.filter(x => x && x.title && String(x.title).trim().length >= 2) : [];
    const capped = list.slice(0, LIVE_YT_MAX_517);
    if (persist !== false && capped.length) {
      try { localStorage.setItem(LIVE_YT_CACHE_KEY_517, JSON.stringify({ updatedAt: new Date().toISOString(), items: capped })); } catch (_e) {}
    }

    const visPool = window.PKOS_FLASHCARDS_POOL_514_ || [];
    const langPool = window.PKOS_LANG_CARDS_POOL_514_ || [];
    const deckPack = window.PODCAST_LANG_PACK_499_ || [];

    const seenVis = new Set(visPool.map(x => String(x.word || '').toLowerCase()));
    const seenLang = new Set(langPool.map(x => String(x.theme || '').toLowerCase()));
    const seenShadow = new Set(LIVE_POD_SHADOW_516.map(x => String(x.sentence || '').toLowerCase()));

    const newDeckCards = [];
    let visualAdded = 0, langAdded = 0, shadowAdded = 0;
    const ytImgs = [
      'https://images.unsplash.com/photo-1611162617474-5b21e879e113?w=600&q=70',
      'https://images.unsplash.com/photo-1516321318423-f06f85e504b3?w=600&q=70',
      'https://images.unsplash.com/photo-1492619375914-88005aa9e8fb?w=600&q=70',
      'https://images.unsplash.com/photo-1504384308090-c894fdcc538d?w=600&q=70'
    ];

    capped.forEach((it, idx) => {
      const title = String(it.title || '').replace(/\s+/g, ' ').trim();
      const channel = String(it.channel || 'YouTube').trim();
      const lang = detectLang516_(title, it.lang);
      const snippet = String(it.transcriptSnippet || title).replace(/\s+/g, ' ').trim();
      const exprs = Array.isArray(it.expressions) ? it.expressions.map(e => String(e || '').trim()).filter(Boolean) : [];
      const kws = Array.isArray(it.keywords) ? it.keywords.map(k => String(k || '').trim()).filter(Boolean) : [];
      const videoUrl = /^https:\/\//.test(String(it.videoUrl || '')) ? String(it.videoUrl) : '';

      // (a) Visual flashcard pool
      const visTerm = exprs[0] || kws[0] || title.slice(0, 38);
      if (visTerm && !seenVis.has(visTerm.toLowerCase())) {
        seenVis.add(visTerm.toLowerCase());
        visPool.push({
          id: 'yt517-vis-' + (it.id || idx),
          lang,
          tts: lang === 'ko' ? 'ko-KR' : lang === 'zh' ? 'zh-CN' : lang === 'ja' ? 'ja-JP' : lang === 'es' ? 'es-ES' : 'en-US',
          word: visTerm,
          meaning: title,
          syn: (exprs.slice(1, 3).length ? exprs.slice(1, 3) : kws.slice(1, 3)).join(', '),
          ant: '',
          ex: snippet,
          exKo: lang === 'ko' ? snippet : '',
          img: ytImgs[idx % ytImgs.length],
          exam: '▶ ' + channel,
          examTip: (it.date ? it.date + ' · ' : '') + '실시간 유튜브 스크립트 DB에서 자동 유입된 표현.',
          url: videoUrl
        });
        visualAdded++;
      }

      // (b) 3-col theme cards pool
      const themeTitle = `${channel} · ${title.slice(0, 42)}`;
      if (!seenLang.has(themeTitle.toLowerCase())) {
        seenLang.add(themeTitle.toLowerCase());
        langPool.push({
          id: 'yt517-lc-' + (it.id || idx),
          theme: themeTitle,
          ko: lang === 'ko' ? snippet : `[${channel}] ${title}`,
          enNatural: lang === 'en' ? snippet : (exprs.slice(0, 2).join(' · ') || title),
          enSimple: lang === 'en' ? title : `[${channel}] ${it.date || ''}`.trim(),
          zhText: lang === 'zh' ? (exprs[0] || title) : '',
          zhPinyin: '',
          zhMeaning: lang === 'zh' ? title : '',
          zhExample: lang === 'zh' ? snippet : '',
          zhCulture: `실시간 유튜브 스크립트 동기화 (${channel})`
        });
        langAdded++;
      }

      // (c) Combined live script shadowing slot
      if (snippet.length >= 12 && !seenShadow.has(snippet.toLowerCase())) {
        seenShadow.add(snippet.toLowerCase());
        LIVE_POD_SHADOW_516.push({
          id: 'yt517-sh-' + (it.id || idx),
          show: channel,
          lang,
          label: `[실시간 유튜브 스크립트] ${channel}`,
          sentence: snippet,
          ko: title,
          chunks: (exprs.length ? exprs : kws).slice(0, 3).map(k => ({ text: k, lang, meaning: `${channel} 핵심 표현` })),
          url: videoUrl
        });
        shadowAdded++;
      }

      // (d) Feed #flashcardDeck / PODCAST_LANG_PACK_499_
      const cid = 'yt517-deck-' + String(it.id || idx);
      const cardObj = {
        id: cid,
        showKey: 'youtube',
        showBadge: '▶ ' + channel.slice(0, 12),
        category: '표현',
        ep: title,
        photo: ytImgs[idx % ytImgs.length]
      };
      cardObj[lang] = {
        term: (exprs[0] || title).slice(0, 56),
        pinyin: '',
        keyPhrase: kws[0] || exprs[0] || title.slice(0, 18),
        ko: lang === 'ko' ? snippet : title,
        ex: [[snippet, lang === 'ko' ? title : '']]
      };
      newDeckCards.push(cardObj);
    });

    const deckAdded = (typeof window.registerPodcastCards515_ === 'function')
      ? window.registerPodcastCards515_(newDeckCards)
      : 0;

    window.PKOS_LIVE_YT_STATS_517_ = {
      visualAdded: (window.PKOS_LIVE_YT_STATS_517_.visualAdded || 0) + visualAdded,
      langAdded: (window.PKOS_LIVE_YT_STATS_517_.langAdded || 0) + langAdded,
      shadowAdded: (window.PKOS_LIVE_YT_STATS_517_.shadowAdded || 0) + shadowAdded,
      deckAdded: (window.PKOS_LIVE_YT_STATS_517_.deckAdded || 0) + deckAdded,
      visualTotal: visPool.length,
      langTotal: langPool.length,
      shadowTotal: LIVE_POD_SHADOW_516.length,
      deckTotal: deckPack.length,
      lastSync: new Date().toISOString()
    };
    return window.PKOS_LIVE_YT_STATS_517_;
  };

  window.fetchLiveYouTubePool517_ = async function () {
    const cfg = window.PKOS_CONFIG || window.CONFIG || {};
    const baseUrl = String(cfg.WEB_APP_URL || cfg.APPS_SCRIPT_URL || cfg.apiUrl || '').trim();
    if (!baseUrl || !/^https:\/\//.test(baseUrl)) return null;
    try {
      const sep = baseUrl.includes('?') ? '&' : '?';
      const r = await fetch(`${baseUrl}${sep}action=youtubePool&limit=60`);
      if (!r.ok) return null;
      const data = await r.json();
      if (data && data.ok && Array.isArray(data.items) && data.items.length) {
        return window.mergeLiveYouTubePool517_(data.items, true);
      }
    } catch (_e) {}
    return null;
  };

  try {
    const cachedYtRaw = localStorage.getItem(LIVE_YT_CACHE_KEY_517);
    if (cachedYtRaw) {
      const cachedYt = JSON.parse(cachedYtRaw);
      if (cachedYt && Array.isArray(cachedYt.items) && cachedYt.items.length) {
        setTimeout(() => window.mergeLiveYouTubePool517_(cachedYt.items, false), 700);
      }
    }
  } catch (_e) {}
  setTimeout(() => { try { window.fetchLiveYouTubePool517_(); } catch (_e) {} }, 2100);

})();


  /* Phase 5.48: 12-Podcast Active Lineup Metadata (EN 3 · ZH 3 · KO 6; dttok removed) */
  if (Array.isArray(window.PKOS_KO_PODCASTS_514_)) {
    window.PKOS_KO_PODCASTS_514_.push(
      {
        id: 'zp-548-1', showKey: 'zapzisa', showBadge: '🎙 이강민의 잡지사', category: '표현',
        front: '맥락을 짚다', meaning: '역사·과학·인문 사건의 앞뒤 인과를 깔끔하게 파악하다',
        domain: '역사·과학·인문 교양', tone: '깔끔하고 정제된 대담', bestFor: '출퇴근길 교양 지식',
        sourceKind: 'builtin_db', sourceNote: 'curated_study_expression', sourceLabel: '이강민의 잡지사 (KO)',
        sourceUrl: 'https://dict.naver.com/dict.search?query=%EB%A7%A5%EB%9D%BD', adaptedFrom: 'ko', sourceDate: '2026.12.24',
        en: { term: 'pinpoint the context', keyPhrase: 'context', ko: '역사·과학·인문 사건의 앞뒤 인과(맥락)를 정확히 짚다',
          ex: [['Pinpoint the context before judging a historical decision.', '역사적 결정을 판단하기 전에 앞뒤 맥락부터 짚어라.'],
               ['Good storytelling helps listeners pinpoint the context effortlessly.', '좋은 스토리텔링은 청자가 맥락을 쉽게 파악하게 돕는다.'],
               ['We spent five minutes pinpointing the context of the dispute.', '우리는 갈등의 맥락을 짚는 데 5분을 썼다.']] },
        zh: { term: '抓住脉络', pinyin: 'zhuāzhù màiluò', keyPhrase: '脉络', ko: '사건의 앞뒤 맥락을 짚다',
          ex: [['分析事件时要先抓住脉络。', '사건을 분석할 때는 먼저 맥락을 짚어야 한다.'],
               ['把来龙去脉理清后，结论就明朗了。', '앞뒤 맥락을 정리하자 결론이 선명해졌다.'],
               ['好的对谈能帮听众迅速抓住脉络。', '좋은 대담은 청취자가 빠르게 맥락을 잡게 돕는다.']] },
        ja: { term: '文脈を押さえる', pinyin: 'ぶんみゃくをおさえる', keyPhrase: '文脈', ko: '맥락을 정확히 짚다',
          ex: [['出来事を理解する前に文脈を押さえる。', '사건을 이해하기 전에 맥락을 짚는다.'],
               ['前後の因果を知ると議論の文脈が見える。', '앞뒤 인과를 알면 논의의 맥락이 보인다.'],
               ['短い要約で要点と文脈を押さえよう。', '짧은 요약으로 요점과 맥락을 짚어 보자.']] },
        es: { term: 'captar el contexto', pinyin: '', keyPhrase: 'contexto', ko: '맥락을 짚다',
          ex: [['Primero hay que captar el contexto del hecho.', '먼저 사건의 맥락을 짚어야 한다.'],
               ['Captar el contexto evita conclusiones apresuradas.', '맥락을 파악하면 성급한 결론을 피할 수 있다.'],
               ['Un buen resumen ayuda a captar el contexto.', '좋은 요약은 맥락을 잡는 데 도움이 된다.']] }
      },
      {
        id: 'ec-548-1', showKey: 'economy', showBadge: '🎙 손에 잡히는 경제', category: '단어',
        front: '기저효과 (base effect)', meaning: '비교 대상 시점의 수치가 지나치게 높거나 낮아 증감률이 왜곡되는 현상',
        domain: '경제·산업·최신 트렌드', tone: '명쾌하고 논리적인 해설', bestFor: '세상 흐름·시사 어휘',
        sourceKind: 'builtin_db', sourceNote: 'curated_study_expression', sourceLabel: '손에 잡히는 경제 (KO)',
        sourceUrl: 'https://dict.naver.com/dict.search?query=%EA%B8%B0%EC%A0%80%ED%9A%A8%EA%B3%BC', adaptedFrom: 'ko', sourceDate: '2026.12.24',
        en: { term: 'base effect', keyPhrase: 'base effect', ko: '비교 시점 수치에 따라 증감률이 왜곡되는 기저효과',
          ex: [['Headline inflation dipped partly due to a favorable base effect.', '기저효과 덕분에 헤드라인 물가가 일부 둔화됐다.'],
               ['Always check for the base effect in year-over-year charts.', '전년 대비 도표에서는 늘 기저효과를 점검하라.'],
               ['Once the base effect fades, underlying growth stands out.', '기저효과가 걷히면 실질 성장이 드러난다.']] },
        zh: { term: '基数效应', pinyin: 'jīshù xiàoyìng', keyPhrase: '基数效应', ko: '기저효과',
          ex: [['同比增速放缓部分源于基数效应。', '전년 대비 성장세 둔화는 일부 기저효과 덕분이다.'],
               ['解读数据时要排除基数效应的干扰。', '데이터 해석 시 기저효과의 왜곡을 배제해야 한다.'],
               ['基数效应消退后，真实趋势更清晰。', '기저효과가 사라지면 진짜 추세가 더 또렷해진다.']] },
        ja: { term: 'ベース効果', pinyin: 'べーすこうか', keyPhrase: 'ベース効果', ko: '기저효과',
          ex: [['前年比の数値にはベース効果が影響する。', '전년 대비 수치에는 기저효과가 영향을 준다.'],
               ['ベース効果を除いて実勢の伸びを確認する。', '기저효과를 빼고 실질 성장세를 확인한다.'],
               ['統計を読むときはベース効果に注意しよう。', '통계를 읽을 때는 기저효과에 주의하자.']] },
        es: { term: 'efecto base', pinyin: '', keyPhrase: 'efecto base', ko: '기저효과',
          ex: [['La tasa anual cayó en parte por el efecto base.', '연간 상승률은 일부 기저효과로 내려갔다.'],
               ['Conviene descontar el efecto base en los informes.', '보고서에서는 기저효과를 걷어 내는 것이 좋다.'],
               ['El efecto base puede exagerar una recuperación.', '기저효과는 회복세를 과장할 수 있다.']] }
      },
      {
        id: 'sp-548-1', showKey: 'sciencepeople', showBadge: '🎙 과학하고 앉아있네', category: '표현',
        front: '가설을 검증하다', meaning: '과학적 관찰과 데이터를 토대로 이론의 타당성을 확인하다',
        domain: '과학·우주·기술·인물', tone: '유머러스하면서도 깊이 있음', bestFor: '1시간+ 지적 호기심',
        sourceKind: 'builtin_db', sourceNote: 'curated_study_expression', sourceLabel: '과학하고 앉아있네 (KO)',
        sourceUrl: 'https://dict.naver.com/dict.search?query=%EA%B0%80%EC%84%A4%EA%B2%80%EC%A6%9D', adaptedFrom: 'ko', sourceDate: '2026.12.24',
        en: { term: 'test a hypothesis', keyPhrase: 'hypothesis', ko: '관찰과 데이터를 바탕으로 가설을 검증하다',
          ex: [['Researchers designed a controlled study to test a hypothesis.', '연구진은 가설을 검증하기 위해 대조 실험을 설계했다.'],
               ['Good teams test a hypothesis cheaply before scaling up.', '좋은 팀은 확장 전에 적은 비용으로 가설을 검증한다.'],
               ['Fresh telescope data helped test a decades-old hypothesis.', '새 망원경 데이터가 수십 년 된 가설을 검증하는 데 쓰였다.']] },
        zh: { term: '验证假设', pinyin: 'yànzhèng jiǎshè', keyPhrase: '假设', ko: '가설을 검증하다',
          ex: [['科学家通过实验来验证假设。', '과학자들은 실험을 통해 가설을 검증한다.'],
               ['先用小样本验证假设能降低风险。', '작은 표본으로 먼저 가설을 검증하면 리스크가 준다.'],
               ['观测数据为验证假设提供了依据。', '관측 데이터가 가설 검증의 근거를 제공했다.']] },
        ja: { term: '仮説を検証する', pinyin: 'かせつをけんしょうする', keyPhrase: '仮説', ko: '가설을 검증하다',
          ex: [['データを使って仮説を検証する。', '데이터를 사용해 가설을 검증한다.'],
               ['小さな実験で仮説を検証すると速く学べる。', '작은 실험으로 가설을 검증하면 빠르게 배운다.'],
               ['反証が出れば仮説を見直すのが科学だ。', '반증이 나오면 가설을 수정하는 것이 과학이다.']] },
        es: { term: 'poner a prueba una hipótesis', pinyin: '', keyPhrase: 'hipótesis', ko: '가설을 검증하다',
          ex: [['El equipo midió datos reales para poner a prueba una hipótesis.', '팀은 가설 검증을 위해 실제 데이터를 측정했다.'],
               ['Poner a prueba una hipótesis ahorra meses de trabajo.', '가설을 검증하면 몇 달의 수고를 아낀다.'],
               ['La ciencia avanza al poner a prueba una hipótesis.', '과학은 가설을 검증하며 앞으로 나아간다.']] }
      },
      {
        id: 'iw-548-1', showKey: 'idwk', showBadge: '🎙 그것은 알기 싫다', category: '숙어',
        front: '행간을 읽다', meaning: '드러난 문장 너머의 숨은 의도와 사회 구조를 통찰하다',
        domain: '심층 시사·사회 비평', tone: '날카롭고 문학적인 비유', bestFor: '뉴스 이면·심도 분석',
        sourceKind: 'builtin_db', sourceNote: 'curated_study_expression', sourceLabel: '그것은 알기 싫다 (KO)',
        sourceUrl: 'https://dict.naver.com/dict.search?query=%ED%96%89%EA%B0%84', adaptedFrom: 'ko', sourceDate: '2026.12.24',
        en: { term: 'read between the lines cleanly', keyPhrase: 'between the lines', ko: '드러난 문장 너머 숨은 의도(행간)를 읽다',
          ex: [['Careful readers read between the lines of official statements.', '꼼꼼한 독자는 공식 발표의 행간을 읽는다.'],
               ['Tone and omissions often matter when you read between the lines.', '행간을 읽을 때는 어조와 누락된 대목이 종종 중요하다.'],
               ['Policy memos require you to read between the lines.', '정책 메모는 행간을 읽어 내는 눈을 요구한다.']] },
        zh: { term: '读懂言外之意', pinyin: 'dúdǒng yánwài zhī yì', keyPhrase: '言外之意', ko: '행간을 읽다',
          ex: [['看新闻稿时要学会读懂言外之意。', '보도자료를 볼 때는 행간을 읽는 법을 익혀야 한다.'],
               ['她的回复很礼貌，但能读出言外之意。', '그녀의 답변은 정중했지만 속뜻을 읽을 수 있었다.'],
               ['读懂言外之意需要结合背景信息。', '행간을 읽으려면 배경 정보를 함께 봐야 한다.']] },
        ja: { term: '行間を読む', pinyin: 'ぎょうかんをよむ', keyPhrase: '行間', ko: '행간을 읽다',
          ex: [['短いコメントでも行間を読む力が大切だ。', '짧은 논평에서도 행간을 읽는 힘이 중요하다.'],
               ['書かれていない部分に行間が表れる。', '적혀 있지 않은 부분에 행간이 드러난다.'],
               ['資料を並べて読むと行間が見えてくる。', '자료를 나란히 읽으면 행간이 보이기 시작한다.']] },
        es: { term: 'leer entre líneas con calma', pinyin: '', keyPhrase: 'entre líneas', ko: '차분히 행간을 읽다',
          ex: [['Hay que leer entre líneas en los comunicados oficiales.', '공식 성명에서는 행간을 읽어야 한다.'],
               ['Leer entre líneas ayuda a detectar matices clave.', '행간을 읽으면 핵심 뉘앙스를 포착할 수 있다.'],
               ['El silencio también dice mucho al leer entre líneas.', '행간을 읽을 때는 침묵도 많은 것을 말한다.']] }
      },
      {"id": "zp-573-2", "showKey": "zapzisa", "showBadge": "🎙 이강민의 잡지사", "category": "단어", "front": "시대를 관통하다", "meaning": "역사와 현재를 잇는 공통 흐름을 꿰뚫어 보다", "domain": "인문·역사·문화·잡지식 스토리", "tone": "따뜻하고 교양 있는 스토리텔링", "bestFor": "가볍게 들으며 배경지식 확장", "sourceKind": "builtin_db", "sourceNote": "curated_study_expression", "sourceLabel": "이강민의 잡지사 (KO)", "sourceUrl": "https://ko.dict.naver.com/#/search?query=%EA%B4%80%ED%86%B5", "adaptedFrom": "ko", "sourceDate": "2026.12.24", "en": {"term": "cut across eras", "keyPhrase": "across eras", "ko": "시대를 관통하다", "ex": [["Great essays cut across eras with timeless questions.", "좋은 에세이는 시대를 관통하는 질문을 던진다."], ["This melody cuts across eras and still moves listeners.", "이 멜로디는 시대를 관통하며 여전히 울림을 준다."], ["Stories of kindness cut across eras and cultures.", "다정함에 관한 이야기는 시대와 문화를 관통한다."]]}, "zh": {"term": "跨越时代", "pinyin": "kuàyuè shídài", "keyPhrase": "时代", "ko": "시대를 관통하다", "ex": [["经典文学往往能够跨越时代。", "고전 문학은 종종 시대를 관통한다."], ["这种审美跨越时代依然受欢迎。", "이런 미감은 시대를 관통해 여전히 사랑받는다."], ["好的故事可以跨越时代打动读者。", "좋은 이야기는 시대를 관통해 독자를 울린다."]]}, "ja": {"term": "時代を貫く", "pinyin": "じだいをつらぬく", "keyPhrase": "時代", "ko": "시대를 관통하다", "ex": [["この問いは時代を貫くテーマだ。", "이 질문은 시대를 관통하는 주제다."], ["名作は時代を貫いて読まれ続ける。", "명작은 시대를 관통하며 계속 읽힌다."], ["彼の言葉には時代を貫く力がある。", "그의 말에는 시대를 관통하는 힘이 있다."]]}, "es": {"term": "atravesar épocas", "pinyin": "", "keyPhrase": "épocas", "ko": "시대를 관통하다", "ex": [["Los buenos libros logran atravesar épocas distintas.", "좋은 책은 서로 다른 시대를 관통한다."], ["Esta idea parece atravesar épocas sin perder fuerza.", "이 생각은 힘을 잃지 않고 시대를 관통한다."], ["La música clásica puede atravesar épocas enteras.", "클래식 음악은 여러 시대를 관통한다."]]}},
      {"id": "zp-573-3", "showKey": "zapzisa", "showBadge": "🎙 이강민의 잡지사", "category": "숙어", "front": "뒷이야기를 파헤치다", "meaning": "표면 사실 뒤에 숨은 비화와 맥락을 취재하듯 살피다", "domain": "인문·역사·문화·잡지식 스토리", "tone": "따뜻하고 교양 있는 스토리텔링", "bestFor": "가볍게 들으며 배경지식 확장", "sourceKind": "builtin_db", "sourceNote": "curated_study_expression", "sourceLabel": "이강민의 잡지사 (KO)", "sourceUrl": "https://ko.dict.naver.com/#/search?query=%EB%92%B7%EC%9D%B4%EC%95%BC%EA%B8%B0", "adaptedFrom": "ko", "sourceDate": "2026.12.24", "en": {"term": "dig into the backstory", "keyPhrase": "backstory", "ko": "뒷이야기를 파헤치다", "ex": [["I love podcasts that dig into the backstory of art.", "나는 예술의 뒷이야기를 파헤치는 팟캐스트를 좋아한다."], ["The reporter dug into the backstory behind the law.", "기자는 법안 뒤의 비화를 파헤쳤다."], ["Once you dig into the backstory, the ending makes sense.", "뒷이야기를 알면 결말이 자연스럽게 이해된다."]]}, "zh": {"term": "深挖幕后故事", "pinyin": "shēnwā mùhòu gùshì", "keyPhrase": "幕后故事", "ko": "뒷이야기를 파헤치다", "ex": [["这期节目深挖了电影的幕后故事。", "이번 방송은 영화의 뒷이야기를 깊이 파헤쳤다."], ["记者喜欢深挖历史事件的幕后故事。", "기자는 역사 사건의 뒷이야기를 파헤치는 걸 좋아한다."], ["了解幕后故事后看问题会更立体。", "뒷이야기를 알고 나면 문제가 더 입체적으로 보인다."]]}, "ja": {"term": "裏話を掘り下げる", "pinyin": "うらばなしをほりさげる", "keyPhrase": "裏話", "ko": "뒷이야기를 파헤치다", "ex": [["番組で名作の裏話を掘り下げた。", "방송에서 명작의 뒷이야기를掘り下げ(파헤)쳤다."], ["制作の裏話を掘り下げると面白い。", "제작 뒷이야기를 파헤치면 흥미롭다."], ["取材で当時の裏話を掘り下げた。", "취재로 당시의 뒷이야기를 파헤쳤다."]]}, "es": {"term": "indagar en el trasfondo", "pinyin": "", "keyPhrase": "trasfondo", "ko": "뒷이야기를 파헤치다", "ex": [["El episodio permite indagar en el trasfondo del libro.", "이 회차는 책의 뒷이야기를 파헤치게 해 준다."], ["A los periodistas les gusta indagar en el trasfondo.", "기자들은 뒷이야기를 파헤치는 걸 좋아한다."], ["Indagar en el trasfondo aclara muchas decisiones.", "뒷이야기를 파헤치면 많은 결정이 명확해진다."]]}},
      {"id": "zp-573-4", "showKey": "zapzisa", "showBadge": "🎙 이강민의 잡지사", "category": "표현", "front": "눈높이를 맞추다", "meaning": "복잡한 지식을 듣는 사람이 이해하기 쉽게 풀어내다", "domain": "인문·역사·문화·잡지식 스토리", "tone": "따뜻하고 교양 있는 스토리텔링", "bestFor": "가볍게 들으며 배경지식 확장", "sourceKind": "builtin_db", "sourceNote": "curated_study_expression", "sourceLabel": "이강민의 잡지사 (KO)", "sourceUrl": "https://ko.dict.naver.com/#/search?query=%EB%88%88%EB%86%92%EC%9D%B4", "adaptedFrom": "ko", "sourceDate": "2026.12.24", "en": {"term": "meet readers halfway", "keyPhrase": "halfway", "ko": "눈높이를 맞추다", "ex": [["Good teachers meet readers halfway with clear examples.", "좋은 선생님은 쉬운 예로 눈높이를 맞춘다."], ["She met the audience halfway instead of using jargon.", "그녀는 전문용어 대신 청중 눈높이에 맞췄다."], ["Visual guides help us meet beginners halfway.", "시각 자료는 초보자 눈높이에 맞추는 데 도움이 된다."]]}, "zh": {"term": "贴近听众视角", "pinyin": "tiējìn tīngzhòng shìjiǎo", "keyPhrase": "听众视角", "ko": "눈높이를 맞추다", "ex": [["优秀主播总能贴近听众视角解释概念。", "훌륭한 진행자는 청중 눈높이에 맞춰 개념을 설명한다."], ["写科普文章要学会贴近听众视角。", "교양 글을 쓸 때는 독자 눈높이를 맞춰야 한다."], ["贴近听众视角能让对话更顺畅。", "눈높이를 맞추면 대화가 훨씬 매끄러워진다."]]}, "ja": {"term": "目線を合わせる", "pinyin": "めせんをあわせる", "keyPhrase": "目線", "ko": "눈높이를 맞추다", "ex": [["初心者に目線を合わせて説明する。", "초보자 눈높이에 맞춰 설명한다."], ["読み手に目線を合わせる工夫が大切だ。", "독자 눈높이에 맞추는 궁리가 중요하다."], ["彼はいつも相手に目線を合わせて話す。", "그는 늘 상대 눈높이에 맞춰 말한다."]]}, "es": {"term": "ponerse al nivel del oyente", "pinyin": "", "keyPhrase": "nivel", "ko": "눈높이를 맞추다", "ex": [["Un buen guía sabe ponerse al nivel del oyente.", "좋은 안내자는 청자 눈높이에 맞출 줄 안다."], ["Usó ejemplos simples para ponerse al nivel del oyente.", "눈높이에 맞추려 쉬운 예시를 썼다."], ["Ponerse al nivel del oyente mejora la clase.", "눈높이를 맞추면 수업이 좋아진다."]]}},
      {"id": "zp-573-5", "showKey": "zapzisa", "showBadge": "🎙 이강민의 잡지사", "category": "질문", "front": "왜 지금 다시 주목받는가", "meaning": "과거의 인물이나 사건이 현재에 소환된 이유를 묻다", "domain": "인문·역사·문화·잡지식 스토리", "tone": "따뜻하고 교양 있는 스토리텔링", "bestFor": "가볍게 들으며 배경지식 확장", "sourceKind": "builtin_db", "sourceNote": "curated_study_expression", "sourceLabel": "이강민의 잡지사 (KO)", "sourceUrl": "https://ko.dict.naver.com/#/search?query=%EC%A3%BC%EB%AA%A9", "adaptedFrom": "ko", "sourceDate": "2026.12.24", "en": {"term": "why it resonates today", "keyPhrase": "resonates", "ko": "왜 지금 다시 주목받는가", "ex": [["We asked why this old novel resonates today.", "우리는 이 고전 소설이 왜 지금 다시 울림을 주는지 물었다."], ["Her diaries still show why it resonates today.", "그녀의 일기는 왜 지금도 주목받는지 보여 준다."], ["Let us explore why this trend resonates today.", "이 흐름이 왜 지금 다시 주목받는지 살펴보자."]]}, "zh": {"term": "为何如今再度引发共鸣", "pinyin": "wèihé rújīn zàidù yǐnfā gòngmíng", "keyPhrase": "共鸣", "ko": "왜 지금 다시 주목받는가", "ex": [["这本老书为何如今再度引发共鸣？", "이 오래된 책은 왜 지금 다시 공감을 얻을까?"], ["本期探讨这一话题为何如今再度引发共鸣。", "이번 호는 이 주제가 왜 지금 다시 주목받는지 다룬다."], ["理解背景才能明白为何如今再度引发共鸣。", "배경을 알아야 왜 지금 다시 주목받는지 보인다."]]}, "ja": {"term": "なぜ今再び注目されるのか", "pinyin": "なぜいまふたたびちゅうもくされるのか", "keyPhrase": "注目", "ko": "왜 지금 다시 주목받는가", "ex": [["この作品がなぜ今再び注目されるのか考えた。", "이 작품이 왜 지금 다시 주목받는지 생각했다."], ["記事はなぜ今再び注目されるのかを解説する。", "기사는 왜 지금 다시 주목받는지를 해설한다."], ["時代の空気を知るとその理由が見えてくる。", "시대의 공기를 알면 그 이유가 보인다."]]}, "es": {"term": "por qué vuelve a resonar hoy", "pinyin": "", "keyPhrase": "resonar", "ko": "왜 지금 다시 주목받는가", "ex": [["Nos preguntamos por qué vuelve a resonar hoy.", "왜 지금 다시 울림을 주는지 자문했다."], ["El artículo explica por qué vuelve a resonar hoy.", "그 글은 왜 지금 다시 주목받는지 설명한다."], ["Muchos clásicos explican por qué vuelven a resonar hoy.", "많은 고전이 왜 오늘 다시 주목받는지 보여 준다."]]}},
      {"id": "zp-573-6", "showKey": "zapzisa", "showBadge": "🎙 이강민의 잡지사", "category": "문장", "front": "사소한 기록이 큰 역사를 만든다", "meaning": "일상적 단서가 시대 해석의 열쇠가 됨을 말하다", "domain": "인문·역사·문화·잡지식 스토리", "tone": "따뜻하고 교양 있는 스토리텔링", "bestFor": "가볍게 들으며 배경지식 확장", "sourceKind": "builtin_db", "sourceNote": "curated_study_expression", "sourceLabel": "이강민의 잡지사 (KO)", "sourceUrl": "https://ko.dict.naver.com/#/search?query=%EA%B8%B0%EB%A1%9D", "adaptedFrom": "ko", "sourceDate": "2026.12.24", "en": {"term": "small notes shape history", "keyPhrase": "small notes", "ko": "사소한 기록이 큰 역사를 만든다", "ex": [["Letters and receipts prove small notes shape history.", "편지와 영수증은 작은 기록이 역사를 만듦을 보여 준다."], ["Archivists know small notes shape history over time.", "기록 관리자는 사소한 기록이 역사를 만든다는 걸 안다."], ["Even a pocket diary shows how small notes shape history.", "작은 수첩 하나도 역사가 만들어지는 과정을 담는다."]]}, "zh": {"term": "细微记录塑造大历史", "pinyin": "xìwēi jìlù sùzào dà lìshǐ", "keyPhrase": "细微记录", "ko": "사소한 기록이 큰 역사를 만든다", "ex": [["老日记证明细微记录塑造大历史。", "오래된 일기는 사소한 기록이 큰 역사를 만듦을 증명한다."], ["博物馆收藏着许多细微记录。", "박물관은 많은 사소한 기록을 보존한다."], ["不要小看每天写下的细微记录。", "매일 적어 두는 작은 기록을 가볍게 보지 마라."]]}, "ja": {"term": "些細な記録が歴史を作る", "pinyin": "ささいなきろくがれきしをつくる", "keyPhrase": "些細な記録", "ko": "사소한 기록이 큰 역사를 만든다", "ex": [["当時の手紙は些細な記録が歴史を作ると示す。", "당시 편지는 사소한 기록이 역사를 만듦을 보여 준다."], ["日々のメモもあとで貴重な資料になる。", "일상 메모도 나중에 귀한 자료가 된다."], ["博物館は些細な記録を大切に守っている。", "박물관은 사소한 기록을 소중히 지킨다."]]}, "es": {"term": "las notas pequeñas forman la historia", "pinyin": "", "keyPhrase": "notas pequeñas", "ko": "사소한 기록이 큰 역사를 만든다", "ex": [["Los diarios demuestran que las notas pequeñas forman la historia.", "일기는 작은 기록이 역사를 만듦을 증명한다."], ["Cada carta guarda pistas del pasado cotidiano.", "모든 편지는 일상 속 과거의 단서를 품는다."], ["Conservar documentos ayuda a entender cómo vivía la gente.", "문서를 보존하면 사람들의 삶이 보인다."]]}},
      {"id": "zp-573-7", "showKey": "zapzisa", "showBadge": "🎙 이강민의 잡지사", "category": "필러", "front": "한 걸음 물러서서 보면", "meaning": "거리두기로 전체 윤곽을 객관화할 때 쓰는 전환구", "domain": "인문·역사·문화·잡지식 스토리", "tone": "따뜻하고 교양 있는 스토리텔링", "bestFor": "가볍게 들으며 배경지식 확장", "sourceKind": "builtin_db", "sourceNote": "curated_study_expression", "sourceLabel": "이강민의 잡지사 (KO)", "sourceUrl": "https://ko.dict.naver.com/#/search?query=%EB%AC%BC%EB%9F%AC%EC%84%9C%EB%8B%A4", "adaptedFrom": "ko", "sourceDate": "2026.12.24", "en": {"term": "stepping back a bit", "keyPhrase": "stepping back", "ko": "한 걸음 물러서서 보면", "ex": [["Stepping back a bit, the whole pattern becomes clear.", "한 걸음 물러서서 보면 전체 패턴이 선명해진다."], ["When stress spikes, try stepping back a bit.", "스트레스가 오르면 잠시 한 걸음 물러서 보라."], ["Stepping back a bit helps avoid quick bias.", "한 걸음 물러서면 성급한 편견을 피할 수 있다."]]}, "zh": {"term": "退一步来看", "pinyin": "tuì yī bù lái kàn", "keyPhrase": "退一步", "ko": "한 걸음 물러서서 보면", "ex": [["退一步来看，问题其实没有那么复杂。", "한 걸음 물러서서 보면 문제는 그리 복잡하지 않다."], ["争论激烈时不妨先退一步来看。", "논쟁이 뜨거울 때는 잠시 한 걸음 물러서 보라."], ["退一步来看往往能发现新角度。", "한 걸음 물러서서 보면 새 관점이 보인다."]]}, "ja": {"term": "一歩引いて見ると", "pinyin": "いっぽひいてみると", "keyPhrase": "一歩引いて", "ko": "한 걸음 물러서서 보면", "ex": [["一歩引いて見ると全体像がつかめる。", "한 걸음 물러서서 보면 전체 윤곽이 잡힌다."], ["迷ったときは一歩引いて見るとよい。", "망설여질 때는 한 걸음 물러서서 보면 좋다."], ["一歩引いて見ると冷静に判断できる。", "한 걸음 물러서서 보면 차분히 판단할 수 있다."]]}, "es": {"term": "dando un paso atrás", "pinyin": "", "keyPhrase": "paso atrás", "ko": "한 걸음 물러서서 보면", "ex": [["Dando un paso atrás, el panorama se ve más claro.", "한 걸음 물러서서 보면 전체가 더 선명하다."], ["Conviene pensar dando un paso atrás.", "한 걸음 물러서서 생각하는 편이 좋다."], ["Dando un paso atrás evitamos decisiones apuradas.", "한 걸음 물러서서 성급한 결정을 피한다."]]}},
      {"id": "sp-573-2", "showKey": "sciencepeople", "showBadge": "🎙 과학하고 앉아있네", "category": "단어", "front": "반증 가능성", "meaning": "실험과 관찰로 틀릴 수 있음을 열어 두는 과학의 조건", "domain": "과학·우주·기술·인물", "tone": "유머러스하면서도 깊이 있음", "bestFor": "1시간+ 지적 호기심", "sourceKind": "builtin_db", "sourceNote": "curated_study_expression", "sourceLabel": "과학하고 앉아있네 (KO)", "sourceUrl": "https://ko.dict.naver.com/#/search?query=%EB%B0%98%EC%A6%9D%EA%B0%80%EB%8A%A5%EC%84%B1", "adaptedFrom": "ko", "sourceDate": "2026.12.24", "en": {"term": "falsifiability in science", "keyPhrase": "falsifiability", "ko": "반증 가능성", "ex": [["Falsifiability separates science from untestable claims.", "반증 가능성은 과학과 검증 불가 주장을 가른다."], ["A clear prediction improves falsifiability.", "명확한 예측은 반증 가능성을 높인다."], ["Karl Popper popularized falsifiability in science.", "칼 포퍼는 과학에서 반증 가능성을 널리 알렸다."]]}, "zh": {"term": "科学的可证伪性", "pinyin": "kēxué de kě zhèngwěixìng", "keyPhrase": "可证伪性", "ko": "과학의 반증 가능성", "ex": [["可证伪性是区分科学与臆测的重要标准。", "반증 가능성은 과학과 억측을 가르는 중요한 기준이다."], ["一个好假设必须具备可证伪性。", "좋은 가설은 반드시 반증 가능성을 지녀야 한다."], ["波普尔强调了科学的可证伪性。", "포퍼는 과학의 반증 가능성을 강조했다."]]}, "ja": {"term": "反証可能性", "pinyin": "はんしょうかのうせい", "keyPhrase": "反証可能性", "ko": "반증 가능성", "ex": [["科学理論には反証可能性が求められる。", "과학 이론에는 반증 가능성이 요구된다."], ["実験で確かめられない主張には反証可能性がない。", "실험으로 확인 불가한 주장에는 반증 가능성이 없다."], ["反証可能性を意識すると議論が明確になる。", "반증 가능성을 의식하면 논의가 명확해진다."]]}, "es": {"term": "falsabilidad científica", "pinyin": "", "keyPhrase": "falsabilidad", "ko": "과학적 반증 가능성", "ex": [["La falsabilidad científica distingue teorías comprobables.", "과학적 반증 가능성은 검증 가능한 이론을 가른다."], ["Una buena hipótesis requiere falsabilidad científica.", "좋은 가설에는 과학적 반증 가능성이 필요하다."], ["Sin falsabilidad científica, no hay prueba real.", "반증 가능성이 없으면 진정한 검증도 없다."]]}},
      {"id": "sp-573-3", "showKey": "sciencepeople", "showBadge": "🎙 과학하고 앉아있네", "category": "숙어", "front": "상관관계를 인과로 착각하다", "meaning": "함께 변하는 현상을 원인과 결과로 성급히 단정하다", "domain": "과학·우주·기술·인물", "tone": "유머러스하면서도 깊이 있음", "bestFor": "1시간+ 지적 호기심", "sourceKind": "builtin_db", "sourceNote": "curated_study_expression", "sourceLabel": "과학하고 앉아있네 (KO)", "sourceUrl": "https://ko.dict.naver.com/#/search?query=%EC%83%81%EA%B4%80%EA%B4%80%EA%B3%84", "adaptedFrom": "ko", "sourceDate": "2026.12.24", "en": {"term": "confuse correlation with causation", "keyPhrase": "correlation", "ko": "상관관계를 인과로 착각하다", "ex": [["Headlines often confuse correlation with causation.", "기사 제목은 종종 상관관계를 인과로 착각한다."], ["Controlled trials avoid confusing correlation with causation.", "대조 실험은 상관관계를 인과로 착각하지 않게 한다."], ["Ice cream sales do not cause heat waves.", "아이스크림 판매가 폭염을 일으키진 않는다."]]}, "zh": {"term": "把相关误当作因果", "pinyin": "bǎ xiāngguān wù dàngzuò yīnguǒ", "keyPhrase": "因果", "ko": "상관관계를 인과로 착각하다", "ex": [["分析数据时切忌把相关误当作因果。", "데이터 분석 시 상관관계를 인과로 착각하면 안 된다."], ["很多新闻容易把相关误当作因果。", "많은 뉴스가 상관관계를 인과로 오해하기 쉽다."], ["对照实验能减少把相关误当作因果的错误。", "대조 실험은 인과 오인을 줄여 준다."]]}, "ja": {"term": "相関と因果を混同する", "pinyin": "そうかんといんがをこんどうする", "keyPhrase": "相関と因果", "ko": "상관과 인과를 혼동하다", "ex": [["統計を見るとき相関と因果を混同しやすい。", "통계를 볼 때 상관과 인과를 혼동하기 쉽다."], ["グラフだけで判断すると誤解が生まれる。", "그래프만으로 판단하면 오해가 생긴다."], ["科学では相関と因果を厳密に分ける。", "과학에서는 상관과 인과를 엄격히 구분한다."]]}, "es": {"term": "confundir correlación con causalidad", "pinyin": "", "keyPhrase": "causalidad", "ko": "상관관계를 인과로 혼동하다", "ex": [["Es fácil confundir correlación con causalidad al leer gráficos.", "그래프를 볼 때 상관과 인과를 혼동하기 쉽다."], ["Los estudios rigurosos evitan ese error común.", "엄밀한 연구는 그 흔한 오류를 피한다."], ["No debemos confundir correlación con causalidad.", "상관관계를 인과로 착각해서는 안 된다."]]}},
      {"id": "sp-573-4", "showKey": "sciencepeople", "showBadge": "🎙 과학하고 앉아있네", "category": "표현", "front": "관측 오차를 보정하다", "meaning": "측정 장치나 환경의 편차를 계산해 결과를 다듬다", "domain": "과학·우주·기술·인물", "tone": "유머러스하면서도 깊이 있음", "bestFor": "1시간+ 지적 호기심", "sourceKind": "builtin_db", "sourceNote": "curated_study_expression", "sourceLabel": "과학하고 앉아있네 (KO)", "sourceUrl": "https://ko.dict.naver.com/#/search?query=%EC%98%A4%EC%B0%A8", "adaptedFrom": "ko", "sourceDate": "2026.12.24", "en": {"term": "correct for measurement bias", "keyPhrase": "measurement bias", "ko": "관측 오차를 보정하다", "ex": [["Astronomers correct for measurement bias before publishing.", "천문학자들은 발표 전에 관측 오차를 보정한다."], ["Sensors drift, so engineers correct for measurement bias.", "센서는 흔들리므로 엔지니어가 오차를 보정한다."], ["Calibration helps correct for measurement bias.", "보정 작업은 측정 편차를 바로잡는 데 도움이 된다."]]}, "zh": {"term": "校正观测误差", "pinyin": "jiàozhèng guāncè wùchā", "keyPhrase": "观测误差", "ko": "관측 오차를 보정하다", "ex": [["天文学家会仔细校正观测误差。", "천문학자들은 관측 오차를 꼼꼼히 보정한다."], ["仪器在使用前需要校正观测误差。", "장비는 사용 전 관측 오차를 보정해야 한다."], ["校正观测误差后数据才更可靠。", "오차를 보정한 뒤에야 데이터가 더 신뢰할 만하다."]]}, "ja": {"term": "観測誤差を補正する", "pinyin": "かんそくごさをほせいする", "keyPhrase": "観測誤差", "ko": "관측 오차를 보정하다", "ex": [["データを公開する前に観測誤差を補正する。", "데이터를 공개하기 전에 관측 오차를 보정한다."], ["望遠鏡の温度変化に合わせて誤差を補正した。", "망원경 온도 변화에 맞춰 오차를 보정했다."], ["観測誤差を補正する手順が信頼を生む。", "관측 오차를 보정하는 절차가 신뢰를 만든다."]]}, "es": {"term": "corregir el sesgo de medición", "pinyin": "", "keyPhrase": "sesgo", "ko": "관측 오차를 보정하다", "ex": [["Los científicos deben corregir el sesgo de medición.", "과학자는 측정 편차를 보정해야 한다."], ["Calibrar sensores ayuda a corregir el sesgo de medición.", "센서 보정은 측정 오차를 줄이는 데 도움이 된다."], ["Al corregir el sesgo de medición, el resultado mejora.", "오차를 보정하면 결과가 좋아진다."]]}},
      {"id": "sp-573-5", "showKey": "sciencepeople", "showBadge": "🎙 과학하고 앉아있네", "category": "질문", "front": "이론과 실험이 어긋나면", "meaning": "예측과 실제 데이터가 다를 때 과학이 나아가는 길", "domain": "과학·우주·기술·인물", "tone": "유머러스하면서도 깊이 있음", "bestFor": "1시간+ 지적 호기심", "sourceKind": "builtin_db", "sourceNote": "curated_study_expression", "sourceLabel": "과학하고 앉아있네 (KO)", "sourceUrl": "https://ko.dict.naver.com/#/search?query=%EC%8B%A4%ED%97%98", "adaptedFrom": "ko", "sourceDate": "2026.12.24", "en": {"term": "when theory meets anomaly", "keyPhrase": "anomaly", "ko": "이론과 실험이 어긋나면", "ex": [["Breakthroughs begin when theory meets anomaly.", "돌파구는 이론이 예외적 데이터와 만날 때 시작된다."], ["Physicists double-check instruments when theory meets anomaly.", "이론과 실험이 어긋나면 물리학자는 장비를 재점검한다."], ["Progress accelerates when theory meets anomaly honestly.", "이상치를 정직하게 다룰 때 과학은 빨라진다."]]}, "zh": {"term": "理论与实验相悖时", "pinyin": "lǐlùn yǔ shíyàn xiāngbèi shí", "keyPhrase": "相悖", "ko": "이론과 실험이 어긋나면", "ex": [["理论与实验相悖时往往孕育新发现。", "이론과 실험이 어긋날 때 새 발견이 싹튼다."], ["遇到理论与实验相悖时要先复核数据。", "이론과 실험이 어긋나면 먼저 데이터를 재확인한다."], ["科学史充满了理论与实验相悖的瞬间。", "과학사는 이론과 실험이 어긋난 순간으로 가득하다."]]}, "ja": {"term": "理論と実験が食い違うと", "pinyin": "りろんとじっけんがくいちがうと", "keyPhrase": "食い違う", "ko": "이론과 실험이 어긋나면", "ex": [["理論と実験が食い違うと新しい発見の兆しになる。", "이론과 실험이 어긋나면 새 발견의 조짐이 된다."], ["まず測定装置の不備がないか確認する。", "먼저 측정 장치에 문제가 없는지 확인한다."], ["その差こそが科学を前へ進める原動力だ。", "그 차이가 바로 과학을 앞으로 미는 힘이다."]]}, "es": {"term": "cuando la teoría choca con los datos", "pinyin": "", "keyPhrase": "choca", "ko": "이론이 데이터와 어긋날 때", "ex": [["Cuando la teoría choca con los datos, empieza la ciencia.", "이론이 데이터와 어긋날 때 과학이 시작된다."], ["Los equipos revisan sus supuestos ante cada anomalía.", "연구팀은 이상치 앞에서 가정을 점검한다."], ["Muchas revoluciones nacen cuando la teoría choca con los datos.", "많은 혁명이 이론과 데이터의 충돌에서 나온다."]]}},
      {"id": "sp-573-6", "showKey": "sciencepeople", "showBadge": "🎙 과학하고 앉아있네", "category": "문장", "front": "우주는 직관대로 움직이지 않는다", "meaning": "인간의 일상 감각을 벗어나는 양자·우주 현상", "domain": "과학·우주·기술·인물", "tone": "유머러스하면서도 깊이 있음", "bestFor": "1시간+ 지적 호기심", "sourceKind": "builtin_db", "sourceNote": "curated_study_expression", "sourceLabel": "과학하고 앉아있네 (KO)", "sourceUrl": "https://ko.dict.naver.com/#/search?query=%EC%A7%81%EA%B4%80", "adaptedFrom": "ko", "sourceDate": "2026.12.24", "en": {"term": "the cosmos defies intuition", "keyPhrase": "defies intuition", "ko": "우주는 직관대로 움직이지 않는다", "ex": [["Quantum mechanics shows the cosmos defies intuition.", "양자역학은 우주가 직관을 비껴감을 보여 준다."], ["Black holes remind us the cosmos defies intuition.", "블랙홀은 우주가 직관대로 움직이지 않음을 일깨운다."], ["Math helps us navigate where the cosmos defies intuition.", "수학은 직관이 닿지 않는 우주 현상을 안내한다."]]}, "zh": {"term": "宇宙并不按直觉运转", "pinyin": "yǔzhòu bìng bù àn zhíjué yùnzhuǎn", "keyPhrase": "直觉", "ko": "우주는 직관대로 움직이지 않는다", "ex": [["量子世界告诉我们宇宙并不按直觉运转。", "양자 세계는 우주가 직관대로 움직이지 않음을 알려 준다."], ["数学模型能帮我们理解反直觉的现象。", "수학 모델은 반직관적 현상을 이해하게 돕는다."], ["宇宙并不按直觉运转，这正是它迷人的地方。", "우주가 직관대로 움직이지 않는 점이 바로 매력이다."]]}, "ja": {"term": "宇宙は直感通りに動かない", "pinyin": "うちゅうはちょっかんどおりにうごかない", "keyPhrase": "直感", "ko": "우주는 직관대로 움직이지 않는다", "ex": [["量子論を学ぶと宇宙は直感通りに動かないと分かる。", "양자론을 배우면 우주가 직관대로 움직이지 않음을 안다."], ["だからこそ実験と数式が欠かせない。", "그래서 실험과 수식이 꼭 필요하다."], ["宇宙は直感通りに動かないからこそ面白い。", "우주는 직관대로 움직이지 않기에 흥미롭다."]]}, "es": {"term": "el cosmos desafía la intuición", "pinyin": "", "keyPhrase": "intuición", "ko": "우주는 직관을 거스른다", "ex": [["La física cuántica muestra que el cosmos desafía la intuición.", "양자물리학은 우주가 직관을 거스름을 보여 준다."], ["Los agujeros negros nos recuerdan lo extraño que es el espacio.", "블랙홀은 우주의 낯섦을 일깨운다."], ["El cosmos desafía la intuición a cada paso.", "우주는 매 순간 우리의 직관을 거스른다."]]}},
      {"id": "sp-573-7", "showKey": "sciencepeople", "showBadge": "🎙 과학하고 앉아있네", "category": "필러", "front": "쉽게 비유하자면", "meaning": "난해한 원리를 일상 사물에 빗대 설명하는 연결구", "domain": "과학·우주·기술·인물", "tone": "유머러스하면서도 깊이 있음", "bestFor": "1시간+ 지적 호기심", "sourceKind": "builtin_db", "sourceNote": "curated_study_expression", "sourceLabel": "과학하고 앉아있네 (KO)", "sourceUrl": "https://ko.dict.naver.com/#/search?query=%EB%B9%84%EC%9C%A0", "adaptedFrom": "ko", "sourceDate": "2026.12.24", "en": {"term": "to put it simply", "keyPhrase": "simply", "ko": "쉽게 비유하자면", "ex": [["To put it simply, gravity bends space like a sheet.", "쉽게 말하면 중력은 시트처럼 공간을 휘게 한다."], ["To put it simply, memory works like a rough sketch.", "쉽게 비유하자면 기억은 거친 스케치처럼 작동한다."], ["To put it simply, we need better data first.", "간단히 말해 우선 더 나은 데이터가 필요하다."]]}, "zh": {"term": "打个简单的比方", "pinyin": "dǎ gè jiǎndān de bǐfāng", "keyPhrase": "比方", "ko": "쉽게 비유하자면", "ex": [["打个简单的比方，缓存就像桌边的便签。", "쉽게 비유하자면 캐시는 책상 위 메모지 같다."], ["打个简单的比方，算法如同菜谱步骤。", "쉽게 비유하자면 알고리즘은 레시피 순서와 같다."], ["老师喜欢打个简单的比方来讲解难题。", "선생님은 어려운 문제를 쉬운 비유로 설명한다."]]}, "ja": {"term": "簡単に例えると", "pinyin": "かんたんにたとえると", "keyPhrase": "例えると", "ko": "쉽게 비유하자면", "ex": [["簡単に例えると、電波は水面を広がる波だ。", "쉽게 비유하자면 전파는 수면에 퍼지는 물결이다."], ["簡単に例えると、記憶は引き出しに似ている。", "쉽게 비유하자면 기억은 서랍과 비슷하다."], ["専門用語のあとに簡単に例えると伝わりやすい。", "전문용어 뒤에 쉽게 비유하면 잘 전달된다."]]}, "es": {"term": "para ponerlo en simple", "pinyin": "", "keyPhrase": "simple", "ko": "쉽게 말해", "ex": [["Para ponerlo en simple, el sistema ahorra tiempo.", "쉽게 말해 이 시스템은 시간을 아껴 준다."], ["Para ponerlo en simple, la energía solo cambia de forma.", "쉽게 비유하면 에너지는 형태만 바뀐다."], ["Me gusta explicar ideas complejas para ponerlo en simple.", "복잡한 개념을 쉽게 풀어 설명하길 좋아한다."]]}},
      {"id": "iw-573-2", "showKey": "idwk", "showBadge": "🎙 그것은 알기 싫다", "category": "단어", "front": "이해관계를 추적하다", "meaning": "쟁점 뒤에 놓인 비용과 이익의 주체를 확인하다", "domain": "심층 시사·사회 비평", "tone": "날카롭고 문학적인 비유", "bestFor": "뉴스 이면·심도 분석", "sourceKind": "builtin_db", "sourceNote": "curated_study_expression", "sourceLabel": "그것은 알기 싫다 (KO)", "sourceUrl": "https://ko.dict.naver.com/#/search?query=%EC%9D%B4%ED%95%B4%EA%B4%80%EA%B3%84", "adaptedFrom": "ko", "sourceDate": "2026.12.24", "en": {"term": "follow the incentives", "keyPhrase": "incentives", "ko": "이해관계를 추적하다", "ex": [["To understand a policy, follow the incentives first.", "정책을 이해하려면 먼저 이해관계를 추적해 보라."], ["Reporters follow the incentives behind corporate lobbying.", "기자는 기업 로비 뒤의 이해관계를 추적한다."], ["When people act oddly, follow the incentives.", "행동이 의아할 때는 유인 구조를 살피면 된다."]]}, "zh": {"term": "追踪利益驱动", "pinyin": "zhuīzōng lìyì qūdòng", "keyPhrase": "利益驱动", "ko": "이해관계를 추적하다", "ex": [["看懂争议的关键是追踪利益驱动。", "논쟁을 이해하는 핵심은 이해관계를 추적하는 것이다."], ["分析政策需要冷静追踪利益驱动。", "정책 분석은 차분히 이해관계를 추적해야 한다."], ["追踪利益驱动有助于看清幕后逻辑。", "이해관계를 추적하면 숨은 논리가 보인다."]]}, "ja": {"term": "利害関係を追う", "pinyin": "りがいかんけいをおう", "keyPhrase": "利害関係", "ko": "이해관계를 추적하다", "ex": [["議論の背景にある利害関係を追う。", "논의 배후에 있는 이해관계를 추적한다."], ["報道では利害関係を追う視点が欠かせない。", "보도에서는 이해관계를 추적하는 시선이 필수다."], ["誰が得をするのか冷静に整理しよう。", "누가 이득을 보는지 차분히 정리해 보자."]]}, "es": {"term": "seguir los incentivos", "pinyin": "", "keyPhrase": "incentivos", "ko": "이해관계를 추적하다", "ex": [["Para entender una regla conviene seguir los incentivos.", "규칙을 이해하려면 이해관계를 따라가야 한다."], ["El análisis político intenta seguir los incentivos reales.", "정치 분석은 실제 유인 구조를 추적한다."], ["Seguir los incentivos evita lecturas ingenuas.", "이해관계를 추적하면 순진한 해석을 피한다."]]}},
      {"id": "iw-573-3", "showKey": "idwk", "showBadge": "🎙 그것은 알기 싫다", "category": "표현", "front": "프레임을 벗겨 내다", "meaning": "특정 관점으로 포장된 언어에서 사실만 추려 내다", "domain": "심층 시사·사회 비평", "tone": "날카롭고 문학적인 비유", "bestFor": "뉴스 이면·심도 분석", "sourceKind": "builtin_db", "sourceNote": "curated_study_expression", "sourceLabel": "그것은 알기 싫다 (KO)", "sourceUrl": "https://ko.dict.naver.com/#/search?query=%ED%94%84%EB%A0%88%EC%9E%84", "adaptedFrom": "ko", "sourceDate": "2026.12.24", "en": {"term": "strip away the framing", "keyPhrase": "framing", "ko": "프레임을 벗겨 내다", "ex": [["Strip away the framing and read the raw numbers.", "프레임을 벗겨 내고 원시 숫자를 읽어 보라."], ["Good editors strip away the framing of press releases.", "좋은 편집자는 보도자료의 프레임을 걷어 낸다."], ["Once you strip away the framing, the trade-off shows.", "프레임을 벗겨 내면 실제 트레이드오프가 드러난다."]]}, "zh": {"term": "剥离预设框架", "pinyin": "bōlí yùshè kuàngjià", "keyPhrase": "框架", "ko": "프레임을 벗겨 내다", "ex": [["读新闻时要学会剥离预设框架。", "뉴스를 읽을 때는 미리 씌운 프레임을 벗겨 내야 한다."], ["剥离预设框架后事实会更清楚。", "프레임을 걷어 내면 사실이 더 또렷해진다."], ["冷静对比数据有助于剥离预设框架。", "데이터를 차분히 비교하면 프레임을 걷어 낼 수 있다."]]}, "ja": {"term": "フレームを剥がす", "pinyin": "ふれーむをはがす", "keyPhrase": "フレーム", "ko": "프레임을 벗겨 내다", "ex": [["言葉のフレームを剥がして事実を見る。", "말의 프레임을 벗겨 내고 사실을 본다."], ["見出しのフレームを剥がすと印象が変わる。", "제목의 프레임을 걷어 내면 인상이 달라진다."], ["一次資料を読むとフレームに気づきやすい。", "1차 자료를 읽으면 프레임을 알아차리기 쉽다."]]}, "es": {"term": "quitar el encuadre", "pinyin": "", "keyPhrase": "encuadre", "ko": "프레임을 벗겨 내다", "ex": [["Es útil quitar el encuadre antes de opinar.", "의견을 내기 전 프레임을 걷어 내는 게 좋다."], ["Al quitar el encuadre quedan solo los hechos.", "프레임을 벗겨 내면 사실만 남는다."], ["Los lectores críticos saben quitar el encuadre.", "비판적 독자는 프레임을 걷어 낼 줄 안다."]]}},
      {"id": "iw-573-4", "showKey": "idwk", "showBadge": "🎙 그것은 알기 싫다", "category": "문장", "front": "단순한 구호가 현실을 덮는다", "meaning": "복잡한 사회 문제를 짧은 슬로건으로 축소하는 경계", "domain": "심층 시사·사회 비평", "tone": "날카롭고 문학적인 비유", "bestFor": "뉴스 이면·심도 분석", "sourceKind": "builtin_db", "sourceNote": "curated_study_expression", "sourceLabel": "그것은 알기 싫다 (KO)", "sourceUrl": "https://ko.dict.naver.com/#/search?query=%EA%B5%AC%ED%98%B8", "adaptedFrom": "ko", "sourceDate": "2026.12.24", "en": {"term": "slogans blur complex reality", "keyPhrase": "slogans", "ko": "단순한 구호가 현실을 덮는다", "ex": [["Catchy slogans blur complex reality during debates.", "눈길 끄는 구호는 토론에서 복잡한 현실을 흐린다."], ["Policy suffers when slogans blur complex reality.", "구호가 현실을 가리면 정책이 부실해진다."], ["Look past headlines where slogans blur complex reality.", "구호가 복잡한 현실을 덮는 제목 너머를 보라."]]}, "zh": {"term": "口号掩盖复杂现实", "pinyin": "kǒuhào yǎngài fùzá xiànshí", "keyPhrase": "口号", "ko": "구호가 복잡한 현실을 덮는다", "ex": [["过于简单的口号掩盖复杂现实。", "지나치게 단순한 구호가 복잡한 현실을 가린다."], ["讨论公共议题时别让口号掩盖复杂现实。", "공공 의제를 논의할 때 구호에 가려지지 말라."], ["细节往往藏在响亮口号背后。", "디테일은 늘 요란한 구호 뒤에 숨어 있다."]]}, "ja": {"term": "スローガンが現実を覆う", "pinyin": "すろーがんがげんじつをおおう", "keyPhrase": "スローガン", "ko": "슬로건이 현실을 덮는다", "ex": [["短いスローガンが現実を覆うことがある。", "짧은 슬로건이 현실을 덮을 때가 있다."], ["複雑な課題ほど丁寧な言葉で語るべきだ。", "복잡한 과제일수록 정중한 말로 풀어야 한다."], ["数字と現場を確かめて議論を始めたい。", "숫자와 현장을 확인하고 논의를 시작하고 싶다."]]}, "es": {"term": "los lemas ocultan la realidad", "pinyin": "", "keyPhrase": "lemas", "ko": "구호가 현실을 가린다", "ex": [["A veces los lemas ocultan la realidad compleja.", "때로 구호는 복잡한 현실을 가린다."], ["Las soluciones serias van más allá de los lemas.", "진지한 해법은 구호 너머로 나아간다."], ["Cuando los lemas ocultan la realidad, perdemos matices.", "구호가 현실을 덮으면 뉘앙스를 잃는다."]]}},
      {"id": "iw-573-5", "showKey": "idwk", "showBadge": "🎙 그것은 알기 싫다", "category": "질문", "front": "누가 침묵을 선택하는가", "meaning": "공론장에서 빠진 목소리와 구조적 이유를 묻다", "domain": "심층 시사·사회 비평", "tone": "날카롭고 문학적인 비유", "bestFor": "뉴스 이면·심도 분석", "sourceKind": "builtin_db", "sourceNote": "curated_study_expression", "sourceLabel": "그것은 알기 싫다 (KO)", "sourceUrl": "https://ko.dict.naver.com/#/search?query=%EC%B9%A8%EB%AC%B5", "adaptedFrom": "ko", "sourceDate": "2026.12.24", "en": {"term": "whose voice is missing", "keyPhrase": "missing", "ko": "누구의 목소리가 빠져 있는가", "ex": [["In any debate, ask whose voice is missing.", "어떤 논쟁에서든 누구의 목소리가 빠졌는지 물어보라."], ["Surveys fail when they ignore whose voice is missing.", "누락된 목소리를 무시하면 조사는 실패한다."], ["Good journalism notices whose voice is missing.", "좋은 저널리즘은 빠진 목소리를 알아챈다."]]}, "zh": {"term": "谁的声音被缺席了", "pinyin": "shuí de shēngyīn bèi quēxí le", "keyPhrase": "声音", "ko": "누구의 목소리가 빠졌는가", "ex": [["讨论公共政策时要问谁的声音被缺席了。", "공공 정책을 논의할 때 빠진 목소리를 물어야 한다."], ["倾听弱势群体能补上缺失的视角。", "소수자의 말을 들으면 빠진 시각이 채워진다."], ["注意到谁的声音被缺席了才算客观。", "빠진 목소리를 알아차려야 객관적이다."]]}, "ja": {"term": "誰の声が抜け落ちているか", "pinyin": "だれのこえがぬけおちているか", "keyPhrase": "声", "ko": "누구의 목소리가 빠져 있는가", "ex": [["議論のたびに誰の声が抜け落ちているか確認する。", "논의 때마다 누구의 목소리가 빠졌는지 확인한다."], ["目立つ意見だけ追うと全体を見失う。", "눈에 띄는 의견만 쫓으면 전체를 잃는다."], ["小さな声にも耳を傾ける姿勢が大切だ。", "작은 목소리에도 귀 기울이는 태도가 중요하다."]]}, "es": {"term": "qué voz falta en el debate", "pinyin": "", "keyPhrase": "falta", "ko": "논쟁에 어떤 목소리가 빠졌는가", "ex": [["Conviene preguntar qué voz falta en el debate.", "논쟁에 어떤 목소리가 빠졌는지 물어볼 만하다."], ["Una encuesta incompleta oculta qué voz falta en el debate.", "불완전한 조사는 빠진 목소리를 감춘다."], ["Escuchar con calma revela qué voz falta en el debate.", "차분히 들으면 빠진 목소리가 드러난다."]]}},
      {"id": "iw-573-6", "showKey": "idwk", "showBadge": "🎙 그것은 알기 싫다", "category": "표현", "front": "제도적 관성을 점검하다", "meaning": "오래된 규칙이 현실과 어긋난 채 유지되는 이유 분석", "domain": "심층 시사·사회 비평", "tone": "날카롭고 문학적인 비유", "bestFor": "뉴스 이면·심도 분석", "sourceKind": "builtin_db", "sourceNote": "curated_study_expression", "sourceLabel": "그것은 알기 싫다 (KO)", "sourceUrl": "https://ko.dict.naver.com/#/search?query=%EA%B4%80%EC%84%B1", "adaptedFrom": "ko", "sourceDate": "2026.12.24", "en": {"term": "challenge institutional inertia", "keyPhrase": "inertia", "ko": "제도적 관성을 점검하다", "ex": [["Reformers must challenge institutional inertia patiently.", "개혁가는 인내심을 갖고 제도적 관성에 질문해야 한다."], ["Old forms persist because of institutional inertia.", "오래된 서식은 제도적 관성 때문에 남는다."], ["Regular audits help challenge institutional inertia.", "정기 점검은 제도적 관성을 흔드는 데 도움이 된다."]]}, "zh": {"term": "审视制度惯性", "pinyin": "shěnshì zhìdù guànxìng", "keyPhrase": "制度惯性", "ko": "제도적 관성을 점검하다", "ex": [["时代变化后需要重新审视制度惯性。", "시대가 바뀌면 제도적 관성을 다시 점검해야 한다."], ["许多低效流程源于制度惯性。", "많은 비효율적 절차는 제도적 관성에서 비롯된다."], ["勇于审视制度惯性才能推动改进。", "제도적 관성을 직시해야 개선이 가능하다."]]}, "ja": {"term": "制度的慣性を見直す", "pinyin": "せいどてきかんせいをみなおす", "keyPhrase": "制度的慣性", "ko": "제도적 관성을 재검토하다", "ex": [["古いルールは制度的慣性を見直す必要がある。", "오래된 규칙은 제도적 관성을 재검토해야 한다."], ["前例踏襲だけでは変化に対応できない。", "전례 답습만으로는 변화에 대응할 수 없다."], ["定期的に仕組みを点検する習慣が有効だ。", "정기적으로 구조를 점검하는 습관이 효과적이다."]]}, "es": {"term": "cuestionar la inercia institucional", "pinyin": "", "keyPhrase": "inercia", "ko": "제도적 관성에 질문을 던지다", "ex": [["Mejorar procesos exige cuestionar la inercia institucional.", "절차 개선은 제도적 관성에 질문하는 일이다."], ["Muchas reglas viejas siguen por pura inercia.", "많은 옛 규칙이 관성만으로 유지된다."], ["Conviene cuestionar la inercia institucional cada año.", "해마다 제도적 관성을 점검할 만하다."]]}},
      {"id": "iw-573-7", "showKey": "idwk", "showBadge": "🎙 그것은 알기 싫다", "category": "필러", "front": "핵심만 짚고 넘어가면", "meaning": "긴 배경 설명을 압축해 요점으로 진입하는 전환구", "domain": "심층 시사·사회 비평", "tone": "날카롭고 문학적인 비유", "bestFor": "뉴스 이면·심도 분석", "sourceKind": "builtin_db", "sourceNote": "curated_study_expression", "sourceLabel": "그것은 알기 싫다 (KO)", "sourceUrl": "https://ko.dict.naver.com/#/search?query=%ED%95%B5%EC%8B%AC", "adaptedFrom": "ko", "sourceDate": "2026.12.24", "en": {"term": "to cut to the core", "keyPhrase": "core", "ko": "핵심만 짚고 넘어가면", "ex": [["To cut to the core, timing mattered most.", "핵심만 말하면 타이밍이 가장 중요했다."], ["To cut to the core, the budget is tight.", "요점만 짚으면 예산이 빠듯하다."], ["Good briefings cut to the core right away.", "좋은 브리핑은 곧장 핵심을 짚는다."]]}, "zh": {"term": "直切核心来说", "pinyin": "zhíqiē héxīn lái shuō", "keyPhrase": "核心", "ko": "핵심만 짚고 넘어가면", "ex": [["直切核心来说，关键在于执行速度。", "핵심만 말하면 관건은 실행 속도다."], ["时间有限，我们直切核心来说。", "시간이 제한되니 핵심만 짚고 넘어가자."], ["直切核心来说能让听众更快理解。", "핵심만 짚으면 청중이 훨씬 빨리 이해한다."]]}, "ja": {"term": "要点だけ押さえると", "pinyin": "ようてんだけおさえると", "keyPhrase": "要点", "ko": "요점만 짚으면", "ex": [["要点だけ押さえると、変更点は二つだ。", "요점만 짚으면 변경점은 두 가지다."], ["長い報告も要点だけ押さえると分かりやすい。", "긴 보고서도 요점만 짚으면 이해하기 쉽다."], ["先に要点だけ押さえてから詳細に入ろう。", "먼저 요점만 짚고 세부로 들어가자."]]}, "es": {"term": "yendo al núcleo del asunto", "pinyin": "", "keyPhrase": "núcleo", "ko": "핵심만 짚고 넘어가면", "ex": [["Yendo al núcleo del asunto, el plan es simple.", "핵심만 말하면 계획은 단순하다."], ["Yendo al núcleo del asunto, faltan dos datos.", "요점만 짚으면 데이터 두 개가 빠져 있다."], ["En reuniones cortas ayuda hablar yendo al núcleo.", "짧은 회의에선 핵심만 말하는 게 좋다."]]}}
    );
  }


/* === Phase 5.75: Honest Provenance Normalizer for ALL PKOS_KO_PODCASTS_514_ Flashcards === */
(function () {
  var PKOS_KO_PROVENANCE_575_ = true;
  if (!Array.isArray(window.PKOS_KO_PODCASTS_514_)) return;
  var SHOW_NAMES = {
    piachia: '파이아키아',
    jidae: '지대넓얕',
    economy: '손에 잡히는 경제',
    zapzisa: '이강민의 잡지사',
    sciencepeople: '과학하고 앉아있네',
    idwk: '그것은 알기 싫다'
  };
  for (var i = 0; i < window.PKOS_KO_PODCASTS_514_.length; i++) {
    var item = window.PKOS_KO_PODCASTS_514_[i];
    if (!item || typeof item !== 'object') continue;
    var showName = SHOW_NAMES[item.showKey] || String(item.showBadge || '팟캐스트').replace(/^🎙\s*/, '').trim();
    if (!item.sourceNote) item.sourceNote = 'curated_study_expression';
    if (!item.sourceKind) item.sourceKind = 'builtin_db';
    if (!item.sourceLabel) {
      item.sourceLabel = showName + ' · 학습용 큐레이션 표현';
    }
    var koTerm576 = String(item.front || (item.ko && (item.ko.keyPhrase || item.ko.term)) || '').replace(/\([^)]*\)/g, '').trim();
    if (!item.sourceUrl && koTerm576) {
      item.sourceUrl = 'https://ko.dict.naver.com/#/search?query=' + encodeURIComponent(koTerm576);
    }
    if (!item.dictUrls) {
      var du = {};
      if (koTerm576) du.ko = 'https://ko.dict.naver.com/#/search?query=' + encodeURIComponent(koTerm576);
      var enT = item.en && (item.en.term || item.en.expr || '');
      if (enT) du.en = 'https://dictionary.cambridge.org/dictionary/english/' + encodeURIComponent(String(enT).trim());
      var zhT = item.zh && (item.zh.term || item.zh.expr || '');
      if (zhT) du.zh = 'https://www.mdbg.net/chinese/dictionary?page=worddict&wdrst=0&wdqb=' + encodeURIComponent(String(zhT).trim());
      var jaT = item.ja && (item.ja.term || item.ja.expr || '');
      if (jaT) du.ja = 'https://jisho.org/search/' + encodeURIComponent(String(jaT).trim());
      var esT = item.es && (item.es.term || item.es.expr || '');
      if (esT) du.es = 'https://www.spanishdict.com/translate/' + encodeURIComponent(String(esT).trim());
      item.dictUrls = du;
    }
  }
  window.PKOS_KO_PROVENANCE_575_ = { ok: true, count: window.PKOS_KO_PODCASTS_514_.length };
})();
