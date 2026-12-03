import { Calendar, Home, MessageSquare, User, Users } from 'lucide-react';
import type { TabKey } from '../types/app';

interface BottomNavProps {
  activeTab: Exclude<TabKey, 'onboarding'>;
  onSelectTab: (tab: Exclude<TabKey, 'onboarding'>) => void;
  unreadChatCount?: number;
}

const NAV_ITEMS: { key: Exclude<TabKey, 'onboarding'>; label: string; icon: typeof Home }[] = [
  { key: 'home', label: '홈', icon: Home },
  { key: 'timetable', label: '시간표', icon: Calendar },
  { key: 'activity', label: '활동', icon: Users },
  { key: 'chat', label: '채팅', icon: MessageSquare },
  { key: 'mypage', label: '마이페이지', icon: User },
];

export function BottomNav({ activeTab, onSelectTab, unreadChatCount = 0 }: BottomNavProps) {
  return (
    <nav
      aria-label="하단 내비게이션"
      className="shrink-0 bg-white/95 backdrop-blur-md border-t border-[#EAE9F4] px-2 pt-1.5 pb-2.5 grid grid-cols-5 items-center z-30"
    >
      {NAV_ITEMS.map(({ key, label, icon: Icon }) => {
        const isActive = activeTab === key;
        return (
          <button
            key={key}
            type="button"
            onClick={() => onSelectTab(key)}
            className={`relative flex flex-col items-center justify-center min-h-[46px] rounded-xl transition-colors ${
              isActive ? 'text-[#4B3EE8]' : 'text-[#737287] hover:text-[#3A394D]'
            }`}
          >
            <div className="relative">
              <Icon
                className="w-[21px] h-[21px]"
                strokeWidth={isActive ? 2.3 : 1.9}
                fill={isActive && key === 'home' ? 'currentColor' : isActive && key === 'chat' ? 'currentColor' : 'none'}
              />
              {key === 'chat' && unreadChatCount > 0 && (
                <span className="absolute -top-1 -right-2 min-w-[15px] h-[15px] px-1 rounded-full bg-[#FF5A36] text-white text-[9px] font-bold flex items-center justify-center tabular-nums">
                  {unreadChatCount}
                </span>
              )}
            </div>
            <span className={`text-[10.5px] mt-1 tracking-tight whitespace-nowrap ${isActive ? 'font-bold' : 'font-medium'}`}>
              {label}
            </span>
          </button>
        );
      })}
    </nav>
  );
}
