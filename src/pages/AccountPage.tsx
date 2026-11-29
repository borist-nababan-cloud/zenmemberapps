import React from 'react';
import { Globe, LogIn, LogOut, ShieldCheck } from 'lucide-react';
import { useLanguage } from '../lib/i18n';
import { appCopy } from '../lib/appTranslations';
import type { WebMember } from '../types';

interface AccountPageProps {
  memberProfile: WebMember | null;
  isAuthenticated: boolean;
  onOpenLogin: () => void;
  onLogout: () => void;
}

export const AccountPage: React.FC<AccountPageProps> = ({
  memberProfile,
  isAuthenticated,
  onOpenLogin,
  onLogout,
}) => {
  const { language, setLanguage } = useLanguage();
  const copy = appCopy[language].account;

  return (
    <div className="max-w-lg mx-auto px-4 py-6 space-y-5">
      <div>
        <h1 className="font-serif text-2xl font-semibold text-zen-charcoal">{copy.title}</h1>
        <p className="text-sm text-zen-charcoal/70">{copy.subtitle}</p>
      </div>

      {/* Member Identity Card */}
      <div className="bg-white rounded-3xl p-5 border border-zen-sand/50 shadow-sm flex items-center gap-4">
        {isAuthenticated && memberProfile?.avatar_url ? (
          <img
            src={memberProfile.avatar_url}
            alt={memberProfile.full_name}
            className="w-14 h-14 rounded-full object-cover border border-zen-sand"
          />
        ) : (
          <div className="w-14 h-14 rounded-full bg-zen-matcha/15 text-zen-moss flex items-center justify-center font-serif text-xl font-bold">
            {(memberProfile?.full_name || 'G').charAt(0).toUpperCase()}
          </div>
        )}
        <div className="min-w-0 flex-1">
          <p className="font-serif text-lg font-semibold text-zen-charcoal truncate">
            {isAuthenticated ? memberProfile?.full_name || 'Member' : copy.guestStatus}
          </p>
          <p className="text-xs text-zen-charcoal/65 truncate">
            {isAuthenticated ? memberProfile?.email : 'Zen Family Spa & Reflexology'}
          </p>
        </div>
      </div>

      {/* Language Setting */}
      <div className="bg-white rounded-3xl p-5 border border-zen-sand/50 shadow-sm flex items-center justify-between gap-4">
        <div className="flex items-start gap-3">
          <div className="w-9 h-9 rounded-xl bg-zen-matcha/10 text-zen-moss flex items-center justify-center shrink-0">
            <Globe className="w-5 h-5" />
          </div>
          <div>
            <p className="text-sm font-semibold text-zen-charcoal">{copy.languageLabel}</p>
            <p className="text-xs text-zen-charcoal/65">{copy.languageDesc}</p>
          </div>
        </div>
        <div className="flex rounded-xl border border-zen-sand/70 overflow-hidden shrink-0">
          <button
            type="button"
            onClick={() => setLanguage('en')}
            className={`px-3 py-1.5 text-xs font-semibold ${
              language === 'en' ? 'bg-zen-matcha text-white' : 'bg-white text-zen-charcoal'
            }`}
          >
            EN
          </button>
          <button
            type="button"
            onClick={() => setLanguage('id')}
            className={`px-3 py-1.5 text-xs font-semibold ${
              language === 'id' ? 'bg-zen-matcha text-white' : 'bg-white text-zen-charcoal'
            }`}
          >
            ID
          </button>
        </div>
      </div>

      {/* App Info */}
      <div className="bg-white rounded-2xl p-4 border border-zen-sand/50 flex items-center gap-3 text-xs text-zen-charcoal/70">
        <ShieldCheck className="w-4 h-4 text-zen-matcha shrink-0" />
        <span>{copy.appInfo}</span>
      </div>

      {/* Auth Action */}
      {isAuthenticated ? (
        <button
          type="button"
          onClick={onLogout}
          className="w-full py-3.5 rounded-2xl bg-white border border-red-200 text-red-600 font-semibold text-sm flex items-center justify-center gap-2 hover:bg-red-50 transition-colors"
        >
          <LogOut className="w-4 h-4" />
          <span>{copy.logoutBtn}</span>
        </button>
      ) : (
        <button
          type="button"
          onClick={onOpenLogin}
          className="w-full py-3.5 rounded-2xl bg-zen-matcha hover:bg-zen-moss text-white font-semibold text-sm flex items-center justify-center gap-2 transition-colors"
        >
          <LogIn className="w-4 h-4" />
          <span>{copy.loginBtn}</span>
        </button>
      )}
    </div>
  );
};
