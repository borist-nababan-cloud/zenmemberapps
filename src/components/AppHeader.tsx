import React from 'react';
import { LogIn, Globe } from 'lucide-react';
import { useLanguage } from '../lib/i18n';
import { appCopy } from '../lib/appTranslations';
import type { WebMember } from '../types';

interface AppHeaderProps {
  memberProfile: WebMember | null;
  isAuthenticated: boolean;
  onOpenLogin: () => void;
  onGoToAccount: () => void;
}

export const AppHeader: React.FC<AppHeaderProps> = ({
  memberProfile,
  isAuthenticated,
  onOpenLogin,
  onGoToAccount,
}) => {
  const { language, setLanguage } = useLanguage();
  const copy = appCopy[language];
  const isStaging = import.meta.env.VITE_APP_MODE === 'STAG';

  return (
    <header className="sticky top-0 z-40 pt-safe bg-zen-linen/95 backdrop-blur-md border-b border-zen-sand/40">
      <div className="max-w-7xl mx-auto px-4 h-14 flex items-center justify-between gap-2">
        <div className="flex items-center gap-2.5 min-w-0">
          <img
            src="/Logo150x150.png"
            alt="Zen Family Spa"
            className="w-8 h-8 rounded-full object-cover border border-zen-sand/60 shrink-0"
          />
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <span className="font-serif text-base font-semibold text-zen-charcoal truncate">
                Zen Family Spa
              </span>
              {isStaging && (
                <span className="px-1.5 py-0.5 text-[10px] font-semibold tracking-wider rounded bg-amber-100 text-amber-800 border border-amber-300 shrink-0">
                  {copy.stagingBadge}
                </span>
              )}
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          {/* Language Switcher [ EN | ID ] */}
          <button
            type="button"
            onClick={() => setLanguage(language === 'en' ? 'id' : 'en')}
            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-full text-xs font-medium bg-white border border-zen-sand/60 text-zen-charcoal hover:border-zen-matcha transition-colors"
            aria-label="Switch Language"
          >
            <Globe className="w-3.5 h-3.5 text-zen-matcha" />
            <span className={language === 'en' ? 'font-bold text-zen-moss' : 'opacity-60'}>EN</span>
            <span className="opacity-40">|</span>
            <span className={language === 'id' ? 'font-bold text-zen-moss' : 'opacity-60'}>ID</span>
          </button>

          {isAuthenticated ? (
            <button
              type="button"
              onClick={onGoToAccount}
              className="flex items-center gap-2 pl-1 pr-2.5 py-1 rounded-full bg-white border border-zen-sand/60 hover:border-zen-matcha transition-colors"
            >
              {memberProfile?.avatar_url ? (
                <img
                  src={memberProfile.avatar_url}
                  alt={memberProfile.full_name}
                  className="w-6 h-6 rounded-full object-cover"
                />
              ) : (
                <div className="w-6 h-6 rounded-full bg-zen-matcha text-white text-xs font-semibold flex items-center justify-center">
                  {(memberProfile?.full_name || 'M').charAt(0).toUpperCase()}
                </div>
              )}
              <span className="text-xs font-medium text-zen-charcoal max-w-[90px] truncate hidden sm:inline">
                {memberProfile?.full_name || 'Member'}
              </span>
            </button>
          ) : (
            <button
              type="button"
              onClick={onOpenLogin}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold bg-zen-matcha text-white hover:bg-zen-moss transition-colors shadow-sm"
            >
              <LogIn className="w-3.5 h-3.5" />
              <span>Sign In</span>
            </button>
          )}
        </div>
      </div>
    </header>
  );
};
