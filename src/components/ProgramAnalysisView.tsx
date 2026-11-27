import { useState } from 'react';
import { RotateCcw } from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { ApplicantRecord, FilterState, ProgramCategory } from '../types/applicant';
import { computeCategoryStats, computeSubProgramStats } from '../utils/analytics';

interface ProgramAnalysisViewProps {
  records: ApplicantRecord[];
  filters: FilterState;
  onResetFilters: () => void;
  onSelectCategoryFilter: (cat: ProgramCategory | '전체') => void;
}

export function ProgramAnalysisView({
  records,
  filters,
  onResetFilters,
  onSelectCategoryFilter,
}: ProgramAnalysisViewProps) {
  const [sortBy, setSortBy] = useState<'competition' | 'fillRate' | 'applied' | 'avgScore'>('competition');

  if (records.length === 0) {
    return (
      <div className="bg-white border border-slate-200 rounded-lg p-12 text-center">
        <p className="text-base font-semibold text-slate-900">
          선택된 조건에 해당하는 사업 데이터가 없습니다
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

  const categoryStats = computeCategoryStats(records);
  const subProgramStats = computeSubProgramStats(records).sort((a, b) => {
    if (sortBy === 'competition') return b.competitionRatio - a.competitionRatio;
    if (sortBy === 'fillRate') return a.fillRate - b.fillRate;
    if (sortBy === 'applied') return b.applied - a.applied;
    return b.avgScore - a.avgScore;
  });

  const preferenceChartData = [...subProgramStats]
    .sort((a, b) => b.applied - a.applied)
    .map((p) => ({
      shortName: p.name.length > 14 ? `${p.name.slice(0, 14)}…` : p.name,
      fullName: p.name,
      applied: p.applied,
      targetQuota: p.targetQuota,
      selected: p.selected,
    }));

  return (
    <div className="space-y-6">
      {/* 4 Category Summary Row */}
      <section className="bg-white border border-slate-200 rounded-lg">
        <div className="px-6 py-4 border-b border-slate-200 flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-base font-semibold text-slate-900">
              01. 4대 사업유형별 모집·선발 성과 비교
            </h2>
            <p className="mt-0.5 text-xs text-slate-500">
              유형 카드를 클릭하면 하단 세부사업 및 대시보드 전체가 해당 유형으로 필터링됩니다
            </p>
          </div>
          {filters.category !== '전체' && (
            <button
              onClick={() => onSelectCategoryFilter('전체')}
              className="text-xs font-medium text-blue-700 hover:text-blue-900"
            >
              전체 사업유형 보기
            </button>
          )}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 divide-y sm:divide-y-0 sm:divide-x divide-slate-200">
          {categoryStats.map((c) => {
            const isSelected = filters.category === c.category;
            return (
              <button
                key={c.category}
                onClick={() =>
                  onSelectCategoryFilter(isSelected ? '전체' : c.category)
                }
                className={`p-5 text-left transition-colors ${
                  isSelected ? 'bg-blue-50/70' : 'hover:bg-slate-50'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="text-sm font-semibold text-slate-900">
                    {c.category}
                  </span>
                  <span className="text-xs font-semibold text-blue-700 tabular-nums">
                    {c.competitionRatio.toFixed(2)}:1
                  </span>
                </div>

                <div className="mt-3 flex items-baseline gap-2 tabular-nums">
                  <span className="text-2xl font-bold text-slate-900">
                    {c.applied}명
                  </span>
                  <span className="text-xs text-slate-500">
                    / 정원 {c.targetQuota}명
                  </span>
                </div>

                <div className="mt-3 h-2 w-full bg-slate-100 rounded-sm overflow-hidden">
                  <div
                    style={{ width: `${Math.min(100, c.fillRate)}%` }}
                    className="h-full bg-emerald-600 transition-all duration-300"
                  />
                </div>

                <div className="mt-2.5 flex items-center justify-between text-xs text-slate-600 tabular-nums">
                  <span>
                    선발 <strong className="text-emerald-700">{c.selected}명</strong> ({c.fillRate.toFixed(1)}%)
                  </span>
                  <span>대기 {c.waiting}명</span>
                </div>
                <div className="mt-1 text-xs text-slate-500 tabular-nums">
                  평균 배점 {c.avgScore.toFixed(1)}점
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* Horizontal BarChart: Sub-Program Job Preference */}
      <section className="bg-white border border-slate-200 rounded-lg p-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <h2 className="text-base font-semibold text-slate-900">
              02. 사업단별 모집 정원 대비 신청 현황
            </h2>
            <p className="mt-0.5 text-xs text-slate-500">
              구직자의 사업단별 지원 집중도 및 모집 정원 초과/미달 현황
            </p>
          </div>
          <div className="flex items-center gap-4 text-xs text-slate-500">
            <span className="inline-flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 bg-blue-700 inline-block rounded-xs" />
              <span>신청 인원</span>
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 bg-slate-300 inline-block rounded-xs" />
              <span>목표 정원</span>
            </span>
          </div>
        </div>

        <div className="mt-4 h-80 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              data={preferenceChartData}
              layout="vertical"
              margin={{ top: 4, right: 20, left: 20, bottom: 4 }}
            >
              <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" horizontal={false} />
              <XAxis
                type="number"
                tick={{ fontSize: 11, fill: '#64748b' }}
                axisLine={{ stroke: '#e2e8f0' }}
                tickLine={false}
              />
              <YAxis
                type="category"
                dataKey="shortName"
                width={150}
                tick={{ fontSize: 11, fill: '#334155' }}
                axisLine={false}
                tickLine={false}
              />
              <Tooltip
                contentStyle={{
                  backgroundColor: '#ffffff',
                  borderColor: '#e2e8f0',
                  borderRadius: '6px',
                  fontSize: '12px',
                }}
                labelFormatter={(_, payload) =>
                  payload?.[0]?.payload?.fullName || ''
                }
                formatter={(value, name) => [
                  `${Number(value).toLocaleString()}명`,
                  name === 'applied' ? '신청 인원' : '목표 정원',
                ]}
              />
              <Bar dataKey="applied" fill="#1d4ed8" radius={[0, 3, 3, 0]} barSize={10} />
              <Bar dataKey="targetQuota" fill="#cbd5e1" radius={[0, 3, 3, 0]} barSize={10} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </section>

      {/* Sub-program Detail Table */}
      <section className="bg-white border border-slate-200 rounded-lg overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-200 flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2 className="text-base font-semibold text-slate-900">
              03. 사업단별 경쟁률 및 정원 충원 현황 ({subProgramStats.length}개 사업단)
            </h2>
            <p className="mt-0.5 text-xs text-slate-500">
              각 사업단별 급여·근무시간·정원 대비 신청 및 대기 적체 정도 비교
            </p>
          </div>

          <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-md">
            {(
              [
                { id: 'competition', label: '경쟁률 높은순' },
                { id: 'fillRate', label: '충원율 낮은순' },
                { id: 'applied', label: '신청인원순' },
                { id: 'avgScore', label: '평균배점순' },
              ] as const
            ).map((opt) => (
              <button
                key={opt.id}
                onClick={() => setSortBy(opt.id)}
                className={`px-2.5 py-1 text-xs font-medium rounded-sm transition-colors whitespace-nowrap ${
                  sortBy === opt.id
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50/70 text-xs font-medium text-slate-500">
                <th className="py-3 pl-6 pr-3 whitespace-nowrap">세부 사업명</th>
                <th className="py-3 px-3 whitespace-nowrap">유형</th>
                <th className="py-3 px-3 whitespace-nowrap">월 보수 · 시간</th>
                <th className="py-3 px-3 text-right whitespace-nowrap">목표 정원</th>
                <th className="py-3 px-3 text-right whitespace-nowrap">신청 인원</th>
                <th className="py-3 px-3 text-right whitespace-nowrap">선발확정</th>
                <th className="py-3 px-3 text-right whitespace-nowrap">대기·심사</th>
                <th className="py-3 px-3 text-right whitespace-nowrap">경쟁률</th>
                <th className="py-3 pl-3 pr-6 w-40 whitespace-nowrap">충원율</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-sm">
              {subProgramStats.map((p) => {
                const isOverheated = p.competitionRatio >= 1.25;
                const isUnderfilled = p.fillRate < 65 && p.targetQuota > 0;
                return (
                  <tr key={p.name} className="hover:bg-slate-50/80 transition-colors">
                    <td className="py-3 pl-6 pr-3 font-medium text-slate-900">
                      {p.name}
                    </td>
                    <td className="py-3 px-3 text-xs text-slate-600 whitespace-nowrap">
                      {p.category}
                    </td>
                    <td className="py-3 px-3 text-xs text-slate-600 tabular-nums whitespace-nowrap">
                      {p.monthlyPayLabel} · 월 {p.monthlyHours}시간
                    </td>
                    <td className="py-3 px-3 text-right text-slate-600 tabular-nums">
                      {p.targetQuota}명
                    </td>
                    <td className="py-3 px-3 text-right font-semibold text-slate-900 tabular-nums">
                      {p.applied}명
                    </td>
                    <td className="py-3 px-3 text-right font-semibold text-emerald-700 tabular-nums">
                      {p.selected}명
                    </td>
                    <td className="py-3 px-3 text-right text-slate-600 tabular-nums">
                      {p.waiting + p.pending}명
                    </td>
                    <td
                      className={`py-3 px-3 text-right font-semibold tabular-nums ${
                        isOverheated ? 'text-rose-700' : 'text-slate-900'
                      }`}
                    >
                      {p.competitionRatio.toFixed(2)}:1
                    </td>
                    <td className="py-3 pl-3 pr-6">
                      <div className="flex items-center gap-2.5 tabular-nums">
                        <div className="flex-1 h-2 bg-slate-100 rounded-sm overflow-hidden">
                          <div
                            style={{ width: `${Math.min(100, p.fillRate)}%` }}
                            className={`h-full ${
                              isUnderfilled ? 'bg-amber-500' : 'bg-blue-700'
                            }`}
                          />
                        </div>
                        <span
                          className={`text-xs font-semibold w-11 text-right ${
                            isUnderfilled ? 'text-amber-700' : 'text-slate-700'
                          }`}
                        >
                          {p.fillRate.toFixed(0)}%
                        </span>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
