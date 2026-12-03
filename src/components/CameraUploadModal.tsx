import { useEffect, useRef, useState } from 'react';
import { Camera, ImagePlus, Loader2, RefreshCw, X } from 'lucide-react';
import { uploadMediaToBucket } from '../lib/supabase';

interface CameraUploadModalProps {
  isOpen: boolean;
  title: string;
  subtitle?: string;
  defaultFacingMode?: 'user' | 'environment';
  storageFolder?: 'student-ids' | 'avatars' | 'activities' | 'chat-images';
  userId?: string;
  onClose: () => void;
  onSelectImage: (imageUrl: string) => void;
}

export function CameraUploadModal({
  isOpen,
  title,
  subtitle = '카메라로 직접 촬영하거나 앨범에서 사진을 선택해 주세요.',
  defaultFacingMode = 'environment',
  storageFolder,
  userId = 'user-jisu',
  onClose,
  onSelectImage,
}: CameraUploadModalProps) {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const cameraFallbackInputRef = useRef<HTMLInputElement | null>(null);

  const [facingMode, setFacingMode] = useState<'user' | 'environment'>(defaultFacingMode);
  const [cameraActive, setCameraActive] = useState(false);
  const [cameraError, setCameraError] = useState<string | null>(null);
  const [capturedPreview, setCapturedPreview] = useState<string | null>(null);
  const [isUploading, setIsUploading] = useState(false);

  const stopStream = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }
    setCameraActive(false);
  };

  const startCamera = async (mode: 'user' | 'environment') => {
    setCameraError(null);
    stopStream();

    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      setCameraError('이 브라우저에서는 실시간 카메라 미리보기를 지원하지 않아 아래 기기 카메라/앨범 선택으로 연결할게요.');
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: mode },
        audio: false,
      });
      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        await videoRef.current.play();
      }
      setCameraActive(true);
    } catch {
      setCameraError('카메라 권한이 거부되었거나 장치를 찾을 수 없어요. 아래 "기기 카메라" 또는 "앨범 선택"을 이용해 주세요.');
    }
  };

  useEffect(() => {
    if (!isOpen) {
      stopStream();
      setCapturedPreview(null);
      setCameraError(null);
      setIsUploading(false);
      return;
    }
    setFacingMode(defaultFacingMode);
    startCamera(defaultFacingMode);
    return () => {
      stopStream();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOpen, defaultFacingMode]);

  if (!isOpen) return null;

  const handleCapture = () => {
    const video = videoRef.current;
    const canvas = canvasRef.current;
    if (!video || !canvas) return;
    const w = video.videoWidth || 640;
    const h = video.videoHeight || 480;
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.drawImage(video, 0, 0, w, h);
    const dataUrl = canvas.toDataURL('image/jpeg', 0.88);
    setCapturedPreview(dataUrl);
    stopStream();
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setCapturedPreview(reader.result);
        stopStream();
      }
    };
    reader.readAsDataURL(file);
  };

  const handleConfirm = async () => {
    if (!capturedPreview) return;
    if (storageFolder) {
      setIsUploading(true);
      const { url } = await uploadMediaToBucket(storageFolder, capturedPreview, userId);
      setIsUploading(false);
      onSelectImage(url);
    } else {
      onSelectImage(capturedPreview);
    }
    onClose();
  };

  const handleSwitchCamera = () => {
    const next = facingMode === 'environment' ? 'user' : 'environment';
    setFacingMode(next);
    startCamera(next);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/60 backdrop-blur-xs p-0 sm:p-4">
      <div className="w-full max-w-[390px] bg-white rounded-t-[26px] sm:rounded-[26px] p-4 shadow-2xl border border-[#EBEBF5]">
        <div className="flex items-start justify-between gap-3 mb-3">
          <div>
            <h3 className="text-[16px] font-bold text-[#191825]">{title}</h3>
            <p className="text-[12px] text-[#6E6D82] mt-0.5">{subtitle}</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="닫기"
            className="w-9 h-9 rounded-full bg-[#F4F3FC] text-[#5C5B70] flex items-center justify-center hover:bg-[#EAE8F9] shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Camera / Preview Viewport */}
        <div className="relative w-full aspect-[4/3] rounded-2xl overflow-hidden bg-[#171625] flex items-center justify-center border border-[#E6E5F3]">
          {capturedPreview ? (
            <img src={capturedPreview} alt="촬영된 사진 미리보기" className="w-full h-full object-cover" />
          ) : (
            <>
              <video
                ref={videoRef}
                playsInline
                muted
                className={`w-full h-full object-cover ${cameraActive ? 'opacity-100' : 'opacity-0'}`}
              />
              {!cameraActive && (
                <div className="absolute inset-0 flex flex-col items-center justify-center text-center px-5">
                  <div className="w-12 h-12 rounded-2xl bg-white/10 text-white flex items-center justify-center mb-2.5">
                    <Camera className="w-6 h-6" />
                  </div>
                  <p className="text-xs text-white/90 leading-relaxed">
                    {cameraError || '카메라를 연결하고 있어요...'}
                  </p>
                </div>
              )}
            </>
          )}
          <canvas ref={canvasRef} className="hidden" />
        </div>

        {/* Controls */}
        <div className="mt-3.5 space-y-2">
          {capturedPreview ? (
            <div className="grid grid-cols-2 gap-2.5">
              <button
                type="button"
                disabled={isUploading}
                onClick={() => {
                  setCapturedPreview(null);
                  startCamera(facingMode);
                }}
                className="h-11 rounded-xl border border-[#DFDDF0] text-[#5C5B70] text-sm font-semibold flex items-center justify-center gap-1.5 hover:bg-[#F7F6FD] disabled:opacity-50"
              >
                <RefreshCw className="w-4 h-4" />
                다시 찍기
              </button>
              <button
                type="button"
                disabled={isUploading}
                onClick={handleConfirm}
                className="h-11 rounded-xl bg-[#4B3EE8] text-white text-sm font-bold flex items-center justify-center gap-1.5 hover:bg-[#3F33D1] disabled:opacity-70"
              >
                {isUploading ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    업로드 중...
                  </>
                ) : (
                  '이 사진 사용하기'
                )}
              </button>
            </div>
          ) : (
            <>
              <div className="flex items-center gap-2">
                {cameraActive ? (
                  <>
                    <button
                      type="button"
                      onClick={handleCapture}
                      className="flex-1 h-11 rounded-xl bg-[#4B3EE8] text-white text-sm font-bold flex items-center justify-center gap-1.5 hover:bg-[#3F33D1]"
                    >
                      <Camera className="w-4 h-4" />
                      지금 촬영하기
                    </button>
                    <button
                      type="button"
                      onClick={handleSwitchCamera}
                      title="카메라 전환"
                      className="h-11 px-3 rounded-xl bg-[#F4F3FC] text-[#4B3EE8] text-xs font-semibold flex items-center justify-center gap-1 shrink-0"
                    >
                      <RefreshCw className="w-4 h-4" />
                      전환
                    </button>
                  </>
                ) : (
                  <button
                    type="button"
                    onClick={() => cameraFallbackInputRef.current?.click()}
                    className="flex-1 h-11 rounded-xl bg-[#4B3EE8] text-white text-sm font-bold flex items-center justify-center gap-1.5"
                  >
                    <Camera className="w-4 h-4" />
                    기기 카메라로 촬영
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="h-11 px-3.5 rounded-xl bg-[#EFEEFC] text-[#4B3EE8] text-xs font-bold flex items-center justify-center gap-1.5 shrink-0 hover:bg-[#E4E2FA]"
                >
                  <ImagePlus className="w-4 h-4" />
                  앨범 선택
                </button>
              </div>
              {cameraActive && (
                <button
                  type="button"
                  onClick={() => cameraFallbackInputRef.current?.click()}
                  className="w-full py-1.5 text-[11.5px] font-semibold text-[#6E6D82] hover:text-[#4B3EE8]"
                >
                  또는 기본 카메라 앱 열기
                </button>
              )}
            </>
          )}

          <input
            ref={cameraFallbackInputRef}
            type="file"
            accept="image/*"
            capture={defaultFacingMode}
            onChange={handleFileChange}
            className="hidden"
          />
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            onChange={handleFileChange}
            className="hidden"
          />
        </div>
      </div>
    </div>
  );
}
