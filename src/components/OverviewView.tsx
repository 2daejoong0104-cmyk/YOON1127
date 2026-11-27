import { ArrowRight, RotateCcw } from 'lucide-react';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { ActiveTab, ApplicantRecord, FilterState } from '../types/applicant';
import {
  computeCategoryStats,
  computeKpiSummary,
  computeStatusStats,
  computeSubProgramStats,
  computeWeeklyTrend,
} from '../utils/analytics';
import { getStatusBarColor, StatusText } from './StatusText';

interface OverviewViewProps {
  records: ApplicantRecord[];
  filters: FilterState;
  onResetFilters: () => void;
  onNavigateTab: (tab: ActiveTab) => void;
  onSelectCategoryFilter: (category: FilterState['category']) => void;
  onSelectStatusFilter: (status: FilterState['status']) => void;
}

export function OverviewView({
  records,
  filters,
  onResetFilters,
  onNavigateTab,
  onSelectCategoryFilter,
  onSelectStatusFilter,
}: OverviewViewProps) {
  if (records.length === 0) {
    return (
      <div className="bg-white border border-slate-200 rounded-lg p-12 text-center">
        <p className="text-base font-semibold text-slate-900">
          선택된 조건에 일치하는 신청 데이터가 없습니다
        </p>
        <p className="mt-1.5 text-sm text-slate-500">
          상단 필터 조건을 조정하거나 전체 DB 보기로 초기화해 주세요.
        </p>
        <button
          onClick={onResetFilters}
          className="mt-5 inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-white bg-blue-700 rounded-md hover:bg-blue-800 transition-colors whitespace-nowrap"
        >
          <RotateCcw className="w-4 h-4" />
          <span>필터 초기화</span>
        </button>
      </div>
    );
  }

  const kpi = computeKpiSummary(records, filters);
  const categoryStats = computeCategoryStats(records);
  const statusStats = computeStatusStats(records);
  const weeklyTrend = computeWeeklyTrend(records);
  const subProgramStats = computeSubProgramStats(records);

  const highestDemandProg = [...subProgramStats].sort(
    (a, b) => b.competitionRatio - a.competitionRatio
  )[0];
  const lowestFillProg = [...subProgramStats]
    .filter((p) => p.targetQuota > 0)
    .sort((a, b) => a.fillRate - b.fillRate)[0];
  const supplementNeededCount = records.filter((r) => r.status === '서류보완').length;

  const peakWeek = [...weeklyTrend].sort((a, b) => b.applied - a.applied)[0];

  return (
    <div className="space-y-6">
      {/* Primary KPI Strip */}
      <section aria-label="핵심 모집 현황 지표" className="bg-white border border-slate-200 rounded-lg">
        <div className="grid grid-cols-2 lg:grid-cols-5 divide-y lg:divide-y-0 lg:divide-x divide-slate-200">
          <div className="p-5">
            <div className="text-xs font-medium text-slate-500">총 신청 건수</div>
            <div className="mt-2 flex items-baseline gap-2">
              <span className="text-2xl font-bold tracking-tight text-slate-900 tabular-nums">
                {kpi.totalApplied.toLocaleString()}
              </span>
              <span className="text-xs text-slate-500 tabular-nums">
                / 정원 {kpi.targetQuota.toLocaleString()}명
              </span>
            </div>
            <div className="mt-1.5 text-xs text-slate-600 tabular-nums">
              평균 경쟁률 <span className="font-semibold text-slate-900">{kpi.competitionRatio.toFixed(2)}:1</span>
            </div>
          </div>

          <div className="p-5">
            <div className="text-xs font-medium text-slate-500">선발확정 · 충원율</div>
            <div className="mt-2 flex items-baseline gap-2">
              <span className="text-2xl font-bold tracking-tight text-emerald-700 tabular-nums">
                {kpi.selectedCount.toLocaleString()}명
              </span>
              <span className="text-xs font-medium text-emerald-700 tabular-nums">
                ({kpi.fillRate.toFixed(1)}%)
              </span>
            </div>
            <div className="mt-1.5 text-xs text-slate-600 tabular-nums">
              신청 대비 선발률 <span className="font-semibold text-slate-900">{kpi.selectionRate.toFixed(1)}%</span>
            </div>
          </div>

          <div className="p-5">
            <div className="text-xs font-medium text-slate-500">대기 · 심사 진행</div>
            <div className="mt-2 flex items-baseline gap-2">
              <span className="text-2xl font-bold tracking-tight text-amber-700 tabular-nums">
                {kpi.waitingCount.toLocaleString()}명
              </span>
              <span className="text-xs text-slate-500 tabular-nums">대기</span>
            </div>
            <div className="mt-1.5 text-xs text-slate-600 tabular-nums">
              심사중·보완 <span className="font-semibold text-slate-900">{kpi.pendingCount.toLocaleString()}건</span>
            </div>
          </div>

          <div className="p-5">
            <div className="text-xs font-medium text-slate-500">선발배점 평균</div>
            <div className="mt-2 flex items-baseline gap-2">
              <span className="text-2xl font-bold tracking-tight text-slate-900 tabular-nums">
                {kpi.avgScore.toFixed(1)}점
              </span>
              <span className="text-xs text-slate-500 tabular-nums">/ 100점</span>
            </div>
            <div className="mt-1.5 text-xs text-slate-600 tabular-nums">
              확정자 평균 <span className="font-semibold text-slate-900">{kpi.avgSelectedScore.toFixed(1)}점</span>
            </div>
          </div>

          <div className="p-5 col-span-2 lg:col-span-1">
            <div className="text-xs font-medium text-slate-500">취약 · 독거 비중</div>
            <div className="mt-2 flex items-baseline gap-2">
              <span className="text-2xl font-bold tracking-tight text-slate-900 tabular-nums">
                {kpi.soloHouseholdRate.toFixed(1)}%
              </span>
              <span className="text-xs text-slate-500">독거노인</span>
            </div>
            <div className="mt-1.5 text-xs text-slate-600 tabular-nums">
              수급·차상위 <span className="font-semibold text-slate-900">{kpi.vulnerableRate.toFixed(1)}%</span> · 평균 {kpi.avgAge.toFixed(1)}세
            </div>
          </div>
        </div>
      </section>

      {/* Main Split: Recharts Weekly Trend + Status Breakdown */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        <section className="lg:col-span-8 bg-white border border-slate-200 rounded-lg p-6 flex flex-col justify-between">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <h2 className="text-base font-semibold text-slate-900">
                01. 주차별 신청 및 선발 추이
              </h2>
              <p className="mt-0.5 text-xs text-slate-500">
                모집 기간 내 주간 단위 접수량과 선발확정 인원 변화 (Recharts 실시간 집계)
              </p>
            </div>
            <div className="flex items-center gap-4 text-xs text-slate-600">
              <span className="inline-flex items-center gap-1.5">
                <span className="w-3 h-0.5 bg-blue-700 inline-block" aria-hidden="true" />
                <span>주간 신청 건수</span>
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="w-3 h-0.5 bg-emerald-600 inline-block" aria-hidden="true" />
                <span>선발확정 인원</span>
              </span>
            </div>
          </div>

          <div className="mt-4 h-60 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart
                data={weeklyTrend}
                margin={{ top: 10, right: 12, left: -16, bottom: 0 }}
              >
                <defs>
                  <linearGradient id="appliedFill" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#1d4ed8" stopOpacity={0.18} />
                    <stop offset="95%" stopColor="#1d4ed8" stopOpacity={0.01} />
                  </linearGradient>
                  <linearGradient id="selectedFill" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#059669" stopOpacity={0.14} />
                    <stop offset="95%" stopColor="#059669" stopOpacity={0.01} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
                <XAxis
                  dataKey="weekLabel"
                  tick={{ fontSize: 11, fill: '#64748b' }}
                  axisLine={{ stroke: '#e2e8f0' }}
                  tickLine={false}
                />
                <YAxis
                  tick={{ fontSize: 11, fill: '#64748b' }}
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
                  formatter={(value, name) => [
                    `${Number(value).toLocaleString()}건`,
                    name === 'applied' ? '주간 신청' : '선발확정',
                  ]}
                />
                <Area
                  type="monotone"
                  dataKey="applied"
                  stroke="#1d4ed8"
                  strokeWidth={2}
                  fill="url(#appliedFill)"
                />
                <Area
                  type="monotone"
                  dataKey="selected"
                  stroke="#059669"
                  strokeWidth={2}
                  fill="url(#selectedFill)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>

          <div className="mt-3 pt-3 border-t border-slate-100 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-600 tabular-nums">
            <span>
              전체 {weeklyTrend.length}주 집계 · 최고 접수 주간{' '}
              <strong className="text-slate-900">
                {peakWeek?.weekLabel} ({peakWeek?.applied}건)
              </strong>
            </span>
            <button
              onClick={() => onNavigateTab('matching')}
              className="inline-flex items-center gap-1 text-blue-700 hover:text-blue-900 font-medium whitespace-nowrap"
            >
              <span>구직자 맞춤 일자리 매칭 실행</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </section>

        {/* Status Distribution Breakdown */}
        <section className="lg:col-span-4 bg-white border border-slate-200 rounded-lg p-6 flex flex-col justify-between">
          <div>
            <h2 className="text-base font-semibold text-slate-900">
              02. 심사상태별 분포
            </h2>
            <p className="mt-0.5 text-xs text-slate-500">
              상태 항목 클릭 시 해당 상태로 대시보드 전체 필터링
            </p>

            <div className="mt-5 h-3 w-full rounded-sm overflow-hidden bg-slate-100 flex">
              {statusStats.map((s) =>
                s.count > 0 ? (
                  <div
                    key={s.status}
                    style={{ width: `${s.ratio}%` }}
                    className={`${getStatusBarColor(s.status)} transition-all duration-300`}
                    title={`${s.status}: ${s.count}건 (${s.ratio.toFixed(1)}%)`}
                  />
                ) : null
              )}
            </div>

            <div className="mt-5 divide-y divide-slate-100">
              {statusStats.map((s) => {
                const isActive = filters.status === s.status;
                return (
                  <button
                    key={s.status}
                    onClick={() =>
                      onSelectStatusFilter(isActive ? '전체' : s.status)
                    }
                    className={`w-full py-2.5 px-2 -mx-2 rounded-md flex items-center justify-between text-left transition-colors ${
                      isActive ? 'bg-blue-50/70' : 'hover:bg-slate-50'
                    }`}
                  >
                    <StatusText status={s.status} />
                    <div className="flex items-center gap-3 tabular-nums">
                      <span className="text-sm font-semibold text-slate-900">
                        {s.count.toLocaleString()}건
                      </span>
                      <span className="text-xs text-slate-500 w-12 text-right">
                        {s.ratio.toFixed(1)}%
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
            <span>서류보완 대상자 우선 안내 필요</span>
            <span className="font-semibold text-slate-900 tabular-nums">
              {supplementNeededCount}명
            </span>
          </div>
        </section>
      </div>

      {/* Bottom Split: Recharts Category Supply-Demand & Operational Findings */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <section className="lg:col-span-7 bg-white border border-slate-200 rounded-lg p-6">
          <div className="flex items-start justify-between gap-4">
            <div>
              <h2 className="text-base font-semibold text-slate-900">
                03. 사업유형(직종군)별 정원 · 신청 · 선발 비교
              </h2>
              <p className="mt-0.5 text-xs text-slate-500">
                4대 사업유형별 모집 정원 대비 실제 신청 선호도 및 확정 인원
              </p>
            </div>
            <button
              onClick={() => onNavigateTab('programs')}
              className="inline-flex items-center gap-1 text-xs font-medium text-blue-700 hover:text-blue-900 whitespace-nowrap shrink-0"
            >
              <span>유형/사업단별 모집현황</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="mt-4 h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={categoryStats}
                margin={{ top: 10, right: 12, left: -12, bottom: 0 }}
                barGap={4}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
                <XAxis
                  dataKey="category"
                  tick={{ fontSize: 12, fill: '#334155', fontWeight: 500 }}
                  axisLine={{ stroke: '#e2e8f0' }}
                  tickLine={false}
                />
                <YAxis
                  tick={{ fontSize: 11, fill: '#64748b' }}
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
                  formatter={(value, name) => [
                    `${Number(value).toLocaleString()}명`,
                    name === 'targetQuota'
                      ? '목표 정원'
                      : name === 'applied'
                      ? '신청 인원'
                      : '선발확정',
                  ]}
                />
                <Bar
                  dataKey="targetQuota"
                  fill="#cbd5e1"
                  radius={[3, 3, 0, 0]}
                  onClick={(barItem) => {
                    const cat = (barItem as { payload?: { category?: FilterState['category'] } })?.payload?.category;
                    if (cat) {
                      onSelectCategoryFilter(
                        filters.category === cat ? '전체' : cat
                      );
                    }
                  }}
                  className="cursor-pointer"
                />
                <Bar
                  dataKey="applied"
                  fill="#1d4ed8"
                  radius={[3, 3, 0, 0]}
                  onClick={(barItem) => {
                    const cat = (barItem as { payload?: { category?: FilterState['category'] } })?.payload?.category;
                    if (cat) {
                      onSelectCategoryFilter(
                        filters.category === cat ? '전체' : cat
                      );
                    }
                  }}
                  className="cursor-pointer"
                />
                <Bar
                  dataKey="selected"
                  fill="#059669"
                  radius={[3, 3, 0, 0]}
                  onClick={(barItem) => {
                    const cat = (barItem as { payload?: { category?: FilterState['category'] } })?.payload?.category;
                    if (cat) {
                      onSelectCategoryFilter(
                        filters.category === cat ? '전체' : cat
                      );
                    }
                  }}
                  className="cursor-pointer"
                />
              </BarChart>
            </ResponsiveContainer>
          </div>

          <div className="mt-3 pt-3 border-t border-slate-100 flex flex-wrap items-center gap-5 text-xs text-slate-500">
            <span className="inline-flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 bg-slate-300 inline-block rounded-xs" aria-hidden="true" />
              <span>목표 정원</span>
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 bg-blue-700 inline-block rounded-xs" aria-hidden="true" />
              <span>신청 인원</span>
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 bg-emerald-600 inline-block rounded-xs" aria-hidden="true" />
              <span>선발확정</span>
            </span>
          </div>
        </section>

        {/* Key Operational Findings */}
        <section className="lg:col-span-5 bg-white border border-slate-200 rounded-lg p-6 flex flex-col justify-between">
          <div>
            <h2 className="text-base font-semibold text-slate-900">
              04. DB 기반 수급 진단 요약
            </h2>
            <p className="mt-0.5 text-xs text-slate-500">
              현재 필터 범위 내 신청 데이터를 자동 집계한 운영 점검 항목
            </p>

            <div className="mt-5 divide-y divide-slate-100">
              <div className="py-3.5 first:pt-0">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-semibold text-rose-700">과밀 경쟁 사업</span>
                  <span className="text-slate-500 tabular-nums">
                    경쟁률 {highestDemandProg?.competitionRatio.toFixed(2)}:1
                  </span>
                </div>
                <p className="mt-1 text-sm font-medium text-slate-900">
                  {highestDemandProg?.name}
                </p>
                <p className="mt-0.5 text-xs text-slate-600 tabular-nums">
                  정원 {highestDemandProg?.targetQuota}명 대비 {highestDemandProg?.applied}명 신청 · 대기자 {highestDemandProg?.waiting}명 적체
                </p>
              </div>

              <div className="py-3.5">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-semibold text-amber-700">저충원 · 추가모집 검토</span>
                  <span className="text-slate-500 tabular-nums">
                    충원율 {lowestFillProg?.fillRate.toFixed(1)}%
                  </span>
                </div>
                <p className="mt-1 text-sm font-medium text-slate-900">
                  {lowestFillProg?.name}
                </p>
                <p className="mt-0.5 text-xs text-slate-600 tabular-nums">
                  정원 {lowestFillProg?.targetQuota}명 중 {lowestFillProg?.selected}명 확정 · 타 사업 대기자 전환 배치 권장
                </p>
              </div>

              <div className="py-3.5 last:pb-0">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-semibold text-blue-700">접수 채널 격차</span>
                  <span className="text-slate-500 tabular-nums">방문접수 비중 점검</span>
                </div>
                <p className="mt-1 text-sm font-medium text-slate-900">
                  고령층(75세 이상) 오프라인 방문접수 집중
                </p>
                <p className="mt-0.5 text-xs text-slate-600 tabular-nums">
                  전체 신청 중 방문·찾아가는 접수 비중{' '}
                  {(
                    (records.filter((r) => r.channel !== '온라인(복지로)').length /
                      records.length) *
                    100
                  ).toFixed(1)}
                  % · 창구 혼잡 분산 필요
                </p>
              </div>
            </div>
          </div>

          <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between">
            <button
              onClick={() => onNavigateTab('demographics')}
              className="text-xs font-medium text-blue-700 hover:text-blue-900 inline-flex items-center gap-1"
            >
              <span>인구·접수경로 교차분석</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
            <button
              onClick={() => onNavigateTab('regional')}
              className="text-xs font-medium text-slate-600 hover:text-slate-900 inline-flex items-center gap-1"
            >
              <span>지역별 신청 현황 지도</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </section>
      </div>
    </div>
  );
}
