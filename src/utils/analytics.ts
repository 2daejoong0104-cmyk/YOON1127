import {
  ApplicantRecord,
  ApplicationChannel,
  ApplicationStatus,
  FilterState,
  HouseholdType,
  IncomeTier,
  ProgramCategory,
} from '../types/applicant';
import {
  APPLICATION_STATUSES,
  DISTRICTS,
  PROGRAM_CATEGORIES,
  SUB_PROGRAMS,
} from '../data/mockSeniorDb';

export function filterApplicants(
  records: ApplicantRecord[],
  filters: FilterState
): ApplicantRecord[] {
  return records.filter((r) => {
    if (filters.category !== '전체' && r.category !== filters.category) return false;
    if (filters.district !== '전체' && r.district !== filters.district) return false;
    if (filters.status !== '전체' && r.status !== filters.status) return false;
    if (filters.month !== '전체' && !r.appliedDate.startsWith(filters.month)) return false;
    if (filters.channel !== '전체' && r.channel !== filters.channel) return false;
    return true;
  });
}

export interface KpiSummary {
  totalApplied: number;
  selectedCount: number;
  waitingCount: number;
  pendingCount: number; // 심사중 + 서류보완
  rejectedCount: number;
  selectionRate: number;
  avgScore: number;
  avgSelectedScore: number;
  avgAge: number;
  soloHouseholdRate: number;
  vulnerableRate: number; // 기초생활수급 + 차상위계층
  targetQuota: number;
  fillRate: number;
  competitionRatio: number;
}

export function computeKpiSummary(
  filtered: ApplicantRecord[],
  filters: FilterState
): KpiSummary {
  const totalApplied = filtered.length;
  const selectedCount = filtered.filter((r) => r.status === '선발확정').length;
  const waitingCount = filtered.filter((r) => r.status === '대기').length;
  const pendingCount = filtered.filter(
    (r) => r.status === '심사중' || r.status === '서류보완'
  ).length;
  const rejectedCount = filtered.filter((r) => r.status === '미선발').length;

  const selectionRate = totalApplied > 0 ? (selectedCount / totalApplied) * 100 : 0;
  const avgScore =
    totalApplied > 0
      ? filtered.reduce((sum, r) => sum + r.score, 0) / totalApplied
      : 0;
  const selectedRecords = filtered.filter((r) => r.status === '선발확정');
  const avgSelectedScore =
    selectedRecords.length > 0
      ? selectedRecords.reduce((sum, r) => sum + r.score, 0) / selectedRecords.length
      : 0;

  const avgAge =
    totalApplied > 0
      ? filtered.reduce((sum, r) => sum + r.age, 0) / totalApplied
      : 0;

  const soloCount = filtered.filter((r) => r.householdType === '독거노인').length;
  const soloHouseholdRate = totalApplied > 0 ? (soloCount / totalApplied) * 100 : 0;

  const vulnerableCount = filtered.filter(
    (r) => r.incomeTier === '기초생활수급' || r.incomeTier === '차상위계층'
  ).length;
  const vulnerableRate = totalApplied > 0 ? (vulnerableCount / totalApplied) * 100 : 0;

  // Target quota adjusts cleanly when filtered by category or district
  let targetQuota = SUB_PROGRAMS.reduce((s, p) => s + p.targetQuota, 0);
  if (filters.category !== '전체') {
    targetQuota = SUB_PROGRAMS.filter((p) => p.category === filters.category).reduce(
      (s, p) => s + p.targetQuota,
      0
    );
  }
  if (filters.district !== '전체') {
    const dist = DISTRICTS.find((d) => d.district === filters.district);
    const totalDistQuota = DISTRICTS.reduce((s, d) => s + d.targetQuota, 0);
    if (dist && totalDistQuota > 0) {
      targetQuota = Math.round((targetQuota * dist.targetQuota) / totalDistQuota);
    }
  }

  const fillRate = targetQuota > 0 ? (selectedCount / targetQuota) * 100 : 0;
  const competitionRatio = targetQuota > 0 ? totalApplied / targetQuota : 0;

  return {
    totalApplied,
    selectedCount,
    waitingCount,
    pendingCount,
    rejectedCount,
    selectionRate,
    avgScore,
    avgSelectedScore,
    avgAge,
    soloHouseholdRate,
    vulnerableRate,
    targetQuota,
    fillRate,
    competitionRatio,
  };
}

export interface CategoryStat {
  category: ProgramCategory;
  targetQuota: number;
  applied: number;
  selected: number;
  waiting: number;
  pending: number;
  rejected: number;
  competitionRatio: number;
  fillRate: number;
  avgScore: number;
}

export function computeCategoryStats(records: ApplicantRecord[]): CategoryStat[] {
  return PROGRAM_CATEGORIES.map((category) => {
    const items = records.filter((r) => r.category === category);
    const targetQuota = SUB_PROGRAMS.filter((p) => p.category === category).reduce(
      (s, p) => s + p.targetQuota,
      0
    );
    const applied = items.length;
    const selected = items.filter((r) => r.status === '선발확정').length;
    const waiting = items.filter((r) => r.status === '대기').length;
    const pending = items.filter((r) => r.status === '심사중' || r.status === '서류보완').length;
    const rejected = items.filter((r) => r.status === '미선발').length;
    const avgScore = applied > 0 ? items.reduce((s, r) => s + r.score, 0) / applied : 0;

    return {
      category,
      targetQuota,
      applied,
      selected,
      waiting,
      pending,
      rejected,
      competitionRatio: targetQuota > 0 ? applied / targetQuota : 0,
      fillRate: targetQuota > 0 ? (selected / targetQuota) * 100 : 0,
      avgScore,
    };
  });
}

export interface SubProgramStat {
  name: string;
  category: ProgramCategory;
  targetQuota: number;
  monthlyPayLabel: string;
  monthlyHours: number;
  applied: number;
  selected: number;
  waiting: number;
  pending: number;
  competitionRatio: number;
  fillRate: number;
  avgScore: number;
}

export function computeSubProgramStats(records: ApplicantRecord[]): SubProgramStat[] {
  return SUB_PROGRAMS.map((prog) => {
    const items = records.filter((r) => r.subProgram === prog.name);
    const applied = items.length;
    const selected = items.filter((r) => r.status === '선발확정').length;
    const waiting = items.filter((r) => r.status === '대기').length;
    const pending = items.filter((r) => r.status === '심사중' || r.status === '서류보완').length;
    const avgScore = applied > 0 ? items.reduce((s, r) => s + r.score, 0) / applied : 0;

    return {
      name: prog.name,
      category: prog.category,
      targetQuota: prog.targetQuota,
      monthlyPayLabel: prog.monthlyPayLabel,
      monthlyHours: prog.monthlyHours,
      applied,
      selected,
      waiting,
      pending,
      competitionRatio: prog.targetQuota > 0 ? applied / prog.targetQuota : 0,
      fillRate: prog.targetQuota > 0 ? (selected / prog.targetQuota) * 100 : 0,
      avgScore,
    };
  });
}

export interface StatusStat {
  status: ApplicationStatus;
  count: number;
  ratio: number;
}

export function computeStatusStats(records: ApplicantRecord[]): StatusStat[] {
  const total = records.length;
  return APPLICATION_STATUSES.map((status) => {
    const count = records.filter((r) => r.status === status).length;
    return {
      status,
      count,
      ratio: total > 0 ? (count / total) * 100 : 0,
    };
  });
}

export interface WeeklyTrendPoint {
  weekLabel: string;
  startDate: string;
  applied: number;
  selected: number;
  cumulativeApplied: number;
}

export function computeWeeklyTrend(records: ApplicantRecord[]): WeeklyTrendPoint[] {
  if (records.length === 0) return [];
  const buckets = new Map<string, { applied: number; selected: number }>();

  for (const r of records) {
    const d = new Date(r.appliedDate + 'T00:00:00Z');
    // Bucket by Monday of that week
    const day = d.getUTCDay();
    const diff = (day === 0 ? -6 : 1) - day;
    const monday = new Date(d);
    monday.setUTCDate(d.getUTCDate() + diff);
    const key = monday.toISOString().slice(0, 10);

    const prev = buckets.get(key) || { applied: 0, selected: 0 };
    prev.applied += 1;
    if (r.status === '선발확정') prev.selected += 1;
    buckets.set(key, prev);
  }

  const sortedKeys = Array.from(buckets.keys()).sort();
  let cum = 0;
  return sortedKeys.map((k) => {
    const val = buckets.get(k)!;
    cum += val.applied;
    const [, m, d] = k.split('-');
    return {
      weekLabel: `${Number(m)}/${Number(d)}주`,
      startDate: k,
      applied: val.applied,
      selected: val.selected,
      cumulativeApplied: cum,
    };
  });
}

export interface AgeGroupStat {
  label: string;
  min: number;
  max: number;
  total: number;
  male: number;
  female: number;
  visitCount: number;
  onlineCount: number;
  outreachCount: number;
  selectedCount: number;
}

export function computeAgeGroupStats(records: ApplicantRecord[]): AgeGroupStat[] {
  const bands = [
    { label: '60~64세', min: 60, max: 64 },
    { label: '65~69세', min: 65, max: 69 },
    { label: '70~74세', min: 70, max: 74 },
    { label: '75~79세', min: 75, max: 79 },
    { label: '80세 이상', min: 80, max: 120 },
  ];

  return bands.map((b) => {
    const items = records.filter((r) => r.age >= b.min && r.age <= b.max);
    return {
      label: b.label,
      min: b.min,
      max: b.max,
      total: items.length,
      male: items.filter((r) => r.gender === '남').length,
      female: items.filter((r) => r.gender === '여').length,
      visitCount: items.filter((r) => r.channel === '방문접수').length,
      onlineCount: items.filter((r) => r.channel === '온라인(복지로)').length,
      outreachCount: items.filter((r) => r.channel === '찾아가는접수').length,
      selectedCount: items.filter((r) => r.status === '선발확정').length,
    };
  });
}

export interface DistrictStat {
  district: string;
  targetQuota: number;
  seniorPopulation: number;
  applied: number;
  selected: number;
  waiting: number;
  supplement: number; // 서류보완
  pending: number;    // 심사중
  soloCount: number;
  fillRate: number;
  competitionRatio: number;
  avgScore: number;
}

export function computeDistrictStats(records: ApplicantRecord[]): DistrictStat[] {
  const knownNames = new Set(DISTRICTS.map((d) => d.district));
  const extraDistricts = Array.from(
    new Set(records.map((r) => r.district).filter((d) => !knownNames.has(d)))
  ).map((d) => ({ district: d, targetQuota: 30, seniorPopulation: 40000 }));

  const allDistricts = [...DISTRICTS, ...extraDistricts];

  return allDistricts
    .map((d) => {
      const items = records.filter((r) => r.district === d.district);
      const applied = items.length;
      const selected = items.filter((r) => r.status === '선발확정').length;
      const waiting = items.filter((r) => r.status === '대기').length;
      const supplement = items.filter((r) => r.status === '서류보완').length;
      const pending = items.filter((r) => r.status === '심사중').length;
      const soloCount = items.filter((r) => r.householdType === '독거노인').length;
      const avgScore = applied > 0 ? items.reduce((s, r) => s + r.score, 0) / applied : 0;

      return {
        district: d.district,
        targetQuota: d.targetQuota,
        seniorPopulation: d.seniorPopulation,
        applied,
        selected,
        waiting,
        supplement,
        pending,
        soloCount,
        fillRate: d.targetQuota > 0 ? (selected / d.targetQuota) * 100 : 0,
        competitionRatio: d.targetQuota > 0 ? applied / d.targetQuota : 0,
        avgScore,
      };
    })
    .filter((s) => s.applied > 0 || knownNames.has(s.district));
}

export function computeDistribution<T extends string>(
  records: ApplicantRecord[],
  keys: T[],
  accessor: (r: ApplicantRecord) => T
): Array<{ label: T; count: number; ratio: number }> {
  const total = records.length;
  return keys.map((k) => {
    const count = records.filter((r) => accessor(r) === k).length;
    return {
      label: k,
      count,
      ratio: total > 0 ? (count / total) * 100 : 0,
    };
  });
}

export const HOUSEHOLD_KEYS: HouseholdType[] = ['독거노인', '부부가구', '자녀동거', '기타'];
export const INCOME_KEYS: IncomeTier[] = ['기초연금수급', '차상위계층', '기초생활수급', '일반'];
export const CHANNEL_KEYS: ApplicationChannel[] = ['방문접수', '온라인(복지로)', '찾아가는접수'];

export interface DistrictCategoryRow {
  district: string;
  노인공익활동: number;
  노인역량활용: number;
  공동체사업단: number;
  취업지원형: number;
  total: number;
}

export function computeDistrictCategoryMatrix(
  records: ApplicantRecord[]
): DistrictCategoryRow[] {
  const districtNames = Array.from(
    new Set([
      ...DISTRICTS.map((d) => d.district),
      ...records.map((r) => r.district),
    ])
  );

  return districtNames
    .map((district) => {
      const items = records.filter((r) => r.district === district);
      return {
        district,
        노인공익활동: items.filter((r) => r.category === '노인공익활동').length,
        노인역량활용: items.filter((r) => r.category === '노인역량활용').length,
        공동체사업단: items.filter((r) => r.category === '공동체사업단').length,
        취업지원형: items.filter((r) => r.category === '취업지원형').length,
        total: items.length,
      };
    })
    .filter((row) => row.total > 0)
    .sort((a, b) => b.total - a.total);
}

