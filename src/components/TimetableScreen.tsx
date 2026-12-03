import { useState } from 'react';
import { CheckCircle2, Lock, Plus, X } from 'lucide-react';
import { TIMETABLE_DAYS, TIMETABLE_SLOTS } from '../data/mockData';
import type { BlockStatus, MateProfile, TimetableVisibility } from '../types/app';
import { StudentAvatar } from './Avatars';

interface TimetableScreenProps {
  timetable: Record<string, BlockStatus[]>;
  visibility: TimetableVisibility;
  mates: MateProfile[];
  onChangeVisibility: (v: TimetableVisibility) => void;
  onToggleCell: (slot: string, dayIndex: number) => void;
  onSetCellStatus: (slot: string, dayIndex: number, status: BlockStatus) => void;
  onProposeMeetup: (mate: MateProfile) => void;
}

const CELL_STYLES: Record<BlockStatus, { box: string; label: string }> = {
  empty: {
    box: 'bg-[#FAF9FE] border border-dashed border-[#DFDDF0] text-transparent hover:border-[#4B3EE8]/40',
    label: '',
  },
  class: {
    box: 'bg-[#EAEAF0] text-[#5C5B70] font-semibold border border-transparent',
    label: '수업',
  },
  free: {
    box: 'bg-[#F5F4FD] border border-[#C6C2F5] text-[#4B3EE8] font-bold',
    label: '공강',
  },
  matchable: {
    box: 'bg-[#FFF3EF] border-2 border-[#FF5A36] text-[#FF5A36] font-extrabold leading-tight',
    label: '매칭\n가능',
  },
};

export function TimetableScreen({
  timetable,
  visibility,
  mates,
  onChangeVisibility,
  onToggleCell,
  onSetCellStatus,
  onProposeMeetup,
}: TimetableScreenProps) {
  const [quickEditOpen, setQuickEditOpen] = useState(false);
  const [editDayIdx, setEditDayIdx] = useState(3); // 목
  const [editSlot, setEditSlot] = useState<string>('12:00');
  const [editStatus, setEditStatus] = useState<BlockStatus>('matchable');

  const timetableMates = mates.filter((m) => m.id === 'mate-jihoon' || m.id === 'mate-haeun');

  const handleSaveSlot = (e: React.FormEvent) => {
    e.preventDefault();
    onSetCellStatus(editSlot, editDayIdx, editStatus);
    setQuickEditOpen(false);
  };

  return (
    <div className="h-full overflow-y-auto no-scrollbar bg-[#F6F6FD] px-4 pt-3 pb-6 space-y-4">
      {/* Header */}
      <header className="flex items-center justify-between gap-2">
        <h1 className="text-[20px] font-extrabold text-[#191825] tracking-tight">
          내 공강 시간표
        </h1>
        <button
          type="button"
          onClick={() => setQuickEditOpen(true)}
          className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full border border-[#4B3EE8] bg-white text-[#4B3EE8] text-[12px] font-bold hover:bg-[#F3F2FC] transition-colors whitespace-nowrap"
        >
          <Plus className="w-3.5 h-3.5" />
          공강 추가/수정
        </button>
      </header>

      {/* Privacy Scope Card */}
      <section className="bg-white rounded-[22px] p-4 border border-[#ECEBF6] shadow-[0_2px_12px_rgba(75,62,232,0.04)] space-y-3">
        <div className="flex items-center gap-2">
          <Lock className="w-4 h-4 text-[#4B3EE8]" />
          <h2 className="text-[14px] font-extrabold text-[#191825]">시간표 공개 범위</h2>
        </div>

        <div className="flex items-center gap-1.5 flex-wrap">
          {[
            { key: 'private' as const, label: '나만 보기' },
            { key: 'overlap_only' as const, label: '겹치는 공강만 공개' },
            { key: 'matched_only' as const, label: '매칭 확정 시 공개' },
          ].map((opt) => {
            const active = visibility === opt.key;
            return (
              <button
                key={opt.key}
                type="button"
                onClick={() => onChangeVisibility(opt.key)}
                className={`px-3 py-1.5 rounded-full text-[11.5px] font-bold transition-all whitespace-nowrap ${
                  active
                    ? 'bg-[#4B3EE8] text-white shadow-xs'
                    : 'bg-white border border-[#E5E4F3] text-[#5C5B70] hover:border-[#4B3EE8]/40'
                }`}
              >
                {opt.label}
              </button>
            );
          })}
        </div>

        <p className="text-[11.5px] text-[#6E6D82]">
          과목명과 강의실은 숨기고 공강 시간만 매칭에 사용돼요.
        </p>
      </section>

      {/* Interactive Timetable Grid Card */}
      <section className="bg-white rounded-[22px] p-4 border border-[#ECEBF6] shadow-[0_2px_12px_rgba(75,62,232,0.04)]">
        {/* Column Headers */}
        <div className="grid grid-cols-[44px_repeat(5,1fr)] gap-1.5 items-center mb-2 text-center">
          <span className="text-[11.5px] font-medium text-[#7D7C93]">시간</span>
          {TIMETABLE_DAYS.map((day) => {
            const isToday = day === '목';
            return (
              <div key={day} className="flex justify-center">
                <span
                  className={`text-[12.5px] font-bold px-3 py-0.5 rounded-full ${
                    isToday ? 'bg-[#EFEEFC] text-[#4B3EE8]' : 'text-[#191825]'
                  }`}
                >
                  {day}
                </span>
              </div>
            );
          })}
        </div>

        {/* Time Rows */}
        <div className="space-y-2">
          {TIMETABLE_SLOTS.map((slot) => {
            const row = timetable[slot] ?? ['empty', 'empty', 'empty', 'empty', 'empty'];
            return (
              <div key={slot} className="grid grid-cols-[44px_repeat(5,1fr)] gap-1.5 items-center">
                <span className="text-[11.5px] text-[#6E6D82] tabular-nums text-right pr-1 font-medium">
                  {slot}
                </span>
                {row.map((status, dayIdx) => {
                  const cfg = CELL_STYLES[status];
                  return (
                    <button
                      key={`${slot}-${dayIdx}`}
                      type="button"
                      onClick={() => onToggleCell(slot, dayIdx)}
                      title={`${TIMETABLE_DAYS[dayIdx]} ${slot} 상태 변경`}
                      className={`h-[48px] rounded-[12px] text-[12px] flex items-center justify-center text-center whitespace-pre-line transition-transform active:scale-95 ${cfg.box}`}
                    >
                      {cfg.label}
                    </button>
                  );
                })}
              </div>
            );
          })}
        </div>

        <p className="text-center text-[11.5px] text-[#6E6D82] mt-3.5">
          빈 시간 블록을 탭해 공강을 바로 등록하거나 수정하세요
        </p>
      </section>

      {/* Overlapping Mates for Timetable */}
      <section className="space-y-2.5">
        <div>
          <h2 className="text-[16px] font-extrabold text-[#191825]">
            이 시간표와 겹치는 공강메이트
          </h2>
          <p className="text-[12px] text-[#6E6D82] mt-0.5">
            비슷한 시간대에 혼자 쉬고 있는 학우들이에요
          </p>
        </div>

        <div className="space-y-3">
          {timetableMates.map((mate) => (
            <div
              key={mate.id}
              className="bg-white rounded-[22px] p-4 border border-[#ECEBF6] shadow-[0_2px_12px_rgba(75,62,232,0.04)] space-y-3"
            >
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-center gap-3">
                  <StudentAvatar variant={mate.avatarVariant} size={46} />
                  <div>
                    <h3 className="text-[15px] font-extrabold text-[#191825]">
                      {mate.name} · {mate.department} {mate.studentYear}
                    </h3>
                    <div className="flex items-center gap-2 mt-1">
                      <span className="inline-flex items-center gap-1 text-[11px] font-bold text-[#4B3EE8]">
                        <CheckCircle2 className="w-3 h-3" />
                        인하공전 인증
                      </span>
                      <span className="text-[11px] text-[#6E6D82] font-medium">
                        매너학점 {mate.mannerGrade}
                      </span>
                    </div>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => onProposeMeetup(mate)}
                  className="px-3.5 py-2 rounded-xl bg-[#FF5A36] hover:bg-[#EE4A26] text-white text-[12px] font-bold shrink-0 whitespace-nowrap"
                >
                  약속 제안
                </button>
              </div>

              <div className="flex flex-wrap gap-1.5">
                <span className="bg-[#EFEEFC] text-[#4B3EE8] text-[11px] font-bold px-2.5 py-1 rounded-full tabular-nums">
                  {mate.overlapTime}
                </span>
                <span className="bg-[#F3F2F9] text-[#5C5B70] text-[11px] font-medium px-2.5 py-1 rounded-full">
                  관심사 {mate.interests.length}개 일치({mate.interests.join('·')})
                </span>
                {mate.preferredZones.length > 0 && (
                  <span className="bg-[#F3F2F9] text-[#5C5B70] text-[11px] font-medium px-2.5 py-1 rounded-full">
                    선호 장소: {mate.preferredZones.join('·')}
                  </span>
                )}
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Detailed Slot Add/Edit Modal */}
      {quickEditOpen && (
        <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/50 backdrop-blur-xs">
          <form
            onSubmit={handleSaveSlot}
            className="w-full max-w-[390px] bg-white rounded-t-[26px] sm:rounded-[26px] p-5 space-y-4 shadow-2xl"
          >
            <div className="flex items-center justify-between">
              <h3 className="text-[16px] font-extrabold text-[#191825]">공강 시간 추가 · 수정</h3>
              <button
                type="button"
                onClick={() => setQuickEditOpen(false)}
                className="w-9 h-9 rounded-full bg-[#F4F3FC] text-[#5C5B70] flex items-center justify-center"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div>
              <label className="block text-[12px] font-bold text-[#191825] mb-1.5">요일 선택</label>
              <div className="grid grid-cols-5 gap-1.5">
                {TIMETABLE_DAYS.map((day, idx) => (
                  <button
                    key={day}
                    type="button"
                    onClick={() => setEditDayIdx(idx)}
                    className={`h-10 rounded-xl text-[13px] font-bold transition-colors ${
                      editDayIdx === idx
                        ? 'bg-[#4B3EE8] text-white'
                        : 'bg-[#F5F4FC] text-[#5C5B70]'
                    }`}
                  >
                    {day}요일
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-[12px] font-bold text-[#191825] mb-1.5">시작 시간</label>
              <div className="grid grid-cols-5 gap-1.5">
                {TIMETABLE_SLOTS.map((slot) => (
                  <button
                    key={slot}
                    type="button"
                    onClick={() => setEditSlot(slot)}
                    className={`h-10 rounded-xl text-[12px] font-bold tabular-nums transition-colors ${
                      editSlot === slot
                        ? 'bg-[#4B3EE8] text-white'
                        : 'bg-[#F5F4FC] text-[#5C5B70]'
                    }`}
                  >
                    {slot}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-[12px] font-bold text-[#191825] mb-1.5">블록 상태</label>
              <div className="grid grid-cols-2 gap-2">
                {[
                  { key: 'matchable' as const, label: '매칭 가능 (우선 추천)' },
                  { key: 'free' as const, label: '공강 (일반 휴식)' },
                  { key: 'class' as const, label: '수업 (비공개)' },
                  { key: 'empty' as const, label: '빈 블록 (미등록)' },
                ].map((opt) => (
                  <button
                    key={opt.key}
                    type="button"
                    onClick={() => setEditStatus(opt.key)}
                    className={`p-2.5 rounded-xl text-[12px] font-bold border transition-colors ${
                      editStatus === opt.key
                        ? 'border-[#4B3EE8] bg-[#EFEEFC] text-[#4B3EE8]'
                        : 'border-[#E5E4F3] bg-white text-[#5C5B70]'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>

            <button
              type="submit"
              className="w-full h-12 rounded-2xl bg-[#4B3EE8] text-white text-[14px] font-bold"
            >
              시간표에 저장하기
            </button>
          </form>
        </div>
      )}
    </div>
  );
}
