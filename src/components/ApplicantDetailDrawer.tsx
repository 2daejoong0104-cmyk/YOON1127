import { useEffect, useState } from 'react';
import { X } from 'lucide-react';
import { ApplicantRecord, ApplicationStatus } from '../types/applicant';
import { APPLICATION_STATUSES } from '../data/mockSeniorDb';
import { StatusText } from './StatusText';

interface ApplicantDetailDrawerProps {
  applicant: ApplicantRecord | null;
  onClose: () => void;
  onUpdateApplicant: (id: string, status: ApplicationStatus, memo: string) => void;
}

export function ApplicantDetailDrawer({
  applicant,
  onClose,
  onUpdateApplicant,
}: ApplicantDetailDrawerProps) {
  const [status, setStatus] = useState<ApplicationStatus>('심사중');
  const [memo, setMemo] = useState('');

  useEffect(() => {
    if (applicant) {
      setStatus(applicant.status);
      setMemo(applicant.memo || '');
    }
  }, [applicant]);

  if (!applicant) return null;

  const scoreItems = [
    { label: '소득수준 배점', value: applicant.scoreBreakdown.income, max: 30 },
    { label: '세대구성 배점', value: applicant.scoreBreakdown.household, max: 20 },
    { label: '활동역량 · 건강', value: applicant.scoreBreakdown.capability, max: 30 },
    { label: '참여경력 · 지속성', value: applicant.scoreBreakdown.history, max: 10 },
    { label: '취약계층 가점', value: applicant.scoreBreakdown.bonus, max: 10 },
  ];

  const handleSave = () => {
    onUpdateApplicant(applicant.id, status, memo);
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-slate-900/30 backdrop-blur-[1px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="drawer-title"
    >
      <div className="flex-1" onClick={onClose} aria-hidden="true" />
      <aside className="w-full max-w-lg bg-white h-full border-l border-slate-200 flex flex-col shadow-xl">
        {/* Header */}
        <div className="px-6 py-4 border-b border-slate-200 flex items-start justify-between gap-4">
          <div>
            <div className="flex items-center gap-2.5 text-xs text-slate-500 font-mono-tabular">
              <span>{applicant.id}</span>
              <span aria-hidden="true">·</span>
              <span>접수일 {applicant.appliedDate}</span>
            </div>
            <h2 id="drawer-title" className="mt-1 text-lg font-bold text-slate-900">
              {applicant.name} ({applicant.gender}, 만 {applicant.age}세)
            </h2>
          </div>
          <button
            onClick={onClose}
            aria-label="상세 패널 닫기"
            className="p-2 text-slate-500 hover:text-slate-900 hover:bg-slate-100 rounded-md transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          {/* Current Status & Application Info */}
          <div className="flex items-center justify-between pb-4 border-b border-slate-100">
            <StatusText status={applicant.status} />
            <span className="text-sm font-bold text-slate-900 tabular-nums">
              선발총점 {applicant.score}점 / 100점
            </span>
          </div>

          {/* Personal & Program Details */}
          <div className="grid grid-cols-2 gap-x-4 gap-y-3 text-xs">
            <div>
              <span className="text-slate-500 block">사업유형</span>
              <span className="mt-0.5 font-semibold text-slate-900 block">
                {applicant.category}
              </span>
            </div>
            <div>
              <span className="text-slate-500 block">수행기관</span>
              <span className="mt-0.5 font-semibold text-slate-900 block">
                {applicant.agency}
              </span>
            </div>
            <div className="col-span-2">
              <span className="text-slate-500 block">희망 세부사업</span>
              <span className="mt-0.5 font-semibold text-slate-900 block">
                {applicant.subProgram}
              </span>
            </div>
            <div>
              <span className="text-slate-500 block">거주지</span>
              <span className="mt-0.5 font-medium text-slate-900 block">
                {applicant.district} {applicant.dong}
              </span>
            </div>
            <div>
              <span className="text-slate-500 block">출생연도 · 연락처</span>
              <span className="mt-0.5 font-medium text-slate-900 block tabular-nums">
                {applicant.birthYear}년생 · {applicant.phone}
              </span>
            </div>
            <div>
              <span className="text-slate-500 block">가구형태</span>
              <span className="mt-0.5 font-medium text-slate-900 block">
                {applicant.householdType}
              </span>
            </div>
            <div>
              <span className="text-slate-500 block">소득·연금 구분</span>
              <span className="mt-0.5 font-medium text-slate-900 block">
                {applicant.incomeTier} (기초연금 {applicant.basicPension ? '수급' : '미수급'})
              </span>
            </div>
            <div>
              <span className="text-slate-500 block">접수경로</span>
              <span className="mt-0.5 font-medium text-slate-900 block">
                {applicant.channel}
              </span>
            </div>
            <div>
              <span className="text-slate-500 block">희망 시간 · 기존참여</span>
              <span className="mt-0.5 font-medium text-slate-900 block">
                {applicant.preferredShift} · {applicant.priorParticipation ? '기존 참여자' : '신규 신청'}
              </span>
            </div>
          </div>

          {/* Score Breakdown */}
          <div className="pt-4 border-t border-slate-100">
            <h3 className="text-xs font-semibold text-slate-900 mb-3">
              선발 기준표 배점 내역
            </h3>
            <div className="space-y-2.5">
              {scoreItems.map((item) => (
                <div key={item.label} className="space-y-1">
                  <div className="flex items-center justify-between text-xs tabular-nums">
                    <span className="text-slate-600">{item.label}</span>
                    <span className="font-semibold text-slate-900">
                      {item.value}점 <span className="font-normal text-slate-400">/ {item.max}</span>
                    </span>
                  </div>
                  <div className="h-1.5 bg-slate-100 rounded-sm overflow-hidden">
                    <div
                      style={{ width: `${(item.value / item.max) * 100}%` }}
                      className="h-full bg-blue-700"
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Status Decision & Memo Editor */}
          <div className="pt-4 border-t border-slate-100 space-y-3">
            <h3 className="text-xs font-semibold text-slate-900">
              심사 결과 변경 및 담당자 메모
            </h3>
            <div>
              <label className="block text-xs text-slate-500 mb-1.5">심사상태 변경</label>
              <div className="grid grid-cols-3 sm:grid-cols-5 gap-1.5">
                {APPLICATION_STATUSES.map((s) => (
                  <button
                    key={s}
                    type="button"
                    onClick={() => setStatus(s)}
                    className={`px-2 py-2 text-xs font-medium rounded-md border transition-colors whitespace-nowrap ${
                      status === s
                        ? 'bg-blue-700 border-blue-700 text-white'
                        : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
                    }`}
                  >
                    {s}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label htmlFor="applicant-memo" className="block text-xs text-slate-500 mb-1.5">
                심사·배치 비고
              </label>
              <textarea
                id="applicant-memo"
                rows={3}
                value={memo}
                onChange={(e) => setMemo(e.target.value)}
                placeholder="서류 보완 요청 사유, 건강·배치 특이사항 등을 기록하세요."
                className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-md text-slate-900 focus:outline-none focus:bg-white focus:border-blue-600"
              />
            </div>
          </div>
        </div>

        {/* Footer Actions */}
        <div className="px-6 py-4 border-t border-slate-200 flex items-center justify-end gap-2.5 bg-slate-50">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 text-xs font-medium text-slate-700 bg-white border border-slate-200 rounded-md hover:bg-slate-100 transition-colors"
          >
            취소
          </button>
          <button
            type="button"
            onClick={handleSave}
            className="px-4 py-2 text-xs font-medium text-white bg-blue-700 rounded-md hover:bg-blue-800 transition-colors"
          >
            심사 변경 저장
          </button>
        </div>
      </aside>
    </div>
  );
}
