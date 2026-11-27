import { useState } from 'react';
import { X } from 'lucide-react';
import {
  ApplicantRecord,
  ApplicationChannel,
  ApplicationStatus,
  HouseholdType,
  IncomeTier,
  PreferredShift,
  ProgramCategory,
} from '../types/applicant';
import { DISTRICTS, PROGRAM_CATEGORIES, SUB_PROGRAMS } from '../data/mockSeniorDb';

interface AddApplicantModalProps {
  isOpen: boolean;
  onClose: () => void;
  onAdd: (record: ApplicantRecord) => void;
  nextSequence: number;
}

export function AddApplicantModal({
  isOpen,
  onClose,
  onAdd,
  nextSequence,
}: AddApplicantModalProps) {
  const [name, setName] = useState('');
  const [gender, setGender] = useState<'남' | '여'>('여');
  const [age, setAge] = useState(72);
  const [district, setDistrict] = useState(DISTRICTS[0].district);
  const [dong, setDong] = useState(DISTRICTS[0].dongs[0]);
  const [category, setCategory] = useState<ProgramCategory>('노인공익활동');
  const [subProgram, setSubProgram] = useState(SUB_PROGRAMS[0].name);
  const [householdType, setHouseholdType] = useState<HouseholdType>('독거노인');
  const [incomeTier, setIncomeTier] = useState<IncomeTier>('기초연금수급');
  const [channel, setChannel] = useState<ApplicationChannel>('방문접수');
  const [status, setStatus] = useState<ApplicationStatus>('심사중');
  const [preferredShift, setPreferredShift] = useState<PreferredShift>('오전');
  const [score, setScore] = useState(80);
  const [phone, setPhone] = useState('010-2345-6789');

  if (!isOpen) return null;

  const districtObj = DISTRICTS.find((d) => d.district === district) || DISTRICTS[0];
  const categorySubPrograms = SUB_PROGRAMS.filter((s) => s.category === category);

  const handleCategoryChange = (newCat: ProgramCategory) => {
    setCategory(newCat);
    const first = SUB_PROGRAMS.find((s) => s.category === newCat);
    if (first) setSubProgram(first.name);
  };

  const handleDistrictChange = (newDist: string) => {
    setDistrict(newDist);
    const found = DISTRICTS.find((d) => d.district === newDist);
    if (found) setDong(found.dongs[0]);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;

    const progDef = SUB_PROGRAMS.find((s) => s.name === subProgram);
    const clampedScore = Math.max(0, Math.min(100, Number(score) || 75));
    const incomeScore = Math.round(clampedScore * 0.3);
    const householdScore = Math.round(clampedScore * 0.2);
    const capabilityScore = Math.round(clampedScore * 0.3);
    const historyScore = Math.round(clampedScore * 0.1);
    const bonusScore = Math.max(
      0,
      clampedScore - (incomeScore + householdScore + capabilityScore + historyScore)
    );

    const record: ApplicantRecord = {
      id: `SJ-2026-${String(nextSequence).padStart(4, '0')}`,
      name: name.trim(),
      gender,
      age: Number(age) || 70,
      birthYear: 2026 - (Number(age) || 70),
      district,
      dong,
      category,
      subProgram,
      agency: progDef?.agency || '천안시시니어클럽',
      householdType,
      incomeTier,
      basicPension: incomeTier !== '일반',
      channel,
      appliedDate: new Date().toISOString().slice(0, 10),
      status,
      score: clampedScore,
      scoreBreakdown: {
        income: incomeScore,
        household: householdScore,
        capability: capabilityScore,
        history: historyScore,
        bonus: bonusScore,
      },
      preferredShift,
      priorParticipation: false,
      phone: phone.trim() || '010-0000-0000',
    };

    onAdd(record);
    setName('');
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-[1px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="add-modal-title"
    >
      <form
        onSubmit={handleSubmit}
        className="w-full max-w-lg bg-white border border-slate-200 rounded-lg shadow-xl overflow-hidden"
      >
        <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between">
          <h2 id="add-modal-title" className="text-base font-bold text-slate-900">
            신규 노인일자리 신청자 등록
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="등록 창 닫기"
            className="p-2 text-slate-500 hover:text-slate-900 hover:bg-slate-100 rounded-md"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-6 grid grid-cols-2 gap-4 text-xs">
          <div>
            <label className="block font-medium text-slate-700 mb-1">성명 *</label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="예: 홍길동"
              className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-md focus:bg-white focus:border-blue-600 focus:outline-none"
            />
          </div>

          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className="block font-medium text-slate-700 mb-1">성별</label>
              <select
                value={gender}
                onChange={(e) => setGender(e.target.value as '남' | '여')}
                className="w-full px-2.5 py-2 bg-slate-50 border border-slate-200 rounded-md focus:bg-white focus:border-blue-600 focus:outline-none"
              >
                <option value="여">여</option>
                <option value="남">남</option>
              </select>
            </div>
            <div>
              <label className="block font-medium text-slate-700 mb-1">만 나이</label>
              <input
                type="number"
                min={60}
                max={99}
                value={age}
                onChange={(e) => setAge(Number(e.target.value))}
                className="w-full px-2.5 py-2 bg-slate-50 border border-slate-200 rounded-md tabular-nums focus:bg-white focus:border-blue-600 focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label className="block font-medium text-slate-700 mb-1">자치구</label>
            <select
              value={district}
              onChange={(e) => handleDistrictChange(e.target.value)}
              className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-md focus:bg-white focus:border-blue-600 focus:outline-none"
            >
              {DISTRICTS.map((d) => (
                <option key={d.district} value={d.district}>
                  {d.district}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block font-medium text-slate-700 mb-1">행정동</label>
            <select
              value={dong}
              onChange={(e) => setDong(e.target.value)}
              className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-md focus:bg-white focus:border-blue-600 focus:outline-none"
            >
              {districtObj.dongs.map((dName) => (
                <option key={dName} value={dName}>
                  {dName}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block font-medium text-slate-700 mb-1">사업유형</label>
            <select
              value={category}
              onChange={(e) => handleCategoryChange(e.target.value as ProgramCategory)}
              className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-md focus:bg-white focus:border-blue-600 focus:outline-none"
            >
              {PROGRAM_CATEGORIES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block font-medium text-slate-700 mb-1">세부사업</label>
            <select
              value={subProgram}
              onChange={(e) => setSubProgram(e.target.value)}
              className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-md focus:bg-white focus:border-blue-600 focus:outline-none"
            >
              {categorySubPrograms.map((sp) => (
                <option key={sp.name} value={sp.name}>
                  {sp.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block font-medium text-slate-700 mb-1">가구형태</label>
            <select
              value={householdType}
              onChange={(e) => setHouseholdType(e.target.value as HouseholdType)}
              className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-md focus:bg-white focus:border-blue-600 focus:outline-none"
            >
              <option value="독거노인">독거노인</option>
              <option value="부부가구">부부가구</option>
              <option value="자녀동거">자녀동거</option>
              <option value="기타">기타</option>
            </select>
          </div>

          <div>
            <label className="block font-medium text-slate-700 mb-1">소득·수급 구분</label>
            <select
              value={incomeTier}
              onChange={(e) => setIncomeTier(e.target.value as IncomeTier)}
              className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-md focus:bg-white focus:border-blue-600 focus:outline-none"
            >
              <option value="기초연금수급">기초연금수급</option>
              <option value="기초생활수급">기초생활수급</option>
              <option value="차상위계층">차상위계층</option>
              <option value="일반">일반</option>
            </select>
          </div>

          <div>
            <label className="block font-medium text-slate-700 mb-1">접수경로</label>
            <select
              value={channel}
              onChange={(e) => setChannel(e.target.value as ApplicationChannel)}
              className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-md focus:bg-white focus:border-blue-600 focus:outline-none"
            >
              <option value="방문접수">방문접수</option>
              <option value="온라인(복지로)">온라인(복지로)</option>
              <option value="찾아가는접수">찾아가는접수</option>
            </select>
          </div>

          <div>
            <label className="block font-medium text-slate-700 mb-1">심사상태 · 배점</label>
            <div className="grid grid-cols-2 gap-2">
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value as ApplicationStatus)}
                className="w-full px-2 py-2 bg-slate-50 border border-slate-200 rounded-md focus:bg-white focus:border-blue-600 focus:outline-none"
              >
                <option value="심사중">심사중</option>
                <option value="선발확정">선발확정</option>
                <option value="대기">대기</option>
                <option value="서류보완">서류보완</option>
                <option value="미선발">미선발</option>
              </select>
              <input
                type="number"
                min={0}
                max={100}
                value={score}
                onChange={(e) => setScore(Number(e.target.value))}
                className="w-full px-2.5 py-2 bg-slate-50 border border-slate-200 rounded-md tabular-nums focus:bg-white focus:border-blue-600 focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label className="block font-medium text-slate-700 mb-1">희망 근무시간</label>
            <select
              value={preferredShift}
              onChange={(e) => setPreferredShift(e.target.value as PreferredShift)}
              className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-md focus:bg-white focus:border-blue-600 focus:outline-none"
            >
              <option value="오전">오전</option>
              <option value="오후">오후</option>
              <option value="종일(교대)">종일(교대)</option>
            </select>
          </div>

          <div>
            <label className="block font-medium text-slate-700 mb-1">연락처</label>
            <input
              type="text"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-md tabular-nums focus:bg-white focus:border-blue-600 focus:outline-none"
            />
          </div>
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
            type="submit"
            className="px-4 py-2 text-xs font-medium text-white bg-blue-700 rounded-md hover:bg-blue-800"
          >
            DB 등록 및 반영
          </button>
        </div>
      </form>
    </div>
  );
}
