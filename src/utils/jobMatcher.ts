import {
  ApplicantRecord,
  JobMatchResult,
  JobSeekerProfile,
  PhysicalIntensity,
  SubProgramDefinition,
} from '../types/applicant';
import { DISTRICTS, SUB_PROGRAMS } from '../data/mockSeniorDb';

const INTENSITY_LEVEL: Record<PhysicalIntensity, number> = {
  '경활동(저강도)': 1,
  '보통(중강도)': 2,
  '신체활동(고강도)': 3,
};

/**
 * 구직자의 거주지, 연령·자격, 보유 경력, 선호 작업환경 및 실시간 신청 DB 수급 상태를
 * 결합하여 적합한 노인일자리 사업을 필터링하고 100점 기준 우선순위로 정렬한다.
 *
 * 가중치 배분 (총 100점):
 *  - 거주지 근접성 및 자치구 배정 여유도: 30점
 *  - 경력·역량 태그 일치 및 참여 이력 보정: 25점
 *  - 선호 작업환경(실내/외, 활동강도, 근무시간): 25점
 *  - 실시간 DB 기반 선발 가능성(경쟁률·충원율): 20점
 */
export function matchJobsForSeeker(
  seeker: JobSeekerProfile,
  records: ApplicantRecord[],
  programs: SubProgramDefinition[] = SUB_PROGRAMS
): JobMatchResult[] {
  const totalQuotaAllDistricts = DISTRICTS.reduce((sum, d) => sum + d.targetQuota, 0);
  const seekerDistrictObj = DISTRICTS.find((d) => d.district === seeker.district);
  const districtRatio = seekerDistrictObj
    ? seekerDistrictObj.targetQuota / Math.max(1, totalQuotaAllDistricts)
    : 1 / Math.max(1, DISTRICTS.length);

  const results: JobMatchResult[] = programs
    .filter(
      (prog) =>
        seeker.preferredCategory === '전체' || prog.category === seeker.preferredCategory
    )
    .map((program) => {
      const reasons: string[] = [];
      const cautions: string[] = [];

      // 1. 사전 자격 요건(Hard Filtering) 검증
      let eligible = true;
      let ineligibleReason: string | undefined;

      if (seeker.age < program.minAge) {
        eligible = false;
        ineligibleReason = `최소 참여 연령(만 ${program.minAge}세 이상) 미충족`;
      } else if (program.requiresBasicPension && !seeker.basicPension) {
        eligible = false;
        ineligibleReason = '노인공익활동사업은 기초연금 수급자 우선 선발 대상';
      } else if (
        INTENSITY_LEVEL[program.intensity] > INTENSITY_LEVEL[seeker.maxIntensity]
      ) {
        cautions.push(
          `활동강도(${program.intensity})가 희망 수준(${seeker.maxIntensity})을 초과함`
        );
      }

      // 2. 실시간 DB 기반 지역/전체 수급 현황 계산
      const programRecords = records.filter((r) => r.subProgram === program.name);
      const districtProgramRecords = programRecords.filter(
        (r) => r.district === seeker.district
      );

      const globalApplied = programRecords.length;
      const globalSelected = programRecords.filter((r) => r.status === '선발확정').length;
      const globalQuota = program.targetQuota;

      const districtQuota = Math.max(2, Math.round(program.targetQuota * districtRatio));
      const districtApplied = districtProgramRecords.length;
      const districtSelected = districtProgramRecords.filter(
        (r) => r.status === '선발확정'
      ).length;

      const competitionRatio = globalQuota > 0 ? globalApplied / globalQuota : 0;
      const fillRate = globalQuota > 0 ? (globalSelected / globalQuota) * 100 : 0;
      const remainingEstimated = Math.max(0, districtQuota - districtSelected);

      // 3. 가중치 점수 계산
      // (A) 거주지 근접성 (최대 30점)
      let locationScore = 16;
      const districtFillRatio = districtQuota > 0 ? districtSelected / districtQuota : 1;
      if (districtApplied > 0 || seekerDistrictObj) {
        if (districtFillRatio < 0.85) {
          locationScore = 30;
          reasons.push(`${seeker.district} 관내 잔여 정원 확보(선발 여유)`);
        } else if (districtFillRatio < 1.0) {
          locationScore = 25;
          reasons.push(`${seeker.district} 관내 동일 생활권 운영`);
        } else {
          locationScore = 20;
          cautions.push(`${seeker.district} 관내 정원 충원 완료(대기·인접구 연계 가능)`);
        }
      }

      // (B) 경력·역량 적합도 (최대 25점)
      let careerScore = 0;
      if (seeker.careerTags.length === 0) {
        careerScore = 14; // 경력 무관 기본 점수
      } else {
        const matchedTags = program.careerTags.filter((t) =>
          seeker.careerTags.includes(t)
        );
        if (matchedTags.length > 0) {
          const matchRatio = matchedTags.length / program.careerTags.length;
          careerScore = Math.round(14 + matchRatio * 9);
          reasons.push(`보유 경력 일치 (${matchedTags.join(' · ')})`);
        } else {
          careerScore = 6;
        }
      }
      if (seeker.priorParticipation && program.category === '노인역량활용') {
        careerScore = Math.min(25, careerScore + 2);
        reasons.push('기존 참여 경력자 역량활용 가점 반영');
      } else if (!seeker.priorParticipation && program.category === '노인공익활동') {
        careerScore = Math.min(25, careerScore + 2);
      }

      // (C) 작업 환경·근무시간 일치도 (최대 25점)
      let environmentScore = 0;

      // 실내/실외 (10점)
      if (seeker.preferredEnvironment === '무관') {
        environmentScore += 9;
      } else if (seeker.preferredEnvironment === program.environment) {
        environmentScore += 10;
        reasons.push(`희망 작업환경(${program.environment}) 완전 일치`);
      } else if (program.environment === '실내·외 병행') {
        environmentScore += 6;
      } else {
        environmentScore += 2;
        cautions.push(`작업환경 차이 (희망: ${seeker.preferredEnvironment}, 실제: ${program.environment})`);
      }

      // 활동강도 (8점)
      const intensityDiff =
        INTENSITY_LEVEL[program.intensity] - INTENSITY_LEVEL[seeker.maxIntensity];
      if (intensityDiff <= 0) {
        environmentScore += intensityDiff === 0 ? 8 : 7;
      } else if (intensityDiff === 1) {
        environmentScore += 3;
      } else {
        environmentScore += 0;
      }

      // 희망 근무시간대 (7점)
      if (seeker.preferredShift === '무관') {
        environmentScore += 6;
      } else if (program.supportedShifts.includes(seeker.preferredShift)) {
        environmentScore += 7;
        reasons.push(`희망 근무시간(${seeker.preferredShift}) 지원`);
      } else {
        environmentScore += 2;
        cautions.push(`희망 시간대(${seeker.preferredShift}) 미지원`);
      }

      // (D) 실시간 DB 기반 선발 가능성 (최대 20점)
      // 경쟁률이 낮고 충원율이 낮을수록(잔여석이 많을수록) 높은 점수
      const competitionPenalty = Math.max(0, Math.min(12, (competitionRatio - 0.6) * 10));
      const fillPenalty = Math.max(0, Math.min(8, (fillRate / 100) * 8));
      const availabilityScore = Math.max(
        2,
        Math.round(20 - competitionPenalty * 0.65 - fillPenalty * 0.85)
      );

      if (competitionRatio <= 1.0 && fillRate < 85) {
        reasons.push(`실시간 DB 경쟁률 ${competitionRatio.toFixed(2)}:1 (선발 유리)`);
      } else if (competitionRatio >= 1.3) {
        cautions.push(`실시간 DB 경쟁률 ${competitionRatio.toFixed(2)}:1 (경쟁 과밀)`);
      }

      const rawTotal =
        locationScore + careerScore + environmentScore + availabilityScore;
      const totalScore = eligible
        ? Math.min(100, Math.max(0, rawTotal))
        : Math.min(49, Math.max(0, Math.round(rawTotal * 0.5)));

      return {
        program,
        totalScore,
        eligible,
        ineligibleReason,
        breakdown: {
          locationScore,
          careerScore,
          environmentScore,
          availabilityScore,
        },
        reasons,
        cautions,
        dbStats: {
          districtApplied,
          districtSelected,
          districtQuota,
          globalApplied,
          globalQuota,
          competitionRatio,
          fillRate,
          remainingEstimated,
        },
      };
    });

  const filtered = seeker.excludeIneligible
    ? results.filter(
        (r) =>
          r.eligible &&
          INTENSITY_LEVEL[r.program.intensity] <= INTENSITY_LEVEL[seeker.maxIntensity]
      )
    : results;

  return filtered.sort((a, b) => {
    if (a.eligible !== b.eligible) return a.eligible ? -1 : 1;
    return b.totalScore - a.totalScore;
  });
}
