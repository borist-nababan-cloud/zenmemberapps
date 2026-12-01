import React from 'react';
import { Bell, ChevronRight, FileText, Globe, LogIn, LogOut, ShieldCheck, Trash2 } from 'lucide-react';
import { useLanguage } from '../lib/i18n';
import { appCopy } from '../lib/appTranslations';
import { isNativePlatform } from '../lib/nativeBridge';
import { MemberAvatar } from '../components/MemberAvatar';
import type { WebMember } from '../types';
import type { LegalPageType } from './LegalPages';

interface AccountPageProps {
  memberProfile: WebMember | null;
  isAuthenticated: boolean;
  onOpenLogin: () => void;
  onLogout: () => void;
  onOpenLegal: (page: LegalPageType) => void;
}

export const AccountPage: React.FC<AccountPageProps> = ({
  memberProfile,
  isAuthenticated,
  onOpenLogin,
  onLogout,
  onOpenLegal,
}) => {
  const { language, setLanguage } = useLanguage();
  const copy = appCopy[language].account;
  const isStaging = import.meta.env.VITE_APP_MODE !== 'PROD';
  const native = isNativePlatform();
  const hasFcmToken = Boolean(memberProfile?.fcm_token);

  return (
    <div className="max-w-lg mx-auto px-4 py-6 space-y-5">
      <div>
        <h1 className="font-serif text-2xl font-semibold text-zen-charcoal">{copy.title}</h1>
        <p className="text-sm text-zen-charcoal/70">{copy.subtitle}</p>
      </div>

      {/* Member Identity Card */}
      <div className="bg-white rounded-3xl p-5 border border-zen-sand/50 shadow-sm flex items-center gap-4">
        <MemberAvatar
          src={isAuthenticated ? memberProfile?.avatar_url : null}
          name={isAuthenticated ? memberProfile?.full_name : 'Guest'}
          className="w-14 h-14 rounded-full object-cover border border-zen-sand shrink-0"
          fallbackClassName="w-14 h-14 rounded-full bg-zen-matcha/15 text-zen-moss flex items-center justify-center font-serif text-xl font-bold shrink-0"
        />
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

      {/* Push Notification Status */}
      <div className="bg-white rounded-3xl p-5 border border-zen-sand/50 shadow-sm flex items-start gap-3">
        <div className="w-9 h-9 rounded-xl bg-zen-matcha/10 text-zen-moss flex items-center justify-center shrink-0">
          <Bell className="w-5 h-5" />
        </div>
        <div className="min-w-0 flex-1">
          <p className="text-sm font-semibold text-zen-charcoal">{copy.pushLabel}</p>
          <p className="text-xs text-zen-charcoal/65">
            {!native ? copy.pushWebDesc : hasFcmToken ? copy.pushActiveDesc : copy.pushPendingDesc}
          </p>
        </div>
      </div>

      {/* Legal & Account Deletion Links (Play Store Compliance) */}
      <div className="bg-white rounded-3xl border border-zen-sand/50 shadow-sm divide-y divide-zen-sand/40 overflow-hidden">
        <button
          type="button"
          onClick={() => onOpenLegal('privacy')}
          className="w-full px-5 py-4 flex items-center justify-between gap-3 text-left hover:bg-zen-linen/50 transition-colors"
        >
          <div className="flex items-center gap-3">
            <FileText className="w-4 h-4 text-zen-moss shrink-0" />
            <span className="text-sm font-medium text-zen-charcoal">{copy.privacyLabel}</span>
          </div>
          <ChevronRight className="w-4 h-4 text-zen-charcoal/40" />
        </button>

        <button
          type="button"
          onClick={() => onOpenLegal('deletion')}
          className="w-full px-5 py-4 flex items-center justify-between gap-3 text-left hover:bg-zen-linen/50 transition-colors"
        >
          <div className="flex items-center gap-3">
            <Trash2 className="w-4 h-4 text-red-500 shrink-0" />
            <span className="text-sm font-medium text-zen-charcoal">{copy.deletionLabel}</span>
          </div>
          <ChevronRight className="w-4 h-4 text-zen-charcoal/40" />
        </button>
      </div>

      {/* App Info */}
      <div className="bg-white rounded-2xl p-4 border border-zen-sand/50 flex items-center gap-3 text-xs text-zen-charcoal/70">
        <ShieldCheck className="w-4 h-4 text-zen-matcha shrink-0" />
        <span>{isStaging ? copy.appInfoStaging : copy.appInfoProd}</span>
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
