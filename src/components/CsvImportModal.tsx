import { useRef, useState } from 'react';
import { Download, Upload, X } from 'lucide-react';
import { ApplicantRecord } from '../types/applicant';
import { applicantsToCsv, parseCsvToApplicants } from '../data/mockSeniorDb';

interface CsvImportModalProps {
  isOpen: boolean;
  onClose: () => void;
  onImport: (records: ApplicantRecord[], mode: 'replace' | 'append') => void;
  sampleSource: ApplicantRecord[];
}

export function CsvImportModal({
  isOpen,
  onClose,
  onImport,
  sampleSource,
}: CsvImportModalProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [importMode, setImportMode] = useState<'replace' | 'append'>('replace');
  const [parsedRecords, setParsedRecords] = useState<ApplicantRecord[]>([]);
  const [headers, setHeaders] = useState<string[]>([]);
  const [errors, setErrors] = useState<string[]>([]);
  const [fileName, setFileName] = useState<string>('');

  if (!isOpen) return null;

  const handleFileChange = async (file: File | null) => {
    if (!file) return;
    setFileName(file.name);
    setErrors([]);
    try {
      const text = await file.text();
      if (file.name.toLowerCase().endsWith('.json')) {
        const json = JSON.parse(text);
        if (Array.isArray(json)) {
          setParsedRecords(json as ApplicantRecord[]);
          setHeaders(Object.keys(json[0] || {}));
        } else {
          setErrors(['JSON 파일은 신청자 객체 배열 형태여야 합니다.']);
        }
      } else {
        const res = parseCsvToApplicants(text);
        setParsedRecords(res.records);
        setHeaders(res.headers);
        setErrors(res.errors);
      }
    } catch {
      setErrors(['파일을 읽는 중 오류가 발생했습니다. UTF-8 인코딩 CSV 또는 JSON 파일인지 확인해 주세요.']);
    }
  };

  const handleDownloadSample = () => {
    const csv = applicantsToCsv(sampleSource.slice(0, 25));
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = '노인일자리신청DB_샘플양식.csv';
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleConfirm = () => {
    if (parsedRecords.length === 0) return;
    onImport(parsedRecords, importMode);
    setParsedRecords([]);
    setFileName('');
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-[1px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="import-modal-title"
    >
      <div className="w-full max-w-xl bg-white border border-slate-200 rounded-lg shadow-xl overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between">
          <div>
            <h2 id="import-modal-title" className="text-base font-bold text-slate-900">
              노인일자리 신청 DB 업로드 (CSV / JSON)
            </h2>
            <p className="mt-0.5 text-xs text-slate-500">
              보유하신 지자체·수행기관 신청 DB 파일을 업로드하면 모든 분석 차트가 즉시 재계산됩니다
            </p>
          </div>
          <button
            onClick={onClose}
            aria-label="업로드 모달 닫기"
            className="p-2 text-slate-500 hover:text-slate-900 hover:bg-slate-100 rounded-md"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-6 space-y-5">
          <div className="flex items-center justify-between gap-4 pb-4 border-b border-slate-100">
            <div className="text-xs text-slate-600">
              표준 양식이 필요하면 샘플 CSV(25건)를 내려받아 컬럼 구조를 확인하세요.
            </div>
            <button
              type="button"
              onClick={handleDownloadSample}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-blue-700 bg-blue-50 rounded-md hover:bg-blue-100 whitespace-nowrap shrink-0"
            >
              <Download className="w-3.5 h-3.5" />
              <span>샘플 CSV 받기</span>
            </button>
          </div>

          {/* Dropzone */}
          <div
            onDragOver={(e) => e.preventDefault()}
            onDrop={(e) => {
              e.preventDefault();
              const file = e.dataTransfer.files?.[0] || null;
              handleFileChange(file);
            }}
            onClick={() => fileInputRef.current?.click()}
            className="border-2 border-dashed border-slate-300 hover:border-blue-600 rounded-lg p-7 text-center cursor-pointer transition-colors bg-slate-50/50"
          >
            <input
              ref={fileInputRef}
              type="file"
              accept=".csv,.json"
              className="hidden"
              onChange={(e) => handleFileChange(e.target.files?.[0] || null)}
            />
            <Upload className="w-7 h-7 text-slate-400 mx-auto" />
            <p className="mt-2.5 text-sm font-medium text-slate-800">
              {fileName ? fileName : '클릭하거나 CSV / JSON 파일을 끌어다 놓으세요'}
            </p>
            <p className="mt-1 text-xs text-slate-500">
              자동 매핑 지원: 신청번호, 성명, 성별, 연령, 자치구, 사업유형, 세부사업명, 가구형태, 심사상태, 배점
            </p>
          </div>

          {/* Mode Toggle */}
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-700">적용 방식</span>
            <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-md">
              <button
                type="button"
                onClick={() => setImportMode('replace')}
                className={`px-3 py-1 text-xs font-medium rounded-sm transition-colors ${
                  importMode === 'replace'
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                기존 DB 대체
              </button>
              <button
                type="button"
                onClick={() => setImportMode('append')}
                className={`px-3 py-1 text-xs font-medium rounded-sm transition-colors ${
                  importMode === 'append'
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                기존 DB에 추가 병합
              </button>
            </div>
          </div>

          {errors.length > 0 && (
            <div className="p-3 bg-rose-50 border border-rose-200 rounded-md text-xs text-rose-700">
              {errors.map((err, i) => (
                <p key={i}>{err}</p>
              ))}
            </div>
          )}

          {parsedRecords.length > 0 && (
            <div className="p-3.5 bg-emerald-50 border border-emerald-200 rounded-md text-xs text-emerald-900 space-y-1">
              <p className="font-semibold tabular-nums">
                총 {parsedRecords.length.toLocaleString()}건의 신청 레코드가 정상 인식되었습니다.
              </p>
              <p className="text-emerald-700 truncate">
                감지된 컬럼 ({headers.length}개): {headers.slice(0, 8).join(', ')}
                {headers.length > 8 ? ' 외' : ''}
              </p>
            </div>
          )}
        </div>

        <div className="px-6 py-4 border-t border-slate-200 bg-slate-50 flex items-center justify-end gap-2.5">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 text-xs font-medium text-slate-700 bg-white border border-slate-200 rounded-md hover:bg-slate-100"
          >
            취소
          </button>
          <button
            type="button"
            onClick={handleConfirm}
            disabled={parsedRecords.length === 0}
            className="px-4 py-2 text-xs font-medium text-white bg-blue-700 rounded-md hover:bg-blue-800 disabled:opacity-40 disabled:pointer-events-none"
          >
            DB 반영 및 분석 시작
          </button>
        </div>
      </div>
    </div>
  );
}
