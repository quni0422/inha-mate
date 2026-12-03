import type { MateProfile } from '../types/app';

interface AvatarProps {
  variant?: MateProfile['avatarVariant'] | 'user';
  imageUrl?: string | null;
  size?: number;
  className?: string;
}

const PALETTE: Record<string, { bg: string; shirt: string; hair: string; skin: string; glasses?: boolean; longHair?: boolean }> = {
  minsu: { bg: '#E3E2FA', shirt: '#6B72C9', hair: '#252638', skin: '#FAD7C2' },
  jihoon: { bg: '#E5E7F5', shirt: '#3B4258', hair: '#222431', skin: '#F6CFB9', glasses: true },
  dohyun: { bg: '#E6E9F8', shirt: '#526085', hair: '#2A2C3B', skin: '#F8D4BC' },
  seoyeon: { bg: '#F7E7F2', shirt: '#7C6CE8', hair: '#3B2C2C', skin: '#FCE0CE', longHair: true },
  haeun: { bg: '#EAF4F8', shirt: '#FF7D5C', hair: '#2F2528', skin: '#FBE0CE', longHair: true },
  jimin: { bg: '#EDEBFB', shirt: '#5C50E6', hair: '#2B2230', skin: '#FAD7C2', longHair: true },
  subin: { bg: '#F2ECF9', shirt: '#5E72E4', hair: '#352A2C', skin: '#FCE0CE', longHair: true },
  user: { bg: '#ECEBFA', shirt: '#4B3EE8', hair: '#2D2430', skin: '#FCE0CE', longHair: true },
};

export function StudentAvatar({ variant = 'minsu', imageUrl, size = 48, className = '' }: AvatarProps) {
  if (imageUrl) {
    return (
      <img
        src={imageUrl}
        alt="프로필 사진"
        referrerPolicy="no-referrer"
        style={{ width: size, height: size }}
        className={`rounded-full object-cover border border-[#E5E4F3] shrink-0 ${className}`}
      />
    );
  }

  const p = PALETTE[variant] ?? PALETTE.minsu;

  return (
    <div
      style={{ width: size, height: size, backgroundColor: p.bg }}
      className={`rounded-full overflow-hidden flex items-end justify-center shrink-0 border border-[#E7E6F5] ${className}`}
    >
      <svg viewBox="0 0 80 80" className="w-full h-full" aria-hidden="true">
        {p.longHair && (
          <path d="M20 34 C20 14, 60 14, 60 34 L63 58 L17 58 Z" fill={p.hair} />
        )}
        {/* Shoulders */}
        <path d="M16 80 C18 60, 30 56, 40 56 C50 56, 62 60, 64 80 Z" fill={p.shirt} />
        {/* Collar */}
        <path d="M33 56 L40 65 L47 56 Z" fill="#FFFFFF" opacity="0.9" />
        {/* Neck */}
        <rect x="35" y="48" width="10" height="10" rx="4" fill={p.skin} />
        {/* Head */}
        <circle cx="40" cy="36" r="16" fill={p.skin} />
        {/* Hair */}
        {p.longHair ? (
          <path d="M23 33 C23 18, 57 18, 57 33 C52 25, 29 24, 23 33 Z" fill={p.hair} />
        ) : (
          <path d="M23 34 C23 16, 58 16, 57 34 C54 27, 47 24, 40 25 C34 25, 27 28, 23 34 Z" fill={p.hair} />
        )}
        {/* Eyes */}
        <circle cx="34" cy="36" r="1.7" fill="#232232" />
        <circle cx="46" cy="36" r="1.7" fill="#232232" />
        {/* Glasses */}
        {p.glasses && (
          <g stroke="#2B2E42" strokeWidth="1.6" fill="none">
            <rect x="28.5" y="32.5" width="9.5" height="7" rx="2" />
            <rect x="42" y="32.5" width="9.5" height="7" rx="2" />
            <line x1="38" y1="35.5" x2="42" y2="35.5" />
          </g>
        )}
        {/* Smile */}
        <path d="M36 42.5 Q40 46 44 42.5" stroke="#B66E5E" strokeWidth="1.6" fill="none" strokeLinecap="round" />
      </svg>
    </div>
  );
}

export function CampusBenchIllustration() {
  return (
    <div className="w-full h-[180px] rounded-[20px] overflow-hidden bg-gradient-to-b from-[#ECEBF9] to-[#E6F1E8] border border-[#E5E4F4] relative">
      <svg viewBox="0 0 360 180" className="w-full h-full" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
        {/* Soft sky & campus buildings */}
        <rect width="360" height="180" fill="#EFF1FB" />
        <rect x="28" y="28" width="52" height="90" rx="6" fill="#DCE4E1" />
        <rect x="38" y="40" width="12" height="14" rx="2" fill="#FFFFFF" opacity="0.7" />
        <rect x="56" y="40" width="12" height="14" rx="2" fill="#FFFFFF" opacity="0.7" />
        <rect x="38" y="62" width="12" height="14" rx="2" fill="#FFFFFF" opacity="0.7" />
        <rect x="56" y="62" width="12" height="14" rx="2" fill="#FFFFFF" opacity="0.7" />

        <rect x="275" y="22" width="56" height="98" rx="6" fill="#D5DEE8" />
        <rect x="285" y="34" width="14" height="16" rx="2" fill="#FFFFFF" opacity="0.7" />
        <rect x="305" y="34" width="14" height="16" rx="2" fill="#FFFFFF" opacity="0.7" />

        {/* Trees */}
        <circle cx="96" cy="52" r="34" fill="#CBE2C9" />
        <circle cx="128" cy="46" r="28" fill="#BCE0BD" />
        <circle cx="242" cy="54" r="32" fill="#CBE2C9" />
        <circle cx="268" cy="70" r="24" fill="#B8DAB9" />
        <rect x="108" y="72" width="7" height="58" rx="3" fill="#9A8978" />
        <rect x="242" y="74" width="7" height="56" rx="3" fill="#9A8978" />

        {/* Campus lawn & path */}
        <ellipse cx="180" cy="166" rx="195" ry="44" fill="#D6E8D0" />
        <rect x="0" y="138" width="360" height="42" fill="#DFEAD8" />
        <ellipse cx="180" cy="152" rx="115" ry="13" fill="#C9D7C2" opacity="0.65" />

        {/* Wooden Park Bench */}
        <rect x="86" y="102" width="188" height="10" rx="3" fill="#C78A5B" />
        <rect x="86" y="114" width="188" height="9" rx="3" fill="#B87A4B" />
        <rect x="84" y="125" width="192" height="9" rx="3" fill="#D4986A" />
        <rect x="94" y="134" width="8" height="22" rx="2" fill="#464A62" />
        <rect x="258" y="134" width="8" height="22" rx="2" fill="#464A62" />
        <rect x="94" y="96" width="7" height="32" rx="2" fill="#464A62" />
        <rect x="259" y="96" width="7" height="32" rx="2" fill="#464A62" />

        {/* Left Student (coral sweater) */}
        <g>
          {/* Legs */}
          <path d="M136 122 L130 154 L142 154 L147 126 Z" fill="#2D3148" />
          <path d="M148 122 L152 154 L163 154 L158 126 Z" fill="#25283D" />
          <ellipse cx="136" cy="156" rx="9" ry="4.5" fill="#FFFFFF" />
          <ellipse cx="158" cy="156" rx="9" ry="4.5" fill="#FFFFFF" />
          {/* Torso */}
          <path d="M122 86 C122 72, 160 72, 162 88 L164 124 L126 124 Z" fill="#EE6A4B" />
          {/* Hair & Head */}
          <path d="M125 56 C125 36, 159 36, 159 58 L162 76 L123 76 Z" fill="#2A2635" />
          <circle cx="143" cy="58" r="14" fill="#FBD8C3" />
          <path d="M129 54 C132 42, 155 43, 157 54 C150 49, 136 49, 129 54 Z" fill="#2A2635" />
          <circle cx="140" cy="58" r="1.5" fill="#252436" />
          <circle cx="149" cy="58" r="1.5" fill="#252436" />
          <path d="M142 63 Q146 66 149 63" stroke="#C16F60" strokeWidth="1.5" fill="none" strokeLinecap="round" />
          {/* Arm & Iced Coffee */}
          <path d="M153 88 L171 84" stroke="#EE6A4B" strokeWidth="10" strokeLinecap="round" />
          <rect x="167" y="64" width="12" height="17" rx="3" fill="#FFFFFF" stroke="#B4B8D0" strokeWidth="1" />
          <rect x="168" y="70" width="10" height="10" rx="2" fill="#8C593B" />
          <line x1="173" y1="56" x2="173" y2="68" stroke="#4B3EE8" strokeWidth="2" strokeLinecap="round" />
        </g>

        {/* Right Student (indigo hoodie) */}
        <g>
          {/* Legs */}
          <path d="M201 124 L198 154 L209 154 L213 125 Z" fill="#2E3654" />
          <path d="M214 124 L217 154 L228 154 L224 125 Z" fill="#252C47" />
          <ellipse cx="203" cy="156" rx="9" ry="4.5" fill="#FFFFFF" />
          <ellipse cx="223" cy="156" rx="9" ry="4.5" fill="#FFFFFF" />
          {/* Torso */}
          <path d="M196 84 C198 70, 236 72, 236 88 L234 125 L196 125 Z" fill="#5256D8" />
          {/* Head & Hair */}
          <circle cx="215" cy="56" r="14" fill="#FAD4BE" />
          <path d="M201 55 C201 38, 231 37, 230 55 C224 47, 209 46, 201 55 Z" fill="#282636" />
          <circle cx="209" cy="56" r="1.5" fill="#252436" />
          <circle cx="218" cy="56" r="1.5" fill="#252436" />
          <path d="M210 61.5 Q214 64.5 217 61.5" stroke="#C16F60" strokeWidth="1.5" fill="none" strokeLinecap="round" />
          {/* Arm & Iced Coffee */}
          <path d="M204 88 L188 84" stroke="#5256D8" strokeWidth="10" strokeLinecap="round" />
          <rect x="182" y="64" width="12" height="17" rx="3" fill="#FFFFFF" stroke="#B4B8D0" strokeWidth="1" />
          <rect x="183" y="70" width="10" height="10" rx="2" fill="#8C593B" />
          <line x1="188" y1="56" x2="188" y2="68" stroke="#FF5A36" strokeWidth="2" strokeLinecap="round" />
        </g>

        {/* Foreground leaves */}
        <path d="M8 176 Q14 146 32 162 Q20 176 8 176 Z" fill="#9FC29D" />
        <path d="M352 176 Q344 148 326 162 Q338 176 352 176 Z" fill="#9FC29D" />
      </svg>
    </div>
  );
}
