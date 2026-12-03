import type {
  BlockStatus,
  BreakActivity,
  ChatRoom,
  MateProfile,
  NotificationItem,
  UserProfile,
} from '../types/app';

export const INHA_DEPARTMENTS = [
  '컴퓨터정보공학과',
  '시각디자인과',
  '기계공학과',
  '항공운항과',
  '건축과',
  '항공경영학과',
  '소프트웨어융합과',
  '전자공학과',
  '산업디자인과',
  '디지털마케팅공학과',
];

export const STUDENT_YEARS = ['25학번', '24학번', '23학번', '22학번', '21학번'];

export const CAMPUS_SAFE_ZONES = [
  '도서관 앞',
  '학생회관 로비',
  '7호관/종합관 앞',
  '정문 · 후문',
];

export const ACTIVITY_CATEGORIES = [
  '밥 친구',
  '카페',
  '스터디',
  '산책',
  '취미 활동',
  '운동/탁구',
] as const;

export const INITIAL_USER_PROFILE: UserProfile = {
  id: 'user-jisu',
  name: '지수',
  email: '202312045@itc.ac.kr',
  department: '시각디자인과',
  studentYear: '24학번',
  bio: '수업 사이 공강에 같이 커피 마시고 산책할 친구 찾아요!',
  interests: ['카페', '밥친구', '산책', '전시·디자인'],
  avatarUrl: null,
  verifiedMethod: 'presentation',
  studentIdCardPreview: null,
  mannerGrade: 'A+',
  trustScore: 98,
  completionRate: 100,
  activityCount: 6,
  lateCount: 0,
  praiseCount: 12,
};

export const INITIAL_TIMETABLE: Record<string, BlockStatus[]> = {
  '09:00': ['class', 'class', 'empty', 'class', 'class'],
  '10:30': ['class', 'free', 'class', 'class', 'empty'],
  '12:00': ['free', 'class', 'class', 'matchable', 'class'],
  '14:00': ['class', 'class', 'free', 'class', 'free'],
  '16:00': ['empty', 'empty', 'class', 'empty', 'empty'],
};

export const TIMETABLE_DAYS = ['월', '화', '수', '목', '금'] as const;
export const TIMETABLE_SLOTS = ['09:00', '10:30', '12:00', '14:00', '16:00'] as const;

export const INITIAL_MATES: MateProfile[] = [
  {
    id: 'mate-minsu',
    name: '민수',
    department: '컴퓨터정보공학과',
    studentYear: '24학번',
    mannerGrade: 'A+',
    overlapTime: '오늘 12:00~14:00 공강이 겹쳐요',
    overlapDuration: '오늘(목) 12:30 ~ 14:00 (1시간 30분)',
    interests: ['카페', '산책', '밥친구'],
    preferredZones: ['도서관 앞', '학생회관 로비'],
    avatarVariant: 'minsu',
    bio: '점심시간에 학생회관 학식이나 후문 쪽 카페 가실 분 환영해요!',
    isFriendlyGreetingOn: true,
    categoryTags: ['밥 친구', '카페', '산책'],
  },
  {
    id: 'mate-seoyeon',
    name: '서연',
    department: '항공운항과',
    studentYear: '25학번',
    mannerGrade: 'A+',
    overlapTime: '오늘 13:00~14:00 공강이 겹쳐요',
    overlapDuration: '오늘(목) 13:00 ~ 14:00 (1시간)',
    interests: ['스터디', '카페'],
    preferredZones: ['7호관/종합관 앞', '도서관 앞'],
    avatarVariant: 'seoyeon',
    bio: '조용한 카페에서 같이 과제하거나 토익 단어 외울 메이트 찾아요.',
    isFriendlyGreetingOn: true,
    categoryTags: ['스터디', '카페'],
  },
  {
    id: 'mate-jihoon',
    name: '지훈',
    department: '건축과',
    studentYear: '23학번',
    mannerGrade: 'A',
    overlapTime: '목 12:00~14:00 공통 공강',
    overlapDuration: '오늘(목) 12:00 ~ 14:00 (2시간)',
    interests: ['밥 친구', '산책'],
    preferredZones: ['정문 · 후문', '도서관 앞'],
    avatarVariant: 'jihoon',
    bio: '설계 마감 전에 바람 쐬면서 같이 밥 드실 분 편하게 말 걸어주세요.',
    isFriendlyGreetingOn: true,
    categoryTags: ['밥 친구', '산책'],
  },
  {
    id: 'mate-haeun',
    name: '하은',
    department: '시각디자인과',
    studentYear: '24학번',
    mannerGrade: 'A+',
    overlapTime: '금 14:00~16:00 공통 공강',
    overlapDuration: '금요일 14:00 ~ 16:00 (2시간)',
    interests: ['카페', '취미 활동'],
    preferredZones: ['7호관/종합관 앞', '정문 · 후문'],
    avatarVariant: 'haeun',
    bio: '전시 이야기나 포트폴리오 작업 같이 하실 학우분 반가워요!',
    isFriendlyGreetingOn: true,
    categoryTags: ['카페', '취미 활동'],
  },
  {
    id: 'mate-dohyun',
    name: '도현',
    department: '기계공학과',
    studentYear: '23학번',
    mannerGrade: 'A+',
    overlapTime: '목 15:00~16:00 공통 공강',
    overlapDuration: '오늘(목) 15:00 ~ 16:00 (1시간)',
    interests: ['운동/탁구', '밥 친구'],
    preferredZones: ['학생회관 로비', '정문 · 후문'],
    avatarVariant: 'dohyun',
    bio: '공강 시간에 체육관이나 학생회관에서 가볍게 탁구 치실 분 구해요!',
    isFriendlyGreetingOn: true,
    categoryTags: ['운동/탁구', '밥 친구'],
  },
];

export const INITIAL_ACTIVITIES: BreakActivity[] = [
  {
    id: 'act-haksik',
    category: '밥 친구',
    title: '학생회관 학식 같이 드실 분!',
    timeText: '오늘(목) 12:10 ~ 13:10 (1시간 공강)',
    shortTime: '12:10',
    location: '인하공전 학생회관 로비 앞 만남 후 2층 식당 이동',
    shortLocation: '학생회관 로비 앞 만남',
    safeZoneLabel: '안전한 공개 장소 인증',
    description:
      '혼밥하기 애매해서 올렸어요! 돈까스나 제육덮밥 같이 먹고 10분 정도 산책해요. 학번·학과 상관없이 편하게 신청해 주세요.',
    deadlineText: '남은 자리 1명 · 마감 35분 전',
    maxParticipants: 3,
    participants: [
      {
        id: 'p-dohyun-1',
        name: '도현',
        department: '기계공학과',
        studentYear: '23학번',
        role: '개설자',
        mannerGrade: 'A+',
        avatarVariant: 'dohyun',
      },
      {
        id: 'p-minsu-1',
        name: '민수',
        department: '컴퓨터정보공학과',
        studentYear: '24학번',
        role: '참여자',
        avatarVariant: 'minsu',
      },
    ],
    imageUrl: null,
    isJoinedByMe: false,
  },
  {
    id: 'act-cafe-7',
    category: '카페',
    title: '7호관 수업 끝나고 후문 카페에서 커피 마셔요',
    timeText: '오늘(목) 13:00 ~ 14:00 (1시간 공강)',
    shortTime: '13:00',
    location: '인하공전 7호관/종합관 앞 만남 후 후문 카페 이동',
    shortLocation: '7호관/종합관 앞 만남',
    safeZoneLabel: '안전한 공개 장소 인증',
    description:
      '혼자 커피 마시기 심심해서 올렸어요! 과제 잠깐 하거나 편하게 수다 떨어요. 타과 학우도 환영합니다.',
    deadlineText: '마감 25분 전 · 남은 자리 1명',
    maxParticipants: 4,
    participants: [
      {
        id: 'p-jimin',
        name: '지민',
        department: '시각디자인과',
        studentYear: '24학번',
        role: '개설자',
        mannerGrade: 'A+',
        avatarVariant: 'jimin',
      },
      {
        id: 'p-dohyun-2',
        name: '도현',
        department: '기계공학과',
        studentYear: '23학번',
        role: '참여자',
        avatarVariant: 'dohyun',
      },
      {
        id: 'p-subin',
        name: '수빈',
        department: '항공경영학과',
        studentYear: '25학번',
        role: '참여자',
        avatarVariant: 'subin',
      },
    ],
    imageUrl: null,
    isJoinedByMe: false,
  },
  {
    id: 'act-study-lib',
    category: '스터디',
    title: '도서관 2층 열람실 앞 조용한 과제 메이트',
    timeText: '오늘(목) 14:00 ~ 15:30 (1시간 30분)',
    shortTime: '14:00',
    location: '인하공전 도서관 앞 만남 후 열람실 이동',
    shortLocation: '도서관 앞 만남',
    safeZoneLabel: '안전한 공개 장소 인증',
    description:
      '각자 전공 과제 집중해서 끝내고 5분만 스트레칭해요! 출석체크하듯 서로 응원하면서 공부할 분 구합니다.',
    deadlineText: '마감 1시간 전 · 남은 자리 2명',
    maxParticipants: 4,
    participants: [
      {
        id: 'p-seoyeon',
        name: '서연',
        department: '항공운항과',
        studentYear: '25학번',
        role: '개설자',
        mannerGrade: 'A+',
        avatarVariant: 'seoyeon',
      },
      {
        id: 'p-haeun',
        name: '하은',
        department: '시각디자인과',
        studentYear: '24학번',
        role: '참여자',
        avatarVariant: 'haeun',
      },
    ],
    imageUrl: null,
    isJoinedByMe: false,
  },
];

export const INITIAL_CHAT_ROOMS: ChatRoom[] = [
  {
    id: 'room-minsu',
    mateId: 'mate-minsu',
    mateName: '민수',
    mateDepartment: '컴퓨터정보공학과',
    mateStudentYear: '24학번',
    mateMannerGrade: 'A+',
    mateAvatarVariant: 'minsu',
    overlapTime: '오늘(목) 12:30 ~ 14:00 (1시간 30분)',
    unreadCount: 0,
    messages: [
      {
        id: 'm1',
        sender: 'other',
        text: '안녕하세요! 저도 12시 반부터 공강인데 학생회관이나 후문 쪽에서 밥 드실래요?',
        timestamp: '11:32',
      },
      {
        id: 'm2',
        sender: 'me',
        text: '좋아요! 도서관 앞에서 만나서 후문 쪽으로 가면 딱 좋겠어요',
        timestamp: '11:34',
      },
    ],
    appointment: {
      id: 'appt-1',
      dateTime: '오늘(목) 12:30',
      location: '인하공전 도서관 앞',
      reminderOn: true,
      status: 'confirmed',
    },
  },
  {
    id: 'room-jihoon',
    mateId: 'mate-jihoon',
    mateName: '지훈',
    mateDepartment: '건축과',
    mateStudentYear: '23학번',
    mateMannerGrade: 'A',
    mateAvatarVariant: 'jihoon',
    overlapTime: '오늘(목) 12:00 ~ 14:00 (2시간)',
    unreadCount: 1,
    messages: [
      {
        id: 'j1',
        sender: 'other',
        text: '안녕하세요 지수님! 목요일 12시 공강 겹쳐서 반가워요 :) 후문 쪽 편하신가요?',
        timestamp: '10:50',
      },
    ],
    appointment: null,
  },
  {
    id: 'room-seoyeon',
    mateId: 'mate-seoyeon',
    mateName: '서연',
    mateDepartment: '항공운항과',
    mateStudentYear: '25학번',
    mateMannerGrade: 'A+',
    mateAvatarVariant: 'seoyeon',
    overlapTime: '오늘(목) 13:00 ~ 14:00 (1시간)',
    unreadCount: 0,
    messages: [
      {
        id: 's1',
        sender: 'other',
        text: '1시 공강에 7호관 앞에서 잠깐 카페 가실 생각 있으신가요?',
        timestamp: '어제',
      },
    ],
    appointment: null,
  },
];

export const INITIAL_NOTIFICATIONS: NotificationItem[] = [
  {
    id: 'n1',
    title: '민수님과의 약속이 확정되었어요',
    body: '오늘(목) 12:30 · 인하공전 도서관 앞 (15분 전 알림 켜짐)',
    time: '방금 전',
    read: false,
    targetTab: 'chat',
  },
  {
    id: 'n2',
    title: '지훈님이 공강 시간표 매칭을 기다리고 있어요',
    body: '목 12:00~14:00 공통 공강 · 관심사 2개 일치',
    time: '12분 전',
    read: false,
    targetTab: 'timetable',
  },
  {
    id: 'n3',
    title: '7호관 후문 카페 모집 마감이 25분 남았어요',
    body: '남은 자리 1명 · 시각디자인과 지민님 외 2명 참여 중',
    time: '25분 전',
    read: true,
    targetTab: 'activity',
  },
];

export const RECEIVED_REVIEWS = [
  '"시간 약속을 딱 맞추고 편하게 대화해 주셔서 좋았어요"',
  '"캠퍼스 맛집 잘 아세요!"',
];

export const PAST_ACTIVITIES = [
  {
    id: 'hist-1',
    badge: '예정' as const,
    text: '오늘 12:30 도서관 앞',
    targetTab: 'chat' as const,
  },
  {
    id: 'hist-2',
    badge: '완료' as const,
    text: '지난 화요일 후문 카페',
    targetTab: 'activity' as const,
  },
];
