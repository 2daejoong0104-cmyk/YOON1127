import { RotateCcw } from 'lucide-react';
import { ApplicantRecord, ApplicationChannel, FilterState } from '../types/applicant';
import {
  CHANNEL_KEYS,
  computeAgeGroupStats,
  computeDistribution,
  HOUSEHOLD_KEYS,
  INCOME_KEYS,
} from '../utils/analytics';

interface DemographicsViewProps {
  records: ApplicantRecord[];
  filters: FilterState;
  onResetFilters: () => void;
  onSelectChannelFilter: (channel: ApplicationChannel | '전체') => void;
}

export function DemographicsView({
  records,
  filters,
  onResetFilters,
  onSelectChannelFilter,
}: DemographicsViewProps) {
  if (records.length === 0) {
    return (
      <div className="bg-white border border-slate-200 rounded-lg p-12 text-center">
        <p className="text-base font-semibold text-slate-900">
          선택된 조건에 일치하는 신청자 데이터가 없습니다
        </p>
        <button
          onClick={onResetFilters}
          className="mt-4 inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-white bg-blue-700 rounded-md hover:bg-blue-800 transition-colors"
        >
          <RotateCcw className="w-4 h-4" />
          <span>필터 초기화</span>
        </button>
      </div>
    );
  }

  const ageGroups = computeAgeGroupStats(records);
  const maxGenderBand = Math.max(...ageGroups.map((g) => Math.max(g.male, g.female)), 1);

  const householdDist = computeDistribution(records, HOUSEHOLD_KEYS, (r) => r.householdType);
  const incomeDist = computeDistribution(records, INCOME_KEYS, (r) => r.incomeTier);
  const channelDist = computeDistribution(records, CHANNEL_KEYS, (r) => r.channel);

  const maleCount = records.filter((r) => r.gender === '남').length;
  const femaleCount = records.filter((r) => r.gender === '여').length;
  const pensionCount = records.filter((r) => r.basicPension).length;

  return (
    <div className="space-y-6">
      {/* Top Split: Age x Gender Pyramid + Household / Income Structure */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        {/* Age x Gender Pyramid */}
        <section className="lg:col-span-7 bg-white border border-slate-200 rounded-lg p-6">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <h2 className="text-base font-semibold text-slate-900">
                01. 연령대별 · 성별 신청자 분포
              </h2>
              <p className="mt-0.5 text-xs text-slate-500">
                남성 {maleCount}명 ({((maleCount / records.length) * 100).toFixed(1)}%) · 여성{' '}
                {femaleCount}명 ({((femaleCount / records.length) * 100).toFixed(1)}%)
              </p>
            </div>
            <div className="flex items-center gap-4 text-xs text-slate-600">
              <span className="inline-flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 bg-blue-700 inline-block rounded-xs" aria-hidden="true" />
                <span>남성</span>
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 bg-teal-600 inline-block rounded-xs" aria-hidden="true" />
                <span>여성</span>
              </span>
            </div>
          </div>

          <div className="mt-6 space-y-4">
            {ageGroups.map((g) => {
              const malePct = (g.male / maxGenderBand) * 100;
              const femalePct = (g.female / maxGenderBand) * 100;
              const selectionPct = g.total > 0 ? (g.selectedCount / g.total) * 100 : 0;

              return (
                <div key={g.label} className="space-y-1.5">
                  <div className="flex items-center justify-between text-xs tabular-nums">
                    <span className="font-semibold text-slate-800">{g.label}</span>
                    <span className="text-slate-500">
                      합계 <strong className="text-slate-900">{g.total}명</strong> · 선발률{' '}
                      <strong className="text-emerald-700">{selectionPct.toFixed(1)}%</strong>
                    </span>
                  </div>
                  <div className="grid grid-cols-11 items-center gap-2">
                    {/* Male bar (right-aligned) */}
                    <div className="col-span-5 flex items-center justify-end gap-2">
                      <span className="text-xs text-slate-600 tabular-nums w-8 text-right">
                        {g.male}
                      </span>
                      <div className="flex-1 h-5 bg-slate-100 rounded-sm overflow-hidden flex justify-end">
                        <div
                          style={{ width: `${malePct}%` }}
                          className="h-full bg-blue-700 transition-all duration-300"
                        />
                      </div>
                    </div>

                    <div className="col-span-1 text-center text-[11px] font-mono text-slate-400">
                      |
                    </div>

                    {/* Female bar (left-aligned) */}
                    <div className="col-span-5 flex items-center gap-2">
                      <div className="flex-1 h-5 bg-slate-100 rounded-sm overflow-hidden">
                        <div
                          style={{ width: `${femalePct}%` }}
                          className="h-full bg-teal-600 transition-all duration-300"
                        />
                      </div>
                      <span className="text-xs text-slate-600 tabular-nums w-8">
                        {g.female}
                      </span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* Household & Income Vulnerability Breakdown */}
        <section className="lg:col-span-5 bg-white border border-slate-200 rounded-lg p-6 flex flex-col justify-between">
          <div className="space-y-6">
            <div>
              <h2 className="text-base font-semibold text-slate-900">
                02. 가구형태 및 소득·취약계층 분포
              </h2>
              <p className="mt-0.5 text-xs text-slate-500">
                기초연금 수급자 {pensionCount}명 ({((pensionCount / records.length) * 100).toFixed(1)}%)
              </p>
            </div>

            <div>
              <h3 className="text-xs font-semibold text-slate-700 mb-3">세대(가구) 구성</h3>
              <div className="space-y-2.5">
                {householdDist.map((h) => (
                  <div key={h.label} className="space-y-1">
                    <div className="flex items-center justify-between text-xs tabular-nums">
                      <span className="text-slate-700 font-medium">{h.label}</span>
                      <span className="text-slate-600">
                        <strong className="text-slate-900">{h.count}명</strong> ({h.ratio.toFixed(1)}%)
                      </span>
                    </div>
                    <div className="h-2 bg-slate-100 rounded-sm overflow-hidden">
                      <div
                        style={{ width: `${h.ratio}%` }}
                        className={`h-full ${
                          h.label === '독거노인' ? 'bg-blue-700' : 'bg-slate-400'
                        }`}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="pt-4 border-t border-slate-100">
              <h3 className="text-xs font-semibold text-slate-700 mb-3">소득 및 수급 구분</h3>
              <div className="space-y-2.5">
                {incomeDist.map((inc) => (
                  <div key={inc.label} className="space-y-1">
                    <div className="flex items-center justify-between text-xs tabular-nums">
                      <span className="text-slate-700 font-medium">{inc.label}</span>
                      <span className="text-slate-600">
                        <strong className="text-slate-900">{inc.count}명</strong> ({inc.ratio.toFixed(1)}%)
                      </span>
                    </div>
                    <div className="h-2 bg-slate-100 rounded-sm overflow-hidden">
                      <div
                        style={{ width: `${inc.ratio}%` }}
                        className={`h-full ${
                          inc.label === '기초생활수급' || inc.label === '차상위계층'
                            ? 'bg-emerald-600'
                            : 'bg-slate-400'
                        }`}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>
      </div>

      {/* Bottom: Channel by Age Cross-Tabulation */}
      <section className="bg-white border border-slate-200 rounded-lg p-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <h2 className="text-base font-semibold text-slate-900">
              03. 연령대별 접수 경로 교차 분석 (디지털 접근성 진단)
            </h2>
            <p className="mt-0.5 text-xs text-slate-500">
              연령 상승에 따른 온라인(복지로) vs 방문·찾아가는 접수 비중 비교 · 경로 버튼을 눌러 전체 필터 적용 가능
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {channelDist.map((c) => {
              const isActive = filters.channel === c.label;
              const dotClass =
                c.label === '방문접수'
                  ? 'bg-slate-700'
                  : c.label === '온라인(복지로)'
                  ? 'bg-blue-700'
                  : 'bg-teal-600';
              return (
                <button
                  key={c.label}
                  onClick={() =>
                    onSelectChannelFilter(isActive ? '전체' : c.label)
                  }
                  className={`inline-flex items-center gap-2 px-3 py-1.5 text-xs font-medium rounded-md border transition-colors whitespace-nowrap ${
                    isActive
                      ? 'bg-blue-50 border-blue-300 text-blue-900'
                      : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
                  }`}
                >
                  <span className={`w-2 h-2 rounded-xs ${dotClass}`} aria-hidden="true" />
                  <span>{c.label}</span>
                  <span className="tabular-nums text-slate-500">{c.ratio.toFixed(1)}%</span>
                </button>
              );
            })}
          </div>
        </div>

        <div className="mt-6 space-y-3.5">
          {ageGroups.map((g) => {
            const visitPct = g.total > 0 ? (g.visitCount / g.total) * 100 : 0;
            const onlinePct = g.total > 0 ? (g.onlineCount / g.total) * 100 : 0;
            const outreachPct = g.total > 0 ? (g.outreachCount / g.total) * 100 : 0;

            return (
              <div
                key={g.label}
                className="grid grid-cols-1 md:grid-cols-12 items-center gap-3"
              >
                <div className="md:col-span-2 text-xs font-semibold text-slate-800 tabular-nums">
                  {g.label} <span className="font-normal text-slate-500">({g.total}명)</span>
                </div>
                <div className="md:col-span-7 h-6 bg-slate-100 rounded-sm overflow-hidden flex">
                  {visitPct > 0 && (
                    <div
                      style={{ width: `${visitPct}%` }}
                      className="h-full bg-slate-700 flex items-center justify-center text-[11px] font-medium text-white tabular-nums"
                      title={`방문접수: ${g.visitCount}명 (${visitPct.toFixed(1)}%)`}
                    >
                      {visitPct >= 14 ? `${visitPct.toFixed(0)}%` : ''}
                    </div>
                  )}
                  {onlinePct > 0 && (
                    <div
                      style={{ width: `${onlinePct}%` }}
                      className="h-full bg-blue-700 flex items-center justify-center text-[11px] font-medium text-white tabular-nums"
                      title={`온라인(복지로): ${g.onlineCount}명 (${onlinePct.toFixed(1)}%)`}
                    >
                      {onlinePct >= 14 ? `${onlinePct.toFixed(0)}%` : ''}
                    </div>
                  )}
                  {outreachPct > 0 && (
                    <div
                      style={{ width: `${outreachPct}%` }}
                      className="h-full bg-teal-600 flex items-center justify-center text-[11px] font-medium text-white tabular-nums"
                      title={`찾아가는접수: ${g.outreachCount}명 (${outreachPct.toFixed(1)}%)`}
                    >
                      {outreachPct >= 14 ? `${outreachPct.toFixed(0)}%` : ''}
                    </div>
                  )}
                </div>
                <div className="md:col-span-3 flex items-center justify-end gap-3 text-xs text-slate-600 tabular-nums">
                  <span>방문 {g.visitCount}</span>
                  <span aria-hidden="true">·</span>
                  <span className="text-blue-700">온라인 {g.onlineCount}</span>
                  <span aria-hidden="true">·</span>
                  <span className="text-teal-700">찾아가는 {g.outreachCount}</span>
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
