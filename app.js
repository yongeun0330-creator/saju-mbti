// ==================== 상수 ====================

const MBTI_TYPES = [
  'ISTJ','ISFJ','INFJ','INTJ','ISTP','ISFP','INFP','INTP',
  'ESTJ','ESFJ','ENFJ','ENTJ','ESTP','ESFP','ENFP','ENTP'
];

const GAN_OHAENG = {
  '甲':'木','乙':'木','丙':'火','丁':'火','戊':'土',
  '己':'土','庚':'金','辛':'金','壬':'水','癸':'水'
};

const GAN_NICKNAME = {
  '甲':'큰 나무 (갑목)', '乙':'작은 꽃나무 (을목)',
  '丙':'태양 (병화)',   '丁':'촛불·달빛 (정화)',
  '戊':'큰 산 (무토)',   '己':'옥토 (기토)',
  '庚':'무쇠 (경금)',   '辛':'보석 (신금)',
  '壬':'바다 (임수)',   '癸':'시냇물 (계수)'
};

const OHAENG_EMOJI = { '木':'🌳', '火':'🔥', '土':'🌾', '金':'⚔️', '水':'💧' };

const SANGSAENG = ['木火','火土','土金','金水','水木'];
const SANGGUK   = ['木土','土水','水火','火金','金木'];

const OHAENG_DATA = {
  '木': {
    colors: ['초록', '연두', '청록'],
    places: ['수목원·식물원', '한강 공원 피크닉', '성수·가로수길 산책', '키즈라도 가구 편집숍'],
    foods: ['상큼한 샐러드', '레몬에이드', '비빔국수', '매콤 김치전골', '제철 나물 반찬'],
    season: '봄 (3~5월)',
    support: '水'
  },
  '火': {
    colors: ['코랄 레드', '자홍', '오렌지'],
    places: ['루프탑 바', '한강 야경 드라이브', '야외 페스티벌', '캠프파이어 글램핑'],
    foods: ['매운 떡볶이', '핫초코', '쑥라떼', '불닭 요리', '진한 에스프레소'],
    season: '여름 (6~8월)',
    support: '木'
  },
  '土': {
    colors: ['베이지', '카멜', '머스타드'],
    places: ['한옥마을 북촌', '도자기 원데이 클래스', '브런치 맛집', '빵지 순례 카페 투어'],
    foods: ['단호박 수프', '고구마 라떼', '꿀 디저트', '한정식', '단팥빵'],
    season: '환절기 (3, 6, 9, 12월)',
    support: '火'
  },
  '金': {
    colors: ['화이트', '실버', '아이보리'],
    places: ['미술관·갤러리', '오마카세', '재즈바', '럭셔리 호캉스'],
    foods: ['매운탕', '와사비 초밥', '살사 타코', '페퍼 스테이크', '얼얼한 마라탕'],
    season: '가을 (9~11월)',
    support: '土'
  },
  '水': {
    colors: ['네이비', '딥블루', '블랙'],
    places: ['아쿠아리움', '바다·해변', '한강 유람선', '와인바', '재즈바'],
    foods: ['회·초밥', '해산물 파스타', '미역국', '굴·조개 요리', '짭짤한 간장계란밥'],
    season: '겨울 (12~2월)',
    support: '金'
  }
};

const BRIDGE_COLOR = {
  '木火':'주황 (따뜻한 성장)','火土':'연베이지 (안정)','土金':'아이보리 (깔끔)',
  '金水':'그레이 (차분)','水木':'민트 (싱그러움)',
  '木土':'올리브 (조화)','土水':'카키 (진중)','水火':'보라 (균형)',
  '火金':'로즈골드 (빛남)','金木':'연분홍 (부드러움)'
};

// ==================== 사주 계산 ====================

function calculateSaju(year, month, day, hour, minute, isLunar) {
  let solar;
  if (isLunar) {
    const lunar = Lunar.fromYmdHms(year, month, day, hour, minute, 0);
    solar = lunar.getSolar();
  } else {
    solar = Solar.fromYmdHms(year, month, day, hour, minute, 0);
  }
  const lunar = solar.getLunar();
  const eightChar = lunar.getEightChar();
  const dayGan = eightChar.getDayGan();
  const dayZhi = eightChar.getDayZhi();
  const ohaeng = GAN_OHAENG[dayGan];
  return {
    ilju: dayGan + dayZhi,
    ilgan: dayGan,
    ohaeng,
    nickname: GAN_NICKNAME[dayGan],
    emoji: OHAENG_EMOJI[ohaeng]
  };
}

// ==================== 점수 계산 ====================

function ohaengScore(a, b) {
  if (a === b) return { type: '비화', score: 10, desc: '같은 오행, 통하는 만큼 부딪히기도' };
  const p1 = a + b, p2 = b + a;
  if (SANGSAENG.includes(p1) || SANGSAENG.includes(p2)) {
    return { type: '상생', score: 20, desc: '서로 키워주는 상생 관계' };
  }
  if (SANGGUK.includes(p1) || SANGGUK.includes(p2)) {
    return { type: '상극', score: -15, desc: '서로 누르는 상극 관계' };
  }
  return { type: '무관', score: 0, desc: '특별한 관계는 아님' };
}

function mbtiScore(a, b) {
  const matches = [];
  for (let i = 0; i < 4; i++) matches.push(a[i] === b[i]);
  let score = matches.filter(Boolean).length * 5;
  if (matches[1]) score += 5; else score -= 5;  // N/S 핵심축
  if (matches[2]) score += 5; else score -= 5;  // T/F 핵심축
  if (matches.every(Boolean)) score += 10;
  if (!matches.some(Boolean)) score -= 5;
  return {
    matches: { EI: matches[0], NS: matches[1], TF: matches[2], JP: matches[3] },
    matchCount: matches.filter(Boolean).length,
    score
  };
}

function totalScore(o, m) {
  const total = 60 + o.score + m.score;
  return Math.max(20, Math.min(99, total));
}

// ==================== 방향성 오행 관계 + 연도/시기/추천 ====================

const SANGSAENG_TO = {'木':'火','火':'土','土':'金','金':'水','水':'木'};
const SANGGUK_TO   = {'木':'土','土':'水','水':'火','火':'金','金':'木'};

// from의 입장에서 to와의 관계
function getDirectedRelation(from, to) {
  if (from === to) return '비화';
  if (SANGSAENG_TO[from] === to) return 'gives';      // from이 to를 키움 (에너지 소모)
  if (SANGSAENG_TO[to] === from) return 'receives';   // to가 from을 키움 (운 받음)
  if (SANGGUK_TO[from] === to)   return 'controls';   // from이 to를 누름 (주도)
  if (SANGGUK_TO[to] === from)   return 'controlled'; // to가 from을 누름 (제약)
  return '무관';
}

function getYearOhaeng(year) {
  // 입춘(2월 4일경) 기준이라 3월로 안전하게 잡음
  const solar = Solar.fromYmd(year, 3, 15);
  const lunar = solar.getLunar();
  const yearGan = lunar.getYearGan();
  return { gan: yearGan, ohaeng: GAN_OHAENG[yearGan] };
}

function yearFortuneFor(personOhaeng, yearOhaeng) {
  const rel = getDirectedRelation(personOhaeng, yearOhaeng);
  const detailMsgs = {
    '비화': {
      summary: `${yearOhaeng}의 해 + 같은 ${personOhaeng} 기운 → 주목받는 한 해`,
      detail: `너랑 비슷한 결의 사람이 자석처럼 끌려와. 사회생활도 활발해지고 새로운 인연·기회가 많아지는 시기야. 다만 비슷한 사람끼리 자존심 부딪힘은 조심해. 같은 약점이 동시에 터지면 풀어줄 사람이 없으니 의식적으로 한 발 양보하기.`
    },
    'receives': {
      summary: `${yearOhaeng}의 기운이 ${personOhaeng}를 키워주는 운수대통의 해`,
      detail: `한 마디로 운이 받쳐주는 해야. 미루던 큰 결정(고백, 동거, 양가 인사, 결혼 발표)은 올해 안에 밀어붙이면 잘 풀리는 흐름. 노력 대비 결과가 잘 나오는 시기라 망설이지 말고 적극적으로 움직여. 인생에서 몇 번 안 오는 그린라이트 해야.`
    },
    'controls': {
      summary: `${yearOhaeng}의 해를 ${personOhaeng}가 다스리는 주도권의 해`,
      detail: `네가 관계의 키를 잡고 끌고 가기 좋은 해야. 일정·계획·미래 그림을 네 뜻대로 그리기 좋은 시기지만, 너무 강하게 밀어붙이면 상대가 압박감 느끼니 조심. "결정은 내가, 의견은 너의 것" 같은 균형 잡기가 핵심이야.`
    },
    'gives': {
      summary: `${personOhaeng}가 ${yearOhaeng}에 에너지 빼앗기는 해`,
      detail: `남(또는 일·관계)에게 에너지를 많이 쏟게 되는 해야. 사랑한답시고 다 줘버리면 연말쯤 번아웃 직행 위험. "내가 지금 너무 많이 주고 있나?" 자주 점검하고, 일주일에 하루는 무조건 자기 시간 확보해. 잘 베푸는 해이니만큼 자기 돌봄이 인생 숙제야.`
    },
    'controlled': {
      summary: `${yearOhaeng}가 ${personOhaeng}를 누르는 시련의 해`,
      detail: `외부 압박이 많아 마음이 무거운 해. 새로 큰 일 벌이지 말고(이직, 이사, 큰 결혼식) 지금 가진 관계 다지는 데 집중해. 갈등이 평소보다 크게 느껴질 수 있으니 즉답 피하고 하루 자고 다시 보는 습관. 인내와 자기 돌봄이 가장 큰 무기야.`
    },
    '무관': {
      summary: `${yearOhaeng}의 해에 ${personOhaeng}는 무난한 흐름`,
      detail: `큰 변동 없이 평탄하게 흘러가는 해야. 무리해서 큰 변화 만들기보다는 일상의 작은 행복 챙기는 데 집중. 잔잔한 시기를 잘 활용해서 관계의 디테일(기념일, 작은 선물, 일상 대화)을 다듬으면 연말에 의외로 깊어져 있는 자신을 발견할 거야.`
    }
  };
  return { rel, ...detailMsgs[rel] };
}

const SEASON_FLOW = {
  '木': { boost: '겨울 끝~봄 (水生木 → 木 왕성, 1~4월)', caution: '늦여름~초가을 (金克木, 8~9월)' },
  '火': { boost: '봄~초여름 (木生火 → 火 왕성, 3~7월)', caution: '늦가을~겨울 (水克火, 11~1월)' },
  '土': { boost: '여름~환절기 (火生土 → 土 왕성, 6~9월)', caution: '봄 (木克土, 3~4월)' },
  '金': { boost: '환절기~가을 (土生金 → 金 왕성, 8~11월)', caution: '초여름 (火克金, 5~6월)' },
  '水': { boost: '가을~겨울 (金生水 → 水 왕성, 10~1월)', caution: '늦봄~여름 환절기 (土克水, 5~6월)' }
};

function coupleYearAction(aRel, bRel, yearOhaeng) {
  const goodRels = ['비화', 'receives', 'controls'];
  const aGood = goodRels.includes(aRel);
  const bGood = goodRels.includes(bRel);

  if (aGood && bGood) {
    return `둘이 함께 추진해도 좋은 해. 결혼 준비, 동거 시작, 양가 상견례, 큰 여행 등 미뤄둔 이벤트 올해 안에 밀어붙이는 거 추천. 망설이면 흐름 놓쳐.`;
  }
  if (!aGood && !bGood) {
    return `둘 다 흐름이 안 좋으니 큰 결정은 내년으로 미뤄. 대신 짧은 여행, 작은 기념일, 매일의 따뜻한 한 마디에 집중. 위기 같이 견뎌낸 커플의 결속력이 가장 단단해진다는 건 통계야.`;
  }
  return `한 명은 잘 풀리고 한 명은 주춤하는 해. 잘 풀리는 쪽이 큰 결정은 자제하고, 주춤하는 쪽 페이스에 맞춰주면서 "네 흐름 좋아질 때 같이 가자"고 기다려주는 게 가장 현명. 이 한 해를 잘 견디면 신뢰가 폭발적으로 깊어져.`;
}

function yearFortune(aOhaeng, bOhaeng, year) {
  const y = getYearOhaeng(year);
  const a = yearFortuneFor(aOhaeng, y.ohaeng);
  const b = yearFortuneFor(bOhaeng, y.ohaeng);

  const goodRels = ['비화', 'receives', 'controls'];
  const aGood = goodRels.includes(a.rel);
  const bGood = goodRels.includes(b.rel);

  let overall;
  if (aGood && bGood) {
    overall = `둘 다 ${year}년 ${y.ohaeng}의 흐름을 제대로 탄 해야. 망설이던 결정 — 이사, 양가 인사, 결혼 발표, 동거 — 올해 안에 밀어붙이면 잘 풀리는 그린라이트. 단, 너무 흥분해서 작은 디테일 놓치지 않게 서로 점검해주는 거 잊지 마.`;
  } else if (aGood || bGood) {
    overall = `한 명은 운이 받쳐주고 한 명은 흐름이 주춤하는 해야. 잘 풀리는 쪽이 일방적으로 끌어주는 게 아니라, "네 흐름이 안 좋을 때 내가 등 뒤가 되어줄게" 같은 마음으로 함께해. 이 시기를 같이 잘 넘기면 신뢰가 큰 폭으로 깊어지는 게 보여.`;
  } else {
    overall = `${year}년 ${y.ohaeng}의 압박을 둘 다 받는 해야. 큰 변화는 미루고 작은 일상을 함께 다지는 게 핵심. 위기를 같이 견뎌낸 커플은 결속력이 두 배 단단해지니까 외로워하지 말고 손 꼭 잡고 가. 진짜 사랑은 이런 해에 검증되는 거야.`;
  }

  const action = coupleYearAction(a.rel, b.rel, y.ohaeng);
  const flow = SEASON_FLOW[y.ohaeng];

  return {
    yearGan: y.gan,
    yearOhaeng: y.ohaeng,
    year,
    aMsg: a,
    bMsg: b,
    overall,
    action,
    boostSeason: flow.boost,
    cautionSeason: flow.caution
  };
}

function marriageRecommendation(aOhaeng, bOhaeng, startYear) {
  const scoreMap = { '비화': 2, 'receives': 3, 'controls': 1, '무관': 0, 'gives': -1, 'controlled': -2 };
  const candidates = [];
  for (let y = startYear; y < startYear + 7; y++) {
    const yo = getYearOhaeng(y).ohaeng;
    const aScore = scoreMap[getDirectedRelation(aOhaeng, yo)] || 0;
    const bScore = scoreMap[getDirectedRelation(bOhaeng, yo)] || 0;
    candidates.push({ year: y, ohaeng: yo, score: aScore + bScore });
  }
  const top = [...candidates].sort((a, b) => b.score - a.score).slice(0, 3)
    .sort((a, b) => a.year - b.year);

  // 계절 추천: 두 사람을 받쳐주는 오행의 계절
  const aSupportSeason = OHAENG_DATA[OHAENG_DATA[aOhaeng].support].season;
  const bSupportSeason = OHAENG_DATA[OHAENG_DATA[bOhaeng].support].season;
  const seasonText = aSupportSeason === bSupportSeason
    ? `${aSupportSeason} (둘 다 받쳐주는 기운)`
    : `${aSupportSeason} 또는 ${bSupportSeason}`;

  return { years: top, season: seasonText };
}

function recommendPlaces(aOhaeng, bOhaeng) {
  if (aOhaeng === bOhaeng) return OHAENG_DATA[aOhaeng].places.slice(0, 4);
  return [
    ...OHAENG_DATA[aOhaeng].places.slice(0, 2),
    ...OHAENG_DATA[bOhaeng].places.slice(0, 2)
  ];
}

function recommendFoods(aOhaeng, bOhaeng) {
  if (aOhaeng === bOhaeng) return OHAENG_DATA[aOhaeng].foods.slice(0, 4);
  return [
    ...OHAENG_DATA[aOhaeng].foods.slice(0, 2),
    ...OHAENG_DATA[bOhaeng].foods.slice(0, 2)
  ];
}

function recommendColors(aOhaeng, bOhaeng) {
  const aColor = OHAENG_DATA[aOhaeng].colors[0];
  const bColor = OHAENG_DATA[bOhaeng].colors[0];
  let coupleColor;
  if (aOhaeng === bOhaeng) {
    coupleColor = OHAENG_DATA[aOhaeng].colors[1];
  } else {
    coupleColor = BRIDGE_COLOR[aOhaeng + bOhaeng] || BRIDGE_COLOR[bOhaeng + aOhaeng] || '화이트 (무난)';
  }
  return { aColor, bColor, coupleColor };
}

// ==================== MD 파일 로드 + 파싱 ====================

const dataCache = {};

async function loadFile(path) {
  if (dataCache[path]) return dataCache[path];
  const res = await fetch(path);
  const text = await res.text();
  dataCache[path] = parseMd(text);
  return dataCache[path];
}

function parseMd(text) {
  const result = { meta: {}, sections: {} };
  const fmMatch = text.match(/^---\n([\s\S]*?)\n---\n([\s\S]*)$/);
  if (fmMatch) {
    fmMatch[1].split('\n').forEach(line => {
      const m = line.match(/^(\w+):\s*(.+)$/);
      if (m) result.meta[m[1]] = m[2].trim();
    });
    text = fmMatch[2];
  }
  const lines = text.split('\n');
  let currentSection = null;
  let buffer = [];
  for (const line of lines) {
    const h = line.match(/^##\s+(.+)$/);
    if (h) {
      if (currentSection) result.sections[currentSection] = buffer.join('\n').trim();
      currentSection = h[1].trim();
      buffer = [];
    } else if (currentSection) {
      buffer.push(line);
    }
  }
  if (currentSection) result.sections[currentSection] = buffer.join('\n').trim();
  return result;
}

function parseList(text) {
  if (!text) return [];
  return text.split('\n')
    .map(l => l.replace(/^[-*]\s*/, '').trim())
    .filter(Boolean);
}

// ==================== 분석 텍스트 생성 ====================

function pickRandom(arr, n = 1) {
  const shuffled = [...arr].sort(() => Math.random() - 0.5);
  return shuffled.slice(0, n);
}

function hasJongseong(word) {
  if (!word) return false;
  const last = word[word.length - 1];
  const code = last.charCodeAt(0) - 0xAC00;
  if (code < 0 || code >= 11172) return false;
  return code % 28 !== 0;
}

function generateTitle(aSaju, bSaju, aMbti, bMbti, ohaeng) {
  const ohaengImg = {
    '木':'풋풋한 새싹', '火':'활활 타는 모닥불',
    '土':'든든한 흙길', '金':'잘 벼린 칼날', '水':'잔잔한 호수'
  };
  const aImg = ohaengImg[aSaju.ohaeng];
  const bImg = ohaengImg[bSaju.ohaeng];
  const relText = {
    '상생': '서로 키워주는',
    '상극': '아슬아슬 부딪히는',
    '비화': '닮은꼴',
    '무관': '각자 빛나는'
  }[ohaeng.type];
  const conn = hasJongseong(aImg) ? '과' : '와';
  return `${aImg}${conn} ${bImg}의 ${relText} 만남`;
}

function generateStrengths(aFile, bFile, ohaeng, mbti, aMbti, bMbti, aOhaeng, bOhaeng) {
  const strengths = [];
  const aPros = parseList(aFile.sections['연애 강점']);
  const bPros = parseList(bFile.sections['연애 강점']);

  // 1. 오행 시너지 (구체적 비유 + 일상 적용)
  if (ohaeng.type === '상생') {
    const sangsaengMsg = {
      '木火': '木의 따뜻한 추진력이 火의 열정을 더 활활 키워줘. 너희 둘이 만나면 일도 사랑도 추진력이 두 배가 돼.',
      '火土': '火의 표현력이 土의 무뚝뚝함을 살살 녹여줘. 안 보이던 안정감이 따뜻하게 드러나는 케미야.',
      '土金': '土의 든든한 안정감이 金의 결단력을 받쳐줘. 결정 내릴 때 흔들림 없이 갈 수 있는 조합.',
      '金水': '金의 명료함이 水의 깊이를 정리해줘. 머릿속이 복잡할 때 서로 정리해주는 사이.',
      '水木': '水의 지혜로움이 木의 성장을 든든히 받쳐줘. 한 명이 꿈꾸면 한 명이 길을 만들어주는 그림.'
    };
    const key = `${aOhaeng}${bOhaeng}`;
    const reverseKey = `${bOhaeng}${aOhaeng}`;
    const msg = sangsaengMsg[key] || sangsaengMsg[reverseKey] || '오행이 서로 키워주는 상생.';
    strengths.push(`**${aOhaeng}生${bOhaeng} 상생 케미**: ${msg}`);
  } else if (ohaeng.type === '비화') {
    strengths.push(`**같은 ${aOhaeng} 오행**: 말 안 해도 통하는 게 많아. 가치관·취향·리듬이 비슷해서 첫 만남부터 편안함이 다른 닮은꼴 케미.`);
  } else if (ohaeng.type === '상극') {
    strengths.push(`**${aOhaeng}↔${bOhaeng} 상극의 매력**: 정반대라 호기심 폭발. 처음엔 "이런 사람 처음 봐"의 끌림이 강력해. 다만 오래가려면 노력이 필요해.`);
  } else {
    strengths.push(`**${aOhaeng}와 ${bOhaeng}의 독립적 만남**: 서로 침범 안 하는 평행한 관계. 각자 영역 존중하면서 독립적인 커플이 될 수 있어.`);
  }

  // 2. MBTI 축 일치 시너지 (가장 의미 있는 축 우선)
  const axisMessages = [];
  if (mbti.matches.NS) {
    axisMessages.push(aMbti[1] === 'N'
      ? '**N/N 케미**: 의미·미래·상상 얘기로 끝없이 통함. "왜 사는지" 같은 깊은 대화가 일상이 되는 사이.'
      : '**S/S 케미**: 현실적이고 실용적, 일상이 매끄럽게 굴러감. 쓸데없는 환상 없이 같이 살림 잘 차릴 수 있어.');
  }
  if (mbti.matches.TF) {
    axisMessages.push(aMbti[2] === 'F'
      ? '**F/F 콤비**: 감정 깊이 공유, 따뜻함 두 배. 한 명이 힘들면 다른 한 명이 즉시 알아채고 안아줘.'
      : '**T/T 콤비**: 논리적이고 효율적. 갈등 생겨도 감정싸움 없이 팩트로 빠르게 해결 가능.');
  }
  if (mbti.matches.JP) {
    axisMessages.push(aMbti[3] === 'P'
      ? '**P/P 케미**: 즉흥 자유 콤비. 갑자기 새벽 드라이브 가도 둘 다 콜, 관계에 압박감 0.'
      : '**J/J 케미**: 계획대로 척척. 여행, 데이트, 미래 설계까지 합이 잘 맞아 답답함이 없음.');
  }
  if (mbti.matches.EI) {
    axisMessages.push(aMbti[0] === 'I'
      ? '**I/I 집순이 케미**: 둘 다 집·조용한 곳 좋아함. 굳이 밖에 안 나가도 같이 있는 시간이 충만해.'
      : '**E/E 콤비**: 같이 놀러 다니는 거 즐김. 친구·모임·여행까지 둘이 합치면 에너지 폭발.');
  }
  if (axisMessages.length > 0) {
    strengths.push(axisMessages[0]);
  } else {
    // 4축 모두 다른 경우 → 보완 관계 강조
    strengths.push(`**완전 보완 관계**: 4축 모두 정반대라 서로의 빈자리를 정확히 채워줘. 한쪽 약점이 다른 쪽 강점인 구조라 잘 맞으면 무적.`);
  }

  // 3. 두 사람 각자의 매력을 엮어서 (강점 1개씩 픽)
  if (aPros.length > 0 && bPros.length > 0) {
    const aPick = pickRandom(aPros)[0];
    const bPick = pickRandom(bPros)[0];
    strengths.push(`**서로의 매력 포인트**: ${aMbti}는 "${aPick}", ${bMbti}는 "${bPick}". 이 둘이 만나면 부족한 부분 자연스럽게 메꿔지는 그림이 나와.`);
  }

  return strengths.slice(0, 3);
}

function generateConflicts(aFile, bFile, ohaeng, mbti, aMbti, bMbti, aOhaeng, bOhaeng) {
  const conflicts = [];

  // 1. 오행 상극이면 가장 우선
  if (ohaeng.type === '상극') {
    const ssgMsg = {
      '木土': '木의 추진력이 土의 안정을 헤집어. 한 명은 "지금 바꾸자!" 외치는데 한 명은 "왜 굳이?" 답하면서 미묘하게 어긋나.',
      '土水': '土의 보수성이 水의 유연함을 답답하게 만들어. "일단 정해놓자"는 쪽과 "흐르는 대로 보자"는 쪽이 사사건건 충돌.',
      '水火': '水의 차분함이 火의 열정을 식혀버려. 한 명이 신나서 떠들면 한 명이 차분히 진정시키다 텐션이 다 빠져버리는 그림.',
      '火金': '火의 감정 폭발이 金의 이성을 무너뜨려. 감정으로 들이받으면 金 쪽이 차갑게 입 닫고, 화해까지 시간 오래 걸려.',
      '金木': '金의 단호함이 木의 성장 의지를 꺾을 수 있어. "그게 되겠어?" 한 마디에 木 쪽이 의욕 잃어버리는 패턴.'
    };
    const key = `${aOhaeng}${bOhaeng}`;
    const reverseKey = `${bOhaeng}${aOhaeng}`;
    const msg = ssgMsg[key] || ssgMsg[reverseKey] || '오행이 서로 누르는 상극 관계.';
    conflicts.push(`**${aOhaeng}↔${bOhaeng} 상극의 그림자**: ${msg}`);
  } else if (ohaeng.type === '비화') {
    conflicts.push(`**같은 ${aOhaeng}의 부작용**: 비슷한 만큼 비슷한 약점도 두 배. 둘 다 ${aOhaeng}의 단점(예: 같은 고집, 같은 회피)이 동시에 터지면 풀어줄 사람이 없어.`);
  }

  // 2. MBTI 축 충돌 (T/F → N/S → J/P → E/I 우선)
  const axisConflicts = [];
  if (!mbti.matches.TF) {
    const fSide = aMbti[2] === 'F' ? aMbti : bMbti;
    const tSide = aMbti[2] === 'T' ? aMbti : bMbti;
    axisConflicts.push(`**T vs F 영원한 숙제**: ${fSide}는 "그냥 들어줘"인데 ${tSide}는 "그래서 어떻게 할까?"로 대답해 → ${fSide} 쪽이 점점 입을 닫게 돼. 위로받고 싶었을 뿐인데 평가받는 기분이 들거든.`);
  }
  if (!mbti.matches.NS) {
    const nSide = aMbti[1] === 'N' ? aMbti : bMbti;
    const sSide = aMbti[1] === 'S' ? aMbti : bMbti;
    axisConflicts.push(`**N vs S 가치관 갭**: ${nSide}는 의미·미래·"만약" 얘기, ${sSide}는 현실·디테일·"지금 뭐 먹지" 얘기 → 같은 시간 보내도 머릿속이 다른 채널이라 대화가 자주 헛돌아.`);
  }
  if (!mbti.matches.JP) {
    const jSide = aMbti[3] === 'J' ? aMbti : bMbti;
    const pSide = aMbti[3] === 'P' ? aMbti : bMbti;
    axisConflicts.push(`**J vs P 라이프스타일 차**: ${jSide}는 계획·시간 정확, ${pSide}는 즉흥·유동적 → 여행 짤 때, 약속 시간 맞출 때, 미래 결정할 때마다 부딪힘. ${jSide}는 답답하고 ${pSide}는 압박받고.`);
  }
  if (!mbti.matches.EI) {
    const eSide = aMbti[0] === 'E' ? aMbti : bMbti;
    const iSide = aMbti[0] === 'I' ? aMbti : bMbti;
    axisConflicts.push(`**E vs I 에너지 차**: ${eSide}는 "사람 만나러 가자!"인데 ${iSide}는 "오늘은 충전이 필요해" → 주말 보내는 방식부터 충돌. ${eSide}는 외로워하고 ${iSide}는 지쳐버려.`);
  }

  // 우선순위 높은 2개를 추가
  for (const c of axisConflicts) {
    if (conflicts.length < 3) conflicts.push(c);
  }

  // 3. 약점 보조: 한 쪽 MBTI의 약점 인용
  if (conflicts.length < 3) {
    const aCons = parseList(aFile.sections['연애 약점']);
    const bCons = parseList(bFile.sections['연애 약점']);
    if (aCons.length > 0 && bCons.length > 0) {
      conflicts.push(`**서로의 약점 노출**: ${aMbti}의 "${pickRandom(aCons)[0]}" 성향과 ${bMbti}의 "${pickRandom(bCons)[0]}" 성향이 만나면 작은 일이 큰 갈등으로 번질 수 있어.`);
    }
  }

  return conflicts.slice(0, 3);
}

function generateTip(score, ohaeng, mbti, aMbti, bMbti) {
  const tips = [];

  // 1. 현재 상태 평가
  if (score >= 80) {
    tips.push('이미 기본 케미는 탄탄해. 지금 잘하고 있는 거 의식적으로 유지하는 게 가장 큰 비결이야.');
  } else if (score >= 65) {
    tips.push('서로 다른 부분이 있긴 하지만 잘 풀어가면 깊어질 수 있는 조합. 갈등을 두려워하지 말고 마주봐.');
  } else if (score >= 50) {
    tips.push('쉬운 조합은 아니지만 불가능한 것도 아니야. 서로의 언어를 배우는 시간이 필요할 뿐이지.');
  } else {
    tips.push('객관적으로는 어려운 조합이야. 그래도 사주·MBTI는 통계일 뿐, 결국 두 사람의 노력과 진심이 진짜 변수야.');
  }

  // 2. 가장 큰 충돌축에 대한 구체적 처방
  if (!mbti.matches.TF) {
    const fSide = aMbti[2] === 'F' ? aMbti : bMbti;
    const tSide = aMbti[2] === 'T' ? aMbti : bMbti;
    tips.push(`${fSide} 쪽이 힘들 때는 "지금은 해결책 말고 그냥 공감만 해줘"를 먼저 말해주고, ${tSide} 쪽은 일단 "그랬구나, 속상했겠다" 한 마디로 시작해봐. 이 작은 한 마디가 90%의 갈등을 줄여줘.`);
  } else if (!mbti.matches.NS) {
    tips.push(`대화 주제가 어긋날 때 억지로 맞추려 하지 말고, "지금 너 말하는 게 정확히 뭔지 좀 더 알려줘" 식으로 호기심을 표현해. 다른 게 답답한 게 아니라 "재밌는 다름"으로 바뀌는 순간 관계가 한 단계 깊어져.`);
  } else if (ohaeng.type === '상극') {
    tips.push('서로 다른 게 매력이지만 매일 부딪히면 지쳐. 각자 혼자만의 시간을 의식적으로 확보해주는 게 핵심 — 만날 때마다 더 반가워지는 비결이야.');
  } else if (ohaeng.type === '비화') {
    tips.push('너무 닮아서 같이 단점에 빠지지 않도록 가끔은 다른 시각의 친구를 같이 만나거나, 둘 다 안 해본 활동에 도전해봐. 신선한 자극이 권태를 막아줘.');
  } else {
    tips.push('일주일에 한 번은 "고마운 점 3가지"를 서로 말해주는 시간을 만들어봐. 익숙해진 사이일수록 작은 인정의 말이 관계를 살려.');
  }

  // 3. 장기 관점
  if (score >= 70) {
    tips.push('지금 좋다고 자만하지 말고 1년에 한 번 정도는 "우리 관계 점검의 날"을 가져봐. 잘 굴러가는 관계일수록 작은 균열이 안 보여서 위험해.');
  } else {
    tips.push('단기간에 모든 게 해결될 거라 기대하지 마. 6개월 단위로 작은 변화 하나씩 만들어가면, 1년 뒤엔 정말 다른 커플이 돼 있을 거야.');
  }

  return tips;
}

// ==================== 메인 분석 ====================

async function analyze(formData) {
  const aDate = formData.get('a_date').split('-').map(Number);
  const aTime = formData.get('a_time').split(':').map(Number);
  const aSaju = calculateSaju(aDate[0], aDate[1], aDate[2], aTime[0], aTime[1], formData.get('a_cal') === 'lunar');

  const bDate = formData.get('b_date').split('-').map(Number);
  const bTime = formData.get('b_time').split(':').map(Number);
  const bSaju = calculateSaju(bDate[0], bDate[1], bDate[2], bTime[0], bTime[1], formData.get('b_cal') === 'lunar');

  const aMbti = formData.get('a_mbti');
  const bMbti = formData.get('b_mbti');

  const ohaeng = ohaengScore(aSaju.ohaeng, bSaju.ohaeng);
  const mbti = mbtiScore(aMbti, bMbti);
  const score = totalScore(ohaeng, mbti);

  const [aFile, bFile] = await Promise.all([
    loadFile(`data/mbti/${aMbti}.md`),
    loadFile(`data/mbti/${bMbti}.md`)
  ]);

  const title = generateTitle(aSaju, bSaju, aMbti, bMbti, ohaeng);
  const strengths = generateStrengths(aFile, bFile, ohaeng, mbti, aMbti, bMbti, aSaju.ohaeng, bSaju.ohaeng);
  const conflicts = generateConflicts(aFile, bFile, ohaeng, mbti, aMbti, bMbti, aSaju.ohaeng, bSaju.ohaeng);
  const tips = generateTip(score, ohaeng, mbti, aMbti, bMbti);

  // 보너스 섹션
  const currentYear = new Date().getFullYear();
  const fortune = yearFortune(aSaju.ohaeng, bSaju.ohaeng, currentYear);
  const marriage = marriageRecommendation(aSaju.ohaeng, bSaju.ohaeng, currentYear);
  const places = recommendPlaces(aSaju.ohaeng, bSaju.ohaeng);
  const foods = recommendFoods(aSaju.ohaeng, bSaju.ohaeng);
  const colors = recommendColors(aSaju.ohaeng, bSaju.ohaeng);

  return {
    aSaju, bSaju, aMbti, bMbti, score, title, strengths, conflicts, tips, ohaeng, mbti,
    fortune, marriage, places, foods, colors
  };
}

// ==================== 렌더링 ====================

function renderResult(data) {
  const el = document.getElementById('result');
  el.classList.remove('hidden');

  const formatLine = txt => txt.replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>');

  const yearsHtml = data.marriage.years.map(y =>
    `<span class="year-chip">${y.year}년 <small>(${y.ohaeng})</small></span>`
  ).join('');

  el.innerHTML = `
    <div class="result-disclaimer">
      🔮 아래 결과는 <strong>재미·참고용</strong>입니다. 인생의 중요한 결정의 근거로 사용하지 마세요.
    </div>
    <div class="saju-box">
      <div>
        👩 <strong>${data.aMbti}</strong><br>
        ${data.aSaju.emoji} 일주 <strong>${data.aSaju.ilju}</strong> · ${data.aSaju.nickname}<br>
        오행 <strong>${data.aSaju.ohaeng}</strong>
      </div>
      <div>
        👨 <strong>${data.bMbti}</strong><br>
        ${data.bSaju.emoji} 일주 <strong>${data.bSaju.ilju}</strong> · ${data.bSaju.nickname}<br>
        오행 <strong>${data.bSaju.ohaeng}</strong>
      </div>
    </div>

    <div class="title-line">🌟 ${data.title}</div>
    <div class="score-line">💖 ${data.score}점</div>

    <div class="section">
      <h3>1️⃣ 우리 제법 잘 어울려요 (찰떡 포인트)</h3>
      <ul>${data.strengths.map(s => `<li>${formatLine(s)}</li>`).join('')}</ul>
    </div>

    <div class="section warn">
      <h3>2️⃣ 아뿔싸, 이건 조심해! (환장 포인트)</h3>
      <ul>${data.conflicts.map(c => `<li>${formatLine(c)}</li>`).join('')}</ul>
    </div>

    <div class="section">
      <h3>3️⃣ 오래오래 사랑하기 위한 연애 꿀팁</h3>
      <div class="tip-box">
        ${data.tips.map(t => `<p>${formatLine(t)}</p>`).join('')}
      </div>
    </div>

    <div class="section">
      <h3>🔮 ${data.fortune.year}년 (${data.fortune.yearGan}/${data.fortune.yearOhaeng}) 연애 운세</h3>
      <div class="fortune-card">
        <div class="fortune-person">
          <div class="fortune-head">👩 ${data.aMbti} <small>(${data.aSaju.ohaeng})</small></div>
          <div class="fortune-summary">${data.fortune.aMsg.summary}</div>
          <div class="fortune-detail">${data.fortune.aMsg.detail}</div>
        </div>
        <div class="fortune-person">
          <div class="fortune-head">👨 ${data.bMbti} <small>(${data.bSaju.ohaeng})</small></div>
          <div class="fortune-summary">${data.fortune.bMsg.summary}</div>
          <div class="fortune-detail">${data.fortune.bMsg.detail}</div>
        </div>
      </div>
      <div class="overall-line">💑 ${data.fortune.overall}</div>
      <div class="overall-line action-line">🎯 <strong>커플 추천 액션</strong> · ${data.fortune.action}</div>
      <div class="info-stack" style="margin-top:12px;">
        <div class="info-row"><span class="label">📈 유리한 시기</span><span>${data.fortune.boostSeason}</span></div>
        <div class="info-row"><span class="label">⚠️ 조심할 시기</span><span>${data.fortune.cautionSeason}</span></div>
      </div>
    </div>

    <div class="section">
      <h3>💍 결혼하면 좋을 시기</h3>
      <div class="info-stack">
        <div class="info-row"><span class="label">추천 연도</span><span class="year-chips">${yearsHtml}</span></div>
        <div class="info-row"><span class="label">추천 계절</span><span>${data.marriage.season}</span></div>
        <div class="hint">두 사람의 오행을 키워주는 흐름을 기준으로 가린 시기야. 절대적인 건 아니지만 흐름을 타기엔 유리해.</div>
      </div>
    </div>

    <div class="section">
      <h3>📍 함께 가면 좋을 장소</h3>
      <div class="chip-list">
        ${data.places.map(p => `<span class="chip">${p}</span>`).join('')}
      </div>
    </div>

    <div class="section">
      <h3>🍽️ 함께 먹으면 좋은 음식</h3>
      <div class="chip-list">
        ${data.foods.map(f => `<span class="chip food">${f}</span>`).join('')}
      </div>
    </div>

    <div class="section">
      <h3>🎨 커플로 맞추면 좋을 색상</h3>
      <div class="color-grid">
        <div class="color-item">
          <div class="color-label">👩 ${data.aMbti} (${data.aSaju.ohaeng})</div>
          <div class="color-name">${data.colors.aColor}</div>
        </div>
        <div class="color-item highlight">
          <div class="color-label">💑 커플 매칭</div>
          <div class="color-name">${data.colors.coupleColor}</div>
        </div>
        <div class="color-item">
          <div class="color-label">👨 ${data.bMbti} (${data.bSaju.ohaeng})</div>
          <div class="color-name">${data.colors.bColor}</div>
        </div>
      </div>
    </div>
  `;

  el.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

// ==================== 초기화 ====================

function initMbtiOptions() {
  document.querySelectorAll('select[name$="_mbti"]').forEach(select => {
    MBTI_TYPES.forEach(t => {
      const opt = document.createElement('option');
      opt.value = t;
      opt.textContent = t;
      select.appendChild(opt);
    });
  });
}

function loadSample() {
  const form = document.getElementById('couple-form');
  form.a_mbti.value = 'INFP';
  form.a_date.value = '1996-03-30';
  form.a_time.value = '20:30';
  form.b_mbti.value = 'ISTP';
  form.b_date.value = '1993-11-04';
  form.b_time.value = '15:50';
}

document.addEventListener('DOMContentLoaded', () => {
  initMbtiOptions();
  document.getElementById('sample-btn').addEventListener('click', loadSample);
  document.getElementById('couple-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    try {
      const data = await analyze(new FormData(e.target));
      renderResult(data);
    } catch (err) {
      alert('분석 중 오류: ' + err.message);
      console.error(err);
    }
  });
});
