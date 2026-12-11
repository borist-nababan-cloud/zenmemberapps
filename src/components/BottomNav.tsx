import React from 'react';
import { Home, QrCode, CalendarPlus, History, User } from 'lucide-react';
import { useLanguage } from '../lib/i18n';
import { appCopy } from '../lib/appTranslations';
import { triggerHapticLight } from '../lib/nativeBridge';

export type AppTab = 'home' | 'card' | 'book' | 'activity' | 'account';

interface BottomNavProps {
  activeTab: AppTab;
  onSelectTab: (tab: AppTab) => void;
  pendingRatingCount?: number;
  activeBookingCount?: number;
}

export const BottomNav: React.FC<BottomNavProps> = ({
  activeTab,
  onSelectTab,
  pendingRatingCount = 0,
  activeBookingCount = 0,
}) => {
  const { language } = useLanguage();
  const copy = appCopy[language].bottomNav;

  const items: { id: AppTab; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
    { id: 'home', label: copy.home, icon: Home },
    { id: 'card', label: copy.card, icon: QrCode },
    { id: 'book', label: copy.book, icon: CalendarPlus },
    { id: 'activity', label: copy.activity, icon: History },
    { id: 'account', label: copy.account, icon: User },
  ];

  const handleTap = (tab: AppTab) => {
    void triggerHapticLight();
    onSelectTab(tab);
  };

  return (
    <nav className="fixed bottom-0 inset-x-0 z-40 bg-white/95 backdrop-blur-md border-t border-zen-sand/50 pb-safe shadow-[0_-4px_20px_rgba(60,60,50,0.06)]">
      <div className="max-w-2xl mx-auto grid grid-cols-5 h-16">
        {items.map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;
          const isCenterBook = item.id === 'book';
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => handleTap(item.id)}
              className={`flex flex-col items-center justify-center gap-1 select-none transition-colors ${
                isActive ? 'text-zen-moss' : 'text-zen-charcoal/55 hover:text-zen-charcoal'
              }`}
            >
              <div
                className={`relative p-1.5 rounded-xl transition-colors ${
                  isCenterBook
                    ? isActive
                      ? 'bg-zen-moss text-white shadow-sm'
                      : 'bg-zen-matcha/15 text-zen-moss'
                    : isActive
                      ? 'bg-zen-matcha/15 text-zen-moss'
                      : ''
                }`}
              >
                <Icon className="w-5 h-5" />
                {item.id === 'book' && activeBookingCount > 0 && (
                  <span
                    aria-label={`${activeBookingCount}`}
                    className="absolute -top-1 -right-1.5 min-w-[16px] h-4 px-1 rounded-full bg-amber-500 text-white text-[10px] font-bold leading-none flex items-center justify-center shadow-sm"
                  >
                    {activeBookingCount > 9 ? '9+' : activeBookingCount}
                  </span>
                )}
                {item.id === 'activity' && pendingRatingCount > 0 && (
                  <span
                    aria-label={`${pendingRatingCount}`}
                    className="absolute -top-1 -right-1.5 min-w-[16px] h-4 px-1 rounded-full bg-zen-matcha text-white text-[10px] font-bold leading-none flex items-center justify-center shadow-sm"
                  >
                    {pendingRatingCount > 9 ? '9+' : pendingRatingCount}
                  </span>
                )}
              </div>
              <span className={`text-[10px] leading-none truncate max-w-[68px] ${isActive || isCenterBook ? 'font-semibold' : 'font-medium'}`}>
                {item.label}
              </span>
            </button>
          );
        })}
      </div>
    </nav>
  );
};
