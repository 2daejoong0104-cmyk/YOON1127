import {
  ApplicantRecord,
  ApplicationChannel,
  ApplicationStatus,
  CareerTag,
  DistrictDefinition,
  HouseholdType,
  IncomeTier,
  PreferredShift,
  ProgramCategory,
  SubProgramDefinition,
} from '../types/applicant';

export const PROGRAM_CATEGORIES: ProgramCategory[] = [
  '노인공익활동',
  '노인역량활용',
  '공동체사업단',
  '취업지원형',
];

export const APPLICATION_STATUSES: ApplicationStatus[] = [
  '선발확정',
  '대기',
  '심사중',
  '서류보완',
  '미선발',
];

export const CAREER_TAGS: CareerTag[] = [
  '행정·사무',
  '돌봄·복지',
  '교육·보육',
  '금융·디지털',
  '조리·외식',
  '시설·미화',
  '운전·물류',
  '유통·판매',
];

export const SUB_PROGRAMS: SubProgramDefinition[] = [
  {
    name: '급식·아동안전돌봄이',
    category: '노인공익활동',
    targetQuota: 80,
    monthlyPayLabel: '29만원',
    monthlyPayValue: 29,
    monthlyHours: 30,
    minAge: 65,
    agency: '천안시시니어클럽(공익활동팀)',
    environment: '실내·외 병행',
    intensity: '보통(중강도)',
    supportedShifts: ['오전', '오후'],
    careerTags: ['교육·보육', '돌봄·복지'],
    requiresBasicPension: true,
    description: '천안 관내 초등학교 급식실 배식·위생 지원 및 등하교 아동안전 지도',
  },
  {
    name: '마을사랑',
    category: '노인공익활동',
    targetQuota: 72,
    monthlyPayLabel: '29만원',
    monthlyPayValue: 29,
    monthlyHours: 30,
    minAge: 65,
    agency: '천안시시니어클럽(공익활동팀)',
    environment: '실외',
    intensity: '보통(중강도)',
    supportedShifts: ['오전'],
    careerTags: ['시설·미화'],
    requiresBasicPension: true,
    description: '시내 버스정류장, 근린공원 및 천안천 주변 방역 소독·환경정비',
  },
  {
    name: '도시농부',
    category: '노인공익활동',
    targetQuota: 44,
    monthlyPayLabel: '29만원',
    monthlyPayValue: 29,
    monthlyHours: 30,
    minAge: 65,
    agency: '천안시시니어클럽(공익활동팀)',
    environment: '실외',
    intensity: '보통(중강도)',
    supportedShifts: ['오전', '오후'],
    careerTags: ['조리·외식', '시설·미화'],
    requiresBasicPension: true,
    description: '관내 공동 텃밭 친환경 작물 경작·수확물 취약계층 나눔 및 체험 지원',
  },
  {
    name: '에코천안',
    category: '노인공익활동',
    targetQuota: 48,
    monthlyPayLabel: '29만원',
    monthlyPayValue: 29,
    monthlyHours: 30,
    minAge: 65,
    agency: '천안시시니어클럽(공익활동팀)',
    environment: '실내·외 병행',
    intensity: '경활동(저강도)',
    supportedShifts: ['오전', '오후'],
    careerTags: ['시설·미화', '행정·사무'],
    requiresBasicPension: true,
    description: '지역 종이팩·재활용품 분리 수거, 세척·건조 및 자원순환 캠페인',
  },
  {
    name: '가스안전관리원',
    category: '노인역량활용',
    targetQuota: 34,
    monthlyPayLabel: '76.1만원',
    monthlyPayValue: 76,
    monthlyHours: 60,
    minAge: 65,
    agency: '천안시시니어클럽(역량활용팀)',
    environment: '실내·외 병행',
    intensity: '보통(중강도)',
    supportedShifts: ['오전', '오후'],
    careerTags: ['시설·미화', '행정·사무'],
    requiresBasicPension: false,
    description: '천안시 LPG 가스 사용 가구 방문 안전점검, 노후 시설 확인 및 실태조사',
  },
  {
    name: '시니어안전지킴이·공공서비스지원단',
    category: '노인역량활용',
    targetQuota: 38,
    monthlyPayLabel: '76.1만원',
    monthlyPayValue: 76,
    monthlyHours: 60,
    minAge: 65,
    agency: '천안시시니어클럽(역량활용팀)',
    environment: '실내',
    intensity: '경활동(저강도)',
    supportedShifts: ['오전', '오후'],
    careerTags: ['행정·사무', '시설·미화'],
    requiresBasicPension: false,
    description: '치안센터 민원 안내 보조, 경로당 전기·시설 안전점검 및 행정업무 지원',
  },
  {
    name: '보육시설돌봄이(참사랑·아이사랑)',
    category: '노인역량활용',
    targetQuota: 42,
    monthlyPayLabel: '76.1만원',
    monthlyPayValue: 76,
    monthlyHours: 60,
    minAge: 65,
    agency: '천안시시니어클럽(역량활용팀)',
    environment: '실내',
    intensity: '보통(중강도)',
    supportedShifts: ['오전', '종일(교대)'],
    careerTags: ['교육·보육', '돌봄·복지'],
    requiresBasicPension: false,
    description: '어린이집·유아돌봄·남산센터 등 보육시설 등원 보조, 급식 및 위생 지원',
  },
  {
    name: '시니어금융서비스지원단',
    category: '노인역량활용',
    targetQuota: 26,
    monthlyPayLabel: '76.1만원',
    monthlyPayValue: 76,
    monthlyHours: 60,
    minAge: 60,
    agency: '천안시시니어클럽(역량활용팀)',
    environment: '실내',
    intensity: '경활동(저강도)',
    supportedShifts: ['오전', '오후'],
    careerTags: ['금융·디지털', '행정·사무'],
    requiresBasicPension: false,
    description: '금융기관 창구·ATM·키오스크 이용 안내 및 어르신 보이스피싱 예방 홍보',
  },
  {
    name: '공공의료·도서관서포터즈',
    category: '노인역량활용',
    targetQuota: 28,
    monthlyPayLabel: '76.1만원',
    monthlyPayValue: 76,
    monthlyHours: 60,
    minAge: 65,
    agency: '천안시시니어클럽(역량활용팀)',
    environment: '실내',
    intensity: '경활동(저강도)',
    supportedShifts: ['오전', '오후'],
    careerTags: ['돌봄·복지', '행정·사무', '교육·보육'],
    requiresBasicPension: false,
    description: '천안의료원 등 공공의료기관 내원 안내 및 시립도서관 도서정리·대출 지원',
  },
  {
    name: '실버카페(남산의봄·버들의봄·별무리)',
    category: '공동체사업단',
    targetQuota: 28,
    monthlyPayLabel: '실적급(평균 62만원)',
    monthlyPayValue: 62,
    monthlyHours: 52,
    minAge: 60,
    agency: '천안시시니어클럽(공동체사업단)',
    environment: '실내',
    intensity: '보통(중강도)',
    supportedShifts: ['오전', '오후', '종일(교대)'],
    careerTags: ['조리·외식', '유통·판매'],
    requiresBasicPension: false,
    description: '어르신일자리복지센터 남산의봄·대한노인회 버들의봄·독립기념관 별무리 카페 운영',
  },
  {
    name: '너두나두 호두과자',
    category: '공동체사업단',
    targetQuota: 22,
    monthlyPayLabel: '실적급(평균 58만원)',
    monthlyPayValue: 58,
    monthlyHours: 48,
    minAge: 60,
    agency: '천안시시니어클럽(공동체사업단)',
    environment: '실내',
    intensity: '보통(중강도)',
    supportedShifts: ['오전', '오후'],
    careerTags: ['조리·외식', '유통·판매'],
    requiresBasicPension: false,
    description: '천안 대표 특산품 호두과자 제조·포장·매장 판매 및 만들기 체험 프로그램 진행',
  },
  {
    name: '고기밥상 · 밥상피자',
    category: '공동체사업단',
    targetQuota: 20,
    monthlyPayLabel: '실적급(평균 64만원)',
    monthlyPayValue: 64,
    monthlyHours: 52,
    minAge: 60,
    agency: '천안시시니어클럽(공동체사업단)',
    environment: '실내',
    intensity: '보통(중강도)',
    supportedShifts: ['오전', '종일(교대)'],
    careerTags: ['조리·외식'],
    requiresBasicPension: false,
    description: '천안 지역 농축산물 기반 한식당 고기밥상 및 수제 피자 조리·매장 운영',
  },
  {
    name: 'GS25 시니어동행편의점 · 별꽃공작소',
    category: '공동체사업단',
    targetQuota: 18,
    monthlyPayLabel: '실적급(평균 56만원)',
    monthlyPayValue: 56,
    monthlyHours: 48,
    minAge: 60,
    agency: '천안시시니어클럽(공동체사업단)',
    environment: '실내',
    intensity: '경활동(저강도)',
    supportedShifts: ['오전', '오후', '종일(교대)'],
    careerTags: ['유통·판매', '행정·사무'],
    requiresBasicPension: false,
    description: 'GS25 시니어동행편의점 상품 진열·계산 및 공예 전문 별꽃공작소 제작·체험',
  },
  {
    name: '민간기업 취업알선(경비·미화·시설)',
    category: '취업지원형',
    targetQuota: 26,
    monthlyPayLabel: '최저임금 이상',
    monthlyPayValue: 135,
    monthlyHours: 80,
    minAge: 60,
    agency: '천안시시니어클럽(취업알선팀)',
    environment: '실내·외 병행',
    intensity: '신체활동(고강도)',
    supportedShifts: ['종일(교대)', '오전'],
    careerTags: ['시설·미화', '운전·물류'],
    requiresBasicPension: false,
    description: '천안 관내 아파트·오피스텔·빌딩 경비원 및 시설물 관리·미화 민간 취업 연계',
  },
  {
    name: '유통·물류·제조 현장인력 연계',
    category: '취업지원형',
    targetQuota: 20,
    monthlyPayLabel: '최저임금 이상',
    monthlyPayValue: 118,
    monthlyHours: 68,
    minAge: 60,
    agency: '천안시시니어클럽(취업알선팀)',
    environment: '실내',
    intensity: '신체활동(고강도)',
    supportedShifts: ['오후', '종일(교대)'],
    careerTags: ['유통·판매', '운전·물류'],
    requiresBasicPension: false,
    description: '천안 지역 마트·유통매장 상품 검수·진열 및 관내 사업장 경량 포장 연계',
  },
];

export const DISTRICTS: DistrictDefinition[] = [
  { district: '동남구 원도심', dongs: ['사직동', '중앙동', '문성동', '원성1동', '원성2동'], targetQuota: 88, seniorPopulation: 16400, adjacentDistricts: ['동남구 신부·청룡', '동남구 신방·일봉', '서북구 성정·백석'] },
  { district: '서북구 쌍용권', dongs: ['쌍용1동', '쌍용2동', '쌍용3동'], targetQuota: 82, seniorPopulation: 18900, adjacentDistricts: ['동남구 신방·일봉', '서북구 불당권', '서북구 성정·백석'] },
  { district: '서북구 성정·백석', dongs: ['성정1동', '성정2동', '백석동', '부성1동'], targetQuota: 76, seniorPopulation: 17200, adjacentDistricts: ['동남구 원도심', '서북구 쌍용권', '서북구 불당권', '서북구 성환·직산'] },
  { district: '동남구 신방·일봉', dongs: ['신방동', '일봉동', '용곡동', '봉명동'], targetQuota: 72, seniorPopulation: 15800, adjacentDistricts: ['동남구 원도심', '서북구 쌍용권', '동남구 신부·청룡'] },
  { district: '동남구 신부·청룡', dongs: ['신부동', '청당동', '구성동', '청수동'], targetQuota: 68, seniorPopulation: 15100, adjacentDistricts: ['동남구 원도심', '동남구 신방·일봉', '동남구 목천·병천'] },
  { district: '서북구 성환·직산', dongs: ['성환읍', '직산읍', '성거읍', '입장면'], targetQuota: 62, seniorPopulation: 16700, adjacentDistricts: ['서북구 성정·백석', '서북구 불당권'] },
  { district: '동남구 목천·병천', dongs: ['목천읍', '병천면', '북면', '풍세면'], targetQuota: 54, seniorPopulation: 12900, adjacentDistricts: ['동남구 신부·청룡', '동남구 신방·일봉'] },
  { district: '서북구 불당권', dongs: ['불당1동', '불당2동'], targetQuota: 44, seniorPopulation: 8600, adjacentDistricts: ['서북구 쌍용권', '서북구 성정·백석'] },
];

// Deterministic PRNG so the initial DB is consistent across reloads
function createSeededRandom(seed: number) {
  let state = seed >>> 0;
  return () => {
    state = (state * 1664525 + 1013904223) >>> 0;
    return state / 4294967296;
  };
}

const LAST_NAMES = ['김', '이', '박', '최', '정', '강', '조', '윤', '장', '임', '한', '오', '서', '신', '권', '황', '안', '송', '류', '홍'];
const MALE_FIRST_NAMES = ['영수', '영호', '정수', '성호', '광수', '종수', '병철', '상철', '명수', '동식', '춘식', '기영', '태수', '재호', '순철', '용식', '만수', '덕수'];
const FEMALE_FIRST_NAMES = ['영숙', '정숙', '순자', '영자', '옥순', '경자', '명숙', '순옥', '미숙', '춘자', '정자', '말순', '혜숙', '복순', '금자', '옥자', '성숙', '화자'];

function pickWeighted<T>(items: T[], weights: number[], rand: () => number): T {
  const total = weights.reduce((acc, w) => acc + w, 0);
  let r = rand() * total;
  for (let i = 0; i < items.length; i++) {
    r -= weights[i];
    if (r <= 0) return items[i];
  }
  return items[items.length - 1];
}

export function generateInitialSeniorDb(count = 480): ApplicantRecord[] {
  const rand = createSeededRandom(20261126);
  const records: ApplicantRecord[] = [];

  // Program weights across 15 Cheonan Senior Club programs (노인공익활동 ~46%, 노인역량활용 ~29%, 공동체사업단 ~16%, 취업지원형 ~9%)
  const subProgramWeights = [
    15, 13, 8, 9,      // 노인공익활동 (4개)
    6, 7, 8, 5, 5,     // 노인역량활용 (5개)
    6, 5, 4, 4,        // 공동체사업단 (4개)
    5, 4,              // 취업지원형 (2개)
  ];

  // District weights across Cheonan's 8 zones
  const districtWeights = [17, 16, 15, 14, 12, 10, 9, 7];

  // Dates from 2026-09-01 to 2026-11-24
  const startMs = new Date('2026-09-01T00:00:00Z').getTime();
  const endMs = new Date('2026-11-24T00:00:00Z').getTime();

  for (let i = 0; i < count; i++) {
    const subProg = pickWeighted(SUB_PROGRAMS, subProgramWeights, rand);
    const dist = pickWeighted(DISTRICTS, districtWeights, rand);
    const dong = dist.dongs[Math.floor(rand() * dist.dongs.length)];

    // Gender split: ~64% female, 36% male overall; 가스/경비/물류 skew male, 보육/카페/호두과자 skew female
    let femaleProb = 0.64;
    if (subProg.name.includes('가스') || subProg.name.includes('경비') || subProg.name.includes('물류')) femaleProb = 0.24;
    if (subProg.name.includes('보육') || subProg.name.includes('급식') || subProg.name.includes('호두과자') || subProg.name.includes('카페')) femaleProb = 0.78;
    const gender: '남' | '여' = rand() < femaleProb ? '여' : '남';

    const lastName = LAST_NAMES[Math.floor(rand() * LAST_NAMES.length)];
    const firstNamePool = gender === '여' ? FEMALE_FIRST_NAMES : MALE_FIRST_NAMES;
    const firstName = firstNamePool[Math.floor(rand() * firstNamePool.length)];
    const name = `${lastName}${firstName}`;

    // Age distribution depends on program category
    let age = 72;
    if (subProg.category === '노인공익활동') {
      age = Math.floor(65 + Math.pow(rand(), 0.85) * 21); // 65 ~ 85
    } else if (subProg.category === '노인역량활용') {
      age = Math.floor(subProg.minAge + rand() * 13); // 60/65 ~ 77
    } else if (subProg.category === '공동체사업단') {
      age = Math.floor(60 + rand() * 14); // 60 ~ 73
    } else {
      age = Math.floor(60 + rand() * 12); // 60 ~ 71
    }
    const birthYear = 2026 - age;

    // Household type correlates with age
    const householdType: HouseholdType = pickWeighted(
      ['독거노인', '부부가구', '자녀동거', '기타'],
      age >= 75 ? [46, 32, 18, 4] : [30, 44, 21, 5],
      rand
    );

    // Income tier correlates with category (공익활동 requires 기초연금 수급 우선)
    const incomeTier: IncomeTier =
      subProg.category === '노인공익활동'
        ? pickWeighted(['기초생활수급', '차상위계층', '기초연금수급', '일반'], [16, 20, 56, 8], rand)
        : pickWeighted(['기초생활수급', '차상위계층', '기초연금수급', '일반'], [7, 13, 44, 36], rand);

    const basicPension =
      incomeTier === '기초연금수급' || incomeTier === '기초생활수급' || (age >= 65 && rand() < 0.78);

    // Application channel correlates strongly with age (75+ mostly 방문접수)
    const channel: ApplicationChannel = pickWeighted(
      ['방문접수', '온라인(복지로)', '찾아가는접수'],
      age >= 75 ? [68, 12, 20] : age >= 70 ? [55, 31, 14] : [39, 53, 8],
      rand
    );

    // Concentrated recruitment waves in early Sep, mid Oct, mid Nov
    const wavePick = rand();
    let dateOffsetRatio = rand();
    if (wavePick < 0.45) {
      dateOffsetRatio = 0.05 + rand() * 0.25; // Sept surge
    } else if (wavePick < 0.78) {
      dateOffsetRatio = 0.42 + rand() * 0.28; // Oct mid surge
    } else {
      dateOffsetRatio = 0.75 + rand() * 0.24; // Nov surge
    }
    const appliedDateObj = new Date(startMs + dateOffsetRatio * (endMs - startMs));
    const appliedDate = appliedDateObj.toISOString().slice(0, 10);

    // Score calculation (realistic Korean public scoring rubric)
    const incomeScore =
      incomeTier === '기초생활수급'
        ? 30
        : incomeTier === '차상위계층'
        ? 26
        : incomeTier === '기초연금수급'
        ? 22
        : 14 + Math.floor(rand() * 5);

    const householdScore =
      householdType === '독거노인'
        ? 20
        : householdType === '부부가구'
        ? 14
        : householdType === '자녀동거'
        ? 10
        : 12;

    const capabilityScore = Math.max(
      14,
      Math.min(30, Math.round(28 - Math.max(0, age - 70) * 0.55 + (rand() * 6 - 3)))
    );

    const priorParticipation = rand() < 0.42;
    const historyScore = priorParticipation ? 7 + Math.floor(rand() * 4) : 4 + Math.floor(rand() * 4);
    const bonusScore =
      (householdType === '독거노인' && basicPension ? 5 : 0) + (rand() < 0.35 ? 3 : 0);

    const totalScore = Math.min(100, incomeScore + householdScore + capabilityScore + historyScore + bonusScore);

    // Status determined largely by score + wave timing
    let status: ApplicationStatus;
    if (appliedDate >= '2026-11-16' && rand() < 0.52) {
      status = rand() < 0.72 ? '심사중' : '서류보완';
    } else if (totalScore >= 79) {
      status = rand() < 0.9 ? '선발확정' : '대기';
    } else if (totalScore >= 69) {
      status = pickWeighted(['선발확정', '대기', '서류보완'], [35, 55, 10], rand);
    } else if (totalScore >= 60) {
      status = pickWeighted(['대기', '미선발', '서류보완'], [48, 42, 10], rand);
    } else {
      status = rand() < 0.8 ? '미선발' : '대기';
    }

    const preferredShift: PreferredShift = pickWeighted(['오전', '오후', '종일(교대)'], [58, 28, 14], rand);
    const phoneMid = String(1000 + Math.floor(rand() * 8999));
    const phoneEnd = String(1000 + Math.floor(rand() * 8999));

    records.push({
      id: `SJ-2026-${String(i + 1).padStart(4, '0')}`,
      name,
      gender,
      age,
      birthYear,
      district: dist.district,
      dong,
      category: subProg.category,
      subProgram: subProg.name,
      agency: subProg.agency,
      householdType,
      incomeTier,
      basicPension,
      channel,
      appliedDate,
      status,
      score: totalScore,
      scoreBreakdown: {
        income: incomeScore,
        household: householdScore,
        capability: capabilityScore,
        history: historyScore,
        bonus: bonusScore,
      },
      preferredShift,
      priorParticipation,
      phone: `010-${phoneMid}-${phoneEnd}`,
      memo:
        status === '서류보완'
          ? '기초연금 수급확인서 또는 주민등록등본 추가 제출 필요'
          : status === '대기'
          ? '적격 심사 완료 · 결원 발생 시 우선 배치 대상'
          : undefined,
    });
  }

  // Sort newest first
  return records.sort((a, b) => b.appliedDate.localeCompare(a.appliedDate));
}

export const INITIAL_SENIOR_DB: ApplicantRecord[] = generateInitialSeniorDb(480);

export function applicantsToCsv(records: ApplicantRecord[]): string {
  const headers = [
    '신청번호',
    '성명',
    '성별',
    '연령',
    '출생연도',
    '자치구',
    '행정동',
    '사업유형',
    '세부사업명',
    '수행기관',
    '가구형태',
    '소득구분',
    '기초연금수급',
    '신청경로',
    '신청일자',
    '심사상태',
    '선발총점',
    '희망근무시간',
    '연락처',
  ];

  const escapeCsv = (val: string | number | boolean) => {
    const str = String(val ?? '');
    if (str.includes(',') || str.includes('"') || str.includes('\n')) {
      return `"${str.replace(/"/g, '""')}"`;
    }
    return str;
  };

  const rows = records.map((r) =>
    [
      r.id,
      r.name,
      r.gender,
      r.age,
      r.birthYear,
      r.district,
      r.dong,
      r.category,
      r.subProgram,
      r.agency,
      r.householdType,
      r.incomeTier,
      r.basicPension ? '수급' : '미수급',
      r.channel,
      r.appliedDate,
      r.status,
      r.score,
      r.preferredShift,
      r.phone,
    ]
      .map(escapeCsv)
      .join(',')
  );

  // UTF-8 BOM for Excel Korean compatibility
  return '\uFEFF' + [headers.join(','), ...rows].join('\n');
}

function parseCsvLine(line: string): string[] {
  const result: string[] = [];
  let current = '';
  let inQuotes = false;
  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (ch === '"') {
      if (inQuotes && line[i + 1] === '"') {
        current += '"';
        i++;
      } else {
        inQuotes = !inQuotes;
      }
    } else if (ch === ',' && !inQuotes) {
      result.push(current.trim());
      current = '';
    } else {
      current += ch;
    }
  }
  result.push(current.trim());
  return result;
}

function normalizeCategory(raw: string): ProgramCategory {
  if (raw.includes('역량') || raw.includes('사회서비스')) return '노인역량활용';
  if (raw.includes('공동체') || raw.includes('시장')) return '공동체사업단';
  if (raw.includes('취업') || raw.includes('인턴')) return '취업지원형';
  return '노인공익활동';
}

function normalizeStatus(raw: string): ApplicationStatus {
  if (raw.includes('확정') || raw.includes('선발완료') || raw === '선발') return '선발확정';
  if (raw.includes('대기')) return '대기';
  if (raw.includes('보완')) return '서류보완';
  if (raw.includes('미선발') || raw.includes('탈락') || raw.includes('불합격')) return '미선발';
  return '심사중';
}

function normalizeHousehold(raw: string): HouseholdType {
  if (raw.includes('독거')) return '독거노인';
  if (raw.includes('부부')) return '부부가구';
  if (raw.includes('자녀') || raw.includes('동거')) return '자녀동거';
  return '기타';
}

function normalizeIncome(raw: string): IncomeTier {
  if (raw.includes('수급') && !raw.includes('연금')) return '기초생활수급';
  if (raw.includes('차상위')) return '차상위계층';
  if (raw.includes('연금')) return '기초연금수급';
  return '일반';
}

function normalizeChannel(raw: string): ApplicationChannel {
  if (raw.includes('온라인') || raw.includes('복지로') || raw.includes('인터넷')) return '온라인(복지로)';
  if (raw.includes('찾아가는') || raw.includes('출장')) return '찾아가는접수';
  return '방문접수';
}

export function parseCsvToApplicants(csvText: string): {
  records: ApplicantRecord[];
  headers: string[];
  errors: string[];
} {
  const cleaned = csvText.replace(/^\uFEFF/, '').trim();
  const lines = cleaned.split(/\r?\n/).filter((l) => l.trim().length > 0);
  if (lines.length < 2) {
    return { records: [], headers: [], errors: ['헤더를 포함해 최소 2줄 이상의 CSV 데이터가 필요합니다.'] };
  }

  const headers = parseCsvLine(lines[0]);
  const findCol = (keywords: string[]) =>
    headers.findIndex((h) => keywords.some((kw) => h.toLowerCase().includes(kw.toLowerCase())));

  const idxId = findCol(['신청번호', 'id', '접수번호']);
  const idxName = findCol(['성명', '이름', 'name']);
  const idxGender = findCol(['성별', 'gender']);
  const idxAge = findCol(['연령', '나이', 'age']);
  const idxBirth = findCol(['출생', '생년', 'birth']);
  const idxDistrict = findCol(['자치구', '시군구', '구', 'district', '지역']);
  const idxDong = findCol(['행정동', '읍면동', '동', 'dong']);
  const idxCategory = findCol(['사업유형', '유형', 'category']);
  const idxSubProg = findCol(['세부사업', '사업명', 'program']);
  const idxAgency = findCol(['수행기관', '기관', 'agency']);
  const idxHousehold = findCol(['가구', '세대', 'household']);
  const idxIncome = findCol(['소득', '취약', 'income']);
  const idxPension = findCol(['기초연금', '연금', 'pension']);
  const idxChannel = findCol(['경로', '접수방법', 'channel']);
  const idxDate = findCol(['신청일', '접수일', '일자', 'date']);
  const idxStatus = findCol(['상태', '결과', 'status']);
  const idxScore = findCol(['점수', '총점', '배점', 'score']);
  const idxShift = findCol(['근무시간', '시간대', 'shift']);
  const idxPhone = findCol(['연락처', '전화', 'phone']);

  const records: ApplicantRecord[] = [];
  const errors: string[] = [];

  for (let rowIdx = 1; rowIdx < lines.length; rowIdx++) {
    const cols = parseCsvLine(lines[rowIdx]);
    if (cols.length < 2) continue;

    const getVal = (idx: number, fallback = '') => (idx >= 0 && idx < cols.length ? cols[idx] : fallback);

    const rawName = getVal(idxName, `신청자${rowIdx}`);
    const parsedAge = Number(getVal(idxAge, '72').replace(/[^0-9]/g, '')) || 72;
    const parsedBirth = Number(getVal(idxBirth, String(2026 - parsedAge)).replace(/[^0-9]/g, '')) || 2026 - parsedAge;
    const rawScore = Number(getVal(idxScore, '76').replace(/[^0-9.]/g, ''));
    const score = Number.isFinite(rawScore) && rawScore > 0 ? Math.min(100, Math.round(rawScore)) : 76;

    const category = normalizeCategory(getVal(idxCategory, '노인공익활동'));
    const district = getVal(idxDistrict, '동남구 원도심') || '동남구 원도심';
    const subProgram = getVal(idxSubProg, SUB_PROGRAMS.find((s) => s.category === category)?.name || '급식·아동안전돌봄이');
    const rawGender = getVal(idxGender, '여');
    const gender: '남' | '여' = rawGender.includes('남') || rawGender.toUpperCase() === 'M' ? '남' : '여';

    const rawDate = getVal(idxDate, '2026-10-15');
    const appliedDate = /^\d{4}-\d{2}-\d{2}$/.test(rawDate) ? rawDate : '2026-10-15';

    const incomeScore = Math.round(score * 0.3);
    const householdScore = Math.round(score * 0.2);
    const capabilityScore = Math.round(score * 0.3);
    const historyScore = Math.round(score * 0.1);
    const bonusScore = Math.max(0, score - (incomeScore + householdScore + capabilityScore + historyScore));

    const incomeTier = normalizeIncome(getVal(idxIncome, '기초연금수급'));
    const rawPension = getVal(idxPension, '수급');
    const basicPension = rawPension.includes('수급') && !rawPension.includes('미수급');

    records.push({
      id: getVal(idxId) || `CSV-2026-${String(rowIdx).padStart(4, '0')}`,
      name: rawName,
      gender,
      age: parsedAge,
      birthYear: parsedBirth,
      district,
      dong: getVal(idxDong, '사직동') || '행정동 미상',
      category,
      subProgram,
      agency: getVal(idxAgency) || '천안시시니어클럽',
      householdType: normalizeHousehold(getVal(idxHousehold, '부부가구')),
      incomeTier,
      basicPension,
      channel: normalizeChannel(getVal(idxChannel, '방문접수')),
      appliedDate,
      status: normalizeStatus(getVal(idxStatus, '심사중')),
      score,
      scoreBreakdown: {
        income: incomeScore,
        household: householdScore,
        capability: capabilityScore,
        history: historyScore,
        bonus: bonusScore,
      },
      preferredShift: (getVal(idxShift, '오전') as PreferredShift) || '오전',
      priorParticipation: false,
      phone: getVal(idxPhone, '010-0000-0000'),
    });
  }

  if (records.length === 0) {
    errors.push('유효한 신청자 레코드를 파싱하지 못했습니다. CSV 형식을 확인해 주세요.');
  }

  return { records, headers, errors };
}
