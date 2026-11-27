import { useMemo, useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  ArrowUpDown,
  Download,
  Plus,
  RotateCcw,
  Search,
} from 'lucide-react';
import { ApplicantRecord } from '../types/applicant';
import { StatusText } from './StatusText';

interface DatabaseTableViewProps {
  records: ApplicantRecord[];
  onSelectApplicant: (applicant: ApplicantRecord) => void;
  onExportCsv: () => void;
  onOpenAddModal: () => void;
  onResetFilters: () => void;
}

type SortField = 'appliedDate' | 'score' | 'age' | 'name';

export function DatabaseTableView({
  records,
  onSelectApplicant,
  onExportCsv,
  onOpenAddModal,
  onResetFilters,
}: DatabaseTableViewProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [sortField, setSortField] = useState<SortField>('appliedDate');
  const [sortDir, setSortDir] = useState<'asc' | 'desc'>('desc');
  const [page, setPage] = useState(1);
  const pageSize = 15;

  const searchedAndSorted = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const filtered = q
      ? records.filter(
          (r) =>
            r.name.toLowerCase().includes(q) ||
            r.id.toLowerCase().includes(q) ||
            r.subProgram.toLowerCase().includes(q) ||
            r.district.toLowerCase().includes(q) ||
            r.dong.toLowerCase().includes(q) ||
            r.agency.toLowerCase().includes(q)
        )
      : records;

    return [...filtered].sort((a, b) => {
      let cmp = 0;
      if (sortField === 'appliedDate') {
        cmp = a.appliedDate.localeCompare(b.appliedDate);
      } else if (sortField === 'score') {
        cmp = a.score - b.score;
      } else if (sortField === 'age') {
        cmp = a.age - b.age;
      } else {
        cmp = a.name.localeCompare(b.name, 'ko');
      }
      return sortDir === 'asc' ? cmp : -cmp;
    });
  }, [records, searchQuery, sortField, sortDir]);

  const totalPages = Math.max(1, Math.ceil(searchedAndSorted.length / pageSize));
  const safePage = Math.min(page, totalPages);
  const pageRows = searchedAndSorted.slice(
    (safePage - 1) * pageSize,
    safePage * pageSize
  );

  const handleSort = (field: SortField) => {
    if (sortField === field) {
      setSortDir((d) => (d === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortField(field);
      setSortDir(field === 'name' ? 'asc' : 'desc');
    }
    setPage(1);
  };

  const renderSortIcon = (field: SortField) => {
    if (sortField !== field) {
      return <ArrowUpDown className="w-3.5 h-3.5 text-slate-400" />;
    }
    return sortDir === 'asc' ? (
      <ArrowUp className="w-3.5 h-3.5 text-blue-700" />
    ) : (
      <ArrowDown className="w-3.5 h-3.5 text-blue-700" />
    );
  };

  return (
    <section className="bg-white border border-slate-200 rounded-lg overflow-hidden">
      {/* Toolbar */}
      <div className="px-6 py-4 border-b border-slate-200 flex flex-wrap items-center justify-between gap-4">
        <div className="relative flex-1 min-w-[240px] max-w-md">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => {
              setSearchQuery(e.target.value);
              setPage(1);
            }}
            placeholder="신청번호, 성명, 세부사업, 자치구·동 검색"
            className="w-full pl-9 pr-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-md text-slate-900 placeholder:text-slate-400 focus:outline-none focus:bg-white focus:border-blue-600 focus:ring-2 focus:ring-blue-100"
          />
        </div>

        <div className="flex items-center gap-2.5 shrink-0">
          <span className="text-xs text-slate-500 tabular-nums mr-1">
            검색 결과 <strong className="text-slate-900">{searchedAndSorted.length.toLocaleString()}건</strong>
          </span>
          <button
            onClick={onExportCsv}
            className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-slate-700 bg-white border border-slate-200 rounded-md hover:bg-slate-50 transition-colors whitespace-nowrap"
          >
            <Download className="w-3.5 h-3.5" />
            <span>CSV 다운로드</span>
          </button>
          <button
            onClick={onOpenAddModal}
            className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-white bg-blue-700 rounded-md hover:bg-blue-800 transition-colors whitespace-nowrap"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>신규 신청 등록</span>
          </button>
        </div>
      </div>

      {searchedAndSorted.length === 0 ? (
        <div className="p-12 text-center">
          <p className="text-base font-semibold text-slate-900">
            일치하는 신청자 레코드가 없습니다
          </p>
          <p className="mt-1 text-xs text-slate-500">
            검색어를 지우거나 상단 필터 조건을 초기화해 보세요.
          </p>
          <button
            onClick={() => {
              setSearchQuery('');
              onResetFilters();
            }}
            className="mt-4 inline-flex items-center gap-2 px-4 py-2 text-xs font-medium text-white bg-blue-700 rounded-md hover:bg-blue-800 transition-colors"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>검색·필터 초기화</span>
          </button>
        </div>
      ) : (
        <>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50/70 text-xs font-medium text-slate-500">
                  <th className="py-2.5 pl-6 pr-3 whitespace-nowrap">신청번호</th>
                  <th className="py-2.5 px-3 whitespace-nowrap">
                    <button
                      onClick={() => handleSort('name')}
                      className="inline-flex items-center gap-1 hover:text-slate-900"
                    >
                      <span>성명 · 성별</span>
                      {renderSortIcon('name')}
                    </button>
                  </th>
                  <th className="py-2.5 px-3 text-right whitespace-nowrap">
                    <button
                      onClick={() => handleSort('age')}
                      className="inline-flex items-center gap-1 hover:text-slate-900"
                    >
                      <span>연령</span>
                      {renderSortIcon('age')}
                    </button>
                  </th>
                  <th className="py-2.5 px-3 whitespace-nowrap">거주지</th>
                  <th className="py-2.5 px-3 whitespace-nowrap">사업유형 · 세부사업</th>
                  <th className="py-2.5 px-3 whitespace-nowrap">가구 · 소득구분</th>
                  <th className="py-2.5 px-3 whitespace-nowrap">접수경로</th>
                  <th className="py-2.5 px-3 whitespace-nowrap">
                    <button
                      onClick={() => handleSort('appliedDate')}
                      className="inline-flex items-center gap-1 hover:text-slate-900"
                    >
                      <span>신청일자</span>
                      {renderSortIcon('appliedDate')}
                    </button>
                  </th>
                  <th className="py-2.5 px-3 text-right whitespace-nowrap">
                    <button
                      onClick={() => handleSort('score')}
                      className="inline-flex items-center gap-1 hover:text-slate-900"
                    >
                      <span>배점</span>
                      {renderSortIcon('score')}
                    </button>
                  </th>
                  <th className="py-2.5 pl-3 pr-6 whitespace-nowrap">심사상태</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-sm">
                {pageRows.map((row) => (
                  <tr
                    key={row.id}
                    onClick={() => onSelectApplicant(row)}
                    className="hover:bg-blue-50/40 cursor-pointer transition-colors"
                  >
                    <td className="py-2.5 pl-6 pr-3 font-mono-tabular text-xs text-slate-500 whitespace-nowrap">
                      {row.id}
                    </td>
                    <td className="py-2.5 px-3 whitespace-nowrap">
                      <span className="font-semibold text-slate-900">{row.name}</span>
                      <span className="ml-1.5 text-xs text-slate-500">({row.gender})</span>
                    </td>
                    <td className="py-2.5 px-3 text-right tabular-nums text-slate-700 whitespace-nowrap">
                      {row.age}세
                    </td>
                    <td className="py-2.5 px-3 text-xs text-slate-700 whitespace-nowrap">
                      {row.district} {row.dong}
                    </td>
                    <td className="py-2.5 px-3 max-w-[260px]">
                      <div className="text-xs font-medium text-slate-900 truncate">
                        {row.subProgram}
                      </div>
                      <div className="text-[11px] text-slate-500 truncate">
                        {row.category} · {row.agency}
                      </div>
                    </td>
                    <td className="py-2.5 px-3 text-xs text-slate-600 whitespace-nowrap">
                      {row.householdType} · {row.incomeTier}
                    </td>
                    <td className="py-2.5 px-3 text-xs text-slate-600 whitespace-nowrap">
                      {row.channel}
                    </td>
                    <td className="py-2.5 px-3 font-mono-tabular text-xs text-slate-600 whitespace-nowrap">
                      {row.appliedDate}
                    </td>
                    <td className="py-2.5 px-3 text-right font-semibold tabular-nums text-slate-900 whitespace-nowrap">
                      {row.score}점
                    </td>
                    <td className="py-2.5 pl-3 pr-6 whitespace-nowrap">
                      <StatusText status={row.status} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Pagination Footer */}
          <div className="px-6 py-3.5 border-t border-slate-200 flex flex-wrap items-center justify-between gap-3 text-xs text-slate-600">
            <span className="tabular-nums">
              전체 {searchedAndSorted.length.toLocaleString()}건 중{' '}
              {((safePage - 1) * pageSize + 1).toLocaleString()}–
              {Math.min(safePage * pageSize, searchedAndSorted.length).toLocaleString()}건 표시
            </span>

            <div className="flex items-center gap-1.5">
              <button
                onClick={() => setPage(1)}
                disabled={safePage === 1}
                className="px-2.5 py-1.5 border border-slate-200 rounded-md hover:bg-slate-50 disabled:opacity-40 disabled:pointer-events-none"
              >
                처음
              </button>
              <button
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                disabled={safePage === 1}
                className="px-2.5 py-1.5 border border-slate-200 rounded-md hover:bg-slate-50 disabled:opacity-40 disabled:pointer-events-none"
              >
                이전
              </button>
              <span className="px-3 py-1.5 font-medium text-slate-900 tabular-nums">
                {safePage} / {totalPages}
              </span>
              <button
                onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                disabled={safePage === totalPages}
                className="px-2.5 py-1.5 border border-slate-200 rounded-md hover:bg-slate-50 disabled:opacity-40 disabled:pointer-events-none"
              >
                다음
              </button>
              <button
                onClick={() => setPage(totalPages)}
                disabled={safePage === totalPages}
                className="px-2.5 py-1.5 border border-slate-200 rounded-md hover:bg-slate-50 disabled:opacity-40 disabled:pointer-events-none"
              >
                끝
              </button>
            </div>
          </div>
        </>
      )}
    </section>
  );
}
