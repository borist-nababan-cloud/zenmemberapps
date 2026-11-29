import React from 'react';
import { Home, QrCode, HeartHandshake, History, User } from 'lucide-react';
import { useLanguage } from '../lib/i18n';
import { appCopy } from '../lib/appTranslations';
import { triggerHapticLight } from '../lib/nativeBridge';

export type AppTab = 'home' | 'card' | 'wellness' | 'activity' | 'account';

interface BottomNavProps {
  activeTab: AppTab;
  onSelectTab: (tab: AppTab) => void;
}

export const BottomNav: React.FC<BottomNavProps> = ({ activeTab, onSelectTab }) => {
  const { language } = useLanguage();
  const copy = appCopy[language].bottomNav;

  const items: { id: AppTab; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
    { id: 'home', label: copy.home, icon: Home },
    { id: 'card', label: copy.card, icon: QrCode },
    { id: 'wellness', label: copy.wellness, icon: HeartHandshake },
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
                className={`p-1 rounded-xl transition-colors ${
                  isActive ? 'bg-zen-matcha/15 text-zen-moss' : ''
                }`}
              >
                <Icon className="w-5 h-5" />
              </div>
              <span className={`text-[10px] leading-none truncate max-w-[68px] ${isActive ? 'font-semibold' : 'font-medium'}`}>
                {item.label}
              </span>
            </button>
          );
        })}
      </div>
    </nav>
  );
};
