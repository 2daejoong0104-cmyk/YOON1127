import { useMemo, useRef, useState } from 'react';
import {
  Building2,
  Filter,
  Layers,
  MapPin,
  Maximize2,
  RotateCcw,
  X,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import { ApplicantRecord, FilterState, ProgramCategory } from '../types/applicant';
import { DISTRICTS, PROGRAM_CATEGORIES } from '../data/mockSeniorDb';
import { computeDistrictStats } from '../utils/analytics';

interface RegionalViewProps {
  records: ApplicantRecord[];
  filters: FilterState;
  onResetFilters: () => void;
  onSelectDistrictFilter: (district: string) => void;
  onSelectApplicant?: (applicant: ApplicantRecord) => void;
}

type MapMetric = 'applied' | 'selected' | 'pending' | 'perThousand';
type GuFilter = '전체' | '서북구' | '동남구';

interface MapRegionShape {
  district: string;
  shortLabel: string;
  group: '서북구' | '동남구';
  path: string;
  cx: number;
  cy: number;
}

interface DongNode {
  dong: string;
  district: string;
  x: number;
  y: number;
}

interface ClubHubPin {
  id: string;
  name: string;
  district: string;
  x: number;
  y: number;
  detail: string;
}

// Geometrically aligned Cheonan City 8-zone administrative choropleth map (640 x 490)
const CHEONAN_MAP_SHAPES: MapRegionShape[] = [
  {
    district: '서북구 성환·직산',
    shortLabel: '성환·직산',
    group: '서북구',
    path: 'M 95 70 L 185 28 L 360 22 L 505 58 L 565 130 L 445 168 L 325 152 L 165 168 L 68 175 Z',
    cx: 305,
    cy: 98,
  },
  {
    district: '서북구 불당권',
    shortLabel: '불당권',
    group: '서북구',
    path: 'M 68 175 L 165 168 L 195 258 L 105 275 L 55 230 Z',
    cx: 124,
    cy: 222,
  },
  {
    district: '서북구 성정·백석',
    shortLabel: '성정·백석',
    group: '서북구',
    path: 'M 165 168 L 325 152 L 335 235 L 235 248 L 195 258 Z',
    cx: 256,
    cy: 204,
  },
  {
    district: '서북구 쌍용권',
    shortLabel: '쌍용권',
    group: '서북구',
    path: 'M 105 275 L 195 258 L 235 248 L 232 342 L 135 352 L 88 315 Z',
    cx: 168,
    cy: 304,
  },
  {
    district: '동남구 원도심',
    shortLabel: '원도심',
    group: '동남구',
    path: 'M 235 248 L 335 235 L 348 335 L 232 342 Z',
    cx: 288,
    cy: 290,
  },
  {
    district: '동남구 신부·청룡',
    shortLabel: '신부·청룡',
    group: '동남구',
    path: 'M 325 152 L 445 168 L 435 355 L 348 335 L 335 235 Z',
    cx: 386,
    cy: 250,
  },
  {
    district: '동남구 신방·일봉',
    shortLabel: '신방·일봉',
    group: '동남구',
    path: 'M 135 352 L 232 342 L 348 335 L 325 462 L 190 468 L 118 410 Z',
    cx: 236,
    cy: 404,
  },
  {
    district: '동남구 목천·병천',
    shortLabel: '목천·병천',
    group: '동남구',
    path: 'M 445 168 L 565 130 L 598 255 L 555 395 L 435 465 L 325 462 L 348 335 L 435 355 Z',
    cx: 488,
    cy: 305,
  },
];

const DONG_NODES: DongNode[] = [
  // 성환·직산
  { dong: '성환읍', district: '서북구 성환·직산', x: 145, y: 122 },
  { dong: '직산읍', district: '서북구 성환·직산', x: 222, y: 136 },
  { dong: '성거읍', district: '서북구 성환·직산', x: 396, y: 92 },
  { dong: '입장면', district: '서북구 성환·직산', x: 482, y: 108 },
  // 불당권
  { dong: '불당1동', district: '서북구 불당권', x: 152, y: 196 },
  { dong: '불당2동', district: '서북구 불당권', x: 96, y: 238 },
  // 성정·백석
  { dong: '백석동', district: '서북구 성정·백석', x: 192, y: 190 },
  { dong: '부성1동', district: '서북구 성정·백석', x: 298, y: 174 },
  { dong: '성정1동', district: '서북구 성정·백석', x: 302, y: 224 },
  { dong: '성정2동', district: '서북구 성정·백석', x: 220, y: 234 },
  // 쌍용권
  { dong: '쌍용1동', district: '서북구 쌍용권', x: 212, y: 274 },
  { dong: '쌍용2동', district: '서북구 쌍용권', x: 128, y: 286 },
  { dong: '쌍용3동', district: '서북구 쌍용권', x: 194, y: 328 },
  // 원도심
  { dong: '문성동', district: '동남구 원도심', x: 274, y: 256 },
  { dong: '중앙동', district: '동남구 원도심', x: 252, y: 280 },
  { dong: '사직동', district: '동남구 원도심', x: 258, y: 324 },
  { dong: '원성1동', district: '동남구 원도심', x: 322, y: 266 },
  { dong: '원성2동', district: '동남구 원도심', x: 322, y: 318 },
  // 신부·청룡
  { dong: '신부동', district: '동남구 신부·청룡', x: 368, y: 186 },
  { dong: '구성동', district: '동남구 신부·청룡', x: 416, y: 226 },
  { dong: '청수동', district: '동남구 신부·청룡', x: 364, y: 296 },
  { dong: '청당동', district: '동남구 신부·청룡', x: 408, y: 326 },
  // 신방·일봉
  { dong: '봉명동', district: '동남구 신방·일봉', x: 174, y: 368 },
  { dong: '일봉동', district: '동남구 신방·일봉', x: 288, y: 366 },
  { dong: '용곡동', district: '동남구 신방·일봉', x: 306, y: 424 },
  { dong: '신방동', district: '동남구 신방·일봉', x: 176, y: 432 },
  // 목천·병천
  { dong: '목천읍', district: '동남구 목천·병천', x: 458, y: 248 },
  { dong: '북면', district: '동남구 목천·병천', x: 530, y: 194 },
  { dong: '병천면', district: '동남구 목천·병천', x: 542, y: 348 },
  { dong: '풍세면', district: '동남구 목천·병천', x: 392, y: 426 },
];

const CLUB_HUB_PINS: ClubHubPin[] = [
  {
    id: 'hq',
    name: '시니어클럽 본부 · 남산의봄',
    district: '동남구 원도심',
    x: 268,
    y: 332,
    detail: '어르신일자리복지센터 2층(사직동) · 실버카페 남산의봄 운영',
  },
  {
    id: 'beodeul',
    name: '실버카페 버들의봄',
    district: '서북구 성정·백석',
    x: 268,
    y: 174,
    detail: '대한노인회 천안시지회 1층 · 공동체사업단 카페',
  },
  {
    id: 'byeolmuri',
    name: 'Cafe 별무리',
    district: '동남구 목천·병천',
    x: 472,
    y: 274,
    detail: '천안 독립기념관 내 · 커피·베이커리 공동체사업단',
  },
];

const CHOROPLETH_STEPS = [
  { fill: '#eff6ff', textDark: true, label: '매우 낮음' },
  { fill: '#bfdbfe', textDark: true, label: '낮음' },
  { fill: '#60a5fa', textDark: true, label: '보통' },
  { fill: '#2563eb', textDark: false, label: '높음' },
  { fill: '#1e3a8a', textDark: false, label: '매우 높음' },
];

const SVG_W = 640;
const SVG_H = 490;

export function RegionalView({
  records,
  filters,
  onResetFilters,
  onSelectDistrictFilter,
  onSelectApplicant,
}: RegionalViewProps) {
  const [metric, setMetric] = useState<MapMetric>('applied');
  const [guFilter, setGuFilter] = useState<GuFilter>('전체');
  const [mapCategoryFilter, setMapCategoryFilter] = useState<ProgramCategory | '전체'>('전체');
  const [showDongNodes, setShowDongNodes] = useState<boolean>(true);
  const [showClubHubs, setShowClubHubs] = useState<boolean>(true);

  const [inspectedDistrict, setInspectedDistrict] = useState<string>('동남구 원도심');
  const [selectedDong, setSelectedDong] = useState<string | null>(null);

  const [hoveredTarget, setHoveredTarget] = useState<
    | { type: 'district'; district: string }
    | { type: 'dong'; dong: string; district: string }
    | { type: 'hub'; hub: ClubHubPin }
    | null
  >(null);
  const [tooltipPos, setTooltipPos] = useState<{ x: number; y: number }>({ x: 0, y: 0 });

  // Interactive Zoom & Pan state
  const [zoom, setZoom] = useState<number>(1);
  const [pan, setPan] = useState<{ x: number; y: number }>({ x: 0, y: 0 });
  const [isDragging, setIsDragging] = useState<boolean>(false);
  const mapContainerRef = useRef<HTMLDivElement | null>(null);
  const dragStateRef = useRef<{
    active: boolean;
    moved: boolean;
    startX: number;
    startY: number;
    originPanX: number;
    originPanY: number;
  }>({
    active: false,
    moved: false,
    startX: 0,
    startY: 0,
    originPanX: 0,
    originPanY: 0,
  });

  // Apply optional local map category overlay on top of global filtered records
  const mapRecords = useMemo(() => {
    if (mapCategoryFilter === '전체') return records;
    return records.filter((r) => r.category === mapCategoryFilter);
  }, [records, mapCategoryFilter]);

  const districtStats = useMemo(() => computeDistrictStats(mapRecords), [mapRecords]);
  const totalApplied = mapRecords.length;

  const activeDistrictName =
    filters.district !== '전체' ? filters.district : inspectedDistrict;

  const activeDistrictRecords = useMemo(
    () => mapRecords.filter((r) => r.district === activeDistrictName),
    [mapRecords, activeDistrictName]
  );

  // Per-dong aggregate counts across the active map records
  const dongStatsMap = useMemo(() => {
    const map = new Map<
      string,
      { applied: number; selected: number; waiting: number; avgAge: number; ageSum: number }
    >();
    DONG_NODES.forEach((n) => {
      map.set(n.dong, { applied: 0, selected: 0, waiting: 0, avgAge: 0, ageSum: 0 });
    });
    mapRecords.forEach((r) => {
      const prev = map.get(r.dong) || {
        applied: 0,
        selected: 0,
        waiting: 0,
        avgAge: 0,
        ageSum: 0,
      };
      prev.applied += 1;
      if (r.status === '선발확정') prev.selected += 1;
      if (r.status === '대기') prev.waiting += 1;
      prev.ageSum += r.age;
      prev.avgAge = prev.ageSum / prev.applied;
      map.set(r.dong, prev);
    });
    return map;
  }, [mapRecords]);

  if (records.length === 0) {
    return (
      <div className="bg-white border border-slate-200 rounded-lg p-12 text-center">
        <p className="text-base font-semibold text-slate-900">
          선택된 조건에 해당하는 지역별 신청 데이터가 없습니다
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

  const getMetricValue = (districtName: string): number => {
    const stat = districtStats.find((s) => s.district === districtName);
    if (!stat) return 0;
    if (metric === 'applied') return stat.applied;
    if (metric === 'selected') return stat.selected;
    if (metric === 'pending') return stat.waiting + stat.supplement + stat.pending;
    return stat.seniorPopulation > 0
      ? (stat.applied / stat.seniorPopulation) * 1000
      : 0;
  };

  const metricValues = CHEONAN_MAP_SHAPES.map((s) => getMetricValue(s.district));
  const minVal = Math.min(...metricValues);
  const maxVal = Math.max(...metricValues, 1);

  const getStepForValue = (val: number) => {
    if (val === 0) return CHOROPLETH_STEPS[0];
    if (maxVal === minVal) return CHOROPLETH_STEPS[2];
    const ratio = (val - minVal) / (maxVal - minVal);
    const idx = Math.min(4, Math.floor(ratio * 4.99));
    return CHOROPLETH_STEPS[idx];
  };

  const formatMetricValue = (val: number) => {
    if (metric === 'perThousand') return `${val.toFixed(1)}‰`;
    return `${Math.round(val)}건`;
  };

  // Clamp pan coordinates so map stays within reasonable bounds
  const clampPan = (x: number, y: number, targetZoom: number) => {
    const maxPanX = ((targetZoom - 1) * SVG_W) / 2 + 80;
    const maxPanY = ((targetZoom - 1) * SVG_H) / 2 + 60;
    return {
      x: Math.max(-maxPanX, Math.min(maxPanX, x)),
      y: Math.max(-maxPanY, Math.min(maxPanY, y)),
    };
  };

  const handleZoomIn = () => {
    const nextZoom = Math.min(2.4, Number((zoom + 0.35).toFixed(2)));
    setZoom(nextZoom);
    setPan((prev) => clampPan(prev.x, prev.y, nextZoom));
  };

  const handleZoomOut = () => {
    const nextZoom = Math.max(1, Number((zoom - 0.35).toFixed(2)));
    setZoom(nextZoom);
    if (nextZoom === 1) {
      setPan({ x: 0, y: 0 });
    } else {
      setPan((prev) => clampPan(prev.x, prev.y, nextZoom));
    }
  };

  const handleResetView = () => {
    setZoom(1);
    setPan({ x: 0, y: 0 });
    setGuFilter('전체');
    setSelectedDong(null);
    setMapCategoryFilter('전체');
  };

  const handleFocusDistrict = (shape: MapRegionShape, shouldZoom = false) => {
    if (dragStateRef.current.moved) return;
    setInspectedDistrict(shape.district);
    setSelectedDong(null);
    if (shouldZoom) {
      const nextZoom = 1.75;
      const dx = (SVG_W / 2 - shape.cx) * (nextZoom - 0.45);
      const dy = (SVG_H / 2 - shape.cy) * (nextZoom - 0.45);
      setZoom(nextZoom);
      setPan(clampPan(dx, dy, nextZoom));
    }
  };

  const handleGuSwitch = (nextGu: GuFilter) => {
    setGuFilter(nextGu);
    setSelectedDong(null);
    if (nextGu !== '전체') {
      const currentShape = CHEONAN_MAP_SHAPES.find((s) => s.district === activeDistrictName);
      if (!currentShape || currentShape.group !== nextGu) {
        const firstInGu = CHEONAN_MAP_SHAPES.find((s) => s.group === nextGu);
        if (firstInGu) setInspectedDistrict(firstInGu.district);
      }
      // Subtle focus zoom toward 서북구 or 동남구
      const nextZoom = 1.25;
      const focusPan =
        nextGu === '서북구' ? { x: 85, y: 45 } : { x: -65, y: -40 };
      setZoom(nextZoom);
      setPan(clampPan(focusPan.x, focusPan.y, nextZoom));
    } else {
      setZoom(1);
      setPan({ x: 0, y: 0 });
    }
  };

  // Pointer drag handlers for interactive panning
  const handleSvgPointerDown = (e: React.PointerEvent<SVGSVGElement>) => {
    if (e.button !== 0) return;
    dragStateRef.current = {
      active: true,
      moved: false,
      startX: e.clientX,
      startY: e.clientY,
      originPanX: pan.x,
      originPanY: pan.y,
    };
  };

  const handleMapMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (mapContainerRef.current) {
      const rect = mapContainerRef.current.getBoundingClientRect();
      setTooltipPos({
        x: Math.min(Math.max(e.clientX - rect.left + 14, 12), rect.width - 245),
        y: Math.min(Math.max(e.clientY - rect.top - 16, 12), rect.height - 150),
      });
    }

    if (dragStateRef.current.active) {
      const dx = e.clientX - dragStateRef.current.startX;
      const dy = e.clientY - dragStateRef.current.startY;
      if (Math.hypot(dx, dy) > 4) {
        dragStateRef.current.moved = true;
        setIsDragging(true);
        const factor = 1 / Math.max(zoom * 0.85, 1);
        setPan(
          clampPan(
            dragStateRef.current.originPanX + dx * factor,
            dragStateRef.current.originPanY + dy * factor,
            zoom
          )
        );
      }
    }
  };

  const handleMapPointerUp = () => {
    dragStateRef.current.active = false;
    setIsDragging(false);
    setTimeout(() => {
      dragStateRef.current.moved = false;
    }, 0);
  };

  // Detail stats for the inspected zone
  const activeStat = districtStats.find((d) => d.district === activeDistrictName);
  const activeDef = DISTRICTS.find((d) => d.district === activeDistrictName);
  const dongBreakdown = (() => {
    const counts = new Map<string, number>();
    if (activeDef) {
      activeDef.dongs.forEach((d) => counts.set(d, 0));
    }
    activeDistrictRecords.forEach((r) => {
      counts.set(r.dong, (counts.get(r.dong) || 0) + 1);
    });
    return Array.from(counts.entries())
      .map(([dong, count]) => ({ dong, count }))
      .sort((a, b) => b.count - a.count);
  })();
  const maxDongCount = Math.max(...dongBreakdown.map((d) => d.count), 1);

  const categoryBreakdown = PROGRAM_CATEGORIES.map((cat) => ({
    category: cat,
    count: records.filter(
      (r) => r.district === activeDistrictName && r.category === cat
    ).length,
  }));

  const activeAvgAge =
    activeDistrictRecords.length > 0
      ? activeDistrictRecords.reduce((s, r) => s + r.age, 0) /
        activeDistrictRecords.length
      : 0;

  // Sample applicants when a specific dong is selected
  const selectedDongRecords = useMemo(() => {
    if (!selectedDong) return [];
    return activeDistrictRecords
      .filter((r) => r.dong === selectedDong)
      .sort((a, b) => b.score - a.score)
      .slice(0, 4);
  }, [activeDistrictRecords, selectedDong]);

  // Helper for hover tooltip content
  const getTopProgramInDistrict = (districtName: string) => {
    const counts = new Map<string, number>();
    mapRecords
      .filter((r) => r.district === districtName)
      .forEach((r) => counts.set(r.subProgram, (counts.get(r.subProgram) || 0) + 1));
    const sorted = Array.from(counts.entries()).sort((a, b) => b[1] - a[1]);
    return sorted[0] ? `${sorted[0][0]} (${sorted[0][1]}건)` : '데이터 없음';
  };

  const maxDongNodeCount = Math.max(
    ...Array.from(dongStatsMap.values()).map((d) => d.applied),
    1
  );

  // Compute SVG transform centered at SVG center + pan offset
  const svgTransform = `translate(${SVG_W / 2 + pan.x}, ${SVG_H / 2 + pan.y}) scale(${zoom}) translate(${-SVG_W / 2}, ${-SVG_H / 2})`;

  return (
    <div className="space-y-6">
      {/* Top Split: Interactive Cheonan Choropleth Map + Selected Zone Breakdown */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        {/* Map Canvas */}
        <section className="lg:col-span-7 bg-white border border-slate-200 rounded-lg p-6 flex flex-col justify-between">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <h2 className="text-base font-semibold text-slate-900">
                01. 천안시 권역별 노인일자리 신청 분포 지도
              </h2>
              <p className="mt-0.5 text-xs text-slate-500">
                권역 클릭 시 우측 상세 갱신 · 더블클릭 시 확대 · 드래그로 지도 이동
              </p>
            </div>

            <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-md">
              {(
                [
                  { id: 'applied', label: '신청 건수' },
                  { id: 'selected', label: '선발확정' },
                  { id: 'pending', label: '대기·심사' },
                  { id: 'perThousand', label: '고령인구 신청률' },
                ] as Array<{ id: MapMetric; label: string }>
              ).map((m) => (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => setMetric(m.id)}
                  className={`px-2.5 py-1 text-xs font-medium rounded-sm transition-colors whitespace-nowrap ${
                    metric === m.id
                      ? 'bg-white text-slate-900 shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {m.label}
                </button>
              ))}
            </div>
          </div>

          {/* Interactive Map Canvas + Toolbar */}
          <div
            ref={mapContainerRef}
            onMouseMove={handleMapMouseMove}
            onMouseLeave={() => {
              setHoveredTarget(null);
              handleMapPointerUp();
            }}
            onPointerUp={handleMapPointerUp}
            className="mt-4 relative bg-slate-50/70 border border-slate-100 rounded-md p-3 overflow-hidden"
          >
            {/* Interactive Map Controls Bar */}
            <div className="flex flex-wrap items-center justify-between gap-2 pb-2 mb-2 border-b border-slate-200/70">
              <div className="flex flex-wrap items-center gap-2">
                {/* Gu Focus Switcher */}
                <div className="flex items-center gap-0.5 p-0.5 bg-white border border-slate-200 rounded-md">
                  {(['전체', '서북구', '동남구'] as GuFilter[]).map((g) => (
                    <button
                      key={g}
                      type="button"
                      onClick={() => handleGuSwitch(g)}
                      className={`px-2 py-1 text-[11px] font-medium rounded-xs transition-colors whitespace-nowrap ${
                        guFilter === g
                          ? 'bg-slate-900 text-white'
                          : 'text-slate-600 hover:text-slate-900'
                      }`}
                    >
                      {g}
                    </button>
                  ))}
                </div>

                {/* Layer Toggles */}
                <button
                  type="button"
                  onClick={() => setShowDongNodes((v) => !v)}
                  className={`inline-flex items-center gap-1 px-2.5 py-1 text-[11px] font-medium rounded-md border transition-colors whitespace-nowrap ${
                    showDongNodes
                      ? 'bg-blue-50 border-blue-200 text-blue-800'
                      : 'bg-white border-slate-200 text-slate-600 hover:text-slate-900'
                  }`}
                >
                  <Layers className="w-3 h-3" />
                  <span>읍·면·동 거점</span>
                </button>

                <button
                  type="button"
                  onClick={() => setShowClubHubs((v) => !v)}
                  className={`inline-flex items-center gap-1 px-2.5 py-1 text-[11px] font-medium rounded-md border transition-colors whitespace-nowrap ${
                    showClubHubs
                      ? 'bg-rose-50 border-rose-200 text-rose-800'
                      : 'bg-white border-slate-200 text-slate-600 hover:text-slate-900'
                  }`}
                >
                  <Building2 className="w-3 h-3" />
                  <span>주요 사업거점</span>
                </button>

                {mapCategoryFilter !== '전체' && (
                  <button
                    type="button"
                    onClick={() => setMapCategoryFilter('전체')}
                    className="inline-flex items-center gap-1 px-2 py-1 text-[11px] font-medium bg-amber-50 border border-amber-200 text-amber-800 rounded-md hover:bg-amber-100 transition-colors whitespace-nowrap"
                  >
                    <span>유형: {mapCategoryFilter}</span>
                    <X className="w-3 h-3" />
                  </button>
                )}
              </div>

              {/* Zoom & Reset Controls */}
              <div className="flex items-center gap-1 bg-white border border-slate-200 rounded-md p-0.5 shrink-0">
                <button
                  type="button"
                  onClick={handleZoomOut}
                  disabled={zoom <= 1}
                  aria-label="지도 축소"
                  className="p-1 text-slate-600 hover:text-slate-900 disabled:opacity-35 disabled:cursor-not-allowed rounded-xs"
                >
                  <ZoomOut className="w-3.5 h-3.5" />
                </button>
                <span className="px-1.5 text-[11px] font-mono-tabular font-medium text-slate-700 min-w-[40px] text-center">
                  {Math.round(zoom * 100)}%
                </span>
                <button
                  type="button"
                  onClick={handleZoomIn}
                  disabled={zoom >= 2.4}
                  aria-label="지도 확대"
                  className="p-1 text-slate-600 hover:text-slate-900 disabled:opacity-35 disabled:cursor-not-allowed rounded-xs"
                >
                  <ZoomIn className="w-3.5 h-3.5" />
                </button>
                {(zoom > 1 || guFilter !== '전체' || mapCategoryFilter !== '전체' || selectedDong) && (
                  <button
                    type="button"
                    onClick={handleResetView}
                    aria-label="지도 보기 초기화"
                    title="지도 보기 초기화"
                    className="p-1 text-blue-700 hover:bg-blue-50 rounded-xs border-l border-slate-200 pl-1.5"
                  >
                    <Maximize2 className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            </div>

            <svg
              viewBox={`0 0 ${SVG_W} ${SVG_H}`}
              onPointerDown={handleSvgPointerDown}
              className={`w-full h-auto max-h-[410px] select-none touch-none ${
                isDragging ? 'cursor-grabbing' : zoom > 1 ? 'cursor-grab' : 'cursor-default'
              }`}
              role="img"
              aria-label="천안시 권역별 노인일자리 신청 분포 인터랙티브 지도"
            >
              <g transform={svgTransform} className="transition-transform duration-150 ease-out">
                {/* District Polygons */}
                {CHEONAN_MAP_SHAPES.map((shape) => {
                  const stat = districtStats.find((s) => s.district === shape.district);
                  const val = getMetricValue(shape.district);
                  const step = getStepForValue(val);
                  const share =
                    totalApplied > 0 && stat ? (stat.applied / totalApplied) * 100 : 0;
                  const isSelected = activeDistrictName === shape.district;
                  const isFiltered = filters.district === shape.district;
                  const isAdjacent = activeDef?.adjacentDistricts.includes(shape.district);
                  const isHovered =
                    hoveredTarget?.type === 'district' &&
                    hoveredTarget.district === shape.district;
                  const isDimmed = guFilter !== '전체' && shape.group !== guFilter;

                  return (
                    <g
                      key={shape.district}
                      onMouseEnter={() =>
                        setHoveredTarget({ type: 'district', district: shape.district })
                      }
                      onClick={() => handleFocusDistrict(shape, false)}
                      onDoubleClick={() => handleFocusDistrict(shape, true)}
                      role="button"
                      tabIndex={0}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' || e.key === ' ') {
                          e.preventDefault();
                          handleFocusDistrict(shape, false);
                        }
                      }}
                      style={{ opacity: isDimmed ? 0.28 : 1 }}
                      className="cursor-pointer focus:outline-none transition-opacity duration-200"
                    >
                      <path
                        d={shape.path}
                        fill={step.fill}
                        stroke={
                          isSelected || isFiltered
                            ? '#0f172a'
                            : isHovered
                              ? '#1d4ed8'
                              : isAdjacent
                                ? '#64748b'
                                : '#ffffff'
                        }
                        strokeWidth={isSelected || isFiltered ? 3 : isHovered ? 2.6 : 2}
                        strokeDasharray={
                          isAdjacent && !isSelected && !isHovered ? '5 3' : undefined
                        }
                        strokeLinejoin="round"
                        className="transition-all duration-150"
                      />
                      <text
                        x={shape.cx}
                        y={shape.cy - 10}
                        textAnchor="middle"
                        className={`text-[12px] font-bold pointer-events-none ${
                          step.textDark ? 'fill-slate-900' : 'fill-white'
                        }`}
                      >
                        {shape.shortLabel}
                      </text>
                      <text
                        x={shape.cx}
                        y={shape.cy + 8}
                        textAnchor="middle"
                        className={`text-[13px] font-bold font-mono pointer-events-none ${
                          step.textDark ? 'fill-blue-900' : 'fill-white'
                        }`}
                      >
                        {formatMetricValue(val)}
                      </text>
                      <text
                        x={shape.cx}
                        y={shape.cy + 23}
                        textAnchor="middle"
                        className={`text-[10px] font-mono pointer-events-none ${
                          step.textDark ? 'fill-slate-600' : 'fill-blue-100'
                        }`}
                      >
                        {share.toFixed(1)}%
                      </text>
                    </g>
                  );
                })}

                {/* Interactive Eup/Myeon/Dong Bubble Nodes */}
                {showDongNodes &&
                  DONG_NODES.map((node) => {
                    const shape = CHEONAN_MAP_SHAPES.find((s) => s.district === node.district);
                    const isDimmed = guFilter !== '전체' && shape?.group !== guFilter;
                    const stat = dongStatsMap.get(node.dong);
                    const count = stat?.applied || 0;
                    const isDongActive = selectedDong === node.dong;
                    const isParentSelected = activeDistrictName === node.district;
                    const radius = Math.max(
                      3.2,
                      Math.min(7.5, 3 + (count / maxDongNodeCount) * 4.5)
                    );

                    return (
                      <g
                        key={node.dong}
                        style={{ opacity: isDimmed ? 0.2 : isParentSelected ? 1 : 0.78 }}
                        onMouseEnter={(e) => {
                          e.stopPropagation();
                          setHoveredTarget({
                            type: 'dong',
                            dong: node.dong,
                            district: node.district,
                          });
                        }}
                        onMouseLeave={() =>
                          setHoveredTarget({ type: 'district', district: node.district })
                        }
                        onClick={(e) => {
                          e.stopPropagation();
                          if (dragStateRef.current.moved) return;
                          setInspectedDistrict(node.district);
                          setSelectedDong((prev) => (prev === node.dong ? null : node.dong));
                        }}
                        className="cursor-pointer transition-opacity duration-150"
                      >
                        {isDongActive && (
                          <circle
                            cx={node.x}
                            cy={node.y}
                            r={radius + 4}
                            fill="none"
                            stroke="#d97706"
                            strokeWidth={2}
                          />
                        )}
                        <circle
                          cx={node.x}
                          cy={node.y}
                          r={radius}
                          fill={isDongActive ? '#f59e0b' : '#ffffff'}
                          stroke={isDongActive ? '#92400e' : '#1e293b'}
                          strokeWidth={1.4}
                        />
                        {(isParentSelected || zoom >= 1.35 || isDongActive) && (
                          <text
                            x={node.x}
                            y={node.y - radius - 3}
                            textAnchor="middle"
                            className="text-[8.5px] font-semibold fill-slate-900 pointer-events-none"
                            style={{
                              paintOrder: 'stroke',
                              stroke: '#ffffff',
                              strokeWidth: '2.5px',
                            }}
                          >
                            {node.dong}
                          </text>
                        )}
                      </g>
                    );
                  })}

                {/* Cheonan Senior Club Landmark Hubs */}
                {showClubHubs &&
                  CLUB_HUB_PINS.map((hub) => {
                    const shape = CHEONAN_MAP_SHAPES.find((s) => s.district === hub.district);
                    const isDimmed = guFilter !== '전체' && shape?.group !== guFilter;
                    return (
                      <g
                        key={hub.id}
                        style={{ opacity: isDimmed ? 0.25 : 1 }}
                        onMouseEnter={(e) => {
                          e.stopPropagation();
                          setHoveredTarget({ type: 'hub', hub });
                        }}
                        onMouseLeave={() =>
                          setHoveredTarget({ type: 'district', district: hub.district })
                        }
                        onClick={(e) => {
                          e.stopPropagation();
                          if (dragStateRef.current.moved) return;
                          setInspectedDistrict(hub.district);
                          setSelectedDong(null);
                        }}
                        className="cursor-pointer"
                      >
                        <circle
                          cx={hub.x}
                          cy={hub.y}
                          r={5}
                          fill="#dc2626"
                          stroke="#ffffff"
                          strokeWidth={1.8}
                        />
                        <text
                          x={hub.x}
                          y={hub.y + 13}
                          textAnchor="middle"
                          className="text-[8.5px] font-bold fill-rose-900 pointer-events-none"
                          style={{
                            paintOrder: 'stroke',
                            stroke: '#ffffff',
                            strokeWidth: '2.5px',
                          }}
                        >
                          {hub.name.split(' · ')[0]}
                        </text>
                      </g>
                    );
                  })}
              </g>
            </svg>

            {/* Floating Hover Tooltip */}
            {hoveredTarget && !isDragging && (
              <div
                style={{ left: `${tooltipPos.x}px`, top: `${tooltipPos.y}px` }}
                className="pointer-events-none absolute z-20 w-56 bg-slate-900 text-white rounded-md p-3 shadow-lg border border-slate-700 text-xs space-y-1.5"
              >
                {hoveredTarget.type === 'district' && (() => {
                  const stat = districtStats.find(
                    (s) => s.district === hoveredTarget.district
                  );
                  const share =
                    totalApplied > 0 && stat ? (stat.applied / totalApplied) * 100 : 0;
                  const perThousand =
                    stat && stat.seniorPopulation > 0
                      ? (stat.applied / stat.seniorPopulation) * 1000
                      : 0;

                  return (
                    <>
                      <div className="flex items-center justify-between gap-2 border-b border-slate-700 pb-1.5">
                        <span className="font-bold text-white">
                          {hoveredTarget.district}
                        </span>
                        <span className="font-mono-tabular text-blue-300 font-semibold">
                          {share.toFixed(1)}%
                        </span>
                      </div>
                      <div className="grid grid-cols-2 gap-x-2 gap-y-1 tabular-nums text-[11px]">
                        <span className="text-slate-400">총 신청</span>
                        <span className="text-right font-semibold">{stat?.applied || 0}건</span>
                        <span className="text-slate-400">선발 / 대기</span>
                        <span className="text-right">
                          <span className="text-emerald-400 font-semibold">
                            {stat?.selected || 0}
                          </span>
                          {' / '}
                          <span className="text-amber-300">{stat?.waiting || 0}</span>명
                        </span>
                        <span className="text-slate-400">천명당 신청률</span>
                        <span className="text-right">{perThousand.toFixed(1)}‰</span>
                        <span className="text-slate-400">평균 배점</span>
                        <span className="text-right">{(stat?.avgScore || 0).toFixed(1)}점</span>
                      </div>
                      <div className="pt-1 border-t border-slate-800 text-[10px] text-slate-300 truncate">
                        최다 신청: {getTopProgramInDistrict(hoveredTarget.district)}
                      </div>
                    </>
                  );
                })()}

                {hoveredTarget.type === 'dong' && (() => {
                  const dStat = dongStatsMap.get(hoveredTarget.dong);
                  return (
                    <>
                      <div className="flex items-center justify-between gap-2 border-b border-slate-700 pb-1.5">
                        <span className="font-bold text-white">{hoveredTarget.dong}</span>
                        <span className="text-[10px] text-slate-400">
                          {hoveredTarget.district}
                        </span>
                      </div>
                      <div className="grid grid-cols-2 gap-x-2 gap-y-1 tabular-nums text-[11px]">
                        <span className="text-slate-400">신청 건수</span>
                        <span className="text-right font-semibold text-blue-300">
                          {dStat?.applied || 0}건
                        </span>
                        <span className="text-slate-400">선발 / 대기</span>
                        <span className="text-right">
                          {dStat?.selected || 0}명 / {dStat?.waiting || 0}명
                        </span>
                        <span className="text-slate-400">평균 연령</span>
                        <span className="text-right">
                          {(dStat?.avgAge || 0) > 0 ? `${dStat?.avgAge.toFixed(1)}세` : '-'}
                        </span>
                      </div>
                      <div className="pt-1 border-t border-slate-800 text-[10px] text-amber-300">
                        클릭하여 해당 읍·면·동 신청자 조회
                      </div>
                    </>
                  );
                })()}

                {hoveredTarget.type === 'hub' && (
                  <>
                    <div className="flex items-center gap-1.5 font-bold text-rose-300">
                      <MapPin className="w-3.5 h-3.5 shrink-0" />
                      <span>{hoveredTarget.hub.name}</span>
                    </div>
                    <p className="text-[11px] leading-relaxed text-slate-300">
                      {hoveredTarget.hub.detail}
                    </p>
                  </>
                )}
              </div>
            )}

            {/* Choropleth Legend */}
            <div className="mt-2 pt-2 border-t border-slate-200/70 flex flex-wrap items-center justify-between gap-2 px-2 text-[11px] text-slate-600">
              <div className="flex items-center gap-1.5">
                <span className="text-slate-500 mr-1">분포 밀도:</span>
                {CHOROPLETH_STEPS.map((s) => (
                  <span key={s.label} className="inline-flex items-center gap-1">
                    <span
                      className="w-3.5 h-2.5 rounded-xs border border-slate-200 inline-block"
                      style={{ backgroundColor: s.fill }}
                    />
                  </span>
                ))}
                <span className="ml-1 text-slate-500 tabular-nums">
                  ({formatMetricValue(minVal)} ~ {formatMetricValue(maxVal)})
                </span>
              </div>
              <span className="text-slate-500">
                실선: 선택 권역 · 점선: 인접 권역
              </span>
            </div>
          </div>
        </section>

        {/* Right Panel: Selected Zone Drilldown */}
        <section className="lg:col-span-5 bg-white border border-slate-200 rounded-lg p-6 flex flex-col justify-between">
          <div className="space-y-5">
            <div className="flex items-start justify-between gap-3 pb-4 border-b border-slate-100">
              <div>
                <div className="text-xs text-slate-500">선택 권역 신청 상세</div>
                <h3 className="mt-0.5 text-lg font-bold text-slate-900">
                  {activeDistrictName}
                </h3>
                <p className="mt-0.5 text-xs text-slate-500 tabular-nums">
                  65세 이상 노인인구{' '}
                  {(activeStat?.seniorPopulation || 0).toLocaleString()}명 · 전체 신청 대비{' '}
                  {totalApplied > 0 && activeStat
                    ? ((activeStat.applied / totalApplied) * 100).toFixed(1)
                    : '0.0'}
                  %
                </p>
              </div>

              <button
                type="button"
                onClick={() =>
                  onSelectDistrictFilter(
                    filters.district === activeDistrictName ? '전체' : activeDistrictName
                  )
                }
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md border transition-colors whitespace-nowrap shrink-0 ${
                  filters.district === activeDistrictName
                    ? 'bg-blue-700 border-blue-700 text-white'
                    : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
                }`}
              >
                <Filter className="w-3.5 h-3.5" />
                <span>
                  {filters.district === activeDistrictName ? '권역 필터 해제' : '이 권역만 보기'}
                </span>
              </button>
            </div>

            {/* Zone KPI Mini Grid */}
            <div className="grid grid-cols-4 gap-2 text-center bg-slate-50 border border-slate-100 rounded-md p-3 tabular-nums">
              <div>
                <div className="text-[11px] text-slate-500">총 신청</div>
                <div className="mt-0.5 text-base font-bold text-slate-900">
                  {activeStat?.applied || 0}건
                </div>
              </div>
              <div>
                <div className="text-[11px] text-slate-500">선발확정</div>
                <div className="mt-0.5 text-base font-bold text-emerald-700">
                  {activeStat?.selected || 0}명
                </div>
              </div>
              <div>
                <div className="text-[11px] text-slate-500">대기</div>
                <div className="mt-0.5 text-base font-bold text-amber-700">
                  {activeStat?.waiting || 0}명
                </div>
              </div>
              <div>
                <div className="text-[11px] text-slate-500">평균연령</div>
                <div className="mt-0.5 text-base font-bold text-slate-900">
                  {activeAvgAge.toFixed(1)}세
                </div>
              </div>
            </div>

            {/* Interactive Eup/Myeon/Dong Breakdown */}
            <div>
              <div className="flex items-center justify-between mb-2.5">
                <h4 className="text-xs font-semibold text-slate-800">
                  관할 읍·면·동별 신청 현황
                </h4>
                <span className="text-[11px] text-slate-500">
                  클릭 시 신청자 미리보기
                </span>
              </div>
              <div className="space-y-1.5">
                {dongBreakdown.map((d) => {
                  const pct = (d.count / maxDongCount) * 100;
                  const isDongSelected = selectedDong === d.dong;
                  return (
                    <button
                      key={d.dong}
                      type="button"
                      onClick={() =>
                        setSelectedDong((prev) => (prev === d.dong ? null : d.dong))
                      }
                      className={`w-full grid grid-cols-12 items-center gap-2 text-xs px-2 py-1.5 rounded-md transition-colors text-left ${
                        isDongSelected
                          ? 'bg-amber-50 border border-amber-200'
                          : 'hover:bg-slate-50 border border-transparent'
                      }`}
                    >
                      <span
                        className={`col-span-3 font-medium truncate ${
                          isDongSelected ? 'text-amber-900 font-semibold' : 'text-slate-700'
                        }`}
                      >
                        {d.dong}
                      </span>
                      <div className="col-span-7 h-2 bg-slate-100 rounded-sm overflow-hidden">
                        <div
                          style={{ width: `${pct}%` }}
                          className={`h-full transition-all duration-300 ${
                            isDongSelected ? 'bg-amber-600' : 'bg-blue-700'
                          }`}
                        />
                      </div>
                      <span className="col-span-2 text-right font-semibold text-slate-900 tabular-nums">
                        {d.count}건
                      </span>
                    </button>
                  );
                })}
              </div>

              {/* Selected Dong Mini Applicant Preview */}
              {selectedDong && (
                <div className="mt-3 p-3 bg-amber-50/60 border border-amber-200/80 rounded-md space-y-2">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-semibold text-slate-900">
                      {selectedDong} 상위 배점 신청자
                    </span>
                    <button
                      type="button"
                      onClick={() => setSelectedDong(null)}
                      className="text-[11px] text-slate-500 hover:text-slate-900"
                    >
                      닫기
                    </button>
                  </div>
                  {selectedDongRecords.length === 0 ? (
                    <p className="text-[11px] text-slate-500">
                      해당 조건에 맞는 신청자가 없습니다.
                    </p>
                  ) : (
                    <div className="divide-y divide-amber-200/50 text-xs">
                      {selectedDongRecords.map((rec) => (
                        <button
                          key={rec.id}
                          type="button"
                          onClick={() => onSelectApplicant?.(rec)}
                          className="w-full py-1.5 flex items-center justify-between gap-2 text-left hover:bg-amber-100/50 rounded-xs px-1 transition-colors"
                        >
                          <div className="min-w-0 truncate">
                            <span className="font-semibold text-slate-900">{rec.name}</span>
                            <span className="text-slate-500 ml-1.5 tabular-nums">
                              ({rec.age}세 · {rec.subProgram})
                            </span>
                          </div>
                          <span className="font-mono-tabular font-semibold text-blue-700 shrink-0">
                            {rec.score}점
                          </span>
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Interactive Category Filter inside this District */}
            <div className="pt-3 border-t border-slate-100">
              <div className="flex items-center justify-between mb-2.5">
                <h4 className="text-xs font-semibold text-slate-800">
                  권역 내 사업유형별 신청 분포
                </h4>
                <span className="text-[11px] text-slate-500">
                  클릭 시 지도 유형 필터
                </span>
              </div>
              <div className="grid grid-cols-2 gap-2 text-xs tabular-nums">
                {categoryBreakdown.map((c) => {
                  const baseTotal = records.filter(
                    (r) => r.district === activeDistrictName
                  ).length;
                  const catPct = baseTotal > 0 ? (c.count / baseTotal) * 100 : 0;
                  const isCatActive = mapCategoryFilter === c.category;
                  return (
                    <button
                      key={c.category}
                      type="button"
                      onClick={() =>
                        setMapCategoryFilter((prev) =>
                          prev === c.category ? '전체' : c.category
                        )
                      }
                      className={`flex items-center justify-between px-3 py-2 rounded-md border transition-colors text-left ${
                        isCatActive
                          ? 'bg-blue-700 border-blue-700 text-white'
                          : 'bg-slate-50 border-transparent text-slate-700 hover:bg-slate-100'
                      }`}
                    >
                      <span className="truncate">{c.category}</span>
                      <span
                        className={`font-semibold shrink-0 ml-1 ${
                          isCatActive ? 'text-white' : 'text-slate-900'
                        }`}
                      >
                        {c.count}건 ({catPct.toFixed(0)}%)
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Adjacent Districts Quick Jump */}
            {activeDef && activeDef.adjacentDistricts.length > 0 && (
              <div className="pt-3 border-t border-slate-100 flex flex-wrap items-center gap-1.5 text-xs">
                <span className="text-slate-500 mr-1">인접 권역 이동:</span>
                {activeDef.adjacentDistricts.map((adj) => (
                  <button
                    key={adj}
                    type="button"
                    onClick={() => {
                      setInspectedDistrict(adj);
                      setSelectedDong(null);
                    }}
                    className="px-2 py-1 text-[11px] font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-sm transition-colors whitespace-nowrap"
                  >
                    {adj.replace('서북구 ', '').replace('동남구 ', '')}
                  </button>
                ))}
              </div>
            )}
          </div>

          <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500 tabular-nums">
            <span>
              독거노인 신청자{' '}
              <strong className="text-slate-900">{activeStat?.soloCount || 0}명</strong>
            </span>
            <span>
              서류보완·심사중{' '}
              <strong className="text-slate-900">
                {(activeStat?.supplement || 0) + (activeStat?.pending || 0)}건
              </strong>
            </span>
          </div>
        </section>
      </div>

      {/* Regional Application Summary Table */}
      <section className="bg-white border border-slate-200 rounded-lg overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-200">
          <h2 className="text-base font-semibold text-slate-900">
            02. 천안시 권역별 신청 현황 비교표
          </h2>
          <p className="mt-0.5 text-xs text-slate-500">
            행 클릭 시 상단 지도 상세 패널이 해당 권역으로 전환됩니다
          </p>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50/70 text-xs font-medium text-slate-500">
                <th className="py-3 pl-6 pr-3 whitespace-nowrap">천안시 권역</th>
                <th className="py-3 px-3 text-right whitespace-nowrap">노인인구(65+)</th>
                <th className="py-3 px-3 text-right whitespace-nowrap">신청 건수</th>
                <th className="py-3 px-3 text-right whitespace-nowrap">전체 비중</th>
                <th className="py-3 px-3 text-right whitespace-nowrap">인구 천명당 신청</th>
                <th className="py-3 px-3 text-right whitespace-nowrap">선발확정</th>
                <th className="py-3 px-3 text-right whitespace-nowrap">대기</th>
                <th className="py-3 px-3 text-right whitespace-nowrap">심사·보완</th>
                <th className="py-3 px-3 text-right whitespace-nowrap">독거노인 비중</th>
                <th className="py-3 pl-3 pr-6 text-right whitespace-nowrap">평균 배점</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-sm tabular-nums">
              {[...districtStats]
                .sort((a, b) => b.applied - a.applied)
                .map((d) => {
                  const sharePct = totalApplied > 0 ? (d.applied / totalApplied) * 100 : 0;
                  const perThousand =
                    d.seniorPopulation > 0 ? (d.applied / d.seniorPopulation) * 1000 : 0;
                  const soloPct = d.applied > 0 ? (d.soloCount / d.applied) * 100 : 0;
                  const isHighlighted = activeDistrictName === d.district;

                  return (
                    <tr
                      key={d.district}
                      onClick={() => {
                        setInspectedDistrict(d.district);
                        setSelectedDong(null);
                      }}
                      className={`cursor-pointer transition-colors ${
                        isHighlighted ? 'bg-blue-50/70' : 'hover:bg-slate-50/80'
                      }`}
                    >
                      <td className="py-3 pl-6 pr-3 font-semibold text-slate-900 whitespace-nowrap">
                        {d.district}
                      </td>
                      <td className="py-3 px-3 text-right text-slate-600">
                        {d.seniorPopulation.toLocaleString()}명
                      </td>
                      <td className="py-3 px-3 text-right font-semibold text-blue-700">
                        {d.applied}건
                      </td>
                      <td className="py-3 px-3 text-right text-slate-700">
                        {sharePct.toFixed(1)}%
                      </td>
                      <td className="py-3 px-3 text-right text-slate-700">
                        {perThousand.toFixed(1)}‰
                      </td>
                      <td className="py-3 px-3 text-right font-semibold text-emerald-700">
                        {d.selected}명
                      </td>
                      <td className="py-3 px-3 text-right text-amber-700 font-medium">
                        {d.waiting}명
                      </td>
                      <td className="py-3 px-3 text-right text-slate-600">
                        {d.supplement + d.pending}명
                      </td>
                      <td className="py-3 px-3 text-right text-slate-600">
                        {soloPct.toFixed(1)}%
                      </td>
                      <td className="py-3 pl-3 pr-6 text-right text-slate-900">
                        {d.avgScore.toFixed(1)}점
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
