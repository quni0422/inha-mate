import { useEffect, useState } from 'react';
import {
  ArrowLeft,
  Camera,
  CheckCircle2,
  ChevronRight,
  Clock,
  MapPin,
  ShieldCheck,
  Trash2,
  UserPlus,
} from 'lucide-react';
import { ACTIVITY_CATEGORIES, CAMPUS_SAFE_ZONES } from '../data/mockData';
import type { ActivityCategory, BreakActivity, UserProfile } from '../types/app';
import { StudentAvatar } from './Avatars';
import { CameraUploadModal } from './CameraUploadModal';

interface ActivityScreenProps {
  activities: BreakActivity[];
  selectedActivityId: string;
  user: UserProfile;
  onSelectActivity: (id: string) => void;
  onBack: () => void;
  onJoinActivity: (activityId: string) => void;
  onCreateActivity: (draft: {
    title: string;
    category: Exclude<ActivityCategory, '전체'>;
    timeText: string;
    shortTime: string;
    location: string;
    shortLocation: string;
    maxParticipants: number;
    description: string;
    imageUrl: string | null;
  }) => void;
  onGoToChat: () => void;
}

export function ActivityScreen({
  activities,
  selectedActivityId,
  user,
  onSelectActivity,
  onBack,
  onJoinActivity,
  onCreateActivity,
  onGoToChat,
}: ActivityScreenProps) {
  const [activeSubTab, setActiveSubTab] = useState<'detail' | 'create'>('detail');

  // Create form state
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState<Exclude<ActivityCategory, '전체'>>('카페');
  const [shortTime, setShortTime] = useState('13:00');
  const [durationLabel, setDurationLabel] = useState('오늘(목) 13:00 ~ 14:00 (1시간 공강)');
  const [safeZone, setSafeZone] = useState('7호관/종합관 앞');
  const [customZone, setCustomZone] = useState('');
  const [detailPlace, setDetailPlace] = useState('만남 후 후문 카페 이동');
  const [maxParticipants, setMaxParticipants] = useState(4);
  const [description, setDescription] = useState('');
  const [attachedPhoto, setAttachedPhoto] = useState<string | null>(null);
  const [cameraModalOpen, setCameraModalOpen] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  const selectedActivity =
    activities.find((a) => a.id === selectedActivityId) ?? activities[0];

  useEffect(() => {
    setActiveSubTab('detail');
  }, [selectedActivityId]);

  const spotsLeft = selectedActivity
    ? Math.max(0, selectedActivity.maxParticipants - selectedActivity.participants.length)
    : 0;
  const fillPercent = selectedActivity
    ? Math.min(
        100,
        Math.round((selectedActivity.participants.length / selectedActivity.maxParticipants) * 100)
      )
    : 0;

  const openCreateWithZone = (zone: string) => {
    setSafeZone(zone);
    setActiveSubTab('create');
  };

  const handlePublish = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) {
      setFormError('활동 제목을 입력해 주세요.');
      return;
    }
    const resolvedZone =
      safeZone === '직접 입력' ? customZone.trim() || '교내 지정 장소' : safeZone;
    setFormError(null);
    onCreateActivity({
      title: title.trim(),
      category,
      shortTime,
      timeText: durationLabel,
      shortLocation: `${resolvedZone} 만남`,
      location: `인하공전 ${resolvedZone} ${detailPlace}`.trim(),
      maxParticipants,
      description:
        description.trim() ||
        '공강 시간에 가볍게 함께 어울릴 인하공전 학우분들 편하게 참여해 주세요!',
      imageUrl: attachedPhoto,
    });
    setTitle('');
    setDescription('');
    setAttachedPhoto(null);
    setActiveSubTab('detail');
  };

  return (
    <div className="flex flex-col h-full bg-[#F6F6FD]">
      {/* Top Bar */}
      <header className="shrink-0 px-4 pt-3 pb-2 bg-[#F6F6FD] flex items-center justify-between gap-2">
        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={onBack}
            aria-label="뒤로 가기"
            className="w-9 h-9 rounded-full hover:bg-white flex items-center justify-center text-[#191825] transition-colors"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <h1 className="text-[19px] font-extrabold text-[#191825]">공강 활동</h1>
        </div>

        <span
          className={`text-[11px] font-bold px-2.5 py-1 rounded-full whitespace-nowrap ${
            selectedActivity?.isJoinedByMe
              ? 'bg-[#E8F8EE] text-[#1E9E5A]'
              : 'bg-[#EFEEFC] text-[#4B3EE8]'
          }`}
        >
          {selectedActivity?.isJoinedByMe ? '참여 신청 완료' : '신청 전 / 모집 중'}
        </span>
      </header>

      {/* Segmented Tabs */}
      <div className="shrink-0 px-4 pb-3">
        <div className="bg-[#ECEBF7] p-1 rounded-2xl grid grid-cols-2 gap-1">
          <button
            type="button"
            onClick={() => setActiveSubTab('detail')}
            className={`py-2.5 rounded-xl text-[12.5px] font-bold transition-all whitespace-nowrap ${
              activeSubTab === 'detail'
                ? 'bg-[#4B3EE8] text-white shadow-xs'
                : 'text-[#6E6D82] hover:text-[#191825]'
            }`}
          >
            활동 상세 · 참여 신청
          </button>
          <button
            type="button"
            onClick={() => setActiveSubTab('create')}
            className={`py-2.5 rounded-xl text-[12.5px] font-bold transition-all whitespace-nowrap ${
              activeSubTab === 'create'
                ? 'bg-[#4B3EE8] text-white shadow-xs'
                : 'text-[#6E6D82] hover:text-[#191825]'
            }`}
          >
            새 활동 모집 작성
          </button>
        </div>
      </div>

      {activeSubTab === 'detail' && selectedActivity ? (
        <>
          <div className="flex-1 overflow-y-auto no-scrollbar px-4 pb-6 space-y-3.5">
            {/* Quick Activity Switcher Pills */}
            {activities.length > 1 && (
              <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar">
                {activities.map((act) => {
                  const isCurrent = act.id === selectedActivity.id;
                  return (
                    <button
                      key={act.id}
                      type="button"
                      onClick={() => onSelectActivity(act.id)}
                      className={`px-3 py-1.5 rounded-full text-[11px] font-bold whitespace-nowrap transition-colors ${
                        isCurrent
                          ? 'bg-[#191825] text-white'
                          : 'bg-white border border-[#E5E4F3] text-[#6E6D82]'
                      }`}
                    >
                      {act.category} · {act.shortTime}
                    </button>
                  );
                })}
              </div>
            )}

            {/* Main Activity Card */}
            <section className="bg-white rounded-[22px] p-4 border border-[#ECEBF6] shadow-[0_2px_12px_rgba(75,62,232,0.04)] space-y-3">
              <div className="flex items-center justify-between gap-2">
                <span className="bg-[#EFEEFC] text-[#4B3EE8] text-[11px] font-bold px-2.5 py-1 rounded-full">
                  {selectedActivity.category}
                </span>
                <span className="bg-[#FFF0EB] text-[#D94B27] text-[11px] font-bold px-2.5 py-1 rounded-full tabular-nums">
                  {selectedActivity.isJoinedByMe
                    ? '참여 확정 · 채팅방 개설됨'
                    : spotsLeft > 0
                    ? `${selectedActivity.deadlineText}`
                    : '모집 완료'}
                </span>
              </div>

              <h2 className="text-[17px] font-extrabold text-[#191825] leading-snug">
                {selectedActivity.title}
              </h2>

              {selectedActivity.imageUrl && (
                <div className="rounded-2xl overflow-hidden border border-[#ECEBF6]">
                  <img
                    src={selectedActivity.imageUrl}
                    alt={selectedActivity.title}
                    className="w-full h-40 object-cover"
                  />
                </div>
              )}

              <div className="bg-[#F5F4FC] rounded-2xl p-3.5 space-y-2">
                <div className="flex items-center gap-2 text-[12.5px] font-bold text-[#191825] tabular-nums">
                  <Clock className="w-4 h-4 text-[#4B3EE8] shrink-0" />
                  <span>{selectedActivity.timeText}</span>
                </div>
                <div className="flex items-center gap-2 text-[12.5px] font-medium text-[#3B3A4D]">
                  <MapPin className="w-4 h-4 text-[#4B3EE8] shrink-0" />
                  <span>{selectedActivity.location}</span>
                </div>
                <div className="inline-flex items-center gap-1.5 bg-[#E8F8EE] text-[#1E9E5A] text-[11px] font-bold px-2.5 py-1 rounded-full">
                  <ShieldCheck className="w-3.5 h-3.5" />
                  {selectedActivity.safeZoneLabel}
                </div>
              </div>

              <p className="text-[13px] text-[#5C5B70] leading-relaxed">
                {selectedActivity.description}
              </p>
            </section>

            {/* Participants Card */}
            <section className="bg-white rounded-[22px] p-4 border border-[#ECEBF6] shadow-[0_2px_12px_rgba(75,62,232,0.04)] space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="text-[15px] font-extrabold text-[#191825] tabular-nums">
                  함께하는 재학생 ({selectedActivity.participants.length}/
                  {selectedActivity.maxParticipants}명)
                </h3>
                <span className="text-[12px] font-bold text-[#4B3EE8] tabular-nums">
                  {spotsLeft > 0 ? `${spotsLeft}자리 남음` : '정원 마감'}
                </span>
              </div>

              {/* Progress Bar */}
              <div className="w-full h-2 rounded-full bg-[#ECEBF7] overflow-hidden">
                <div
                  className="h-full rounded-full bg-[#4B3EE8] transition-all duration-300"
                  style={{ width: `${fillPercent}%` }}
                />
              </div>

              {/* Member Rows */}
              <div className="space-y-3 pt-1">
                {selectedActivity.participants.map((p) => (
                  <div key={p.id} className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-3 min-w-0">
                      <StudentAvatar
                        variant={p.avatarVariant}
                        imageUrl={p.id === user.id ? user.avatarUrl : p.avatarUrl}
                        size={40}
                      />
                      <div className="min-w-0">
                        <p className="text-[13.5px] font-bold text-[#191825] truncate">
                          {p.role} · {p.name} ({p.department} {p.studentYear})
                        </p>
                        {(() => {
                          const isCurrentUser = p.id === user.id;
                          const isStudentVerified =
                            !isCurrentUser || user.verifiedMethod === 'student_id';
                          return (
                            <p
                              className={`inline-flex items-center gap-1 text-[11px] font-bold ${
                                isStudentVerified ? 'text-[#4B3EE8]' : 'text-[#B45309]'
                              }`}
                            >
                              <CheckCircle2 className="w-3 h-3" />
                              {isStudentVerified ? '인하공전 인증' : '시연용 계정'}
                            </p>
                          );
                        })()}
                      </div>
                    </div>

                    {p.mannerGrade && (
                      <span className="bg-[#EFEEFC] text-[#4B3EE8] text-[10.5px] font-bold px-2 py-0.5 rounded-full shrink-0">
                        매너학점 {p.mannerGrade}
                      </span>
                    )}
                  </div>
                ))}
              </div>

              {spotsLeft > 0 && !selectedActivity.isJoinedByMe && (
                <button
                  type="button"
                  onClick={() => onJoinActivity(selectedActivity.id)}
                  className="w-full py-3 px-4 rounded-xl border border-dashed border-[#C7C4F0] bg-[#F7F6FE] hover:bg-[#EFEFFB] text-[#4B3EE8] text-[12.5px] font-bold flex items-center justify-center gap-1.5 transition-colors"
                >
                  <UserPlus className="w-4 h-4" />
                  마지막 {spotsLeft}자리의 주인공이 되어보세요
                </button>
              )}
            </section>

            {/* Quick Create Prompt Card */}
            <section className="bg-white rounded-[22px] p-4 border border-[#ECEBF6] shadow-[0_2px_12px_rgba(75,62,232,0.04)] space-y-2.5">
              <div className="flex items-center justify-between gap-2">
                <h3 className="text-[14.5px] font-extrabold text-[#191825]">
                  원하는 시간·장소로 직접 모집해 보세요
                </h3>
                <button
                  type="button"
                  onClick={() => setActiveSubTab('create')}
                  className="inline-flex items-center text-[12px] font-bold text-[#4B3EE8] whitespace-nowrap shrink-0"
                >
                  작성 폼 열기 <ChevronRight className="w-3.5 h-3.5" />
                </button>
              </div>
              <p className="text-[12px] text-[#6E6D82] leading-relaxed">
                제목, 카테고리(밥 친구·카페·스터디·산책·취미), 모집 인원과 캠퍼스 장소 프리셋으로 30초 만에 올릴 수 있어요.
              </p>
              <div className="flex flex-wrap gap-1.5 pt-0.5">
                {CAMPUS_SAFE_ZONES.map((zone) => (
                  <button
                    key={zone}
                    type="button"
                    onClick={() => openCreateWithZone(zone)}
                    className="px-3 py-1.5 rounded-full bg-[#F3F2FA] hover:bg-[#E7E5FA] text-[#4E4D63] text-[11.5px] font-semibold transition-colors"
                  >
                    {zone}
                  </button>
                ))}
              </div>
            </section>
          </div>

          {/* Sticky Bottom CTA */}
          <div className="shrink-0 bg-white border-t border-[#ECEBF6] px-4 pt-2.5 pb-3 space-y-1.5">
            <p className="text-center text-[11px] text-[#6E6D82]">
              {selectedActivity.isJoinedByMe
                ? '참여 신청이 완료되었어요! 개설자 및 참여자와 대화를 시작해 보세요'
                : '현재 참여 신청 가능 · 신청 후 개설자 수락 시 채팅방이 열려요'}
            </p>
            {selectedActivity.isJoinedByMe ? (
              <button
                type="button"
                onClick={onGoToChat}
                className="w-full h-12 rounded-2xl bg-[#4B3EE8] hover:bg-[#3F33D1] text-white text-[14.5px] font-bold transition-all"
              >
                채팅방으로 이동하기
              </button>
            ) : (
              <button
                type="button"
                onClick={() => onJoinActivity(selectedActivity.id)}
                disabled={spotsLeft === 0}
                className="w-full h-12 rounded-2xl bg-[#FF5A36] hover:bg-[#EE4A26] active:scale-[0.99] text-white text-[14.5px] font-bold transition-all disabled:opacity-50 shadow-[0_6px_16px_rgba(255,90,54,0.22)]"
              >
                {spotsLeft > 0 ? '이 공강 활동 참여 신청하기' : '모집이 마감된 활동입니다'}
              </button>
            )}
          </div>
        </>
      ) : (
        /* Create New Activity Tab */
        <form
          onSubmit={handlePublish}
          className="flex-1 overflow-y-auto no-scrollbar px-4 pb-6 space-y-3.5"
        >
          <div className="bg-white rounded-[22px] p-4 border border-[#ECEBF6] space-y-3.5">
            <div>
              <label className="block text-[12px] font-bold text-[#191825] mb-1.5">
                활동 제목
              </label>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="예: 12시 공강에 학생회관 앞에서 커피 마실 분!"
                className="w-full h-11 rounded-xl bg-[#F6F6FC] border border-[#E5E4F3] px-3.5 text-[13px] text-[#191825] placeholder:text-[#9A99AD] focus:outline-hidden focus:border-[#4B3EE8]"
              />
            </div>

            <div>
              <label className="block text-[12px] font-bold text-[#191825] mb-1.5">
                카테고리
              </label>
              <div className="flex flex-wrap gap-1.5">
                {ACTIVITY_CATEGORIES.map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setCategory(cat)}
                    className={`px-3 py-1.5 rounded-full text-[12px] font-bold transition-colors ${
                      category === cat
                        ? 'bg-[#4B3EE8] text-white'
                        : 'bg-[#F4F3FC] text-[#5C5B70]'
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              <div>
                <label className="block text-[12px] font-bold text-[#191825] mb-1.5">
                  만남 시간
                </label>
                <select
                  value={shortTime}
                  onChange={(e) => {
                    setShortTime(e.target.value);
                    setDurationLabel(`오늘(목) ${e.target.value} 시작 (1시간 공강)`);
                  }}
                  className="w-full h-10 rounded-xl bg-[#F6F6FC] border border-[#E5E4F3] px-3 text-[12.5px] font-medium text-[#191825]"
                >
                  <option value="12:00">12:00</option>
                  <option value="12:30">12:30</option>
                  <option value="13:00">13:00</option>
                  <option value="14:00">14:00</option>
                  <option value="15:00">15:00</option>
                </select>
              </div>
              <div>
                <label className="block text-[12px] font-bold text-[#191825] mb-1.5">
                  모집 인원 (본인 포함)
                </label>
                <select
                  value={maxParticipants}
                  onChange={(e) => setMaxParticipants(Number(e.target.value))}
                  className="w-full h-10 rounded-xl bg-[#F6F6FC] border border-[#E5E4F3] px-3 text-[12.5px] font-medium text-[#191825]"
                >
                  <option value={2}>2명 (1:1)</option>
                  <option value={3}>3명</option>
                  <option value={4}>4명</option>
                  <option value={5}>5명</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block text-[12px] font-bold text-[#191825] mb-1.5">
                교내 안전 만남 구역 프리셋
              </label>
              <div className="flex flex-wrap gap-1.5 mb-2">
                {[...CAMPUS_SAFE_ZONES, '직접 입력'].map((zone) => (
                  <button
                    key={zone}
                    type="button"
                    onClick={() => setSafeZone(zone)}
                    className={`px-3 py-1.5 rounded-full text-[11.5px] font-bold transition-colors ${
                      safeZone === zone
                        ? 'bg-[#E8F8EE] text-[#1E9E5A] border border-[#9FE2BC]'
                        : 'bg-[#F4F3FC] text-[#5C5B70]'
                    }`}
                  >
                    {zone}
                  </button>
                ))}
              </div>
              {safeZone === '직접 입력' && (
                <input
                  type="text"
                  value={customZone}
                  onChange={(e) => setCustomZone(e.target.value)}
                  placeholder="만남 장소를 직접 입력해 주세요 (예: 본관 1층 로비)"
                  className="w-full h-10 rounded-xl bg-[#F6F6FC] border border-[#E5E4F3] px-3 text-[12.5px] text-[#191825] mb-2"
                />
              )}
              <input
                type="text"
                value={detailPlace}
                onChange={(e) => setDetailPlace(e.target.value)}
                placeholder="상세 이동 계획 (예: 만남 후 후문 카페 이동)"
                className="w-full h-10 rounded-xl bg-[#F6F6FC] border border-[#E5E4F3] px-3 text-[12.5px] text-[#191825]"
              />
            </div>

            <div>
              <label className="block text-[12px] font-bold text-[#191825] mb-1.5">
                활동 소개
              </label>
              <textarea
                rows={3}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="함께 나누고 싶은 이야기나 메뉴, 분위기를 가볍게 적어 주세요."
                className="w-full rounded-xl bg-[#F6F6FC] border border-[#E5E4F3] p-3 text-[12.5px] text-[#191825] placeholder:text-[#9A99AD] focus:outline-hidden focus:border-[#4B3EE8]"
              />
            </div>

            {/* Camera / Gallery Photo Attachment */}
            <div>
              <label className="block text-[12px] font-bold text-[#191825] mb-1.5">
                모임 · 장소 · 메뉴 사진 첨부 (선택)
              </label>
              {attachedPhoto ? (
                <div className="relative rounded-2xl overflow-hidden border border-[#DFDDF3]">
                  <img
                    src={attachedPhoto}
                    alt="첨부된 활동 사진"
                    className="w-full h-36 object-cover"
                  />
                  <button
                    type="button"
                    onClick={() => setAttachedPhoto(null)}
                    aria-label="첨부 사진 삭제"
                    className="absolute top-2 right-2 w-8 h-8 rounded-full bg-black/60 text-white flex items-center justify-center"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => setCameraModalOpen(true)}
                  className="w-full py-4 px-3 rounded-2xl border border-dashed border-[#C7C4F0] bg-[#F7F6FE] hover:bg-[#EFEFFB] text-[#4B3EE8] text-[12.5px] font-bold flex items-center justify-center gap-2 transition-colors"
                >
                  <Camera className="w-4 h-4" />
                  카메라 촬영 또는 앨범에서 사진 첨부하기
                </button>
              )}
            </div>

            {formError && (
              <p className="text-[12px] font-semibold text-[#D94B27]">{formError}</p>
            )}
          </div>

          <button
            type="submit"
            className="w-full h-12 rounded-2xl bg-[#FF5A36] hover:bg-[#EE4A26] text-white text-[14.5px] font-bold shadow-[0_6px_16px_rgba(255,90,54,0.22)]"
          >
            새 공강 활동 모집 올리기
          </button>
        </form>
      )}

      <CameraUploadModal
        isOpen={cameraModalOpen}
        title="공강 활동 사진 촬영 · 첨부"
        subtitle="모일 장소나 메뉴 사진을 찍거나 앨범에서 선택해 주세요."
        defaultFacingMode="environment"
        storageFolder="activities"
        userId={user.id}
        onClose={() => setCameraModalOpen(false)}
        onSelectImage={(img) => setAttachedPhoto(img)}
      />
    </div>
  );
}
