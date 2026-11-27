import { useEffect, useMemo, useState } from 'react';
import {
  BookOpen,
  Briefcase,
  ClipboardList,
  Compass,
  Database,
  Download,
  ExternalLink,
  LayoutDashboard,
  MapPin,
  Menu,
  RotateCcw,
  Upload,
  Users,
  X,
} from 'lucide-react';
import {
  ActiveTab,
  ApplicantRecord,
  ApplicationChannel,
  ApplicationStatus,
  FilterState,
  ProgramCategory,
} from './types/applicant';
import {
  APPLICATION_STATUSES,
  INITIAL_SENIOR_DB,
  PROGRAM_CATEGORIES,
  applicantsToCsv,
} from './data/mockSeniorDb';
import { filterApplicants } from './utils/analytics';
import { OverviewView } from './components/OverviewView';
import { ProgramAnalysisView } from './components/ProgramAnalysisView';
import { DemographicsView } from './components/DemographicsView';
import { RegionalView } from './components/RegionalView';
import { DatabaseTableView } from './components/DatabaseTableView';
import { JobMatchingView } from './components/JobMatchingView';
import { ProgramGuideView } from './components/ProgramGuideView';
import { ApplicationInfoView } from './components/ApplicationInfoView';
import { ApplicantDetailDrawer } from './components/ApplicantDetailDrawer';
import { CsvImportModal } from './components/CsvImportModal';
import { AddApplicantModal } from './components/AddApplicantModal';

const STORAGE_KEY = 'cheonan_senior_job_db_v2';

const DEFAULT_FILTERS: FilterState = {
  category: '전체',
  district: '전체',
  status: '전체',
  month: '전체',
  channel: '전체',
};

const NAV_ITEMS: Array<{
  id: ActiveTab;
  label: string;
  icon: typeof LayoutDashboard;
}> = [
  { id: 'overview', label: '종합 분석 현황', icon: LayoutDashboard },
  { id: 'guide', label: '사업안내', icon: BookOpen },
  { id: 'applyInfo', label: '신청안내 · 기관정보', icon: ClipboardList },
  { id: 'matching', label: '맞춤 일자리 매칭', icon: Compass },
  { id: 'programs', label: '유형/사업단별 모집현황', icon: Briefcase },
  { id: 'demographics', label: '인구 · 취약계층', icon: Users },
  { id: 'regional', label: '지역별 신청 현황', icon: MapPin },
  { id: 'database', label: '신청자 DB 원장', icon: Database },
];

export default function App() {
  const [records, setRecords] = useState<ApplicantRecord[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch {
      // Ignore storage error and fall back to initial dataset
    }
    return INITIAL_SENIOR_DB;
  });

  const [isCustomDb, setIsCustomDb] = useState<boolean>(() => {
    try {
      return Boolean(localStorage.getItem(STORAGE_KEY));
    } catch {
      return false;
    }
  });

  const [activeTab, setActiveTab] = useState<ActiveTab>('overview');
  const [filters, setFilters] = useState<FilterState>(DEFAULT_FILTERS);
  const [selectedApplicant, setSelectedApplicant] = useState<ApplicantRecord | null>(null);
  const [isImportOpen, setIsImportOpen] = useState(false);
  const [isAddOpen, setIsAddOpen] = useState(false);
  const [isMobileSidebarOpen, setIsMobileSidebarOpen] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  useEffect(() => {
    if (!toastMessage) return;
    const t = setTimeout(() => setToastMessage(null), 3200);
    return () => clearTimeout(t);
  }, [toastMessage]);

  const persistRecords = (next: ApplicantRecord[]) => {
    setRecords(next);
    setIsCustomDb(true);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    } catch {
      // Ignore quota errors
    }
  };

  const availableDistricts = useMemo(
    () => Array.from(new Set(records.map((r) => r.district))).sort((a, b) => a.localeCompare(b, 'ko')),
    [records]
  );

  const availableMonths = useMemo(
    () => Array.from(new Set(records.map((r) => r.appliedDate.slice(0, 7)))).sort().reverse(),
    [records]
  );

  const filteredRecords = useMemo(
    () => filterApplicants(records, filters),
    [records, filters]
  );

  const hasActiveFilters =
    filters.category !== '전체' ||
    filters.district !== '전체' ||
    filters.status !== '전체' ||
    filters.month !== '전체' ||
    filters.channel !== '전체';

  const handleResetFilters = () => setFilters(DEFAULT_FILTERS);

  const handleExportCsv = () => {
    const csv = applicantsToCsv(filteredRecords);
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `노인일자리신청DB_분석현황_${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    setToastMessage(`현재 조회된 ${filteredRecords.length.toLocaleString()}건을 CSV로 내보냈습니다.`);
  };

  const handleUpdateApplicant = (id: string, status: ApplicationStatus, memo: string) => {
    const next = records.map((r) =>
      r.id === id ? { ...r, status, memo: memo.trim() || undefined } : r
    );
    persistRecords(next);
    setToastMessage(`신청번호 ${id}의 심사상태를 '${status}'(으)로 반영했습니다.`);
  };

  const handleAddApplicant = (record: ApplicantRecord) => {
    const next = [record, ...records];
    persistRecords(next);
    setToastMessage(`${record.name} 님(${record.id})이 신청 DB에 등록되었습니다.`);
  };

  const handleImportRecords = (imported: ApplicantRecord[], mode: 'replace' | 'append') => {
    const next = mode === 'replace' ? imported : [...imported, ...records];
    persistRecords(next);
    setFilters(DEFAULT_FILTERS);
    setToastMessage(
      mode === 'replace'
        ? `신규 DB ${imported.length.toLocaleString()}건으로 교체 반영했습니다.`
        : `기존 DB에 ${imported.length.toLocaleString()}건을 병합했습니다.`
    );
  };

  const handleRestoreInitialDb = () => {
    setRecords(INITIAL_SENIOR_DB);
    setIsCustomDb(false);
    setFilters(DEFAULT_FILTERS);
    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch {
      // Ignore
    }
    setToastMessage(`기본 노인일자리 신청 DB(${INITIAL_SENIOR_DB.length}건)로 복원했습니다.`);
  };

  const currentNavLabel = NAV_ITEMS.find((n) => n.id === activeTab)?.label || '종합 분석 현황';

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex">
      {/* Mobile Sidebar Backdrop */}
      {isMobileSidebarOpen && (
        <div
          className="fixed inset-0 z-40 bg-slate-900/35 lg:hidden"
          onClick={() => setIsMobileSidebarOpen(false)}
          aria-hidden="true"
        />
      )}

      {/* Left Sidebar (240px) */}
      <aside
        className={`fixed inset-y-0 left-0 z-40 w-60 bg-white border-r border-slate-200 flex flex-col justify-between transition-transform duration-200 lg:static lg:translate-x-0 ${
          isMobileSidebarOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div>
          <div className="h-14 px-4 border-b border-slate-200 flex items-center justify-between gap-2 bg-white">
            <button
              type="button"
              onClick={() => {
                setActiveTab('overview');
                setIsMobileSidebarOpen(false);
              }}
              className="flex items-center min-w-0 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 rounded"
              aria-label="종합 분석 현황으로 이동"
            >
              <img
                src="/assets/aistudio/2026-11-27_13_42_06_04e39488.png"
                alt="사회복지법인 중문복지재단 천안시시니어클럽"
                referrerPolicy="no-referrer"
                className="h-9 w-auto max-w-[180px] object-contain"
              />
            </button>
            <button
              type="button"
              onClick={() => setIsMobileSidebarOpen(false)}
              aria-label="메뉴 닫기"
              className="p-1.5 text-slate-500 hover:text-slate-900 lg:hidden shrink-0"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <nav className="p-3 space-y-1" aria-label="분석 메뉴">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => {
                    setActiveTab(item.id);
                    setIsMobileSidebarOpen(false);
                  }}
                  className={`w-full flex items-center gap-2.5 px-3 py-2.5 text-sm font-medium rounded-md transition-colors whitespace-nowrap ${
                    isActive
                      ? 'bg-blue-50 text-blue-800'
                      : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                  }`}
                >
                  <Icon
                    className={`w-4 h-4 shrink-0 ${
                      isActive ? 'text-blue-700' : 'text-slate-400'
                    }`}
                  />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </nav>
        </div>

        {/* Sidebar Bottom DB Info & Reset */}
        <div className="p-4 border-t border-slate-200 space-y-3 text-xs">
          <div className="space-y-1 text-slate-500">
            <div className="flex items-center justify-between">
              <span>적재된 DB 규모</span>
              <span className="font-semibold text-slate-900 tabular-nums">
                {records.length.toLocaleString()}건
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span>현재 조회 범위</span>
              <span className="font-semibold text-blue-700 tabular-nums">
                {filteredRecords.length.toLocaleString()}건
              </span>
            </div>
          </div>

          {isCustomDb && (
            <button
              type="button"
              onClick={handleRestoreInitialDb}
              className="w-full inline-flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-md transition-colors"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>기본 DB 복원</span>
            </button>
          )}

          <a
            href="https://www.cascsniorclub.co.kr/"
            target="_blank"
            rel="noopener noreferrer"
            className="w-full inline-flex items-center justify-between px-3 py-2 text-xs font-medium text-blue-700 bg-blue-50/70 hover:bg-blue-100/80 border border-blue-200/80 rounded-md transition-colors whitespace-nowrap"
          >
            <span>공식 홈페이지 바로가기</span>
            <ExternalLink className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
          </a>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 min-w-0 flex flex-col">
        {/* Top Bar Contract: Breadcrumb on Left, <= 2 primary actions on Right */}
        <header className="h-14 bg-white border-b border-slate-200 px-4 sm:px-6 flex items-center justify-between gap-4 shrink-0">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setIsMobileSidebarOpen(true)}
              aria-label="메뉴 열기"
              className="p-1.5 -ml-1.5 text-slate-600 hover:text-slate-900 lg:hidden shrink-0"
            >
              <Menu className="w-5 h-5" />
            </button>
            <img
              src="/assets/aistudio/2026-11-27_13_42_06_04e39488.png"
              alt="사회복지법인 중문복지재단 천안시시니어클럽"
              referrerPolicy="no-referrer"
              className="h-7 w-auto object-contain lg:hidden shrink-0"
            />
            <div className="flex items-center gap-2 text-sm truncate">
              <span className="text-slate-500 hidden sm:inline">노인일자리 신청 DB</span>
              <span className="text-slate-300 hidden sm:inline" aria-hidden="true">
                /
              </span>
              <span className="font-semibold text-slate-900 truncate">
                {currentNavLabel}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={() => setIsImportOpen(true)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-700 bg-white border border-slate-200 rounded-md hover:bg-slate-50 transition-colors whitespace-nowrap shrink-0"
            >
              <Upload className="w-3.5 h-3.5" />
              <span>DB 업로드</span>
            </button>
            <button
              type="button"
              onClick={handleExportCsv}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-white bg-blue-700 rounded-md hover:bg-blue-800 transition-colors whitespace-nowrap shrink-0"
            >
              <Download className="w-3.5 h-3.5" />
              <span>현황 내보내기</span>
            </button>
          </div>
        </header>

        {/* Global Workspace Filter Toolbar (hidden in Matching, Guide, and ApplyInfo tabs) */}
        {activeTab !== 'matching' &&
          activeTab !== 'guide' &&
          activeTab !== 'applyInfo' && (
          <div className="bg-white border-b border-slate-200 px-4 sm:px-6 py-3">
            <div className="max-w-[1360px] mx-auto flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-2.5">
              <select
                aria-label="사업유형 필터"
                value={filters.category}
                onChange={(e) =>
                  setFilters((f) => ({
                    ...f,
                    category: e.target.value as ProgramCategory | '전체',
                  }))
                }
                className="px-3 py-1.5 text-xs font-medium bg-slate-50 border border-slate-200 rounded-md text-slate-800 focus:outline-none focus:border-blue-600"
              >
                <option value="전체">사업유형: 전체</option>
                {PROGRAM_CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>

              <select
                aria-label="거주 권역 필터"
                value={filters.district}
                onChange={(e) =>
                  setFilters((f) => ({ ...f, district: e.target.value }))
                }
                className="px-3 py-1.5 text-xs font-medium bg-slate-50 border border-slate-200 rounded-md text-slate-800 focus:outline-none focus:border-blue-600"
              >
                <option value="전체">천안 권역: 전체</option>
                {availableDistricts.map((d) => (
                  <option key={d} value={d}>
                    {d}
                  </option>
                ))}
              </select>

              <select
                aria-label="심사상태 필터"
                value={filters.status}
                onChange={(e) =>
                  setFilters((f) => ({
                    ...f,
                    status: e.target.value as ApplicationStatus | '전체',
                  }))
                }
                className="px-3 py-1.5 text-xs font-medium bg-slate-50 border border-slate-200 rounded-md text-slate-800 focus:outline-none focus:border-blue-600"
              >
                <option value="전체">심사상태: 전체</option>
                {APPLICATION_STATUSES.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>

              <select
                aria-label="신청월 필터"
                value={filters.month}
                onChange={(e) =>
                  setFilters((f) => ({ ...f, month: e.target.value }))
                }
                className="px-3 py-1.5 text-xs font-medium bg-slate-50 border border-slate-200 rounded-md text-slate-800 focus:outline-none focus:border-blue-600 tabular-nums"
              >
                <option value="전체">신청월: 전체 기간</option>
                {availableMonths.map((m) => (
                  <option key={m} value={m}>
                    {m}
                  </option>
                ))}
              </select>

              <select
                aria-label="접수경로 필터"
                value={filters.channel}
                onChange={(e) =>
                  setFilters((f) => ({
                    ...f,
                    channel: e.target.value as ApplicationChannel | '전체',
                  }))
                }
                className="px-3 py-1.5 text-xs font-medium bg-slate-50 border border-slate-200 rounded-md text-slate-800 focus:outline-none focus:border-blue-600"
              >
                <option value="전체">접수경로: 전체</option>
                <option value="방문접수">방문접수</option>
                <option value="온라인(복지로)">온라인(복지로)</option>
                <option value="찾아가는접수">찾아가는접수</option>
              </select>

              {hasActiveFilters && (
                <button
                  type="button"
                  onClick={handleResetFilters}
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium text-blue-700 hover:bg-blue-50 rounded-md transition-colors whitespace-nowrap"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>필터 초기화</span>
                </button>
              )}
            </div>

            <div className="text-xs text-slate-500 tabular-nums">
              분석 대상 <strong className="text-slate-900">{filteredRecords.length.toLocaleString()}건</strong>
              <span aria-hidden="true" className="mx-1.5">·</span>
              <span>전체 {records.length.toLocaleString()}건 중</span>
            </div>
          </div>
        </div>
        )}

        {/* Main Viewport */}
        <main className="flex-1 p-4 sm:p-6">
          <div className="max-w-[1360px] mx-auto">
            {activeTab === 'overview' && (
              <OverviewView
                records={filteredRecords}
                filters={filters}
                onResetFilters={handleResetFilters}
                onNavigateTab={setActiveTab}
                onSelectCategoryFilter={(category) =>
                  setFilters((f) => ({ ...f, category }))
                }
                onSelectStatusFilter={(status) =>
                  setFilters((f) => ({ ...f, status }))
                }
              />
            )}

            {activeTab === 'guide' && (
              <ProgramGuideView
                records={records}
                onNavigateTab={setActiveTab}
                onFilterCategoryAndNavigate={(category, targetTab) => {
                  setFilters((f) => ({ ...f, category }));
                  setActiveTab(targetTab);
                }}
              />
            )}

            {activeTab === 'applyInfo' && (
              <ApplicationInfoView onNavigateTab={setActiveTab} />
            )}

            {activeTab === 'matching' && (
              <JobMatchingView
                records={records}
                onQuickRegister={handleAddApplicant}
                nextSequence={records.length + 1}
              />
            )}

            {activeTab === 'programs' && (
              <ProgramAnalysisView
                records={filteredRecords}
                filters={filters}
                onResetFilters={handleResetFilters}
                onSelectCategoryFilter={(category) =>
                  setFilters((f) => ({ ...f, category }))
                }
              />
            )}

            {activeTab === 'demographics' && (
              <DemographicsView
                records={filteredRecords}
                filters={filters}
                onResetFilters={handleResetFilters}
                onSelectChannelFilter={(channel) =>
                  setFilters((f) => ({ ...f, channel }))
                }
              />
            )}

            {activeTab === 'regional' && (
              <RegionalView
                records={filteredRecords}
                filters={filters}
                onResetFilters={handleResetFilters}
                onSelectDistrictFilter={(district) =>
                  setFilters((f) => ({ ...f, district }))
                }
                onSelectApplicant={setSelectedApplicant}
              />
            )}

            {activeTab === 'database' && (
              <DatabaseTableView
                records={filteredRecords}
                onSelectApplicant={setSelectedApplicant}
                onExportCsv={handleExportCsv}
                onOpenAddModal={() => setIsAddOpen(true)}
                onResetFilters={handleResetFilters}
              />
            )}
          </div>
        </main>

        {/* Institutional Footer */}
        <footer className="bg-white border-t border-slate-200 px-4 sm:px-6 py-4">
          <div className="max-w-[1360px] mx-auto flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-4">
              <img
                src="/assets/aistudio/2026-11-27_13_42_06_04e39488.png"
                alt="사회복지법인 중문복지재단 천안시시니어클럽"
                referrerPolicy="no-referrer"
                className="h-8 w-auto object-contain"
              />
              <span className="text-xs text-slate-500 hidden sm:inline">
                노인일자리 및 사회활동 지원사업 신청 DB 분석 현황
              </span>
            </div>
            <div className="flex items-center gap-4 text-xs">
              <span className="text-slate-400">
                사회복지법인 중문복지재단 천안시시니어클럽
              </span>
              <span className="text-slate-300" aria-hidden="true">·</span>
              <a
                href="https://www.cascsniorclub.co.kr/"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 font-medium text-blue-700 hover:text-blue-900 hover:underline whitespace-nowrap"
              >
                <span>홈페이지 바로가기</span>
                <ExternalLink className="w-3 h-3 shrink-0" aria-hidden="true" />
              </a>
            </div>
          </div>
        </footer>
      </div>

      {/* Interactive Modals & Detail Drawer */}
      <ApplicantDetailDrawer
        applicant={selectedApplicant}
        onClose={() => setSelectedApplicant(null)}
        onUpdateApplicant={handleUpdateApplicant}
      />

      <CsvImportModal
        isOpen={isImportOpen}
        onClose={() => setIsImportOpen(false)}
        onImport={handleImportRecords}
        sampleSource={records}
      />

      <AddApplicantModal
        isOpen={isAddOpen}
        onClose={() => setIsAddOpen(false)}
        onAdd={handleAddApplicant}
        nextSequence={records.length + 1}
      />

      {/* Action Feedback Toast */}
      {toastMessage && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-5 right-5 z-50 bg-slate-900 text-white text-xs font-medium px-4 py-3 rounded-md shadow-lg border border-slate-800"
        >
          {toastMessage}
        </div>
      )}
    </div>
  );
}
