import { useState } from 'react';
import {
  Camera,
  CheckCircle2,
  ChevronRight,
  Settings,
  X,
} from 'lucide-react';
import {
  INHA_DEPARTMENTS,
  PAST_ACTIVITIES,
  RECEIVED_REVIEWS,
  STUDENT_YEARS,
} from '../data/mockData';
import type {
  MateProfile,
  PrivacySettings,
  TabKey,
  UserProfile,
} from '../types/app';
import { StudentAvatar } from './Avatars';
import { CameraUploadModal } from './CameraUploadModal';

interface MyPageScreenProps {
  user: UserProfile;
  mates: MateProfile[];
  privacy: PrivacySettings;
  onUpdateProfile: (patch: Partial<UserProfile>) => void;
  onUpdatePrivacy: (patch: Partial<PrivacySettings>) => void;
  onNavigateTab: (tab: Exclude<TabKey, 'onboarding'>) => void;
  onGreetMate: (mate: MateProfile) => void;
}

const SCOPE_LABELS: Record<PrivacySettings['timetableScope'], string> = {
  private: '나만 보기',
  overlap_only: '공강 겹치는 학우에게만',
  matched_only: '매칭 확정 시에만',
};

export function MyPageScreen({
  user,
  mates,
  privacy,
  onUpdateProfile,
  onUpdatePrivacy,
  onNavigateTab,
  onGreetMate,
}: MyPageScreenProps) {
  const [editModalOpen, setEditModalOpen] = useState(false);
  const [cameraModalOpen, setCameraModalOpen] = useState(false);
  const [friendsModalOpen, setFriendsModalOpen] = useState(false);
  const [blockedModalOpen, setBlockedModalOpen] = useState(false);
  const [historyModalOpen, setHistoryModalOpen] = useState(false);

  // Edit profile form state
  const [draftName, setDraftName] = useState(user.name);
  const [draftDept, setDraftDept] = useState(user.department);
  const [draftYear, setDraftYear] = useState(user.studentYear);
  const [draftBio, setDraftBio] = useState(user.bio);
  const [draftAvatar, setDraftAvatar] = useState<string | null>(user.avatarUrl);
  const [draftTagsText, setDraftTagsText] = useState(user.interests.join(', '));

  const openEditModal = () => {
    setDraftName(user.name);
    setDraftDept(user.department);
    setDraftYear(user.studentYear);
    setDraftBio(user.bio);
    setDraftAvatar(user.avatarUrl);
    setDraftTagsText(user.interests.join(', '));
    setEditModalOpen(true);
  };

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    const parsedTags = draftTagsText
      .split(',')
      .map((s) => s.trim().replace(/^#/, ''))
      .filter(Boolean);

    onUpdateProfile({
      name: draftName.trim() || user.name,
      department: draftDept,
      studentYear: draftYear,
      bio: draftBio.trim() || user.bio,
      avatarUrl: draftAvatar,
      interests: parsedTags.length ? parsedTags : user.interests,
    });
    setEditModalOpen(false);
  };

  const cycleTimetableScope = () => {
    const order: PrivacySettings['timetableScope'][] = [
      'overlap_only',
      'matched_only',
      'private',
    ];
    const next = order[(order.indexOf(privacy.timetableScope) + 1) % order.length];
    onUpdatePrivacy({ timetableScope: next });
  };

  const cycleDepartmentScope = () => {
    const order: PrivacySettings['departmentScope'][] = [
      '학과 전체 / 학번 공개',
      '학과만 공개',
      '매칭된 학우에게만 공개',
    ];
    const next = order[(order.indexOf(privacy.departmentScope) + 1) % order.length];
    onUpdatePrivacy({ departmentScope: next });
  };

  return (
    <div className="h-full overflow-y-auto no-scrollbar bg-[#F6F6FD] px-4 pt-3 pb-6 space-y-4">
      {/* Top Header */}
      <header className="flex items-center justify-between">
        <h1 className="text-[20px] font-extrabold text-[#191825] tracking-tight">
          마이페이지
        </h1>
        <button
          type="button"
          onClick={openEditModal}
          aria-label="프로필 및 설정"
          className="w-10 h-10 rounded-full bg-white border border-[#ECEBF6] flex items-center justify-center text-[#191825] shadow-2xs hover:bg-[#F3F2FC]"
        >
          <Settings className="w-4.5 h-4.5" />
        </button>
      </header>

      {/* Profile Card */}
      <section className="bg-white rounded-[22px] p-4 border border-[#ECEBF6] shadow-[0_2px_12px_rgba(75,62,232,0.04)] space-y-3">
        <div className="flex items-start justify-between gap-2">
          <div className="flex items-center gap-3.5">
            <button
              type="button"
              onClick={openEditModal}
              className="relative group shrink-0"
              title="프로필 사진 변경"
            >
              <StudentAvatar variant="user" imageUrl={user.avatarUrl} size={62} />
              <span className="absolute -bottom-0.5 -right-0.5 w-6 h-6 rounded-full bg-[#4B3EE8] text-white border-2 border-white flex items-center justify-center">
                <Camera className="w-3 h-3" />
              </span>
            </button>

            <div>
              <h2 className="text-[18px] font-extrabold text-[#191825]">{user.name}</h2>
              {user.verifiedMethod === 'student_id' ? (
                <div className="inline-flex items-center gap-1 bg-[#EFEEFC] text-[#4B3EE8] text-[10.5px] font-bold px-2.5 py-0.5 rounded-full mt-1">
                  <CheckCircle2 className="w-3 h-3" />
                  인하공전 재학생 인증 완료
                </div>
              ) : (
                <div className="inline-flex items-center gap-1 bg-[#FFF6E5] text-[#B45309] text-[10.5px] font-bold px-2.5 py-0.5 rounded-full mt-1">
                  <CheckCircle2 className="w-3 h-3" />
                  시연용 계정 (재학생 미인증)
                </div>
              )}
              <p className="text-[12.5px] text-[#6E6D82] mt-1">
                {user.department} {user.studentYear}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={openEditModal}
            className="px-3 py-1.5 rounded-full border border-[#C9C6F5] text-[#4B3EE8] text-[11.5px] font-bold hover:bg-[#F4F3FC] whitespace-nowrap shrink-0"
          >
            프로필 수정
          </button>
        </div>

        <p className="text-[13px] text-[#323145] leading-relaxed">{user.bio}</p>

        <div className="flex flex-wrap gap-1.5">
          {user.interests.map((tag) => (
            <span
              key={tag}
              className="bg-[#F3F2FA] text-[#5C5B70] text-[11.5px] font-medium px-2.5 py-1 rounded-full"
            >
              #{tag}
            </span>
          ))}
        </div>
      </section>

      {/* Campus Trust Card */}
      <section className="bg-white rounded-[22px] p-4 border border-[#ECEBF6] shadow-[0_2px_12px_rgba(75,62,232,0.04)] space-y-3">
        <div className="flex items-start justify-between gap-2">
          <div>
            <p className="text-[11.5px] font-semibold text-[#6E6D82]">캠퍼스 신뢰도</p>
            <p className="text-[24px] font-extrabold text-[#4B3EE8] leading-tight mt-0.5">
              매너학점 {user.mannerGrade}
            </p>
            <p className="text-[13.5px] font-extrabold text-[#191825] mt-0.5 tabular-nums">
              신뢰지수 {user.trustScore}%
            </p>
          </div>

          <span className="bg-[#E8F8EE] text-[#1E9E5A] text-[11px] font-bold px-2.5 py-1 rounded-full whitespace-nowrap tabular-nums">
            약속 이행률 {user.completionRate}%
          </span>
        </div>

        {/* 3-Column Metrics */}
        <div className="bg-[#F6F5FD] rounded-2xl p-3 grid grid-cols-3 text-center divide-x divide-[#E6E5F4]">
          <div>
            <p className="text-[11px] text-[#6E6D82]">참여 활동</p>
            <p className="text-[15px] font-extrabold text-[#191825] mt-0.5 tabular-nums">
              {user.activityCount}회
            </p>
          </div>
          <div>
            <p className="text-[11px] text-[#6E6D82]">지각/노쇼</p>
            <p className="text-[15px] font-extrabold text-[#191825] mt-0.5 tabular-nums">
              {user.lateCount}회
            </p>
          </div>
          <div>
            <p className="text-[11px] text-[#6E6D82]">매너 칭찬</p>
            <p className="text-[15px] font-extrabold text-[#4B3EE8] mt-0.5 tabular-nums">
              {user.praiseCount}개
            </p>
          </div>
        </div>

        {/* Reviews */}
        <div className="space-y-2">
          <p className="text-[11.5px] font-semibold text-[#6E6D82]">최근 받은 활동 후기</p>
          {RECEIVED_REVIEWS.map((review, idx) => (
            <div
              key={idx}
              className="bg-[#F6F5FD] rounded-xl px-3.5 py-2.5 text-[12.5px] text-[#353447] leading-snug"
            >
              {review}
            </div>
          ))}
        </div>
      </section>

      {/* Participated Activities & Friends */}
      <section className="bg-white rounded-[22px] p-4 border border-[#ECEBF6] shadow-[0_2px_12px_rgba(75,62,232,0.04)] space-y-2.5">
        <div className="flex items-center justify-between">
          <h3 className="text-[15px] font-extrabold text-[#191825]">
            참여한 공강 활동 및 약속 내역
          </h3>
          <button
            type="button"
            onClick={() => setHistoryModalOpen(true)}
            className="inline-flex items-center text-[11.5px] font-semibold text-[#6E6D82] hover:text-[#4B3EE8]"
          >
            전체 내역 <ChevronRight className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="space-y-2">
          {PAST_ACTIVITIES.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => onNavigateTab(item.targetTab)}
              className={`w-full rounded-xl px-3 py-2.5 flex items-center justify-between transition-colors ${
                item.badge === '예정'
                  ? 'bg-[#F7F6FE] border border-[#DEDCF7] hover:bg-[#EFEFFB]'
                  : 'bg-[#F6F5FA] hover:bg-[#EFEFF7]'
              }`}
            >
              <div className="flex items-center gap-2.5">
                <span
                  className={`text-[11px] font-bold px-2 py-0.5 rounded-full ${
                    item.badge === '예정'
                      ? 'bg-[#FFF0EB] text-[#D94B27]'
                      : 'bg-white text-[#6E6D82] border border-[#E5E4F0]'
                  }`}
                >
                  {item.badge}
                </span>
                <span className="text-[13px] font-semibold text-[#191825]">{item.text}</span>
              </div>
              {item.badge === '예정' && <ChevronRight className="w-4 h-4 text-[#4B3EE8]" />}
            </button>
          ))}
        </div>

        <button
          type="button"
          onClick={() => setFriendsModalOpen(true)}
          className="w-full pt-2 mt-1 border-t border-[#F0EFF8] flex items-center justify-between text-left"
        >
          <div className="flex items-center gap-2.5">
            <StudentAvatar variant="minsu" size={32} />
            <span className="text-[13.5px] font-bold text-[#191825]">내 캠퍼스 친구 목록</span>
          </div>
          <span className="inline-flex items-center text-[12px] font-bold text-[#4B3EE8]">
            친구 {mates.length}명 보기 <ChevronRight className="w-3.5 h-3.5" />
          </span>
        </button>
      </section>

      {/* Privacy & Notifications Card */}
      <section className="bg-white rounded-[22px] p-4 border border-[#ECEBF6] shadow-[0_2px_12px_rgba(75,62,232,0.04)] space-y-1">
        <h3 className="text-[15px] font-extrabold text-[#191825] pb-2">
          개인정보 공개 및 알림 설정
        </h3>

        <button
          type="button"
          onClick={cycleTimetableScope}
          className="w-full py-2.5 flex items-center justify-between gap-2 text-left hover:bg-[#FAF9FE] rounded-lg px-1"
        >
          <span className="text-[13px] font-medium text-[#2F2E40]">시간표 공개 범위 설정</span>
          <span className="inline-flex items-center gap-1 text-[12px] font-bold text-[#4B3EE8] whitespace-nowrap">
            {SCOPE_LABELS[privacy.timetableScope]}
            <ChevronRight className="w-3.5 h-3.5" />
          </span>
        </button>

        <button
          type="button"
          onClick={cycleDepartmentScope}
          className="w-full py-2.5 flex items-center justify-between gap-2 text-left hover:bg-[#FAF9FE] rounded-lg px-1"
        >
          <span className="text-[13px] font-medium text-[#2F2E40]">학과·학번 노출 범위</span>
          <span className="inline-flex items-center gap-1 text-[12px] font-medium text-[#6E6D82] whitespace-nowrap">
            {privacy.departmentScope}
            <ChevronRight className="w-3.5 h-3.5" />
          </span>
        </button>

        <div className="py-2 flex items-center justify-between gap-2 px-1">
          <span className="text-[13px] font-medium text-[#2F2E40]">
            공강 매칭 및 약속 15분 전 알림
          </span>
          <button
            type="button"
            role="switch"
            aria-checked={privacy.reminder15Min}
            onClick={() => onUpdatePrivacy({ reminder15Min: !privacy.reminder15Min })}
            className={`w-12 h-7 rounded-full p-0.5 transition-colors flex items-center ${
              privacy.reminder15Min ? 'bg-[#4B3EE8] justify-end' : 'bg-[#D7D6E4] justify-start'
            }`}
          >
            <span className="w-6 h-6 rounded-full bg-white shadow-xs" />
          </button>
        </div>

        <button
          type="button"
          onClick={() => setBlockedModalOpen(true)}
          className="w-full py-2.5 flex items-center justify-between gap-2 text-left hover:bg-[#FAF9FE] rounded-lg px-1"
        >
          <span className="text-[13px] font-medium text-[#2F2E40]">신고 및 차단 목록 관리</span>
          <ChevronRight className="w-4 h-4 text-[#6E6D82]" />
        </button>
      </section>

      {/* Edit Profile Modal (with Camera / Gallery Avatar Update) */}
      {editModalOpen && (
        <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/50 backdrop-blur-xs">
          <form
            onSubmit={handleSaveProfile}
            className="w-full max-w-[390px] bg-white rounded-t-[26px] sm:rounded-[26px] p-5 space-y-3.5 shadow-2xl max-h-[88vh] overflow-y-auto"
          >
            <div className="flex items-center justify-between">
              <h3 className="text-[16px] font-extrabold text-[#191825]">프로필 수정</h3>
              <button
                type="button"
                onClick={() => setEditModalOpen(false)}
                className="w-9 h-9 rounded-full bg-[#F4F3FC] text-[#5C5B70] flex items-center justify-center"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Avatar Camera Picker */}
            <div className="flex flex-col items-center gap-2 py-1">
              <StudentAvatar variant="user" imageUrl={draftAvatar} size={76} />
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setCameraModalOpen(true)}
                  className="px-3.5 py-1.5 rounded-full bg-[#EFEEFC] text-[#4B3EE8] text-[12px] font-bold inline-flex items-center gap-1.5"
                >
                  <Camera className="w-3.5 h-3.5" />
                  카메라 · 앨범에서 사진 변경
                </button>
                {draftAvatar && (
                  <button
                    type="button"
                    onClick={() => setDraftAvatar(null)}
                    className="px-2.5 py-1.5 rounded-full bg-[#F3F2F8] text-[#6E6D82] text-[11.5px] font-semibold"
                  >
                    기본 아바타
                  </button>
                )}
              </div>
            </div>

            <div>
              <label className="block text-[12px] font-bold text-[#191825] mb-1">닉네임</label>
              <input
                type="text"
                value={draftName}
                onChange={(e) => setDraftName(e.target.value)}
                className="w-full h-10 rounded-xl bg-[#F6F6FC] border border-[#E5E4F3] px-3 text-[13px]"
              />
            </div>

            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="block text-[12px] font-bold text-[#191825] mb-1">학과</label>
                <select
                  value={draftDept}
                  onChange={(e) => setDraftDept(e.target.value)}
                  className="w-full h-10 rounded-xl bg-[#F6F6FC] border border-[#E5E4F3] px-2.5 text-[12.5px]"
                >
                  {INHA_DEPARTMENTS.map((d) => (
                    <option key={d} value={d}>
                      {d}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-[12px] font-bold text-[#191825] mb-1">학번</label>
                <select
                  value={draftYear}
                  onChange={(e) => setDraftYear(e.target.value)}
                  className="w-full h-10 rounded-xl bg-[#F6F6FC] border border-[#E5E4F3] px-2.5 text-[12.5px]"
                >
                  {STUDENT_YEARS.map((y) => (
                    <option key={y} value={y}>
                      {y}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label className="block text-[12px] font-bold text-[#191825] mb-1">한 줄 소개</label>
              <textarea
                rows={2}
                value={draftBio}
                onChange={(e) => setDraftBio(e.target.value)}
                className="w-full rounded-xl bg-[#F6F6FC] border border-[#E5E4F3] p-2.5 text-[12.5px]"
              />
            </div>

            <div>
              <label className="block text-[12px] font-bold text-[#191825] mb-1">
                관심사 태그 (쉼표로 구분)
              </label>
              <input
                type="text"
                value={draftTagsText}
                onChange={(e) => setDraftTagsText(e.target.value)}
                className="w-full h-10 rounded-xl bg-[#F6F6FC] border border-[#E5E4F3] px-3 text-[12.5px]"
              />
            </div>

            <button
              type="submit"
              className="w-full h-12 rounded-2xl bg-[#4B3EE8] text-white text-[14px] font-bold"
            >
              변경 사항 저장하기
            </button>
          </form>
        </div>
      )}

      {/* Friends Modal */}
      {friendsModalOpen && (
        <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/50 backdrop-blur-xs">
          <div className="w-full max-w-[390px] bg-white rounded-t-[26px] sm:rounded-[26px] p-5 space-y-3 shadow-2xl max-h-[75vh] overflow-y-auto">
            <div className="flex items-center justify-between">
              <h3 className="text-[16px] font-extrabold text-[#191825]">내 캠퍼스 친구 목록</h3>
              <button
                type="button"
                onClick={() => setFriendsModalOpen(false)}
                className="w-9 h-9 rounded-full bg-[#F4F3FC] text-[#5C5B70] flex items-center justify-center"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="space-y-2.5">
              {mates.map((m) => (
                <div
                  key={m.id}
                  className="flex items-center justify-between p-2.5 rounded-2xl bg-[#F7F6FC]"
                >
                  <div className="flex items-center gap-2.5">
                    <StudentAvatar variant={m.avatarVariant} size={40} />
                    <div>
                      <p className="text-[13.5px] font-bold text-[#191825]">
                        {m.name} · {m.mannerGrade}
                      </p>
                      <p className="text-[11.5px] text-[#6E6D82]">
                        {m.department} {m.studentYear}
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setFriendsModalOpen(false);
                      onGreetMate(m);
                    }}
                    className="px-3 py-1.5 rounded-xl bg-[#4B3EE8] text-white text-[11.5px] font-bold"
                  >
                    채팅하기
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Blocked Users Modal */}
      {blockedModalOpen && (
        <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/50 backdrop-blur-xs">
          <div className="w-full max-w-[390px] bg-white rounded-t-[26px] sm:rounded-[26px] p-5 space-y-3 shadow-2xl">
            <div className="flex items-center justify-between">
              <h3 className="text-[16px] font-extrabold text-[#191825]">신고 및 차단 목록 관리</h3>
              <button
                type="button"
                onClick={() => setBlockedModalOpen(false)}
                className="w-9 h-9 rounded-full bg-[#F4F3FC] text-[#5C5B70] flex items-center justify-center"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <p className="text-[13px] text-[#6E6D82] bg-[#F7F6FC] rounded-2xl p-4 text-center">
              현재 차단하거나 신고한 학우가 없습니다. 안심하고 공강메이트를 이용해 보세요!
            </p>
            <button
              type="button"
              onClick={() => setBlockedModalOpen(false)}
              className="w-full h-11 rounded-2xl bg-[#4B3EE8] text-white text-[13.5px] font-bold"
            >
              확인
            </button>
          </div>
        </div>
      )}

      {/* Activity History Modal */}
      {historyModalOpen && (
        <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/50 backdrop-blur-xs">
          <div className="w-full max-w-[390px] bg-white rounded-t-[26px] sm:rounded-[26px] p-5 space-y-3 shadow-2xl max-h-[75vh] overflow-y-auto">
            <div className="flex items-center justify-between">
              <h3 className="text-[16px] font-extrabold text-[#191825]">공강 활동 · 약속 전체 내역</h3>
              <button
                type="button"
                onClick={() => setHistoryModalOpen(false)}
                className="w-9 h-9 rounded-full bg-[#F4F3FC] text-[#5C5B70] flex items-center justify-center"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="space-y-2">
              {PAST_ACTIVITIES.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    setHistoryModalOpen(false);
                    onNavigateTab(item.targetTab);
                  }}
                  className="w-full p-3.5 rounded-2xl bg-[#F7F6FC] hover:bg-[#EFEFFB] flex items-center justify-between text-left"
                >
                  <div className="flex items-center gap-2.5">
                    <span
                      className={`text-[11px] font-bold px-2.5 py-0.5 rounded-full ${
                        item.badge === '예정'
                          ? 'bg-[#FFF0EB] text-[#D94B27]'
                          : 'bg-white text-[#6E6D82] border border-[#E5E4F0]'
                      }`}
                    >
                      {item.badge}
                    </span>
                    <span className="text-[13px] font-bold text-[#191825]">{item.text}</span>
                  </div>
                  <ChevronRight className="w-4 h-4 text-[#6E6D82]" />
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      <CameraUploadModal
        isOpen={cameraModalOpen}
        title="프로필 사진 촬영 · 변경"
        subtitle="나를 잘 나타내는 사진을 촬영하거나 앨범에서 선택해 보세요."
        defaultFacingMode="user"
        storageFolder="avatars"
        userId={user.id}
        onClose={() => setCameraModalOpen(false)}
        onSelectImage={(img) => setDraftAvatar(img)}
      />
    </div>
  );
}
