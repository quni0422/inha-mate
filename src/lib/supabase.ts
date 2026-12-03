import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import type {
  ActivityCategory,
  BlockStatus,
  BreakActivity,
  ChatAppointment,
  ChatMessage,
  PrivacySettings,
  UserProfile,
} from '../types/app';

const SUPABASE_URL = 'https://dlujmqftflgkhvvkrgfg.supabase.co/rest/v1/';
const SUPABASE_ANON_KEY = 'sb_publishable_-HoVyFnqlUIRPafIwLIgNA_-CMmmMTb';

const SUPABASE_BASE_URL = SUPABASE_URL.trim().replace(/\/rest\/v1\/?$/, '');
export const STORAGE_BUCKET = 'inha-break-media';

export const isSupabaseConfigured =
  Boolean(SUPABASE_BASE_URL) &&
  Boolean(SUPABASE_ANON_KEY) &&
  SUPABASE_BASE_URL.startsWith('http');

let supabaseClient: SupabaseClient | null = null;

if (isSupabaseConfigured) {
  try {
    supabaseClient = createClient(SUPABASE_BASE_URL, SUPABASE_ANON_KEY, {
      auth: {
        persistSession: true,
        autoRefreshToken: true,
      },
    });
  } catch (error) {
    console.warn('Supabase 초기화 중 오류가 발생하여 로컬 폴백 모드로 전환합니다.', error);
    supabaseClient = null;
  }
}

export const supabase = supabaseClient;

export function normalizeItcEmail(rawInput: string): string {
  const trimmed = rawInput.trim().toLowerCase();
  if (!trimmed) return '';
  if (trimmed.endsWith('@itc.ac.kr')) {
    return trimmed;
  }
  if (trimmed.includes('@')) {
    const localPart = trimmed.split('@')[0];
    return `${localPart}@itc.ac.kr`;
  }
  return `${trimmed}@itc.ac.kr`;
}

export interface OtpActionResult {
  ok: boolean;
  email: string;
  message: string;
}

export async function requestItcEmailOtp(rawInput: string): Promise<OtpActionResult> {
  const email = normalizeItcEmail(rawInput);
  if (!email || email === '@itc.ac.kr') {
    return {
      ok: false,
      email: '',
      message: '학번 또는 인하공전 웹메일 아이디를 입력해 주세요.',
    };
  }

  return {
    ok: true,
    email,
    message: `${email} 시연용 인증번호(482910)가 준비되었어요. 실제 메일 확인 없이 바로 진행할 수 있어요.`,
  };
}

export async function verifyItcEmailOtp(rawInput: string, token: string): Promise<OtpActionResult> {
  const email = normalizeItcEmail(rawInput);
  const cleanToken = token.replace(/\D/g, '').slice(0, 6);

  if (cleanToken.length !== 6) {
    return {
      ok: false,
      email,
      message: '인증번호 6자리를 입력해 주세요.',
    };
  }

  return {
    ok: true,
    email,
    message: '발표·시연용 입력 확인이 완료되었어요. (실제 재학생 인증 미적용)',
  };
}

function dataUrlToBlob(dataUrl: string): Blob | null {
  try {
    const [meta, base64] = dataUrl.split(',');
    if (!meta || !base64) return null;
    const mimeMatch = meta.match(/data:(.*?);base64/);
    const mime = mimeMatch ? mimeMatch[1] : 'image/jpeg';
    const binary = atob(base64);
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i++) {
      bytes[i] = binary.charCodeAt(i);
    }
    return new Blob([bytes], { type: mime });
  } catch {
    return null;
  }
}

export async function uploadMediaToBucket(
  folder: 'student-ids' | 'avatars' | 'activities' | 'chat-images',
  dataUrl: string,
  userId = 'guest'
): Promise<{ url: string; uploadedToStorage: boolean }> {
  if (!supabase || !dataUrl.startsWith('data:')) {
    return { url: dataUrl, uploadedToStorage: false };
  }

  const blob = dataUrlToBlob(dataUrl);
  if (!blob) {
    return { url: dataUrl, uploadedToStorage: false };
  }

  const ext = blob.type.includes('png') ? 'png' : 'jpg';
  const filePath = `${folder}/${userId}-${Date.now()}.${ext}`;

  try {
    const { error } = await supabase.storage.from(STORAGE_BUCKET).upload(filePath, blob, {
      contentType: blob.type,
      upsert: true,
    });

    if (error) {
      return { url: dataUrl, uploadedToStorage: false };
    }

    const { data } = supabase.storage.from(STORAGE_BUCKET).getPublicUrl(filePath);
    if (data?.publicUrl) {
      return { url: data.publicUrl, uploadedToStorage: true };
    }
    return { url: dataUrl, uploadedToStorage: false };
  } catch {
    return { url: dataUrl, uploadedToStorage: false };
  }
}

export async function syncProfileToSupabase(
  user: UserProfile,
  privacy?: PrivacySettings
): Promise<boolean> {
  if (!supabase) return false;
  try {
    const payload: Record<string, unknown> = {
      id: user.id,
      email: user.email,
      name: user.name,
      department: user.department,
      student_year: user.studentYear,
      bio: user.bio,
      interests: user.interests,
      avatar_url: user.avatarUrl,
      verified_method: user.verifiedMethod,
      student_id_card_url: user.studentIdCardPreview,
      manner_grade: user.mannerGrade,
      trust_score: user.trustScore,
      completion_rate: user.completionRate,
      activity_count: user.activityCount,
      late_count: user.lateCount,
      praise_count: user.praiseCount,
      updated_at: new Date().toISOString(),
    };

    if (privacy) {
      payload.timetable_scope = privacy.timetableScope;
      payload.department_scope = privacy.departmentScope;
      payload.reminder_15min = privacy.reminder15Min;
    }

    const { error } = await supabase.from('profiles').upsert(payload, { onConflict: 'id' });
    return !error;
  } catch {
    return false;
  }
}

export async function syncTimetableSlotToSupabase(
  userId: string,
  dayOfWeek: string,
  timeSlot: string,
  status: BlockStatus
): Promise<boolean> {
  if (!supabase) return false;
  try {
    const { error } = await supabase.from('timetable_slots').upsert(
      {
        id: `${userId}-${dayOfWeek}-${timeSlot}`,
        user_id: userId,
        day_of_week: dayOfWeek,
        time_slot: timeSlot,
        status,
        updated_at: new Date().toISOString(),
      },
      { onConflict: 'id' }
    );
    return !error;
  } catch {
    return false;
  }
}

export async function fetchBreakActivitiesFromSupabase(): Promise<BreakActivity[] | null> {
  if (!supabase) return null;
  try {
    const { data, error } = await supabase
      .from('break_activities')
      .select('*')
      .order('created_at', { ascending: false })
      .limit(20);

    if (error || !data || data.length === 0) return null;

    return data.map((row: Record<string, unknown>) => ({
      id: String(row.id),
      category: (row.category as Exclude<ActivityCategory, '전체'>) || '카페',
      title: String(row.title ?? ''),
      timeText: String(row.time_text ?? '오늘(목) 13:00 ~ 14:00 (1시간 공강)'),
      shortTime: String(row.short_time ?? '13:00'),
      location: String(row.location ?? '인하공전 캠퍼스'),
      shortLocation: String(row.short_location ?? '교내 만남'),
      safeZoneLabel: String(row.safe_zone_label ?? '안전한 공개 장소 인증'),
      description: String(row.description ?? ''),
      deadlineText: String(row.deadline_text ?? '모집 중'),
      maxParticipants: Number(row.max_participants ?? 4),
      participants: [],
      imageUrl: row.image_url ? String(row.image_url) : null,
      isJoinedByMe: false,
    }));
  } catch {
    return null;
  }
}

export async function insertBreakActivityToSupabase(
  activity: BreakActivity,
  hostId: string
): Promise<boolean> {
  if (!supabase) return false;
  try {
    const { error } = await supabase.from('break_activities').insert({
      id: activity.id,
      host_id: hostId,
      title: activity.title,
      category: activity.category,
      time_text: activity.timeText,
      short_time: activity.shortTime,
      location: activity.location,
      short_location: activity.shortLocation,
      safe_zone_label: activity.safeZoneLabel,
      description: activity.description,
      max_participants: activity.maxParticipants,
      current_participants: activity.participants.length,
      image_url: activity.imageUrl,
      status: 'open',
      created_at: new Date().toISOString(),
    });
    return !error;
  } catch {
    return false;
  }
}

export async function applyToBreakActivityInSupabase(
  activity: BreakActivity,
  user: UserProfile
): Promise<boolean> {
  if (!supabase) return false;
  try {
    const nextCount = activity.participants.length + 1;
    const { error: appErr } = await supabase.from('activity_applications').insert({
      id: `app-${activity.id}-${user.id}-${Date.now()}`,
      activity_id: activity.id,
      applicant_id: user.id,
      applicant_name: user.name,
      applicant_department: user.department,
      applicant_year: user.studentYear,
      status: 'approved',
      created_at: new Date().toISOString(),
    });

    const { error: updateErr } = await supabase
      .from('break_activities')
      .update({
        current_participants: nextCount,
        status: nextCount >= activity.maxParticipants ? 'closed' : 'open',
      })
      .eq('id', activity.id);

    return !appErr && !updateErr;
  } catch {
    return false;
  }
}

export async function insertChatMessageToSupabase(
  roomId: string,
  senderId: string,
  receiverId: string,
  message: ChatMessage,
  messageType: 'text' | 'image' | 'system' | 'meetup_proposal' = 'text'
): Promise<boolean> {
  if (!supabase) return false;
  try {
    const { error } = await supabase.from('chat_messages').insert({
      id: message.id,
      room_id: roomId,
      sender_id: senderId,
      receiver_id: receiverId,
      message_type: message.imageUrl ? 'image' : messageType,
      content: message.text ?? '',
      image_url: message.imageUrl ?? null,
      created_at: new Date().toISOString(),
    });
    return !error;
  } catch {
    return false;
  }
}

export async function upsertCampusMeetupToSupabase(
  roomId: string,
  proposerId: string,
  partnerId: string,
  appointment: ChatAppointment
): Promise<boolean> {
  if (!supabase) return false;
  try {
    const { error } = await supabase.from('campus_meetups').upsert(
      {
        id: appointment.id,
        room_id: roomId,
        proposer_id: proposerId,
        partner_id: partnerId,
        date_time: appointment.dateTime,
        location: appointment.location,
        reminder_on: appointment.reminderOn,
        status: appointment.status,
        updated_at: new Date().toISOString(),
      },
      { onConflict: 'id' }
    );
    return !error;
  } catch {
    return false;
  }
}
