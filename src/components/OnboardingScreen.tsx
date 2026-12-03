import { useState } from 'react';
import {
  Camera,
  CheckCircle2,
  ChevronDown,
  GraduationCap,
  ImagePlus,
  Mail,
  MessageSquare,
  ShieldCheck,
} from 'lucide-react';
import {
  ACTIVITY_CATEGORIES,
  INHA_DEPARTMENTS,
  STUDENT_YEARS,
} from '../data/mockData';
import {
  normalizeItcEmail,
  requestItcEmailOtp,
  verifyItcEmailOtp,
} from '../lib/supabase';
import { CampusBenchIllustration } from './Avatars';
import { CameraUploadModal } from './CameraUploadModal';

interface OnboardingScreenProps {
  onComplete: (payload: {
    email: string;
    department: string;
    studentYear: string;
    interests: string[];
    verifiedMethod: 'presentation' | 'student_id';
    studentIdCardPreview: string | null;
  }) => void;
}

export function OnboardingScreen({ onComplete }: OnboardingScreenProps) {
  const [authTab, setAuthTab] = useState<'webmail' | 'student_id'>('webmail');
  const [emailInput, setEmailInput] = useState('202312045');
  const [otpCode, setOtpCode] = useState('482910');
  const [otpSent, setOtpSent] = useState(false);
  const [isSendingOtp, setIsSendingOtp] = useState(false);
  const [isVerified, setIsVerified] = useState(true);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [statusError, setStatusError] = useState<string | null>(null);

  const [department, setDepartment] = useState('컴퓨터정보공학과');
  const [studentYear, setStudentYear] = useState('24학번');
  const [selectedInterests, setSelectedInterests] = useState<string[]>(['밥 친구', '카페']);

  const [studentIdPreview, setStudentIdPreview] = useState<string | null>(null);
  const [cameraModalOpen, setCameraModalOpen] = useState(false);

  const handleSendOtp = async () => {
    setStatusError(null);
    setStatusMessage(null);
    setIsSendingOtp(true);

    const res = await requestItcEmailOtp(emailInput);
    setIsSendingOtp(false);

    if (res.ok) {
      setOtpSent(true);
      setOtpCode('482910');
      setIsVerified(true);
      setStatusMessage(res.message);
    } else {
      setIsVerified(false);
      setStatusError(res.message);
    }
  };

  const handleOtpChange = async (value: string) => {
    const digits = value.replace(/\D/g, '').slice(0, 6);
    setOtpCode(digits);
    setStatusError(null);

    if (digits.length === 6) {
      const res = await verifyItcEmailOtp(emailInput, digits);
      if (res.ok) {
        setIsVerified(true);
        setStatusMessage(res.message);
      } else {
        setIsVerified(false);
        setStatusError(res.message);
      }
    } else {
      setIsVerified(false);
    }
  };

  const toggleInterest = (item: string) => {
    setSelectedInterests((prev) =>
      prev.includes(item) ? prev.filter((x) => x !== item) : [...prev, item]
    );
  };

  const handleSubmit = () => {
    if (authTab === 'webmail') {
      const email = normalizeItcEmail(emailInput);
      if (!email || email === '@itc.ac.kr') {
        setStatusError('학번 또는 인하공전 웹메일(@itc.ac.kr)을 입력해 주세요.');
        return;
      }
      if (otpCode.length !== 6 || !isVerified) {
        setStatusError('인증번호 6자리를 확인해 주세요.');
        return;
      }
    }

    if (authTab === 'student_id' && !studentIdPreview) {
      setStatusError('모바일 학생증 사진을 촬영하거나 앨범에서 선택해 주세요.');
      return;
    }

    onComplete({
      email: normalizeItcEmail(emailInput) || '202312045@itc.ac.kr',
      department,
      studentYear,
      interests: selectedInterests.length ? selectedInterests : ['밥 친구', '카페'],
      verifiedMethod: authTab === 'student_id' ? 'student_id' : 'presentation',
      studentIdCardPreview: studentIdPreview,
    });
  };

  return (
    <div className="flex flex-col h-full bg-[#F6F6FD]">
      {/* Top Scrollable Content */}
      <div className="flex-1 overflow-y-auto no-scrollbar px-4 pt-3 pb-6 space-y-3.5">
        {/* Top Brand Pill */}
        <div className="flex items-center justify-start">
          <div className="inline-flex items-center gap-1.5 bg-white border border-[#E7E6F4] text-[#4B3EE8] px-3 py-1.5 rounded-full shadow-2xs">
            <GraduationCap className="w-3.5 h-3.5 shrink-0" />
            <span className="text-[11.5px] font-bold tracking-tight whitespace-nowrap">
              인하공전 공강메이트(Inha Break)
            </span>
          </div>
        </div>

        {/* Hero Illustration */}
        <CampusBenchIllustration />

        {/* Headline */}
        <div className="px-0.5">
          <h1 className="text-[24px] leading-[1.28] font-extrabold text-[#191825] tracking-tight">
            혼자 보내던 공강,
            <br />
            이제 함께 즐겨보세요
          </h1>
          <p className="text-[13.5px] text-[#6E6D82] mt-1.5 font-medium">
            공강을 함께, 캠퍼스를 더 즐겁게
          </p>
        </div>

        {/* Verification Card */}
        <div className="bg-white rounded-[22px] p-4 border border-[#ECEBF6] shadow-[0_2px_12px_rgba(75,62,232,0.04)] space-y-3.5">
          {/* Segmented Auth Tabs */}
          <div className="bg-[#F2F1FA] p-1 rounded-xl grid grid-cols-2 gap-1">
            <button
              type="button"
              onClick={() => {
                setAuthTab('webmail');
                setStatusError(null);
              }}
              className={`py-2 px-2 rounded-lg text-[12px] font-bold transition-all whitespace-nowrap ${
                authTab === 'webmail'
                  ? 'bg-[#4B3EE8] text-white shadow-xs'
                  : 'text-[#6E6D82] hover:text-[#191825]'
              }`}
            >
              웹메일(@itc.ac.kr) 인증
            </button>
            <button
              type="button"
              onClick={() => {
                setAuthTab('student_id');
                setStatusError(null);
              }}
              className={`py-2 px-2 rounded-lg text-[12px] font-bold transition-all whitespace-nowrap ${
                authTab === 'student_id'
                  ? 'bg-[#4B3EE8] text-white shadow-xs'
                  : 'text-[#6E6D82] hover:text-[#191825]'
              }`}
            >
              모바일 학생증 인증
            </button>
          </div>

          {authTab === 'webmail' ? (
            <div className="space-y-3">
              {/* Webmail Input + Send OTP */}
              <div>
                <label className="block text-[12px] font-bold text-[#191825] mb-1.5">
                  인하공전 웹메일
                </label>
                <div className="flex items-center gap-2">
                  <div className="flex-1 flex items-center gap-2 bg-[#F6F6FC] border border-[#E5E4F3] rounded-xl px-3 h-11 focus-within:border-[#4B3EE8] focus-within:bg-white transition-colors">
                    <Mail className="w-4 h-4 text-[#7D7C93] shrink-0" />
                    <input
                      type="text"
                      value={emailInput}
                      onChange={(e) => {
                        setEmailInput(e.target.value);
                        setOtpSent(false);
                        setStatusError(null);
                      }}
                      placeholder="예: student@itc.ac.kr"
                      className="w-full bg-transparent text-[13px] text-[#191825] placeholder:text-[#9A99AD] focus:outline-hidden"
                    />
                  </div>
                  <button
                    type="button"
                    onClick={handleSendOtp}
                    disabled={isSendingOtp}
                    className="h-11 px-3 rounded-xl bg-[#EFEEFC] text-[#4B3EE8] text-[12px] font-bold hover:bg-[#E5E3FA] transition-colors whitespace-nowrap shrink-0 disabled:opacity-60"
                  >
                    {isSendingOtp ? '발송 중...' : otpSent ? '재발송' : '인증번호 발송'}
                  </button>
                </div>
                {emailInput.trim() && (
                  <p className="text-[11px] text-[#6E6D82] mt-1 pl-0.5">
                    웹메일 주소:{' '}
                    <span className="font-semibold text-[#4B3EE8]">
                      {normalizeItcEmail(emailInput)}
                    </span>
                  </p>
                )}
              </div>

              {/* 6-digit OTP Input */}
              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="text-[12px] font-bold text-[#191825]">
                    인증번호 6자리
                  </label>
                  {isVerified && (
                    <span className="inline-flex items-center gap-1 bg-[#FFF6E5] text-[#B45309] text-[11px] font-bold px-2 py-0.5 rounded-full">
                      <CheckCircle2 className="w-3 h-3" />
                      시연용 확인 완료
                    </span>
                  )}
                </div>
                <input
                  type="text"
                  inputMode="numeric"
                  maxLength={6}
                  value={otpCode}
                  onChange={(e) => void handleOtpChange(e.target.value)}
                  placeholder="6자리 숫자 입력"
                  className="w-full h-11 bg-[#F6F6FC] border border-[#E5E4F3] rounded-xl px-3.5 text-[15px] font-bold tracking-[0.25em] text-[#191825] tabular-nums focus:outline-hidden focus:border-[#4B3EE8] focus:bg-white transition-colors"
                />
                <p className="text-[11px] text-[#7D7C93] mt-1 pl-0.5">
                  과제 발표·시연용 인증 방식이며 실제 재학생 인증으로 처리되지 않습니다.
                </p>
              </div>
            </div>
          ) : (
            /* Mobile Student ID Camera & Upload Tab */
            <div className="space-y-2.5">
              <div className="flex items-center justify-between">
                <span className="text-[12px] font-bold text-[#191825]">
                  인하공전 모바일 학생증 촬영 · 업로드
                </span>
                {studentIdPreview && (
                  <span className="inline-flex items-center gap-1 bg-[#E8F8EE] text-[#1E9E5A] text-[11px] font-bold px-2 py-0.5 rounded-full">
                    <CheckCircle2 className="w-3 h-3" />
                    학생증 확인됨
                  </span>
                )}
              </div>

              {studentIdPreview ? (
                <div className="relative rounded-2xl overflow-hidden border border-[#DFDDF3] bg-[#F6F6FC]">
                  <img
                    src={studentIdPreview}
                    alt="업로드된 모바일 학생증"
                    className="w-full h-36 object-cover"
                  />
                  <div className="p-2.5 bg-white/95 flex items-center justify-between border-t border-[#ECEBF6]">
                    <span className="text-[11.5px] font-semibold text-[#191825]">
                      인하공전 재학생 신분증 이미지 등록됨
                    </span>
                    <button
                      type="button"
                      onClick={() => setCameraModalOpen(true)}
                      className="text-[11.5px] font-bold text-[#4B3EE8] hover:underline"
                    >
                      다시 촬영
                    </button>
                  </div>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => setCameraModalOpen(true)}
                  className="w-full py-6 px-4 rounded-2xl border-2 border-dashed border-[#CFCBF5] bg-[#F7F6FE] hover:bg-[#F0EEFC] transition-colors flex flex-col items-center justify-center text-center gap-2"
                >
                  <div className="w-11 h-11 rounded-full bg-[#4B3EE8] text-white flex items-center justify-center shadow-xs">
                    <Camera className="w-5 h-5" />
                  </div>
                  <div>
                    <p className="text-[13px] font-bold text-[#191825]">
                      카메라로 모바일 학생증 촬영하기
                    </p>
                    <p className="text-[11px] text-[#6E6D82] mt-0.5 flex items-center justify-center gap-1">
                      <ImagePlus className="w-3.5 h-3.5" />
                      또는 갤러리에서 스크린샷 이미지 업로드
                    </p>
                  </div>
                </button>
              )}
            </div>
          )}

          {/* Feedback / Error */}
          {statusMessage && (
            <div className="rounded-xl bg-[#E8F8EE] px-3 py-2 text-[11.5px] font-medium text-[#177E46]">
              {statusMessage}
            </div>
          )}
          {statusError && (
            <div className="rounded-xl bg-[#FFF0EB] px-3 py-2.5 text-[11.5px] font-medium text-[#C84222]">
              <p>{statusError}</p>
            </div>
          )}

          {/* Department & Year Selects */}
          <div className="grid grid-cols-2 gap-2.5 pt-0.5">
            <div>
              <label className="block text-[12px] font-bold text-[#191825] mb-1.5">
                학과 선택
              </label>
              <div className="relative">
                <select
                  value={department}
                  onChange={(e) => setDepartment(e.target.value)}
                  className="w-full h-10 appearance-none bg-[#F6F6FC] border border-[#E5E4F3] rounded-xl pl-3 pr-7 text-[12.5px] font-medium text-[#191825] focus:outline-hidden focus:border-[#4B3EE8]"
                >
                  {INHA_DEPARTMENTS.map((dept) => (
                    <option key={dept} value={dept}>
                      {dept}
                    </option>
                  ))}
                </select>
                <ChevronDown className="w-4 h-4 text-[#6E6D82] absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              </div>
            </div>

            <div>
              <label className="block text-[12px] font-bold text-[#191825] mb-1.5">
                학번 선택
              </label>
              <div className="relative">
                <select
                  value={studentYear}
                  onChange={(e) => setStudentYear(e.target.value)}
                  className="w-full h-10 appearance-none bg-[#F6F6FC] border border-[#E5E4F3] rounded-xl pl-3 pr-7 text-[12.5px] font-medium text-[#191825] focus:outline-hidden focus:border-[#4B3EE8]"
                >
                  {STUDENT_YEARS.map((yr) => (
                    <option key={yr} value={yr}>
                      {yr}
                    </option>
                  ))}
                </select>
                <ChevronDown className="w-4 h-4 text-[#6E6D82] absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              </div>
            </div>
          </div>
        </div>

        {/* Social Proof + Activity Interest Selection Card */}
        <div className="bg-white rounded-[22px] p-4 border border-[#ECEBF6] shadow-[0_2px_12px_rgba(75,62,232,0.04)] space-y-3.5">
          <div className="bg-[#F4F3FC] rounded-2xl p-3 flex items-start gap-2.5">
            <MessageSquare className="w-4 h-4 text-[#4B3EE8] shrink-0 mt-0.5" />
            <div>
              <p className="text-[12.5px] font-semibold text-[#191825] leading-snug">
                혼자 공강을 보내며 가볍게 어울릴 친구를 찾는 인하공전 학우들이 생각보다 많아요
              </p>
              <p className="text-[11px] text-[#7D7C93] mt-1">
                인하공전 재학생 캠퍼스 공강 라이프 설문
              </p>
            </div>
          </div>

          <div>
            <p className="text-[12.5px] font-bold text-[#191825] mb-2.5">
              공강에 함께하고 싶은 활동 (다중 선택)
            </p>
            <div className="flex flex-wrap gap-2">
              {ACTIVITY_CATEGORIES.map((category) => {
                const active = selectedInterests.includes(category);
                return (
                  <button
                    key={category}
                    type="button"
                    onClick={() => toggleInterest(category)}
                    className={`px-3.5 py-2 rounded-full text-[12.5px] font-semibold transition-all whitespace-nowrap ${
                      active
                        ? 'bg-[#4B3EE8] text-white shadow-xs'
                        : 'bg-white border border-[#E5E4F2] text-[#5C5B70] hover:border-[#4B3EE8]/40'
                    }`}
                  >
                    {category}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Privacy Notice */}
        <div className="flex items-start gap-2 px-1">
          <ShieldCheck className="w-4 h-4 text-[#4B3EE8] shrink-0 mt-0.5" />
          <p className="text-[11px] text-[#6E6D82] leading-relaxed">
            개인정보 보호 안내: 웹메일과 학생증 정보는 재학생 본인 확인 용도로만 암호화 처리되며 다른 학우에게 공개되지 않습니다.
          </p>
        </div>
      </div>

      {/* Bottom Sticky CTA */}
      <div className="shrink-0 bg-white/95 backdrop-blur-md border-t border-[#ECEBF6] px-4 py-3">
        <button
          type="button"
          onClick={handleSubmit}
          className="w-full h-12 rounded-2xl bg-[#4B3EE8] hover:bg-[#3F33D1] active:scale-[0.99] text-white text-[14.5px] font-bold transition-all shadow-[0_6px_16px_rgba(75,62,232,0.22)]"
        >
          재학생 인증 완료하고 공강메이트 시작하기
        </button>
      </div>

      <CameraUploadModal
        isOpen={cameraModalOpen}
        title="모바일 학생증 촬영 · 업로드"
        subtitle="학번과 성명이 잘 보이도록 촬영하거나 이미지를 선택해 주세요."
        defaultFacingMode="environment"
        storageFolder="student-ids"
        onClose={() => setCameraModalOpen(false)}
        onSelectImage={(img) => {
          setStudentIdPreview(img);
          setIsVerified(true);
          setStatusError(null);
          setStatusMessage('모바일 학생증 이미지가 확인되어 저장되었어요!');
        }}
      />
    </div>
  );
}
