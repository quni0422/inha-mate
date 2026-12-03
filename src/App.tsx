import { useEffect, useState } from 'react';
import { Wifi, BatteryFull, Signal } from 'lucide-react';
import { ActivityScreen } from './components/ActivityScreen';
import { BottomNav } from './components/BottomNav';
import { ChatScreen } from './components/ChatScreen';
import { HomeScreen } from './components/HomeScreen';
import { MyPageScreen } from './components/MyPageScreen';
import { OnboardingScreen } from './components/OnboardingScreen';
import { TimetableScreen } from './components/TimetableScreen';
import {
  INITIAL_ACTIVITIES,
  INITIAL_CHAT_ROOMS,
  INITIAL_MATES,
  INITIAL_NOTIFICATIONS,
  INITIAL_TIMETABLE,
  INITIAL_USER_PROFILE,
  TIMETABLE_DAYS,
} from './data/mockData';
import {
  applyToBreakActivityInSupabase,
  fetchBreakActivitiesFromSupabase,
  insertBreakActivityToSupabase,
  insertChatMessageToSupabase,
  supabase,
  syncProfileToSupabase,
  syncTimetableSlotToSupabase,
  upsertCampusMeetupToSupabase,
} from './lib/supabase';
import type {
  ActivityCategory,
  BlockStatus,
  BreakActivity,
  ChatAppointment,
  ChatMessage,
  ChatRoom,
  MateProfile,
  NotificationItem,
  PrivacySettings,
  TabKey,
  UserProfile,
} from './types/app';

const BLOCK_CYCLE: BlockStatus[] = ['empty', 'free', 'matchable', 'class'];

export default function App() {
  const [activeTab, setActiveTab] = useState<TabKey>('onboarding');
  const [user, setUser] = useState<UserProfile>(INITIAL_USER_PROFILE);
  const [timetable, setTimetable] = useState<Record<string, BlockStatus[]>>(INITIAL_TIMETABLE);
  const [privacy, setPrivacy] = useState<PrivacySettings>({
    timetableScope: 'overlap_only',
    departmentScope: '학과 전체 / 학번 공개',
    reminder15Min: true,
  });

  const [activities, setActivities] = useState<BreakActivity[]>(INITIAL_ACTIVITIES);
  const [selectedActivityId, setSelectedActivityId] = useState<string>('act-cafe-7');
  const [mates] = useState<MateProfile[]>(INITIAL_MATES);
  const [chatRooms, setChatRooms] = useState<ChatRoom[]>(INITIAL_CHAT_ROOMS);
  const [activeRoomId, setActiveRoomId] = useState<string>('room-minsu');
  const [notifications, setNotifications] = useState<NotificationItem[]>(INITIAL_NOTIFICATIONS);
  const [toast, setToast] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToast(msg);
    window.setTimeout(() => {
      setToast((prev) => (prev === msg ? null : prev));
    }, 2600);
  };

  // Optional initial sync & realtime subscription when Supabase RLS allows
  useEffect(() => {
    let active = true;

    void fetchBreakActivitiesFromSupabase().then((remoteActivities) => {
      if (!active || !remoteActivities || remoteActivities.length === 0) return;
      setActivities((prev) => {
        const existingIds = new Set(prev.map((a) => a.id));
        const merged = [...remoteActivities.filter((r) => !existingIds.has(r.id)), ...prev];
        return merged;
      });
    });

    if (!supabase) return;

    const channel = supabase
      .channel('inha-break-realtime')
      .on(
        'postgres_changes',
        { event: 'INSERT', schema: 'public', table: 'chat_messages' },
        (payload) => {
          const row = payload.new as Record<string, unknown>;
          if (!row || String(row.sender_id) === user.id) return;
          const roomId = String(row.room_id ?? '');
          const incomingMsg: ChatMessage = {
            id: String(row.id ?? `rt-${Date.now()}`),
            sender: 'other',
            text: row.content ? String(row.content) : undefined,
            imageUrl: row.image_url ? String(row.image_url) : undefined,
            timestamp: '방금',
          };
          setChatRooms((prev) =>
            prev.map((r) =>
              r.id === roomId
                ? {
                    ...r,
                    unreadCount: activeTab === 'chat' && activeRoomId === roomId ? 0 : r.unreadCount + 1,
                    messages: r.messages.some((m) => m.id === incomingMsg.id)
                      ? r.messages
                      : [...r.messages, incomingMsg],
                  }
                : r
            )
          );
        }
      )
      .subscribe();

    return () => {
      active = false;
      void supabase?.removeChannel(channel);
    };
  }, [user.id, activeTab, activeRoomId]);

  // Onboarding Complete
  const handleCompleteOnboarding = (payload: {
    email: string;
    department: string;
    studentYear: string;
    interests: string[];
    verifiedMethod: 'presentation' | 'student_id';
    studentIdCardPreview: string | null;
  }) => {
    const nextUser: UserProfile = {
      ...user,
      email: payload.email,
      department: payload.department,
      studentYear: payload.studentYear,
      interests: payload.interests,
      verifiedMethod: payload.verifiedMethod,
      studentIdCardPreview: payload.studentIdCardPreview,
    };
    setUser(nextUser);
    void syncProfileToSupabase(nextUser, privacy);
    setActiveTab('home');
    showToast(
      payload.verifiedMethod === 'student_id'
        ? '모바일 학생증 확인이 완료되었어요!'
        : '발표·시연용 계정으로 공강메이트에 입장했어요'
    );
  };

  // Open Activity Detail from Home
  const handleOpenActivity = (activityId: string) => {
    setSelectedActivityId(activityId);
    setActiveTab('activity');
  };

  // Join Activity
  const handleJoinActivity = (activityId: string) => {
    const target = activities.find((a) => a.id === activityId);
    if (!target || target.isJoinedByMe || target.participants.length >= target.maxParticipants) {
      return;
    }

    setActivities((prev) =>
      prev.map((act) => {
        if (act.id !== activityId) return act;
        return {
          ...act,
          isJoinedByMe: true,
          participants: [
            ...act.participants,
            {
              id: user.id,
              name: user.name,
              department: user.department,
              studentYear: user.studentYear,
              role: '참여자',
              mannerGrade: user.mannerGrade,
              avatarVariant: 'user',
              avatarUrl: user.avatarUrl,
            },
          ],
        };
      })
    );
    const nextUser = { ...user, activityCount: user.activityCount + 1 };
    setUser(nextUser);
    void applyToBreakActivityInSupabase(target, nextUser);
    void syncProfileToSupabase(nextUser, privacy);
    showToast('공강 활동 참여 신청이 완료되었어요!');
  };

  // Create New Activity
  const handleCreateActivity = (draft: {
    title: string;
    category: Exclude<ActivityCategory, '전체'>;
    timeText: string;
    shortTime: string;
    location: string;
    shortLocation: string;
    maxParticipants: number;
    description: string;
    imageUrl: string | null;
  }) => {
    const newId = `act-${Date.now()}`;
    const newActivity: BreakActivity = {
      id: newId,
      category: draft.category,
      title: draft.title,
      timeText: draft.timeText,
      shortTime: draft.shortTime,
      location: draft.location,
      shortLocation: draft.shortLocation,
      safeZoneLabel: '안전한 공개 장소 인증',
      description: draft.description,
      deadlineText: `남은 자리 ${draft.maxParticipants - 1}명 · 방금 올라옴`,
      maxParticipants: draft.maxParticipants,
      imageUrl: draft.imageUrl,
      isJoinedByMe: true,
      participants: [
        {
          id: user.id,
          name: user.name,
          department: user.department,
          studentYear: user.studentYear,
          role: '개설자',
          mannerGrade: user.mannerGrade,
          avatarVariant: 'user',
          avatarUrl: user.avatarUrl,
        },
      ],
    };

    setActivities((prev) => [newActivity, ...prev]);
    setSelectedActivityId(newId);
    void insertBreakActivityToSupabase(newActivity, user.id);
    showToast('새 공강 활동 모집이 등록되었어요!');
  };

  // Toggle or Set Timetable Block
  const handleSetCellStatus = (slot: string, dayIndex: number, nextStatus: BlockStatus) => {
    setTimetable((prev) => {
      const currentRow = prev[slot] ?? ['empty', 'empty', 'empty', 'empty', 'empty'];
      const updatedRow = currentRow.map((cell, i) => (i === dayIndex ? nextStatus : cell));
      return { ...prev, [slot]: updatedRow };
    });
    const dayLabel = TIMETABLE_DAYS[dayIndex] ?? '목';
    void syncTimetableSlotToSupabase(user.id, dayLabel, slot, nextStatus);
  };

  const handleToggleCell = (slot: string, dayIndex: number) => {
    const currentRow = timetable[slot] ?? ['empty', 'empty', 'empty', 'empty', 'empty'];
    const currStatus = currentRow[dayIndex];
    const nextStatus = BLOCK_CYCLE[(BLOCK_CYCLE.indexOf(currStatus) + 1) % BLOCK_CYCLE.length];
    handleSetCellStatus(slot, dayIndex, nextStatus);
  };

  // Open or create Chat Room when Greeting or Proposing Meetup
  const openChatWithMate = (mate: MateProfile, mode: 'greet' | 'propose') => {
    const nowTime = '11:42';
    const greetingText =
      mode === 'greet'
        ? `안녕하세요 ${mate.name}님! 오늘 ${mate.overlapTime.replace('오늘 ', '')} 같이 가볍게 공강 보내실래요?`
        : `${mate.name}님! ${mate.overlapDuration}에 ${mate.preferredZones[0] ?? '도서관 앞'}에서 공강 약속 어떠세요?`;

    const msgId = `m-${Date.now()}`;
    const newMsg: ChatMessage = {
      id: msgId,
      sender: 'me',
      text: greetingText,
      timestamp: nowTime,
    };

    const existing = chatRooms.find((r) => r.mateId === mate.id);
    const targetRoomId = existing ? existing.id : `room-${mate.id}`;
    const nextAppt: ChatAppointment | null =
      mode === 'propose'
        ? {
            id: `appt-${Date.now()}`,
            dateTime: mate.overlapDuration.split('(')[0].trim() || '오늘(목) 12:30',
            location: `인하공전 ${mate.preferredZones[0] ?? '도서관 앞'}`,
            reminderOn: true,
            status: 'confirmed',
          }
        : existing?.appointment ?? null;

    setChatRooms((prev) => {
      if (existing) {
        return prev.map((r) =>
          r.id === existing.id
            ? {
                ...r,
                unreadCount: 0,
                messages: [...r.messages, newMsg],
                appointment: nextAppt,
              }
            : r
        );
      }

      const newRoom: ChatRoom = {
        id: targetRoomId,
        mateId: mate.id,
        mateName: mate.name,
        mateDepartment: mate.department,
        mateStudentYear: mate.studentYear,
        mateMannerGrade: mate.mannerGrade,
        mateAvatarVariant: mate.avatarVariant,
        overlapTime: mate.overlapDuration,
        unreadCount: 0,
        messages: [newMsg],
        appointment: nextAppt,
      };
      return [newRoom, ...prev];
    });

    setActiveRoomId(targetRoomId);
    void insertChatMessageToSupabase(
      targetRoomId,
      user.id,
      mate.id,
      newMsg,
      mode === 'propose' ? 'meetup_proposal' : 'text'
    );
    if (nextAppt && mode === 'propose') {
      void upsertCampusMeetupToSupabase(targetRoomId, user.id, mate.id, nextAppt);
    }

    setActiveTab('chat');
    showToast(
      mode === 'greet'
        ? `${mate.name}님에게 공강 인사를 보냈어요!`
        : `${mate.name}님에게 공강 약속을 제안했어요!`
    );
  };

  // Send Chat Message (Text or Photo)
  const handleSendMessage = (roomId: string, payload: { text?: string; imageUrl?: string }) => {
    const room = chatRooms.find((r) => r.id === roomId);
    const newMsg: ChatMessage = {
      id: `msg-${Date.now()}`,
      sender: 'me',
      text: payload.text,
      imageUrl: payload.imageUrl,
      timestamp: '방금',
    };

    setChatRooms((prev) =>
      prev.map((r) =>
        r.id === roomId ? { ...r, messages: [...r.messages, newMsg] } : r
      )
    );
    void insertChatMessageToSupabase(
      roomId,
      user.id,
      room?.mateId ?? 'mate-minsu',
      newMsg,
      payload.imageUrl ? 'image' : 'text'
    );
  };

  // Save / Edit Appointment
  const handleSaveAppointment = (roomId: string, dateTime: string, location: string) => {
    const room = chatRooms.find((r) => r.id === roomId);
    const nextAppt: ChatAppointment = {
      id: room?.appointment?.id ?? `appt-${Date.now()}`,
      dateTime,
      location,
      reminderOn: room?.appointment?.reminderOn ?? true,
      status: 'confirmed',
    };
    const sysMsg: ChatMessage = {
      id: `sys-${Date.now()}`,
      sender: 'system',
      text: `${dateTime} · ${location} 약속이 확정되었어요`,
      timestamp: '방금',
    };

    setChatRooms((prev) =>
      prev.map((r) =>
        r.id === roomId
          ? {
              ...r,
              appointment: nextAppt,
              messages: [...r.messages, sysMsg],
            }
          : r
      )
    );
    void upsertCampusMeetupToSupabase(roomId, user.id, room?.mateId ?? 'mate-minsu', nextAppt);
    void insertChatMessageToSupabase(roomId, user.id, room?.mateId ?? 'mate-minsu', sysMsg, 'system');
    showToast('공강 약속 일정이 저장되었어요!');
  };

  const handleCancelAppointment = (roomId: string) => {
    const room = chatRooms.find((r) => r.id === roomId);
    const cancelledAppt: ChatAppointment | null = room?.appointment
      ? { ...room.appointment, status: 'cancelled' }
      : null;
    const sysMsg: ChatMessage = {
      id: `sys-${Date.now()}`,
      sender: 'system',
      text: '약속이 취소되었어요. 하단 + 약속 잡기로 다시 정할 수 있어요.',
      timestamp: '방금',
    };

    setChatRooms((prev) =>
      prev.map((r) =>
        r.id === roomId
          ? {
              ...r,
              appointment: cancelledAppt,
              messages: [...r.messages, sysMsg],
            }
          : r
      )
    );
    if (cancelledAppt) {
      void upsertCampusMeetupToSupabase(roomId, user.id, room?.mateId ?? 'mate-minsu', cancelledAppt);
    }
    showToast('약속이 취소되었어요');
  };

  const handleToggleReminder = (roomId: string) => {
    const room = chatRooms.find((r) => r.id === roomId);
    if (!room?.appointment) return;
    const updatedAppt: ChatAppointment = {
      ...room.appointment,
      reminderOn: !room.appointment.reminderOn,
    };
    setChatRooms((prev) =>
      prev.map((r) => (r.id === roomId ? { ...r, appointment: updatedAppt } : r))
    );
    void upsertCampusMeetupToSupabase(roomId, user.id, room.mateId, updatedAppt);
  };

  // Profile Update (syncs avatar/dept/name everywhere & Supabase)
  const handleUpdateProfile = (patch: Partial<UserProfile>) => {
    setUser((prev) => {
      const updated = { ...prev, ...patch };
      setActivities((acts) =>
        acts.map((a) => ({
          ...a,
          participants: a.participants.map((p) =>
            p.id === updated.id
              ? {
                  ...p,
                  name: updated.name,
                  department: updated.department,
                  studentYear: updated.studentYear,
                  avatarUrl: updated.avatarUrl,
                }
              : p
          ),
        }))
      );
      void syncProfileToSupabase(updated, privacy);
      return updated;
    });
    showToast('프로필이 업데이트되었어요!');
  };

  const handleUpdatePrivacy = (patch: Partial<PrivacySettings>) => {
    setPrivacy((prev) => {
      const next = { ...prev, ...patch };
      void syncProfileToSupabase(user, next);
      return next;
    });
  };

  const unreadChatCount = chatRooms.reduce((sum, r) => sum + r.unreadCount, 0);

  return (
    <div className="min-h-dvh w-full bg-gradient-to-br from-[#EAEAF5] via-[#F2F2FA] to-[#E5E4F3] flex items-center justify-center sm:p-4">
      {/* 390px Centered Mobile Smartphone Frame */}
      <div className="relative w-full h-dvh sm:w-[390px] sm:h-[844px] sm:max-h-[94dvh] bg-[#F6F6FD] sm:rounded-[42px] sm:border-[7px] sm:border-[#1E1D2B] sm:shadow-[0_28px_70px_rgba(25,24,37,0.18)] flex flex-col overflow-hidden">
        {/* Smartphone Status Bar */}
        <div className="shrink-0 h-8 px-6 bg-[#F6F6FD] flex items-center justify-between text-[11.5px] font-bold text-[#191825] select-none">
          <span className="tabular-nums">11:40</span>
          <div className="hidden sm:block w-24 h-4 rounded-full bg-[#1E1D2B]" />
          <div className="flex items-center gap-1.5 text-[#191825]">
            <Signal className="w-3.5 h-3.5" />
            <Wifi className="w-3.5 h-3.5" />
            <BatteryFull className="w-4 h-4" />
          </div>
        </div>

        {/* Active Screen Viewport */}
        <main className="flex-1 min-h-0 relative overflow-hidden">
          {activeTab === 'onboarding' && (
            <OnboardingScreen onComplete={handleCompleteOnboarding} />
          )}

          {activeTab === 'home' && (
            <HomeScreen
              activities={activities}
              mates={mates}
              notifications={notifications}
              onEditTimetable={() => setActiveTab('timetable')}
              onOpenActivity={handleOpenActivity}
              onViewAllActivities={() => setActiveTab('activity')}
              onGreetMate={(mate) => openChatWithMate(mate, 'greet')}
              onNavigateTab={(tab) => setActiveTab(tab)}
              onMarkNotificationsRead={() =>
                setNotifications((prev) => prev.map((n) => ({ ...n, read: true })))
              }
            />
          )}

          {activeTab === 'timetable' && (
            <TimetableScreen
              timetable={timetable}
              visibility={privacy.timetableScope}
              mates={mates}
              onChangeVisibility={(v) => handleUpdatePrivacy({ timetableScope: v })}
              onToggleCell={handleToggleCell}
              onSetCellStatus={handleSetCellStatus}
              onProposeMeetup={(mate) => openChatWithMate(mate, 'propose')}
            />
          )}

          {activeTab === 'activity' && (
            <ActivityScreen
              activities={activities}
              selectedActivityId={selectedActivityId}
              user={user}
              onSelectActivity={setSelectedActivityId}
              onBack={() => setActiveTab('home')}
              onJoinActivity={handleJoinActivity}
              onCreateActivity={handleCreateActivity}
              onGoToChat={() => setActiveTab('chat')}
            />
          )}

          {activeTab === 'chat' && (
            <ChatScreen
              rooms={chatRooms}
              activeRoomId={activeRoomId}
              onSelectRoom={(id) => {
                setActiveRoomId(id);
                setChatRooms((prev) =>
                  prev.map((r) => (r.id === id ? { ...r, unreadCount: 0 } : r))
                );
              }}
              onBack={() => setActiveTab('home')}
              onSendMessage={handleSendMessage}
              onSaveAppointment={handleSaveAppointment}
              onCancelAppointment={handleCancelAppointment}
              onToggleReminder={handleToggleReminder}
            />
          )}

          {activeTab === 'mypage' && (
            <MyPageScreen
              user={user}
              mates={mates}
              privacy={privacy}
              onUpdateProfile={handleUpdateProfile}
              onUpdatePrivacy={handleUpdatePrivacy}
              onNavigateTab={(tab) => setActiveTab(tab)}
              onGreetMate={(mate) => openChatWithMate(mate, 'greet')}
            />
          )}

          {/* Subtle Toast */}
          {toast && (
            <div className="pointer-events-none absolute top-3 left-4 right-4 z-40 flex justify-center">
              <div className="bg-[#191825]/92 text-white text-[12px] font-semibold px-4 py-2 rounded-full shadow-lg backdrop-blur-xs text-center">
                {toast}
              </div>
            </div>
          )}
        </main>

        {/* Persistent 5-Tab Bottom Bar (screens 2-6) */}
        {activeTab !== 'onboarding' && (
          <BottomNav
            activeTab={activeTab}
            onSelectTab={(tab) => setActiveTab(tab)}
            unreadChatCount={unreadChatCount}
          />
        )}

        {/* Smartphone Home Indicator */}
        <div className="shrink-0 h-4 bg-white flex items-center justify-center sm:pb-1">
          <div className="w-28 h-1 rounded-full bg-[#D5D4E2]" />
        </div>
      </div>
    </div>
  );
}
