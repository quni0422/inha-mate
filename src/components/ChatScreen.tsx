import { useEffect, useRef, useState } from 'react';
import {
  ArrowLeft,
  Bell,
  Calendar,
  Camera,
  CheckCircle2,
  MoreVertical,
  Plus,
  Send,
  X,
} from 'lucide-react';
import { CAMPUS_SAFE_ZONES } from '../data/mockData';
import type { ChatRoom } from '../types/app';
import { StudentAvatar } from './Avatars';
import { CameraUploadModal } from './CameraUploadModal';

interface ChatScreenProps {
  rooms: ChatRoom[];
  activeRoomId: string;
  onSelectRoom: (roomId: string) => void;
  onBack: () => void;
  onSendMessage: (roomId: string, payload: { text?: string; imageUrl?: string }) => void;
  onSaveAppointment: (roomId: string, dateTime: string, location: string) => void;
  onCancelAppointment: (roomId: string) => void;
  onToggleReminder: (roomId: string) => void;
}

export function ChatScreen({
  rooms,
  activeRoomId,
  onSelectRoom,
  onBack,
  onSendMessage,
  onSaveAppointment,
  onCancelAppointment,
  onToggleReminder,
}: ChatScreenProps) {
  const [inputText, setInputText] = useState('');
  const [apptModalOpen, setApptModalOpen] = useState(false);
  const [roomListOpen, setRoomListOpen] = useState(false);
  const [cameraModalOpen, setCameraModalOpen] = useState(false);
  const [lightboxImg, setLightboxImg] = useState<string | null>(null);

  const activeRoom = rooms.find((r) => r.id === activeRoomId) ?? rooms[0];

  const [apptTime, setApptTime] = useState('오늘(목) 12:30');
  const [apptLocation, setApptLocation] = useState('인하공전 도서관 앞');
  const messagesEndRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [activeRoom?.messages.length, activeRoom?.appointment?.status]);

  if (!activeRoom) return null;

  const openApptModal = () => {
    setApptTime(activeRoom.appointment?.dateTime ?? '오늘(목) 12:30');
    setApptLocation(activeRoom.appointment?.location ?? '인하공전 도서관 앞');
    setApptModalOpen(true);
  };

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputText.trim()) return;
    onSendMessage(activeRoom.id, { text: inputText.trim() });
    setInputText('');
  };

  return (
    <div className="flex flex-col h-full bg-[#F6F6FD]">
      {/* Chat Header */}
      <header className="shrink-0 bg-white border-b border-[#ECEBF6] px-3 py-2.5 flex items-center justify-between gap-2">
        <div className="flex items-center gap-2 min-w-0">
          <button
            type="button"
            onClick={onBack}
            aria-label="뒤로 가기"
            className="w-9 h-9 rounded-full hover:bg-[#F5F4FC] flex items-center justify-center text-[#191825] shrink-0"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>

          <StudentAvatar variant={activeRoom.mateAvatarVariant} size={40} />

          <div className="min-w-0">
            <div className="flex items-center gap-1.5">
              <span className="text-[15.5px] font-extrabold text-[#191825] truncate">
                {activeRoom.mateName}
              </span>
              <span className="inline-flex items-center gap-0.5 bg-[#EFEEFC] text-[#4B3EE8] text-[10px] font-bold px-2 py-0.5 rounded-full whitespace-nowrap shrink-0">
                <CheckCircle2 className="w-2.5 h-2.5" />
                인하공전 인증
              </span>
            </div>
            <p className="text-[11px] text-[#6E6D82] truncate">
              {activeRoom.mateDepartment} {activeRoom.mateStudentYear} · 매너학점{' '}
              {activeRoom.mateMannerGrade}
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => setRoomListOpen(true)}
          aria-label="채팅 목록 열기"
          className="w-9 h-9 rounded-full hover:bg-[#F5F4FC] flex items-center justify-center text-[#5C5B70] shrink-0"
        >
          <MoreVertical className="w-4.5 h-4.5" />
        </button>
      </header>

      {/* Scrollable Chat Thread */}
      <div className="flex-1 overflow-y-auto no-scrollbar px-4 py-3 space-y-3">
        {/* Shared Free Time Banner */}
        <div className="bg-[#F2F1FC] border border-[#E4E2F8] rounded-2xl p-3 flex items-center justify-between gap-2.5">
          <div className="flex items-start gap-2 min-w-0">
            <Calendar className="w-4 h-4 text-[#4B3EE8] shrink-0 mt-0.5" />
            <div className="min-w-0">
              <p className="text-[11.5px] font-bold text-[#4B3EE8]">
                서로 겹치는 공강을 찾았어요!
              </p>
              <p className="text-[12.5px] font-extrabold text-[#191825] truncate tabular-nums">
                {activeRoom.overlapTime}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={openApptModal}
            className="px-3 py-2 rounded-xl bg-[#4B3EE8] hover:bg-[#3F33D1] text-white text-[11.5px] font-bold whitespace-nowrap shrink-0"
          >
            이 시간으로 약속 잡기
          </button>
        </div>

        {/* Messages */}
        <div className="space-y-3">
          {activeRoom.messages.map((msg) => {
            if (msg.sender === 'system') {
              return (
                <div key={msg.id} className="flex justify-center">
                  <span className="bg-[#EAE9F6] text-[#5C5B70] text-[11px] font-medium px-3 py-1 rounded-full">
                    {msg.text}
                  </span>
                </div>
              );
            }

            const isMe = msg.sender === 'me';
            return (
              <div
                key={msg.id}
                className={`flex items-end gap-2 ${isMe ? 'justify-end' : 'justify-start'}`}
              >
                {!isMe && (
                  <StudentAvatar variant={activeRoom.mateAvatarVariant} size={28} />
                )}

                <div
                  className={`max-w-[78%] rounded-2xl overflow-hidden ${
                    msg.imageUrl
                      ? 'p-1.5 bg-white border border-[#E5E4F3]'
                      : isMe
                      ? 'bg-[#4B3EE8] text-white rounded-br-sm px-3.5 py-2.5'
                      : 'bg-white text-[#191825] border border-[#ECEBF6] rounded-bl-sm px-3.5 py-2.5 shadow-2xs'
                  }`}
                >
                  {msg.imageUrl && (
                    <button
                      type="button"
                      onClick={() => setLightboxImg(msg.imageUrl ?? null)}
                      className="block rounded-xl overflow-hidden"
                    >
                      <img
                        src={msg.imageUrl}
                        alt="채팅 전송 사진"
                        className="w-48 max-h-48 object-cover rounded-xl"
                      />
                    </button>
                  )}
                  {msg.text && (
                    <p
                      className={`text-[13.5px] leading-relaxed ${
                        msg.imageUrl ? 'px-2 pt-1.5 pb-1 text-[#191825]' : ''
                      }`}
                    >
                      {msg.text}
                    </p>
                  )}
                </div>
              </div>
            );
          })}
        </div>

        {/* Appointment Confirmation Card */}
        {activeRoom.appointment && activeRoom.appointment.status === 'confirmed' && (
          <div className="bg-white rounded-[22px] p-4 border border-[#ECEBF6] shadow-[0_2px_12px_rgba(75,62,232,0.05)] space-y-3">
            <div className="flex items-center justify-between gap-2">
              <span className="bg-[#FFF0EB] text-[#D94B27] text-[11px] font-bold px-2.5 py-1 rounded-full">
                약속 확정됨
              </span>

              <button
                type="button"
                onClick={() => onToggleReminder(activeRoom.id)}
                className={`inline-flex items-center gap-1 text-[11px] font-bold px-2.5 py-1 rounded-full transition-colors ${
                  activeRoom.appointment.reminderOn
                    ? 'bg-[#EFEEFC] text-[#4B3EE8]'
                    : 'bg-[#F3F2F8] text-[#7D7C93]'
                }`}
              >
                <Bell className="w-3 h-3" />
                {activeRoom.appointment.reminderOn
                  ? '만남 15분 전 알림 켜짐'
                  : '15분 전 알림 꺼짐'}
              </button>
            </div>

            <div className="bg-[#F6F5FD] rounded-2xl p-3 grid grid-cols-2 gap-3">
              <div>
                <p className="text-[11px] text-[#6E6D82]">날짜 · 시간</p>
                <p className="text-[13px] font-extrabold text-[#191825] mt-0.5 tabular-nums">
                  {activeRoom.appointment.dateTime}
                </p>
              </div>
              <div>
                <p className="text-[11px] text-[#6E6D82]">만남 장소</p>
                <p className="text-[13px] font-extrabold text-[#4B3EE8] mt-0.5">
                  {activeRoom.appointment.location}
                </p>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={openApptModal}
                className="h-10 rounded-xl border border-[#DFDDF0] bg-white text-[#191825] text-[12.5px] font-bold hover:bg-[#F7F6FD]"
              >
                일정 변경
              </button>
              <button
                type="button"
                onClick={() => onCancelAppointment(activeRoom.id)}
                className="h-10 rounded-xl bg-[#F6F6FB] text-[#5C5B70] text-[12.5px] font-bold hover:bg-[#ECEBF5]"
              >
                약속 취소
              </button>
            </div>
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* Bottom Message Input Bar */}
      <form
        onSubmit={handleSend}
        className="shrink-0 bg-white border-t border-[#ECEBF6] px-3 py-2.5 flex items-center gap-2"
      >
        <button
          type="button"
          onClick={openApptModal}
          className="h-10 px-3 rounded-full bg-[#FF5A36] hover:bg-[#EE4A26] text-white text-[12px] font-bold inline-flex items-center gap-1 shrink-0 whitespace-nowrap"
        >
          <Plus className="w-3.5 h-3.5" />
          약속 잡기
        </button>

        <button
          type="button"
          onClick={() => setCameraModalOpen(true)}
          aria-label="카메라 또는 사진 전송"
          className="w-10 h-10 rounded-full bg-[#F4F3FC] text-[#4B3EE8] hover:bg-[#EAE8FA] flex items-center justify-center shrink-0"
        >
          <Camera className="w-4.5 h-4.5" />
        </button>

        <input
          type="text"
          value={inputText}
          onChange={(e) => setInputText(e.target.value)}
          placeholder="메시지를 입력하세요"
          className="flex-1 min-w-0 h-10 rounded-full bg-[#F4F4F9] border border-[#E6E5F2] px-3.5 text-[13px] text-[#191825] placeholder:text-[#8E8DA3] focus:outline-hidden focus:border-[#4B3EE8]"
        />

        <button
          type="submit"
          aria-label="전송"
          className="w-10 h-10 rounded-full bg-[#4B3EE8] hover:bg-[#3F33D1] text-white flex items-center justify-center shrink-0"
        >
          <Send className="w-4 h-4" />
        </button>
      </form>

      {/* Appointment Editor Modal */}
      {apptModalOpen && (
        <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/50 backdrop-blur-xs">
          <div className="w-full max-w-[390px] bg-white rounded-t-[26px] sm:rounded-[26px] p-5 space-y-4 shadow-2xl">
            <div className="flex items-center justify-between">
              <h3 className="text-[16px] font-extrabold text-[#191825]">
                {activeRoom.mateName}님과 공강 약속 잡기
              </h3>
              <button
                type="button"
                onClick={() => setApptModalOpen(false)}
                className="w-9 h-9 rounded-full bg-[#F4F3FC] text-[#5C5B70] flex items-center justify-center"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-3">
              <div>
                <label className="block text-[12px] font-bold text-[#191825] mb-1.5">
                  만남 날짜 · 시간
                </label>
                <input
                  type="text"
                  value={apptTime}
                  onChange={(e) => setApptTime(e.target.value)}
                  className="w-full h-11 rounded-xl bg-[#F6F6FC] border border-[#E5E4F3] px-3 text-[13px] font-semibold text-[#191825]"
                />
              </div>

              <div>
                <label className="block text-[12px] font-bold text-[#191825] mb-1.5">
                  교내 안전 만남 장소
                </label>
                <div className="flex flex-wrap gap-1.5 mb-2">
                  {CAMPUS_SAFE_ZONES.map((z) => {
                    const label = `인하공전 ${z}`;
                    return (
                      <button
                        key={z}
                        type="button"
                        onClick={() => setApptLocation(label)}
                        className={`px-2.5 py-1 rounded-full text-[11px] font-bold ${
                          apptLocation === label
                            ? 'bg-[#4B3EE8] text-white'
                            : 'bg-[#F4F3FC] text-[#5C5B70]'
                        }`}
                      >
                        {z}
                      </button>
                    );
                  })}
                </div>
                <input
                  type="text"
                  value={apptLocation}
                  onChange={(e) => setApptLocation(e.target.value)}
                  className="w-full h-11 rounded-xl bg-[#F6F6FC] border border-[#E5E4F3] px-3 text-[13px] font-semibold text-[#191825]"
                />
              </div>
            </div>

            <button
              type="button"
              onClick={() => {
                onSaveAppointment(activeRoom.id, apptTime.trim(), apptLocation.trim());
                setApptModalOpen(false);
              }}
              className="w-full h-12 rounded-2xl bg-[#4B3EE8] text-white text-[14px] font-bold"
            >
              약속 확정하기
            </button>
          </div>
        </div>
      )}

      {/* Room Switcher Sheet */}
      {roomListOpen && (
        <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/50 backdrop-blur-xs">
          <div className="w-full max-w-[390px] bg-white rounded-t-[26px] sm:rounded-[26px] p-5 space-y-3 shadow-2xl">
            <div className="flex items-center justify-between">
              <h3 className="text-[16px] font-extrabold text-[#191825]">내 공강 채팅방</h3>
              <button
                type="button"
                onClick={() => setRoomListOpen(false)}
                className="w-9 h-9 rounded-full bg-[#F4F3FC] text-[#5C5B70] flex items-center justify-center"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="space-y-2">
              {rooms.map((room) => {
                const lastMsg = room.messages[room.messages.length - 1];
                return (
                  <button
                    key={room.id}
                    type="button"
                    onClick={() => {
                      onSelectRoom(room.id);
                      setRoomListOpen(false);
                    }}
                    className={`w-full text-left p-3 rounded-2xl flex items-center gap-3 border transition-colors ${
                      room.id === activeRoom.id
                        ? 'bg-[#F5F4FC] border-[#4B3EE8]/40'
                        : 'bg-white border-[#ECEBF6] hover:bg-[#F9F8FE]'
                    }`}
                  >
                    <StudentAvatar variant={room.mateAvatarVariant} size={42} />
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between">
                        <span className="text-[14px] font-extrabold text-[#191825]">
                          {room.mateName} · {room.mateDepartment}
                        </span>
                        {room.unreadCount > 0 && (
                          <span className="w-5 h-5 rounded-full bg-[#FF5A36] text-white text-[10px] font-bold flex items-center justify-center">
                            {room.unreadCount}
                          </span>
                        )}
                      </div>
                      <p className="text-[12px] text-[#6E6D82] truncate mt-0.5">
                        {lastMsg?.imageUrl ? '사진을 보냈습니다.' : lastMsg?.text}
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* Lightbox Image Preview */}
      {lightboxImg && (
        <div
          onClick={() => setLightboxImg(null)}
          className="fixed inset-0 z-50 bg-black/85 flex items-center justify-center p-4"
        >
          <img
            src={lightboxImg}
            alt="확대 사진"
            className="max-w-full max-h-[85vh] rounded-2xl object-contain"
          />
        </div>
      )}

      <CameraUploadModal
        isOpen={cameraModalOpen}
        title="채팅 사진 촬영 · 전송"
        subtitle="캠퍼스 풍경이나 메뉴 사진을 촬영하거나 앨범에서 선택해 보세요."
        defaultFacingMode="environment"
        storageFolder="chat-images"
        onClose={() => setCameraModalOpen(false)}
        onSelectImage={(img) => onSendMessage(activeRoom.id, { imageUrl: img })}
      />
    </div>
  );
}
