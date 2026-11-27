import { useState } from 'react';
import {
  ArrowRight,
  Baby,
  Building,
  Coffee,
  Cookie,
  CreditCard,
  ExternalLink,
  Flame,
  Flower2,
  HeartHandshake,
  Palette,
  Pizza,
  Recycle,
  School,
  ShieldAlert,
  ShieldCheck,
  Sprout,
  Stethoscope,
  Store,
  Trees,
  UserCheck,
  Utensils,
} from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import { ActiveTab, ApplicantRecord, ProgramCategory } from '../types/applicant';

interface ProgramGuideViewProps {
  records: ApplicantRecord[];
  onNavigateTab: (tab: ActiveTab) => void;
  onFilterCategoryAndNavigate: (category: ProgramCategory, targetTab: ActiveTab) => void;
}

type GuideSectionKey = '전체' | '노인공익활동사업' | '노인역량활용사업' | '공동체사업';

interface ProgramTeamIntro {
  name: string;
  locationOrTarget: string;
  description: string;
  icon: LucideIcon;
}

interface GuideCategorySection {
  key: Exclude<GuideSectionKey, '전체'>;
  categoryFilter: ProgramCategory;
  badgeText: string;
  subtitle: string;
  eligibility: string;
  workHours: string;
  compensation: string;
  overview: string;
  imageSrc: string;
  imageAlt: string;
  teams: ProgramTeamIntro[];
}

const GUIDE_SECTIONS: GuideCategorySection[] = [
  {
    key: '노인공익활동사업',
    categoryFilter: '노인공익활동',
    badgeText: '구 공익활동형',
    subtitle: '지역사회 공익 증진을 위한 어르신 봉사성 사회참여 일자리',
    eligibility: '만 65세 이상 기초연금수급자 (기준 충족 직역연금수급자 포함)',
    workHours: '월 30시간 이상 (일 3시간 이내)',
    compensation: '월 29만원 (활동비 기준)',
    overview:
      '어르신이 자기만족과 성취감을 높이고 건강 증진 및 지역사회 공익에 기여하기 위해 자발적으로 참여하는 활동입니다.',
    imageSrc: '/src/assets/images/guide_public_activity_1795757229021.jpg',
    imageAlt: '초등학교 등굣길 횡단보도에서 아동안전 지도를 수행하는 어르신들',
    teams: [
      {
        name: '학교가꿈이',
        locationOrTarget: '천안시 관내 초·중·고등학교',
        description:
          '관내 초·중·고등학교의 실내·외 환경 정리 및 화단·통학 공간 청결 유지 활동을 지원합니다.',
        icon: School,
      },
      {
        name: '급식돌봄이',
        locationOrTarget: '관내 초등학교 식생활관',
        description:
          '초등학교 급식실(식생활관) 내 배식 보조, 식탁 정리정돈 및 위생 관리를 지원합니다.',
        icon: Utensils,
      },
      {
        name: '아동안전돌봄이',
        locationOrTarget: '초등학교 주변 스쿨존',
        description:
          '등·하교 시간대 학교 주변 횡단보도 교통안전 지도와 어린이 안전 귀가 캠페인을 수행합니다.',
        icon: ShieldCheck,
      },
      {
        name: '마을사랑',
        locationOrTarget: '버스정류장 · 근린공원 · 천안천',
        description:
          '관내 주요 버스정류장, 공원, 하천변 등 공공시설 모니터링과 방역·환경 정비를 실시합니다.',
        icon: Trees,
      },
      {
        name: '도시농부',
        locationOrTarget: '도심 공동 텃밭 및 체험장',
        description:
          '유휴지 텃밭에서 친환경 농작물을 재배하고 수확물을 지역 취약계층에 전달하며 체험 프로그램을 운영합니다.',
        icon: Sprout,
      },
      {
        name: '에코천안',
        locationOrTarget: '관내 공공기관 · 지역사회',
        description:
          '종이팩(우유팩) 수거, 세척·건조 작업 및 자원순환 환경 캠페인을 통해 지역 ESG 실천에 참여합니다.',
        icon: Recycle,
      },
    ],
  },
  {
    key: '노인역량활용사업',
    categoryFilter: '노인역량활용',
    badgeText: '구 사회서비스형',
    subtitle: '어르신의 경력과 전문성을 활용한 공공·돌봄·안전 서비스 일자리',
    eligibility: '만 65세 이상 사업 특성 적합자 (일부 사업단 만 60세 이상 가능)',
    workHours: '주 15시간 · 월 60시간 이상',
    compensation: '월 76.1만원 수준 (주휴·연차수당 포함 기준)',
    overview:
      '어르신이 보유한 숙련 기술과 사회적 경력을 활용하여 교육·복지·금융·의료·안전 등 지역사회 도움이 필요한 영역에 전문 서비스를 제공합니다.',
    imageSrc: '/src/assets/images/guide_capability_service_1795757230773.jpg',
    imageAlt: '도서관 및 지역복지 안내 데스크에서 시민 상담을 지원하는 시니어 활동가',
    teams: [
      {
        name: '가스안전관리원',
        locationOrTarget: '천안시 LPG 가스 사용 가구',
        description:
          '지역 내 LPG 가스 사용 세대를 방문하여 가스 누출 여부, 호스 노후 상태 점검 및 안전 실태조사를 수행합니다.',
        icon: Flame,
      },
      {
        name: '시니어안전지킴이',
        locationOrTarget: '치안센터 · 관내 경로당',
        description:
          '치안센터 내방객 민원 안내를 보조하고 경로당 전기·소화 설비 및 시설물 안전 상태를 주기적으로 점검합니다.',
        icon: ShieldAlert,
      },
      {
        name: '시니어공공서비스지원단',
        locationOrTarget: '공공기관 · 행정복지센터',
        description:
          '천안 관내 공공기관 및 유관기관에 파견되어 민원인 안내, 서류 정리 등 공공행정 지원 업무를 수행합니다.',
        icon: Building,
      },
      {
        name: '보육시설 지원 사업단',
        locationOrTarget: '어린이집 · 유아돌봄 · 남산센터',
        description:
          '참사랑·아이사랑·어린이집돌봄이·유아돌봄·남산센터돌봄이 등으로 배치되어 영유아 보육 및 급식·생활 보조를 담당합니다.',
        icon: Baby,
      },
      {
        name: '시니어컨설턴트',
        locationOrTarget: '어르신일자리복지센터 및 상담창구',
        description:
          '노인일자리 및 취업 상담 창구에서 구직 희망 어르신 대상 초기 상담, 사업 안내 및 신청서 작성을 지원합니다.',
        icon: UserCheck,
      },
      {
        name: '시니어금융서비스지원단',
        locationOrTarget: '관내 금융기관 · 시니어 이용처',
        description:
          '금융기관 창구 및 ATM·무인단말기 이용 방법을 안내하고 고령층 대상 보이스피싱 예방 홍보 활동을 진행합니다.',
        icon: CreditCard,
      },
      {
        name: '공공의료 · 도서관서포터즈',
        locationOrTarget: '천안의료원 · 시립도서관',
        description:
          '천안의료원 내원 환자 진료 안내를 돕고, 지역 도서관 도서 배가·정리 및 이용자 안내 서비스를 제공합니다.',
        icon: Stethoscope,
      },
      {
        name: '발달장애인활동매니저 · 강사파견',
        locationOrTarget: '복지시설 · 지역아동센터 · 경로당',
        description:
          '발달장애인 일상·프로그램 활동을 보조하거나 바둑·보드게임 등 보유 재능을 살린 전문 강사로 파견됩니다.',
        icon: HeartHandshake,
      },
    ],
  },
  {
    key: '공동체사업',
    categoryFilter: '공동체사업단',
    badgeText: '구 시장형 사업단',
    subtitle: '소규모 매장·제조 사업단 공동 운영을 통한 연중 수익창출형 일자리',
    eligibility: '만 60세 이상 사업 특성 적합자 (위생·서비스 직무 적합자)',
    workHours: '사업단·매장별 교대 근무 (연중 운영)',
    compensation: '근로계약 기본급 + 사업단 수익 배분 (평균 56~64만원)',
    overview:
      '천안시시니어클럽이 직접 운영하는 카페·외식·식품제조·편의점·공예 매장에서 어르신들이 공동으로 상품을 생산·판매하여 일자리와 수익을 창출합니다.',
    imageSrc: '/src/assets/images/guide_community_cafe_1795757230860.jpg',
    imageAlt: '실버카페 매장에서 커피와 호두과자를 정성스럽게 준비하는 시니어 바리스타들',
    teams: [
      {
        name: '실버카페 남산의봄',
        locationOrTarget: '어르신일자리복지센터 1층 (사직동)',
        description:
          '시니어 바리스타가 직접 커피·전통차 음료를 제조하고 내방객에게 편안한 휴식 공간과 서비스를 제공합니다.',
        icon: Coffee,
      },
      {
        name: '실버카페 버들의봄',
        locationOrTarget: '대한노인회 천안시지회 1층',
        description:
          '대한노인회 방문 어르신과 지역 주민을 대상으로 시니어 바리스타가 음료 제조 및 매장 운영을 담당합니다.',
        icon: Coffee,
      },
      {
        name: 'Cafe 별무리 by The Bake',
        locationOrTarget: '천안 독립기념관 내',
        description:
          '독립기념관 방문객을 대상으로 전문 교육을 이수한 시니어 바리스타들이 커피와 베이커리를 제조·판매합니다.',
        icon: Coffee,
      },
      {
        name: '너두나두 호두과자',
        locationOrTarget: '천안 특산품 제조·판매 매장',
        description:
          '천안의 대표 특산품인 호두과자를 직접 반죽·제조·포장하여 판매하며 가족·단체 대상 만들기 체험 프로그램도 운영합니다.',
        icon: Cookie,
      },
      {
        name: '고기밥상',
        locationOrTarget: '천안 지역 농축산물 활용 한식당',
        description:
          '천안 지역 신선 농축산물을 활용해 정성껏 조리한 한식 메뉴를 제공하는 어르신 공동 운영 식당입니다.',
        icon: Utensils,
      },
      {
        name: '밥상피자',
        locationOrTarget: '수제 피자 제조 및 판매 사업단',
        description:
          '어르신들이 직접 도우와 토핑을 준비해 수제 피자를 굽고 매장 판매 및 지역 배달 서비스를 운영합니다.',
        icon: Pizza,
      },
      {
        name: '힐링 족욕카페 까멜리아',
        locationOrTarget: '족욕 체험 및 카페 매장',
        description:
          '방문객에게 따뜻한 족욕 힐링 체험과 차·음료를 함께 제공하는 특화 웰빙 카페 사업단입니다.',
        icon: Flower2,
      },
      {
        name: 'GS25 시니어동행편의점',
        locationOrTarget: '시니어 친화형 편의점 매장',
        description:
          '어르신 근무 환경에 맞춰 조성된 편의점에서 상품 검수·진열, 유통기한 관리 및 계산대 고객 응대를 수행합니다.',
        icon: Store,
      },
      {
        name: '별꽃공작소',
        locationOrTarget: '수공예 제작·판매 공방',
        description:
          '어르신의 손재주를 살려 생활 소품·공예품을 제작해 판매하고 지역사회 공예 체험 수업을 운영합니다.',
        icon: Palette,
      },
    ],
  },
];

export function ProgramGuideView({
  records,
  onNavigateTab,
  onFilterCategoryAndNavigate,
}: ProgramGuideViewProps) {
  const [selectedSection, setSelectedSection] = useState<GuideSectionKey>('전체');
  const [brokenImages, setBrokenImages] = useState<Record<string, boolean>>({});

  const visibleSections =
    selectedSection === '전체'
      ? GUIDE_SECTIONS
      : GUIDE_SECTIONS.filter((s) => s.key === selectedSection);

  return (
    <div className="space-y-6">
      {/* Header + Category Filter Tabs */}
      <section className="bg-white border border-slate-200 rounded-lg p-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <h2 className="text-base font-bold text-slate-900">
              천안시시니어클럽 사업안내
            </h2>
            <p className="mt-1 text-xs text-slate-500">
              노인공익활동사업 · 노인역량활용사업 · 공동체사업 별 운영 사업단 소개 및 활동 안내
            </p>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => onNavigateTab('applyInfo')}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-700 bg-white border border-slate-200 rounded-md hover:bg-slate-50 transition-colors whitespace-nowrap"
            >
              <span>신청·제외대상 안내 보기</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
            <a
              href="https://www.cascsniorclub.co.kr/"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-blue-700 bg-blue-50 border border-blue-200 rounded-md hover:bg-blue-100 transition-colors whitespace-nowrap"
            >
              <span>공식 홈페이지</span>
              <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
            </a>
          </div>
        </div>

        <div className="mt-5 flex flex-wrap items-center gap-1.5 p-1 bg-slate-100 rounded-md w-fit">
          {(
            [
              { key: '전체', label: '전체 보기 (3대 사업)' },
              { key: '노인공익활동사업', label: '노인공익활동사업' },
              { key: '노인역량활용사업', label: '노인역량활용사업' },
              { key: '공동체사업', label: '공동체사업' },
            ] as Array<{ key: GuideSectionKey; label: string }>
          ).map((tab) => (
            <button
              key={tab.key}
              type="button"
              onClick={() => setSelectedSection(tab.key)}
              className={`px-3 py-1.5 text-xs font-medium rounded-sm transition-colors whitespace-nowrap ${
                selectedSection === tab.key
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </section>

      {/* Sections for 노인공익활동사업, 노인역량활용사업, 공동체사업 */}
      {visibleSections.map((section, idx) => {
        const appliedCount = records.filter(
          (r) => r.category === section.categoryFilter
        ).length;
        const isImgBroken = brokenImages[section.key];

        return (
          <section
            key={section.key}
            className="bg-white border border-slate-200 rounded-lg overflow-hidden"
          >
            {/* Category Hero Split: Editorial Info + 16:9 Activity Photo */}
            <div className="grid grid-cols-1 lg:grid-cols-12 items-stretch border-b border-slate-200">
              <div className="lg:col-span-7 p-6 flex flex-col justify-between space-y-5">
                <div className="space-y-2">
                  <div className="flex items-center gap-2 text-xs text-slate-500">
                    <span className="font-mono-tabular font-semibold text-blue-700">
                      0{idx + 1}.
                    </span>
                    <span>{section.badgeText}</span>
                    <span aria-hidden="true">·</span>
                    <span>운영 사업단 {section.teams.length}개</span>
                  </div>
                  <h3 className="text-xl font-bold text-slate-900">
                    {section.key}
                  </h3>
                  <p className="text-xs leading-relaxed text-slate-600">
                    {section.subtitle} — {section.overview}
                  </p>
                </div>

                {/* 3-Column Key Specification Strip */}
                <dl className="grid grid-cols-1 sm:grid-cols-3 gap-4 bg-slate-50 border border-slate-100 rounded-md p-4 text-xs">
                  <div>
                    <dt className="font-semibold text-slate-500">참여자격</dt>
                    <dd className="mt-1 font-medium text-slate-900">
                      {section.eligibility}
                    </dd>
                  </div>
                  <div>
                    <dt className="font-semibold text-slate-500">근무·활동시간</dt>
                    <dd className="mt-1 font-medium text-slate-900 tabular-nums">
                      {section.workHours}
                    </dd>
                  </div>
                  <div>
                    <dt className="font-semibold text-slate-500">활동비 · 급여 기준</dt>
                    <dd className="mt-1 font-semibold text-emerald-700 tabular-nums">
                      {section.compensation}
                    </dd>
                  </div>
                </dl>

                <div className="flex flex-wrap items-center gap-4 pt-1">
                  <button
                    type="button"
                    onClick={() =>
                      onFilterCategoryAndNavigate(section.categoryFilter, 'programs')
                    }
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-white bg-blue-700 hover:bg-blue-800 rounded-md transition-colors whitespace-nowrap"
                  >
                    <span className="tabular-nums">
                      {section.key} 모집현황 보기 ({appliedCount}건)
                    </span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => onNavigateTab('matching')}
                    className="text-xs font-medium text-slate-600 hover:text-slate-900 whitespace-nowrap"
                  >
                    내 조건으로 맞춤 매칭 →
                  </button>
                </div>
              </div>

              {/* 16:9 Editorial Activity Image */}
              <div className="lg:col-span-5 bg-slate-100 relative min-h-[220px]">
                {!isImgBroken ? (
                  <img
                    src={section.imageSrc}
                    alt={section.imageAlt}
                    referrerPolicy="no-referrer"
                    onError={() =>
                      setBrokenImages((prev) => ({ ...prev, [section.key]: true }))
                    }
                    className="w-full h-full object-cover lg:absolute lg:inset-0"
                  />
                ) : (
                  <div className="w-full h-full flex flex-col items-center justify-center p-6 text-center bg-gradient-to-br from-slate-100 to-blue-50">
                    <span className="text-sm font-semibold text-slate-700">
                      {section.key}
                    </span>
                    <span className="mt-1 text-xs text-slate-500">
                      {section.subtitle}
                    </span>
                  </div>
                )}
              </div>
            </div>

            {/* Sub-Program Teams Grid with Icons */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 divide-y md:divide-y-0 md:gap-px bg-slate-200">
              {section.teams.map((team, tIdx) => {
                const TeamIcon = team.icon;
                return (
                  <div
                    key={team.name}
                    className="bg-white p-5 flex items-start gap-3.5"
                  >
                    <div
                      className="w-9 h-9 rounded-md bg-blue-50 border border-blue-100 flex items-center justify-center text-blue-700 shrink-0 mt-0.5"
                      aria-hidden="true"
                    >
                      <TeamIcon className="w-4 h-4" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2 text-[11px] text-slate-500">
                        <span className="font-mono-tabular font-medium text-slate-400">
                          {String(tIdx + 1).padStart(2, '0')}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span className="truncate">{team.locationOrTarget}</span>
                      </div>
                      <h4 className="mt-0.5 text-sm font-bold text-slate-900">
                        {team.name}
                      </h4>
                      <p className="mt-1 text-xs leading-relaxed text-slate-600">
                        {team.description}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          </section>
        );
      })}
    </div>
  );
}
