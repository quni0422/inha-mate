import { useState } from 'react';
import { Bell, CheckCircle2, ChevronRight, Clock, Hand, MapPin, X } from 'lucide-react';
import type {
  ActivityCategory,
  BreakActivity,
  MateProfile,
  NotificationItem,
  TabKey,
} from '../types/app';
import { StudentAvatar } from './Avatars';

interface HomeScreenProps {
  activities: BreakActivity[];
  mates: MateProfile[];
  notifications: NotificationItem[];
  onEditTimetable: () => void;
  onOpenActivity: (activityId: string) => void;
  onViewAllActivities: () => void;
  onGreetMate: (mate: MateProfile) => void;
  onNavigateTab: (tab: Exclude<TabKey, 'onboarding'>) => void;
  onMarkNotificationsRead: () => void;
}

const HOME_FILTERS: ActivityCategory[] = [
  '전체',
  '밥 친구',
  '카페',
  '스터디',
  '산책',
  '취미 활동',
  '운동/탁구',
];

export function HomeScreen({
  activities,
  mates,
  notifications,
  onEditTimetable,
  onOpenActivity,
  onViewAllActivities,
  onGreetMate,
  onNavigateTab,
  onMarkNotificationsRead,
}: HomeScreenProps) {
  const [selectedCategory, setSelectedCategory] = useState<ActivityCategory>('전체');
  const [selectedMateModal, setSelectedMateModal] = useState<MateProfile | null>(null);
  const [notifOpen, setNotifOpen] = useState(false);

  const unreadNotifs = notifications.filter((n) => !n.read).length;

  const filteredActivities =
    selectedCategory === '전체'
      ? activities
      : activities.filter((a) => a.category === selectedCategory);

  const filteredMates =
    selectedCategory === '전체'
      ? mates.slice(0, 3)
      : mates.filter((m) => m.categoryTags.includes(selectedCategory));

  return (
    <div className="h-full overflow-y-auto no-scrollbar bg-[#F6F6FD] px-4 pt-3 pb-6 space-y-4">
      {/* Header */}
      <header className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2 min-w-0">
          <span className="text-[20px] font-extrabold text-[#191825] tracking-tight whitespace-nowrap">
            Inha Break
          </span>
          <span className="inline-flex items-center gap-1 bg-[#EFEEFC] text-[#4B3EE8] text-[11px] font-semibold px-2.5 py-1 rounded-full whitespace-nowrap">
            <MapPin className="w-3 h-3 shrink-0" />
            인천 미추홀구 인하공전
          </span>
        </div>

        <button
          type="button"
          onClick={() => {
            setNotifOpen(true);
            onMarkNotificationsRead();
          }}
          aria-label="알림 열기"
          className="relative w-10 h-10 rounded-full bg-white border border-[#EBEAF5] flex items-center justify-center text-[#191825] shadow-2xs hover:bg-[#F3F2FC] shrink-0"
        >
          <Bell className="w-4.5 h-4.5" />
          {unreadNotifs > 0 && (
            <span className="absolute top-2 right-2.5 w-2 h-2 rounded-full bg-[#FF5A36] ring-2 ring-white" />
          )}
        </button>
      </header>

      {/* Next Free Period Banner Card */}
      <section className="bg-white rounded-[22px] p-4 border border-[#ECEBF6] shadow-[0_2px_12px_rgba(75,62,232,0.04)] flex items-center justify-between gap-3">
        <div className="flex items-stretch gap-3 min-w-0">
          <div className="w-1 rounded-full bg-[#4B3EE8] shrink-0" />
          <div className="space-y-1 min-w-0">
            <p className="text-[12px] font-bold text-[#4B3EE8] tabular-nums">
              현재 11:40 · 다음 공강 12:00~14:00 (2시간)
            </p>
            <p className="text-[13.5px] font-semibold text-[#191825] leading-snug">
              혼자 보내던 공강, 오늘은 가볍게 함께해 볼까요?
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={onEditTimetable}
          className="px-3 py-2 rounded-xl bg-[#EFEEFC] text-[#4B3EE8] text-[11.5px] font-bold hover:bg-[#E4E2FA] transition-colors whitespace-nowrap shrink-0"
        >
          내 시간표 수정
        </button>
      </section>

      {/* Category Filter Chips */}
      <div className="flex items-center gap-2 overflow-x-auto no-scrollbar py-0.5">
        {HOME_FILTERS.map((cat) => {
          const active = selectedCategory === cat;
          return (
            <button
              key={cat}
              type="button"
              onClick={() => setSelectedCategory(cat)}
              className={`px-3.5 py-2 rounded-full text-[12.5px] font-semibold transition-all whitespace-nowrap shrink-0 ${
                active
                  ? 'bg-[#4B3EE8] text-white shadow-xs'
                  : 'bg-white border border-[#E7E6F4] text-[#5C5B70] hover:border-[#4B3EE8]/40'
              }`}
            >
              {cat}
            </button>
          );
        })}
      </div>

      {/* Popular Break Activities */}
      <section className="space-y-2.5">
        <div className="flex items-center justify-between">
          <h2 className="text-[16px] font-extrabold text-[#191825] tracking-tight">
            지금 참여 가능한 인기 공강 활동
          </h2>
          <button
            type="button"
            onClick={onViewAllActivities}
            className="inline-flex items-center text-[12px] font-semibold text-[#6E6D82] hover:text-[#4B3EE8] whitespace-nowrap"
          >
            전체보기 <ChevronRight className="w-3.5 h-3.5" />
          </button>
        </div>

        {filteredActivities.length === 0 ? (
          <div className="bg-white rounded-[20px] p-5 text-center border border-[#ECEBF6]">
            <p className="text-[13px] font-semibold text-[#5C5B70]">
              선택한 카테고리에 모집 중인 활동이 아직 없어요.
            </p>
            <button
              type="button"
              onClick={onViewAllActivities}
              className="mt-2 text-[12px] font-bold text-[#4B3EE8] underline"
            >
              직접 새 공강 활동 열어보기
            </button>
          </div>
        ) : (
          <div className="flex gap-3 overflow-x-auto no-scrollbar pb-1 snap-x">
            {filteredActivities.map((act) => {
              const spotsLeft = Math.max(0, act.maxParticipants - act.participants.length);
              const host = act.participants[0];
              return (
                <div
                  key={act.id}
                  onClick={() => onOpenActivity(act.id)}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') onOpenActivity(act.id);
                  }}
                  className="min-w-[292px] max-w-[292px] snap-start bg-white rounded-[22px] p-4 border border-[#ECEBF6] shadow-[0_2px_12px_rgba(75,62,232,0.04)] cursor-pointer hover:border-[#4B3EE8]/40 transition-colors flex flex-col justify-between"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2 mb-2.5">
                      <span className="bg-[#EFEEFC] text-[#4B3EE8] text-[11px] font-bold px-2.5 py-1 rounded-full whitespace-nowrap">
                        {act.category}
                      </span>
                      <span className="bg-[#FFF0EB] text-[#D94B27] text-[11px] font-bold px-2.5 py-1 rounded-full whitespace-nowrap tabular-nums">
                        {act.isJoinedByMe
                          ? '신청 완료'
                          : spotsLeft > 0
                          ? `남은 자리 ${spotsLeft}명 · 마감 임박`
                          : '모집 마감'}
                      </span>
                    </div>

                    <h3 className="text-[15px] font-extrabold text-[#191825] leading-snug line-clamp-1">
                      {act.title}
                    </h3>
                    <p className="text-[12px] text-[#6E6D82] mt-1 tabular-nums">
                      {act.shortTime} · {act.shortLocation}
                    </p>
                  </div>

                  <div className="mt-3 pt-3 border-t border-[#F0EFF8] flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2 min-w-0">
                      <StudentAvatar
                        variant={host?.avatarVariant ?? 'dohyun'}
                        size={30}
                      />
                      <div className="min-w-0">
                        <p className="text-[11px] font-semibold text-[#191825] truncate">
                          {host?.department} {host?.studentYear} 외 {Math.max(0, act.participants.length - 1)}명 참여
                        </p>
                        <p className="inline-flex items-center gap-1 text-[10.5px] font-bold text-[#4B3EE8]">
                          <CheckCircle2 className="w-3 h-3" />
                          인하공전 인증
                        </p>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        onOpenActivity(act.id);
                      }}
                      className="px-3.5 py-2 rounded-xl bg-[#FF5A36] hover:bg-[#EE4A26] text-white text-[12px] font-bold shrink-0 whitespace-nowrap"
                    >
                      바로 보기
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* Friendly Greeting Nudge */}
      <div className="bg-[#EFEFF9] rounded-2xl px-3.5 py-3 flex items-center gap-3">
        <div className="w-8 h-8 rounded-full bg-white flex items-center justify-center text-[#4B3EE8] shrink-0">
          <Hand className="w-4 h-4" />
        </div>
        <p className="text-[12px] text-[#4E4D63] leading-relaxed font-medium">
          지금 겹치는 공강 시간에 '가벼운 인사 환영'을 켠 학우를 먼저 추천했어요. 부담 없이 인사해 보세요!
        </p>
      </div>

      {/* Overlapping Break Mates */}
      <section className="space-y-3">
        <h2 className="text-[16px] font-extrabold text-[#191825] tracking-tight">
          나와 공강 시간이 겹치는 재학생
        </h2>

        <div className="space-y-3">
          {filteredMates.map((mate) => (
            <div
              key={mate.id}
              className="bg-white rounded-[22px] p-4 border border-[#ECEBF6] shadow-[0_2px_12px_rgba(75,62,232,0.04)] space-y-3"
            >
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-center gap-3">
                  <StudentAvatar variant={mate.avatarVariant} size={48} />
                  <div>
                    <h3 className="text-[16px] font-extrabold text-[#191825]">
                      {mate.name}
                    </h3>
                    <div className="inline-flex items-center gap-1 bg-[#EFEEFC] text-[#4B3EE8] text-[10.5px] font-bold px-2 py-0.5 rounded-full mt-0.5">
                      <CheckCircle2 className="w-3 h-3" />
                      인하공전 인증
                    </div>
                    <p className="text-[12px] text-[#6E6D82] mt-1">
                      {mate.department} {mate.studentYear}
                    </p>
                  </div>
                </div>

                <span className="bg-[#EFEEFC] text-[#4B3EE8] text-[11px] font-bold px-2.5 py-1 rounded-full whitespace-nowrap">
                  매너학점 {mate.mannerGrade}
                </span>
              </div>

              {/* Overlap Time Pill */}
              <div className="bg-[#F5F4FC] rounded-xl px-3 py-2 flex items-center gap-2 text-[#4B3EE8] text-[12px] font-bold tabular-nums">
                <Clock className="w-3.5 h-3.5 shrink-0" />
                <span>{mate.overlapTime}</span>
              </div>

              {/* Interest Hashtags */}
              <div className="flex flex-wrap gap-1.5">
                {mate.interests.map((tag) => (
                  <span
                    key={tag}
                    className="bg-[#F3F2F9] text-[#5C5B70] text-[11.5px] font-medium px-2.5 py-1 rounded-full"
                  >
                    #{tag}
                  </span>
                ))}
              </div>

              {/* Actions */}
              <div className="grid grid-cols-3 gap-2 pt-0.5">
                <button
                  type="button"
                  onClick={() => setSelectedMateModal(mate)}
                  className="col-span-1 h-11 rounded-xl border border-[#DFDDF0] bg-white text-[#191825] text-[13px] font-bold hover:bg-[#F7F6FD] transition-colors"
                >
                  프로필
                </button>
                <button
                  type="button"
                  onClick={() => onGreetMate(mate)}
                  className="col-span-2 h-11 rounded-xl bg-[#4B3EE8] hover:bg-[#3F33D1] text-white text-[13px] font-bold transition-colors"
                >
                  공강 인사 보내기
                </button>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Mate Profile Modal */}
      {selectedMateModal && (
        <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/50 backdrop-blur-xs">
          <div className="w-full max-w-[390px] bg-white rounded-t-[26px] sm:rounded-[26px] p-5 space-y-4 shadow-2xl">
            <div className="flex items-start justify-between">
              <div className="flex items-center gap-3">
                <StudentAvatar variant={selectedMateModal.avatarVariant} size={56} />
                <div>
                  <div className="flex items-center gap-2">
                    <h3 className="text-[17px] font-extrabold text-[#191825]">
                      {selectedMateModal.name}
                    </h3>
                    <span className="bg-[#EFEEFC] text-[#4B3EE8] text-[11px] font-bold px-2 py-0.5 rounded-full">
                      매너학점 {selectedMateModal.mannerGrade}
                    </span>
                  </div>
                  <p className="text-[12.5px] text-[#6E6D82] mt-0.5">
                    {selectedMateModal.department} {selectedMateModal.studentYear}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setSelectedMateModal(null)}
                className="w-9 h-9 rounded-full bg-[#F4F3FC] text-[#5C5B70] flex items-center justify-center"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <p className="text-[13px] text-[#353447] bg-[#F7F6FC] rounded-2xl p-3.5 leading-relaxed">
              {selectedMateModal.bio}
            </p>

            <div className="space-y-1.5 text-[12px]">
              <p className="font-bold text-[#191825]">선호 교내 만남 구역</p>
              <div className="flex flex-wrap gap-1.5">
                {selectedMateModal.preferredZones.map((z) => (
                  <span key={z} className="bg-[#E8F8EE] text-[#1E9E5A] font-semibold px-2.5 py-1 rounded-full">
                    {z}
                  </span>
                ))}
              </div>
            </div>

            <button
              type="button"
              onClick={() => {
                const target = selectedMateModal;
                setSelectedMateModal(null);
                onGreetMate(target);
              }}
              className="w-full h-12 rounded-2xl bg-[#4B3EE8] text-white text-[14px] font-bold"
            >
              공강 인사 보내기
            </button>
          </div>
        </div>
      )}

      {/* Notifications Sheet */}
      {notifOpen && (
        <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/50 backdrop-blur-xs">
          <div className="w-full max-w-[390px] bg-white rounded-t-[26px] sm:rounded-[26px] p-5 space-y-3 shadow-2xl max-h-[75vh] overflow-y-auto">
            <div className="flex items-center justify-between">
              <h3 className="text-[16px] font-extrabold text-[#191825]">캠퍼스 알림</h3>
              <button
                type="button"
                onClick={() => setNotifOpen(false)}
                className="w-9 h-9 rounded-full bg-[#F4F3FC] text-[#5C5B70] flex items-center justify-center"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-2">
              {notifications.map((n) => (
                <button
                  key={n.id}
                  type="button"
                  onClick={() => {
                    setNotifOpen(false);
                    if (n.targetTab && n.targetTab !== 'onboarding') {
                      onNavigateTab(n.targetTab);
                    }
                  }}
                  className="w-full text-left bg-[#F7F6FC] hover:bg-[#EFEFFB] rounded-2xl p-3.5 transition-colors space-y-1"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[13px] font-bold text-[#191825]">{n.title}</span>
                    <span className="text-[11px] text-[#8E8DA3] shrink-0">{n.time}</span>
                  </div>
                  <p className="text-[12px] text-[#6E6D82]">{n.body}</p>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
