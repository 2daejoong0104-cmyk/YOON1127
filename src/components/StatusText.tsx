import { CheckCircle2, Clock, AlertCircle, XCircle, FileSearch } from 'lucide-react';
import { ApplicationStatus } from '../types/applicant';

export function StatusText({ status }: { status: ApplicationStatus }) {
  switch (status) {
    case '선발확정':
      return (
        <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-700 whitespace-nowrap">
          <CheckCircle2 className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
          <span>선발확정</span>
        </span>
      );
    case '대기':
      return (
        <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-amber-700 whitespace-nowrap">
          <Clock className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
          <span>대기</span>
        </span>
      );
    case '서류보완':
      return (
        <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-orange-700 whitespace-nowrap">
          <AlertCircle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
          <span>서류보완</span>
        </span>
      );
    case '심사중':
      return (
        <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-blue-700 whitespace-nowrap">
          <FileSearch className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
          <span>심사중</span>
        </span>
      );
    case '미선발':
      return (
        <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-rose-700 whitespace-nowrap">
          <XCircle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
          <span>미선발</span>
        </span>
      );
  }
}

export function getStatusBarColor(status: ApplicationStatus): string {
  switch (status) {
    case '선발확정':
      return 'bg-emerald-600';
    case '대기':
      return 'bg-amber-500';
    case '심사중':
      return 'bg-blue-600';
    case '서류보완':
      return 'bg-orange-500';
    case '미선발':
      return 'bg-rose-600';
  }
}
