import {
  AlertCircle,
  ArrowRight,
  Building2,
  CheckCircle2,
  Clock,
  ExternalLink,
  FileCheck2,
  FileText,
  MapPin,
  Phone,
  Scale,
} from 'lucide-react';
import { ActiveTab } from '../types/applicant';

interface ApplicationInfoViewProps {
  onNavigateTab: (tab: ActiveTab) => void;
}

const EXCLUSION_RULES = [
  {
    code: '01',
    title: '국민기초생활보장법상 생계급여 수급자',
    detail:
      '생계급여 수급자는 원칙적으로 참여가 제한됩니다. 단, 의료급여·교육급여·주거급여 수급자는 신청 가능합니다.',
  },
  {
    code: '02',
    title: '국민건강보험 직장가입자',
    detail:
      '건강보험 직장가입자는 참여가 제외됩니다. 단, 취업알선형 및 일부 역량활용·공동체사업단의 직장가입 전환 대상은 예외 적용될 수 있습니다.',
  },
  {
    code: '03',
    title: '노인장기요양보험 등급 판정자',
    detail:
      '노인장기요양보험 1~5등급 및 인지지원등급 판정자는 어르신 안전 및 건강 보호를 위해 참여가 제한됩니다.',
  },
  {
    code: '04',
    title: '정부·지자체 일자리 사업 중복 참여자',
    detail:
      '타 부처 및 지자체에서 추진하는 일자리 사업에 2개 이상 참여 중이거나, 노인일자리 지원사업 내 중복 참여는 불가합니다.',
  },
];

const APPLICATION_STEPS = [
  {
    step: '01',
    title: '필수 구비서류 준비',
    detail:
      '신분증(주민등록증·운전면허증), 주민등록등본 1통(최근 3개월 이내 발급), 기초연금수급확인서(공익활동 지원 시), 관련 자격증 사본(해당자)을 지참합니다.',
  },
  {
    step: '02',
    title: '기관 방문 접수 및 1:1 상담',
    detail:
      '어르신일자리복지센터 2층(천안시시니어클럽)에 직접 방문하여 참여 신청서를 작성하고, 건강 상태·희망 사업단·근무 시간대 상담을 진행합니다.',
  },
  {
    step: '03',
    title: '선발기준표 평가 및 결과 안내',
    detail:
      '보건복지부 선발기준표(소득수준, 세대구성, 활동역량 등) 고득점 순으로 선발 여부를 확정하며, 합격 시 사전 안전교육 이수 후 활동을 개시합니다.',
  },
];

const SCORE_CRITERIA = [
  { label: '소득수준 (기초연금·차상위 등)', weight: '최대 30점' },
  { label: '활동역량 · 건강상태 및 면접', weight: '최대 30점' },
  { label: '세대구성 (독거·노인부부 등)', weight: '최대 20점' },
  { label: '참여경력 및 직무 적합성', weight: '최대 10점' },
  { label: '취약계층 · 공익 가점', weight: '최대 10점' },
];

export function ApplicationInfoView({ onNavigateTab }: ApplicationInfoViewProps) {
  return (
    <div className="space-y-6">
      {/* Top Overview Banner */}
      <section className="bg-white border border-slate-200 rounded-lg p-6 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-base font-bold text-slate-900">
            신청안내 · 공통 참여 제외 대상 · 기관 정보
          </h2>
          <p className="mt-1 text-xs text-slate-500">
            천안시시니어클럽 노인일자리 및 사회활동 지원사업 참여 전 확인해야 할 자격 제한 기준과 방문 접수 절차 안내입니다
          </p>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => onNavigateTab('matching')}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-white bg-blue-700 hover:bg-blue-800 rounded-md transition-colors whitespace-nowrap"
          >
            <span>맞춤 일자리 매칭 바로가기</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
          <a
            href="https://www.cascsniorclub.co.kr/"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-slate-700 bg-white border border-slate-200 hover:bg-slate-50 rounded-md transition-colors whitespace-nowrap"
          >
            <span>공식 홈페이지</span>
            <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
          </a>
        </div>
      </section>

      {/* Main Split: Common Exclusion Criteria + Selection Rubric */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        <section className="lg:col-span-7 bg-white border border-slate-200 rounded-lg p-6">
          <div className="flex items-center gap-2 pb-4 border-b border-slate-100">
            <AlertCircle className="w-4 h-4 text-rose-700 shrink-0" />
            <div>
              <h3 className="text-base font-semibold text-slate-900">
                01. 공통 참여 제외 대상 안내
              </h3>
              <p className="text-xs text-slate-500">
                보건복지부 노인일자리 지원사업 지침상 아래 4가지 항목 해당자는 참여가 제한됩니다
              </p>
            </div>
          </div>

          <div className="mt-4 divide-y divide-slate-100">
            {EXCLUSION_RULES.map((rule) => (
              <div key={rule.code} className="py-4 first:pt-2 last:pb-0 flex items-start gap-3">
                <span className="font-mono-tabular text-xs font-bold text-rose-700 mt-0.5">
                  {rule.code}
                </span>
                <div>
                  <h4 className="text-sm font-semibold text-slate-900">
                    {rule.title}
                  </h4>
                  <p className="mt-1 text-xs leading-relaxed text-slate-600">
                    {rule.detail}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </section>

        <section className="lg:col-span-5 bg-white border border-slate-200 rounded-lg p-6 flex flex-col justify-between">
          <div>
            <div className="flex items-center gap-2 pb-4 border-b border-slate-100">
              <Scale className="w-4 h-4 text-blue-700 shrink-0" />
              <div>
                <h3 className="text-base font-semibold text-slate-900">
                  02. 선발 기준표 배점 구성 (100점)
                </h3>
                <p className="text-xs text-slate-500">
                  신청 DB 심사 배점과 동일한 공개 선발 지표 기준
                </p>
              </div>
            </div>

            <div className="mt-4 divide-y divide-slate-100 text-xs">
              {SCORE_CRITERIA.map((c) => (
                <div
                  key={c.label}
                  className="py-3 first:pt-1 flex items-center justify-between gap-2"
                >
                  <span className="text-slate-700 font-medium">{c.label}</span>
                  <span className="font-semibold text-slate-900 tabular-nums whitespace-nowrap">
                    {c.weight}
                  </span>
                </div>
              ))}
            </div>
          </div>

          <div className="mt-4 pt-3 border-t border-slate-100 text-xs text-slate-500">
            동점자 발생 시 고령자, 독거노인 등 취약계층 우선 선발 원칙이 적용됩니다.
          </div>
        </section>
      </div>

      {/* Visit Application Process + Required Documents */}
      <section className="bg-white border border-slate-200 rounded-lg p-6">
        <div className="flex items-center gap-2 pb-4 border-b border-slate-100">
          <FileText className="w-4 h-4 text-blue-700 shrink-0" />
          <div>
            <h3 className="text-base font-semibold text-slate-900">
              03. 방문 신청 절차 및 준비사항
            </h3>
            <p className="text-xs text-slate-500">
              원칙적으로 신분증 및 등본을 지참하여 천안시시니어클럽 기관 방문 상담을 통해 접수합니다
            </p>
          </div>
        </div>

        <div className="mt-5 grid grid-cols-1 md:grid-cols-3 gap-6">
          {APPLICATION_STEPS.map((s) => (
            <div
              key={s.step}
              className="p-4 bg-slate-50 border border-slate-100 rounded-md space-y-2"
            >
              <div className="flex items-center gap-2 text-xs font-bold text-blue-700 font-mono-tabular">
                <span>STEP {s.step}</span>
              </div>
              <h4 className="text-sm font-bold text-slate-900">{s.title}</h4>
              <p className="text-xs leading-relaxed text-slate-600">{s.detail}</p>
            </div>
          ))}
        </div>

        <div className="mt-5 pt-4 border-t border-slate-100 flex flex-wrap items-center gap-x-6 gap-y-2 text-xs text-slate-600">
          <span className="inline-flex items-center gap-1.5 font-semibold text-slate-800">
            <FileCheck2 className="w-4 h-4 text-emerald-700" />
            <span>방문 시 필수 지참 서류:</span>
          </span>
          <span className="inline-flex items-center gap-1.5">
            <CheckCircle2 className="w-3.5 h-3.5 text-blue-700" />
            <span>본인 신분증</span>
          </span>
          <span className="inline-flex items-center gap-1.5">
            <CheckCircle2 className="w-3.5 h-3.5 text-blue-700" />
            <span>주민등록등본 1통(3개월 이내)</span>
          </span>
          <span className="inline-flex items-center gap-1.5">
            <CheckCircle2 className="w-3.5 h-3.5 text-blue-700" />
            <span>기초연금수급확인서(해당자)</span>
          </span>
          <span className="inline-flex items-center gap-1.5">
            <CheckCircle2 className="w-3.5 h-3.5 text-blue-700" />
            <span>관련 면허·자격증 사본(해당자)</span>
          </span>
        </div>
      </section>

      {/* Organization Info & Contact */}
      <section className="bg-white border border-slate-200 rounded-lg p-6">
        <div className="flex flex-wrap items-start justify-between gap-4 pb-4 border-b border-slate-100">
          <div className="flex items-center gap-2">
            <Building2 className="w-4 h-4 text-blue-700 shrink-0" />
            <h3 className="text-base font-semibold text-slate-900">
              04. 천안시시니어클럽 기관 정보
            </h3>
          </div>
          <img
            src="/assets/aistudio/2026-11-27_13_42_06_04e39488.png"
            alt="사회복지법인 중문복지재단 천안시시니어클럽"
            referrerPolicy="no-referrer"
            className="h-7 w-auto object-contain"
          />
        </div>

        <div className="mt-5 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5 text-xs">
          <div className="space-y-1">
            <div className="flex items-center gap-1.5 font-semibold text-slate-500">
              <Building2 className="w-3.5 h-3.5" />
              <span>운영 법인 · 기관명</span>
            </div>
            <p className="text-sm font-semibold text-slate-900">
              사회복지법인 중문복지재단 천안시시니어클럽
            </p>
          </div>

          <div className="space-y-1">
            <div className="flex items-center gap-1.5 font-semibold text-slate-500">
              <MapPin className="w-3.5 h-3.5" />
              <span>방문 접수처 주소</span>
            </div>
            <p className="text-slate-900 leading-relaxed">
              충청남도 천안시 동남구 천안천공원3길 27-20, 어르신일자리복지센터 2층 (사직동)
            </p>
          </div>

          <div className="space-y-1">
            <div className="flex items-center gap-1.5 font-semibold text-slate-500">
              <Phone className="w-3.5 h-3.5" />
              <span>대표 전화번호</span>
            </div>
            <p className="text-sm font-semibold text-slate-900 tabular-nums">
              041-415-2000 / 041-415-2090
            </p>
          </div>

          <div className="space-y-1">
            <div className="flex items-center gap-1.5 font-semibold text-slate-500">
              <Clock className="w-3.5 h-3.5" />
              <span>상담 및 운영시간</span>
            </div>
            <p className="text-slate-900 tabular-nums">
              평일 09:00 ~ 18:00 (점심시간 12:00 ~ 13:00 / 주말·공휴일 휴무)
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}
