import { useMemo, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Plus,
  RotateCcw,
  SlidersHorizontal,
} from 'lucide-react';
import {
  ApplicantRecord,
  CareerTag,
  JobMatchResult,
  JobSeekerProfile,
  PhysicalIntensity,
  PreferredShift,
  ProgramCategory,
  WorkEnvironment,
} from '../types/applicant';
import {
  CAREER_TAGS,
  DISTRICTS,
  PROGRAM_CATEGORIES,
} from '../data/mockSeniorDb';
import { matchJobsForSeeker } from '../utils/jobMatcher';

interface JobMatchingViewProps {
  records: ApplicantRecord[];
  onQuickRegister: (record: ApplicantRecord) => void;
  nextSequence: number;
}

const DEFAULT_PROFILE: JobSeekerProfile = {
  name: '박순자',
  age: 71,
  district: '동남구 원도심',
  dong: '사직동',
  basicPension: true,
  priorParticipation: false,
  careerTags: ['돌봄·복지', '행정·사무'],
  preferredEnvironment: '실내',
  maxIntensity: '보통(중강도)',
  preferredShift: '오전',
  preferredCategory: '전체',
  excludeIneligible: true,
};

export function JobMatchingView({
  records,
  onQuickRegister,
  nextSequence,
}: JobMatchingViewProps) {
  const [profile, setProfile] = useState<JobSeekerProfile>(DEFAULT_PROFILE);
  const [registeredNames, setRegisteredNames] = useState<string[]>([]);

  const districtDef =
    DISTRICTS.find((d) => d.district === profile.district) || DISTRICTS[0];

  const matchResults = useMemo(
    () => matchJobsForSeeker(profile, records),
    [profile, records]
  );

  const toggleCareerTag = (tag: CareerTag) => {
    setProfile((prev) => ({
      ...prev,
      careerTags: prev.careerTags.includes(tag)
        ? prev.careerTags.filter((t) => t !== tag)
        : [...prev.careerTags, tag],
    }));
  };

  const handleDistrictChange = (newDistrict: string) => {
    const found = DISTRICTS.find((d) => d.district === newDistrict);
    setProfile((prev) => ({
      ...prev,
      district: newDistrict,
      dong: found ? found.dongs[0] : '사직동',
    }));
  };

  const handleQuickApply = (result: JobMatchResult) => {
    const score = Math.min(100, Math.max(60, result.totalScore));
    const newRecord: ApplicantRecord = {
      id: `SJ-2026-${String(nextSequence + registeredNames.length).padStart(4, '0')}`,
      name: profile.name.trim() || '신규구직자',
      gender: '여',
      age: profile.age,
      birthYear: 2026 - profile.age,
      district: profile.district,
      dong: profile.dong,
      category: result.program.category,
      subProgram: result.program.name,
      agency: result.program.agency,
      householdType: '부부가구',
      incomeTier: profile.basicPension ? '기초연금수급' : '일반',
      basicPension: profile.basicPension,
      channel: '방문접수',
      appliedDate: new Date().toISOString().slice(0, 10),
      status: '심사중',
      score,
      scoreBreakdown: {
        income: profile.basicPension ? 24 : 16,
        household: 14,
        capability: Math.round(result.breakdown.careerScore * 1.1),
        history: profile.priorParticipation ? 8 : 5,
        bonus: 4,
      },
      preferredShift:
        profile.preferredShift === '무관'
          ? result.program.supportedShifts[0]
          : profile.preferredShift,
      priorParticipation: profile.priorParticipation,
      phone: '010-5500-1234',
      memo: `맞춤 매칭 적합도 ${result.totalScore}점 기반 접수`,
    };
    onQuickRegister(newRecord);
    setRegisteredNames((prev) => [...prev, result.program.name]);
  };

  const eligibleCount = matchResults.filter((r) => r.eligible).length;

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      {/* Left Input Form Panel */}
      <section className="lg:col-span-4 bg-white border border-slate-200 rounded-lg p-6 space-y-5">
        <div className="flex items-start justify-between gap-2 pb-4 border-b border-slate-100">
          <div>
            <h2 className="text-base font-semibold text-slate-900">
              구직자 조건 입력
            </h2>
            <p className="mt-0.5 text-xs text-slate-500">
              거주지·경력·작업환경을 설정하면 실시간 DB 수급과 매칭됩니다
            </p>
          </div>
          <button
            type="button"
            onClick={() => {
              setProfile(DEFAULT_PROFILE);
              setRegisteredNames([]);
            }}
            className="inline-flex items-center gap-1 text-xs font-medium text-slate-500 hover:text-slate-900 whitespace-nowrap"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>초기화</span>
          </button>
        </div>

        {/* Name & Age */}
        <div className="grid grid-cols-2 gap-3 text-xs">
          <div>
            <label htmlFor="seeker-name" className="block font-medium text-slate-700 mb-1">
              구직자 성명
            </label>
            <input
              id="seeker-name"
              type="text"
              value={profile.name}
              onChange={(e) => setProfile((p) => ({ ...p, name: e.target.value }))}
              className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-md text-slate-900 focus:bg-white focus:border-blue-600 focus:outline-none"
            />
          </div>
          <div>
            <label htmlFor="seeker-age" className="block font-medium text-slate-700 mb-1">
              만 연령 (세)
            </label>
            <input
              id="seeker-age"
              type="number"
              min={55}
              max={95}
              value={profile.age}
              onChange={(e) =>
                setProfile((p) => ({ ...p, age: Math.max(55, Math.min(95, Number(e.target.value) || 65)) }))
              }
              className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-md text-slate-900 tabular-nums focus:bg-white focus:border-blue-600 focus:outline-none"
            />
          </div>
        </div>

        {/* District & Dong */}
        <div className="grid grid-cols-2 gap-3 text-xs">
          <div>
            <label htmlFor="seeker-district" className="block font-medium text-slate-700 mb-1">
              거주 자치구
            </label>
            <select
              id="seeker-district"
              value={profile.district}
              onChange={(e) => handleDistrictChange(e.target.value)}
              className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-md text-slate-900 focus:bg-white focus:border-blue-600 focus:outline-none"
            >
              {DISTRICTS.map((d) => (
                <option key={d.district} value={d.district}>
                  {d.district}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label htmlFor="seeker-dong" className="block font-medium text-slate-700 mb-1">
              거주 행정동
            </label>
            <select
              id="seeker-dong"
              value={profile.dong}
              onChange={(e) => setProfile((p) => ({ ...p, dong: e.target.value }))}
              className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-md text-slate-900 focus:bg-white focus:border-blue-600 focus:outline-none"
            >
              {districtDef.dongs.map((dongName) => (
                <option key={dongName} value={dongName}>
                  {dongName}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Eligibility Checkboxes */}
        <div className="space-y-2 pt-1 text-xs">
          <label className="flex items-center gap-2 cursor-pointer text-slate-700">
            <input
              type="checkbox"
              checked={profile.basicPension}
              onChange={(e) =>
                setProfile((p) => ({ ...p, basicPension: e.target.checked }))
              }
              className="rounded border-slate-300 text-blue-700 focus:ring-blue-600"
            />
            <span>기초연금 수급자 (공익활동사업 신청 자격)</span>
          </label>
          <label className="flex items-center gap-2 cursor-pointer text-slate-700">
            <input
              type="checkbox"
              checked={profile.priorParticipation}
              onChange={(e) =>
                setProfile((p) => ({ ...p, priorParticipation: e.target.checked }))
              }
              className="rounded border-slate-300 text-blue-700 focus:ring-blue-600"
            />
            <span>기존 노인일자리·유사직무 참여 경력 보유</span>
          </label>
        </div>

        {/* Career Tags Multi-Select */}
        <div className="pt-3 border-t border-slate-100">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-medium text-slate-700">
              보유 경력 · 강점 분야 (다중 선택)
            </span>
            <span className="text-[11px] text-slate-500 tabular-nums">
              {profile.careerTags.length}개 선택
            </span>
          </div>
          <div className="grid grid-cols-2 gap-1.5">
            {CAREER_TAGS.map((tag) => {
              const active = profile.careerTags.includes(tag);
              return (
                <button
                  key={tag}
                  type="button"
                  onClick={() => toggleCareerTag(tag)}
                  className={`px-2.5 py-2 text-xs font-medium rounded-md border text-left transition-colors whitespace-nowrap ${
                    active
                      ? 'bg-blue-700 border-blue-700 text-white'
                      : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
                  }`}
                >
                  {tag}
                </button>
              );
            })}
          </div>
        </div>

        {/* Preferred Work Environment */}
        <div className="pt-3 border-t border-slate-100 space-y-3 text-xs">
          <div>
            <span className="block font-medium text-slate-700 mb-1.5">
              선호 작업 환경
            </span>
            <div className="grid grid-cols-2 gap-1.5">
              {(['실내', '실외', '실내·외 병행', '무관'] as Array<WorkEnvironment | '무관'>).map(
                (env) => (
                  <button
                    key={env}
                    type="button"
                    onClick={() =>
                      setProfile((p) => ({ ...p, preferredEnvironment: env }))
                    }
                    className={`px-2.5 py-1.5 font-medium rounded-md border transition-colors whitespace-nowrap ${
                      profile.preferredEnvironment === env
                        ? 'bg-blue-50 border-blue-300 text-blue-900'
                        : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
                    }`}
                  >
                    {env}
                  </button>
                )
              )}
            </div>
          </div>

          <div>
            <span className="block font-medium text-slate-700 mb-1.5">
              희망 활동 강도 상한
            </span>
            <div className="grid grid-cols-3 gap-1.5">
              {(
                ['경활동(저강도)', '보통(중강도)', '신체활동(고강도)'] as PhysicalIntensity[]
              ).map((intensity) => (
                <button
                  key={intensity}
                  type="button"
                  onClick={() => setProfile((p) => ({ ...p, maxIntensity: intensity }))}
                  className={`px-2 py-1.5 font-medium rounded-md border transition-colors whitespace-nowrap text-[11px] ${
                    profile.maxIntensity === intensity
                      ? 'bg-blue-50 border-blue-300 text-blue-900'
                      : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
                  }`}
                >
                  {intensity.split('(')[0]}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label htmlFor="seeker-shift" className="block font-medium text-slate-700 mb-1">
                희망 근무시간대
              </label>
              <select
                id="seeker-shift"
                value={profile.preferredShift}
                onChange={(e) =>
                  setProfile((p) => ({
                    ...p,
                    preferredShift: e.target.value as PreferredShift | '무관',
                  }))
                }
                className="w-full px-2.5 py-2 bg-slate-50 border border-slate-200 rounded-md text-slate-900 focus:bg-white focus:border-blue-600 focus:outline-none"
              >
                <option value="무관">무관</option>
                <option value="오전">오전</option>
                <option value="오후">오후</option>
                <option value="종일(교대)">종일(교대)</option>
              </select>
            </div>

            <div>
              <label htmlFor="seeker-category" className="block font-medium text-slate-700 mb-1">
                사업유형 제한
              </label>
              <select
                id="seeker-category"
                value={profile.preferredCategory}
                onChange={(e) =>
                  setProfile((p) => ({
                    ...p,
                    preferredCategory: e.target.value as ProgramCategory | '전체',
                  }))
                }
                className="w-full px-2.5 py-2 bg-slate-50 border border-slate-200 rounded-md text-slate-900 focus:bg-white focus:border-blue-600 focus:outline-none"
              >
                <option value="전체">전체 유형</option>
                {PROGRAM_CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <label className="flex items-center gap-2 pt-2 cursor-pointer text-slate-700">
            <input
              type="checkbox"
              checked={profile.excludeIneligible}
              onChange={(e) =>
                setProfile((p) => ({ ...p, excludeIneligible: e.target.checked }))
              }
              className="rounded border-slate-300 text-blue-700 focus:ring-blue-600"
            />
            <span>연령·기초연금·신체강도 부적격 일자리 제외</span>
          </label>
        </div>
      </section>

      {/* Right Priority Match Results */}
      <section className="lg:col-span-8 space-y-4">
        {/* Algorithm Header Strip */}
        <div className="bg-white border border-slate-200 rounded-lg p-5 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-start gap-3">
            <SlidersHorizontal className="w-5 h-5 text-blue-700 shrink-0 mt-0.5" />
            <div>
              <h2 className="text-base font-semibold text-slate-900">
                우선순위 적합 일자리 매칭 결과 ({matchResults.length}개 추천)
              </h2>
              <p className="mt-0.5 text-xs text-slate-500 tabular-nums">
                가중치 기준: 거주지 근접성 30점 · 경력 적합도 25점 · 작업환경 일치 25점 · 실시간 DB 선발 여유도 20점
              </p>
            </div>
          </div>
          <div className="text-xs text-slate-600 tabular-nums">
            적격 사업 <strong className="text-blue-700">{eligibleCount}건</strong> · 기준 지역{' '}
            <strong className="text-slate-900">
              {profile.district} {profile.dong}
            </strong>
          </div>
        </div>

        {matchResults.length === 0 ? (
          <div className="bg-white border border-slate-200 rounded-lg p-12 text-center">
            <p className="text-base font-semibold text-slate-900">
              선택한 조건을 모두 충족하는 일자리가 없습니다
            </p>
            <p className="mt-1 text-xs text-slate-500">
              좌측에서 활동 강도 상한을 완화하거나 부적격 제외 옵션을 해제하면 대안 일자리를 확인할 수 있습니다.
            </p>
            <button
              type="button"
              onClick={() => setProfile((p) => ({ ...p, excludeIneligible: false }))}
              className="mt-4 px-4 py-2 text-xs font-medium text-white bg-blue-700 rounded-md hover:bg-blue-800"
            >
              조건 완화하여 전체 후보 보기
            </button>
          </div>
        ) : (
          <div className="bg-white border border-slate-200 rounded-lg divide-y divide-slate-200">
            {matchResults.map((item, idx) => {
              const isRegistered = registeredNames.includes(item.program.name);
              const scoreColor =
                !item.eligible
                  ? 'text-slate-400'
                  : item.totalScore >= 82
                  ? 'text-emerald-700'
                  : item.totalScore >= 68
                  ? 'text-blue-700'
                  : 'text-amber-700';

              return (
                <div key={item.program.name} className="p-6 space-y-4">
                  <div className="flex flex-wrap items-start justify-between gap-4">
                    <div className="space-y-1 min-w-0 flex-1">
                      <div className="flex items-center gap-2.5 text-xs text-slate-500 tabular-nums">
                        <span className="font-mono-tabular font-semibold text-slate-900">
                          {String(idx + 1).padStart(2, '0')}순위
                        </span>
                        <span aria-hidden="true">·</span>
                        <span>{item.program.category}</span>
                        <span aria-hidden="true">·</span>
                        <span>{item.program.monthlyPayLabel}</span>
                        <span aria-hidden="true">·</span>
                        <span>월 {item.program.monthlyHours}시간</span>
                      </div>
                      <h3 className="text-base font-bold text-slate-900">
                        {item.program.name}
                      </h3>
                      <p className="text-xs text-slate-600">
                        {item.program.description} ({item.program.environment} · {item.program.intensity} · {item.program.supportedShifts.join('/')})
                      </p>
                    </div>

                    <div className="text-right shrink-0">
                      <div className={`text-2xl font-bold tabular-nums ${scoreColor}`}>
                        {item.totalScore}점
                      </div>
                      <div className="text-[11px] text-slate-500 tabular-nums">
                        종합 적합도 / 100
                      </div>
                    </div>
                  </div>

                  {/* 4-Factor Score Bars */}
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-1">
                    {[
                      { label: '거주지 근접', val: item.breakdown.locationScore, max: 30 },
                      { label: '경력 적합', val: item.breakdown.careerScore, max: 25 },
                      { label: '작업환경', val: item.breakdown.environmentScore, max: 25 },
                      { label: 'DB 선발여유', val: item.breakdown.availabilityScore, max: 20 },
                    ].map((b) => (
                      <div key={b.label} className="space-y-1">
                        <div className="flex items-center justify-between text-[11px] tabular-nums">
                          <span className="text-slate-500">{b.label}</span>
                          <span className="font-semibold text-slate-800">
                            {b.val}/{b.max}
                          </span>
                        </div>
                        <div className="h-1.5 bg-slate-100 rounded-sm overflow-hidden">
                          <div
                            style={{ width: `${(b.val / b.max) * 100}%` }}
                            className="h-full bg-blue-700"
                          />
                        </div>
                      </div>
                    ))}
                  </div>

                  {/* Reasons, Cautions & Action */}
                  <div className="flex flex-wrap items-center justify-between gap-4 pt-2 border-t border-slate-100 text-xs">
                    <div className="space-y-1 flex-1 min-w-[260px]">
                      {!item.eligible && item.ineligibleReason && (
                        <div className="flex items-center gap-1.5 text-rose-700 font-medium">
                          <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
                          <span>자격 미충족: {item.ineligibleReason}</span>
                        </div>
                      )}
                      {item.reasons.length > 0 && (
                        <div className="flex items-start gap-1.5 text-emerald-700">
                          <CheckCircle2 className="w-3.5 h-3.5 shrink-0 mt-0.5" />
                          <span>{item.reasons.join(' · ')}</span>
                        </div>
                      )}
                      {item.cautions.length > 0 && (
                        <div className="text-amber-700">
                          유의: {item.cautions.join(' · ')}
                        </div>
                      )}
                      <div className="text-slate-500 tabular-nums">
                        {profile.district} 현황: 신청 {item.dbStats.districtApplied}건 / 확정{' '}
                        {item.dbStats.districtSelected}명 (추정정원 {item.dbStats.districtQuota}명 · 전체 경쟁률{' '}
                        {item.dbStats.competitionRatio.toFixed(2)}:1)
                      </div>
                    </div>

                    <button
                      type="button"
                      disabled={!item.eligible || isRegistered}
                      onClick={() => handleQuickApply(item)}
                      className={`inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                        isRegistered
                          ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                          : item.eligible
                          ? 'bg-blue-700 text-white hover:bg-blue-800'
                          : 'bg-slate-100 text-slate-400 cursor-not-allowed'
                      }`}
                    >
                      {isRegistered ? (
                        <>
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          <span>신청 DB 등록 완료</span>
                        </>
                      ) : (
                        <>
                          <Plus className="w-3.5 h-3.5" />
                          <span>이 일자리로 신청 등록</span>
                        </>
                      )}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
