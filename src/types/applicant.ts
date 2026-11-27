export type ProgramCategory =
  | '노인공익활동'
  | '노인역량활용'
  | '공동체사업단'
  | '취업지원형';

export type ApplicationStatus =
  | '선발확정'
  | '대기'
  | '심사중'
  | '서류보완'
  | '미선발';

export type HouseholdType = '독거노인' | '부부가구' | '자녀동거' | '기타';

export type IncomeTier = '기초생활수급' | '차상위계층' | '기초연금수급' | '일반';

export type ApplicationChannel = '방문접수' | '온라인(복지로)' | '찾아가는접수';

export type PreferredShift = '오전' | '오후' | '종일(교대)';

export type WorkEnvironment = '실내' | '실외' | '실내·외 병행';

export type PhysicalIntensity = '경활동(저강도)' | '보통(중강도)' | '신체활동(고강도)';

export type CareerTag =
  | '행정·사무'
  | '돌봄·복지'
  | '교육·보육'
  | '금융·디지털'
  | '조리·외식'
  | '시설·미화'
  | '운전·물류'
  | '유통·판매';

export interface ScoreBreakdown {
  income: number;      // 소득수준 (최대 30점)
  household: number;   // 세대구성 (최대 20점)
  capability: number;  // 활동역량·건강 (최대 30점)
  history: number;     // 참여경력·지속성 (최대 10점)
  bonus: number;       // 가점 (최대 10점)
}

export interface ApplicantRecord {
  id: string;
  name: string;
  gender: '남' | '여';
  age: number;
  birthYear: number;
  district: string;
  dong: string;
  category: ProgramCategory;
  subProgram: string;
  agency: string;
  householdType: HouseholdType;
  incomeTier: IncomeTier;
  basicPension: boolean;
  channel: ApplicationChannel;
  appliedDate: string; // YYYY-MM-DD
  status: ApplicationStatus;
  score: number;
  scoreBreakdown: ScoreBreakdown;
  preferredShift: PreferredShift;
  priorParticipation: boolean;
  phone: string;
  memo?: string;
}

export interface SubProgramDefinition {
  name: string;
  category: ProgramCategory;
  targetQuota: number;
  monthlyPayLabel: string;
  monthlyPayValue: number; // 만원 단위 정렬/비교용
  monthlyHours: number;
  minAge: number;
  agency: string;
  environment: WorkEnvironment;
  intensity: PhysicalIntensity;
  supportedShifts: PreferredShift[];
  careerTags: CareerTag[];
  requiresBasicPension: boolean;
  description: string;
}

export interface DistrictDefinition {
  district: string;
  dongs: string[];
  targetQuota: number;
  seniorPopulation: number;
  adjacentDistricts: string[];
}

export interface JobSeekerProfile {
  name: string;
  age: number;
  district: string;
  dong: string;
  basicPension: boolean;
  priorParticipation: boolean;
  careerTags: CareerTag[];
  preferredEnvironment: WorkEnvironment | '무관';
  maxIntensity: PhysicalIntensity;
  preferredShift: PreferredShift | '무관';
  preferredCategory: ProgramCategory | '전체';
  excludeIneligible: boolean;
}

export interface JobMatchBreakdown {
  locationScore: number;    // 0 ~ 30
  careerScore: number;      // 0 ~ 25
  environmentScore: number; // 0 ~ 25
  availabilityScore: number;// 0 ~ 20
}

export interface JobMatchResult {
  program: SubProgramDefinition;
  totalScore: number; // 0 ~ 100
  eligible: boolean;
  ineligibleReason?: string;
  breakdown: JobMatchBreakdown;
  reasons: string[];
  cautions: string[];
  dbStats: {
    districtApplied: number;
    districtSelected: number;
    districtQuota: number;
    globalApplied: number;
    globalQuota: number;
    competitionRatio: number;
    fillRate: number;
    remainingEstimated: number;
  };
}

export interface FilterState {
  category: ProgramCategory | '전체';
  district: string;
  status: ApplicationStatus | '전체';
  month: string; // '전체' or 'YYYY-MM'
  channel: ApplicationChannel | '전체';
}

export type ActiveTab =
  | 'overview'
  | 'guide'
  | 'applyInfo'
  | 'matching'
  | 'programs'
  | 'demographics'
  | 'regional'
  | 'database';
