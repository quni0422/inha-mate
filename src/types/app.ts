export type TabKey = 'onboarding' | 'home' | 'timetable' | 'activity' | 'chat' | 'mypage';

export type ActivityCategory = '전체' | '밥 친구' | '카페' | '스터디' | '산책' | '취미 활동' | '운동/탁구';

export type TimetableVisibility = 'private' | 'overlap_only' | 'matched_only';

export type BlockStatus = 'empty' | 'class' | 'free' | 'matchable';

export interface UserProfile {
  id: string;
  name: string;
  email: string;
  department: string;
  studentYear: string;
  bio: string;
  interests: string[];
  avatarUrl: string | null;
  verifiedMethod: 'presentation' | 'student_id';
  studentIdCardPreview: string | null;
  mannerGrade: string;
  trustScore: number;
  completionRate: number;
  activityCount: number;
  lateCount: number;
  praiseCount: number;
}

export interface MateProfile {
  id: string;
  name: string;
  department: string;
  studentYear: string;
  mannerGrade: string;
  overlapTime: string;
  overlapDuration: string;
  interests: string[];
  preferredZones: string[];
  avatarVariant: 'minsu' | 'seoyeon' | 'jihoon' | 'haeun' | 'jimin' | 'dohyun' | 'subin';
  bio: string;
  isFriendlyGreetingOn: boolean;
  categoryTags: ActivityCategory[];
}

export interface ActivityParticipant {
  id: string;
  name: string;
  department: string;
  studentYear: string;
  role: '개설자' | '참여자';
  mannerGrade?: string;
  avatarVariant: MateProfile['avatarVariant'] | 'user';
  avatarUrl?: string | null;
}

export interface BreakActivity {
  id: string;
  category: Exclude<ActivityCategory, '전체'>;
  title: string;
  timeText: string;
  shortTime: string;
  location: string;
  shortLocation: string;
  safeZoneLabel: string;
  description: string;
  deadlineText: string;
  maxParticipants: number;
  participants: ActivityParticipant[];
  imageUrl?: string | null;
  isJoinedByMe?: boolean;
}

export interface ChatAppointment {
  id: string;
  dateTime: string;
  location: string;
  reminderOn: boolean;
  status: 'confirmed' | 'cancelled';
}

export interface ChatMessage {
  id: string;
  sender: 'me' | 'other' | 'system';
  text?: string;
  imageUrl?: string;
  timestamp: string;
}

export interface ChatRoom {
  id: string;
  mateId: string;
  mateName: string;
  mateDepartment: string;
  mateStudentYear: string;
  mateMannerGrade: string;
  mateAvatarVariant: MateProfile['avatarVariant'];
  overlapTime: string;
  unreadCount: number;
  messages: ChatMessage[];
  appointment: ChatAppointment | null;
}

export interface PrivacySettings {
  timetableScope: TimetableVisibility;
  departmentScope: '학과 전체 / 학번 공개' | '학과만 공개' | '매칭된 학우에게만 공개';
  reminder15Min: boolean;
}

export interface NotificationItem {
  id: string;
  title: string;
  body: string;
  time: string;
  read: boolean;
  targetTab?: TabKey;
}
