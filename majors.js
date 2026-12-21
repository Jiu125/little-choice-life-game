// Department names reference SNU's undergraduate college directory.
// https://www.snu.ac.kr/academics/undergraduate/colleges
// Field and keyword mappings are authored for this game's story outcomes.
const majors = {
  sociology: ['사회학과', 'people', '공동체와 사회의 변화를 탐구하는 관심'],
  psychology: ['심리학과', 'people', '마음과 행동을 이해하려는 관심'],
  welfare: ['사회복지학과', 'people', '도움이 필요한 사람과 함께하려는 관심'],
  media: ['언론정보학과', 'people', '사람들의 이야기를 취재하고 전하려는 관심'],
  literature: ['국어국문학과', 'people', '글과 이야기를 읽고 쓰려는 관심'],
  education: ['교육학과', 'people', '서로 배우고 성장하는 과정을 돕는 관심'],
  history: ['역사학부', 'people', '옛 기록과 시간의 변화를 살피는 관심'],
  philosophy: ['철학과', 'people', '가치와 선택의 이유를 묻는 관심'],
  design: ['디자인과', 'art', '의미를 알기 쉬운 시각 표현으로 만드는 관심'],
  craft: ['공예과', 'art', '재료를 손으로 다루고 쓰임을 만드는 관심'],
  oriental: ['동양화과', 'art', '먹과 붓으로 풍경과 감정을 담는 관심'],
  painting: ['서양화과', 'art', '색과 빛으로 장면을 그리는 관심'],
  sculpture: ['조소과', 'art', '입체적인 형태와 공간을 만드는 관심'],
  composition: ['작곡과', 'art', '소리와 가락으로 이야기를 표현하는 관심'],
  computing: ['컴퓨터공학부', 'science', '코드와 알고리즘으로 문제를 해결하는 관심'],
  statistics: ['통계학과', 'science', '자료의 패턴과 근거를 분석하는 관심'],
  biology: ['생명과학부', 'science', '생물의 성장과 생명 현상을 살피는 관심'],
  chemistry: ['화학부', 'science', '물질의 성질과 변화를 탐구하는 관심'],
  mechanical: ['기계공학부', 'science', '움직이는 장치의 원리를 설계하는 관심'],
  electrical: ['전기·정보공학부', 'science', '전기와 센서의 작동을 탐구하는 관심'],
  mathematics: ['수리과학부', 'science', '수와 규칙의 원리를 이해하는 관심'],
  physics: ['물리천문학부(물리학전공)', 'science', '힘과 빛 등 자연의 원리를 탐구하는 관심'],
  management: ['경영학과', 'business', '팀과 자원을 모아 목표를 실현하는 관심'],
  economics: ['경제학부', 'business', '가격과 자원 배분의 관계를 살피는 관심'],
  industrial: ['산업공학과', 'business', '일의 흐름과 운영 효율을 개선하는 관심'],
  agricultural: ['농경제사회학부', 'business', '농촌과 먹거리의 생산·유통을 이해하는 관심']
};
const fieldNames = {people: '사람과 사회', art: '창작과 표현', science: '자연과 기술', business: '기획과 운영'};
const majorRules = {
  people: [
    ['welfare', /봉사|도움이 필요|인권|지원|불편을 겪/],
    ['psychology', /마음|고민|걱정|기분|감정/],
    ['education', /학습|배움|가르|후배|적응|공부/],
    ['history', /옛|역사|오래 산|추억|변화/],
    ['literature', /글로|읽|문학|소설|책 속|감사 이야기/],
    ['media', /신문|취재|인터뷰|소식|학보/],
    ['philosophy', /의미|가치|입장|선택 이유|토론/]
  ],
  art: [
    ['composition', /노래|가락|음악|작곡/],
    ['oriental', /먹과|수묵|붓/],
    ['sculpture', /조각|입체|찰흙|공간/],
    ['craft', /손으로|공예|접|포장|종이|장식|깃발/],
    ['painting', /그림|그린|색|풍경|삽화/]
  ],
  science: [
    ['computing', /코드|코딩|프로그|알고리즘|검색|웹|기능|앱/],
    ['electrical', /센서|전기|회로|전구|로봇/],
    ['biology', /식물|새싹|씨앗|콩|잎|생물|성장/],
    ['chemistry', /물질|재질|얼음|녹는|성질|반응/],
    ['mechanical', /자동차|바퀴|장치|도구|시제품|설계/],
    ['physics', /힘|경사|구슬|그림자|빛|거리|자석|공이/],
    ['mathematics', /수학|수수께끼|규칙|순서|크기|분류/],
    ['statistics', /자료|데이터|통계|비교|분석|기록|횟수|측정|표로/]
  ],
  business: [
    ['agricultural', /농촌|농산물|농장|먹거리|농부/],
    ['economics', /가격|판매|수익|원가|경비|비용|예산/],
    ['industrial', /효율|동선|시간|흐름|운영 절차|공정/]
  ]
};
function inferMajor(label, field, title) {
  const rules = majorRules[field];
  const match = rules.find(([, pattern]) => pattern.test(label))
    || rules.find(([, pattern]) => pattern.test(title));
  const defaults = {people: 'sociology', art: 'design', science: 'statistics', business: 'management'};
  return match ? match[0] : defaults[field];
}
function rankMajors(records) {
  const scores = Object.fromEntries(Object.keys(majors).map(key => [key, {score: 0, direct: 0, latest: -1}]));
  records.forEach((record, index) => {
    Object.entries(majors).forEach(([key, major]) => {
      if (major[1] === record.answer.field) scores[key].score += 1;
    });
    const score = scores[record.answer.major];
    score.score += 4;
    score.direct++;
    score.latest = index;
  });
  return Object.keys(majors).sort((a, b) =>
    scores[b].score - scores[a].score || scores[b].direct - scores[a].direct || scores[b].latest - scores[a].latest
  ).map(key => ({key, ...scores[key]}));
}
