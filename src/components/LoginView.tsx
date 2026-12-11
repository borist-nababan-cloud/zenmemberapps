import React, { useState } from 'react';
import { Globe, Loader2, Sparkles } from 'lucide-react';
import { toast } from 'sonner';
import { useLanguage } from '../lib/i18n';
import { appCopy } from '../lib/appTranslations';
import { signInWithGoogleOAuth } from '../lib/nativeBridge';
import type { LegalPageType } from '../pages/LegalPages';

interface LoginViewProps {
  onContinueAsGuest: () => void;
  onOpenLegal?: (page: LegalPageType) => void;
}

export const LoginView: React.FC<LoginViewProps> = ({ onContinueAsGuest, onOpenLegal }) => {
  const { language, setLanguage } = useLanguage();
  const copy = appCopy[language].login;
  const [isLoadingGoogle, setIsLoadingGoogle] = useState(false);

  const handleGoogleLogin = async () => {
    setIsLoadingGoogle(true);
    const { error } = await signInWithGoogleOAuth();
    if (error) {
      toast.error(error);
      setIsLoadingGoogle(false);
    }
  };

  const handleAppleClick = () => {
    toast.info(copy.appleSoonToast, {
      description: copy.appleSoonDesc,
    });
  };

  return (
    <div className="min-h-screen bg-zen-linen flex flex-col justify-between px-6 py-8 pt-safe pb-safe">
      {/* Top Language Toggle */}
      <div className="flex justify-end">
        <button
          type="button"
          onClick={() => setLanguage(language === 'en' ? 'id' : 'en')}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium bg-white border border-zen-sand/60 text-zen-charcoal shadow-sm"
        >
          <Globe className="w-3.5 h-3.5 text-zen-matcha" />
          <span className={language === 'en' ? 'font-bold text-zen-moss' : 'opacity-60'}>EN</span>
          <span className="opacity-40">|</span>
          <span className={language === 'id' ? 'font-bold text-zen-moss' : 'opacity-60'}>ID</span>
        </button>
      </div>

      {/* Center Brand & Auth Card */}
      <div className="w-full max-w-md mx-auto my-auto py-8">
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-20 h-20 rounded-full bg-white shadow-md border border-zen-sand/50 mb-5">
            <img
              src="/Logo150x150.png"
              alt="Zen Family Spa"
              className="w-16 h-16 rounded-full object-cover"
            />
          </div>
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-zen-matcha/10 text-zen-moss text-xs font-medium mb-3">
            <Sparkles className="w-3.5 h-3.5" />
            <span>{copy.welcomeBadge}</span>
          </div>
          <h1 className="font-serif text-3xl font-semibold text-zen-charcoal mb-2">
            {copy.title}
          </h1>
          <p className="text-sm text-zen-charcoal/75 leading-relaxed">
            {copy.subtitle}
          </p>
        </div>

        <div className="bg-white rounded-3xl p-6 shadow-sm border border-zen-sand/50 space-y-3.5">
          {/* Active Google Sign-In Button */}
          <button
            type="button"
            onClick={handleGoogleLogin}
            disabled={isLoadingGoogle}
            className="w-full flex items-center justify-center gap-3 px-4 py-3.5 rounded-2xl bg-white border-2 border-zen-sand/70 hover:border-zen-matcha text-zen-charcoal font-semibold text-sm transition-all shadow-sm active:scale-[0.99] disabled:opacity-60"
          >
            {isLoadingGoogle ? (
              <Loader2 className="w-5 h-5 animate-spin text-zen-matcha" />
            ) : (
              <svg className="w-5 h-5 shrink-0" viewBox="0 0 24 24" aria-hidden="true">
                <path
                  fill="#4285F4"
                  d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17Z"
                />
                <path
                  fill="#34A853"
                  d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.31 24 12 24Z"
                />
                <path
                  fill="#FBBC05"
                  d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14Z"
                />
                <path
                  fill="#EA4335"
                  d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96Z"
                />
              </svg>
            )}
            <span>{isLoadingGoogle ? copy.signingIn : copy.googleBtn}</span>
          </button>

          {/* Prepared Sign in with Apple Placeholder */}
          <button
            type="button"
            onClick={handleAppleClick}
            className="w-full flex items-center justify-center gap-3 px-4 py-3.5 rounded-2xl bg-zen-charcoal text-white font-semibold text-sm transition-all opacity-85 hover:opacity-100 active:scale-[0.99]"
          >
            <svg className="w-5 h-5 shrink-0 fill-current" viewBox="0 0 24 24" aria-hidden="true">
              <path d="M17.05 20.28c-.98.95-2.05.8-3.08.35-1.09-.46-2.09-.48-3.24 0-1.44.62-2.2.44-3.06-.35C2.79 15.25 3.51 7.59 9.05 7.31c1.35.07 2.29.74 3.08.8 1.18-.24 2.31-.93 3.57-.84 1.51.12 2.65.72 3.4 1.8-3.12 1.87-2.38 5.98.48 7.13-.57 1.5-1.31 2.99-2.54 4.09l.01-.01ZM12.03 7.25c-.15-2.23 1.66-4.07 3.74-4.25.29 2.58-2.34 4.5-3.74 4.25Z" />
            </svg>
            <span>{copy.appleBtn}</span>
          </button>

          <div className="pt-2">
            <button
              type="button"
              onClick={onContinueAsGuest}
              className="w-full py-2.5 text-xs font-semibold text-zen-moss hover:text-zen-charcoal transition-colors"
            >
              {copy.guestBtn} →
            </button>
          </div>
        </div>
      </div>

      {/* Footer Note */}
      <div className="text-center text-[11px] text-zen-charcoal/55 max-w-sm mx-auto space-y-1.5">
        <p>{copy.termsNote}</p>
        {onOpenLegal && (
          <div className="flex flex-wrap items-center justify-center gap-x-3 gap-y-1">
            <button
              type="button"
              onClick={() => onOpenLegal('privacy')}
              className="underline hover:text-zen-moss transition-colors"
            >
              {copy.privacyLink}
            </button>
            <span>•</span>
            <button
              type="button"
              onClick={() => onOpenLegal('terms')}
              className="underline hover:text-zen-moss transition-colors"
            >
              {copy.termsLink}
            </button>
            <span>•</span>
            <button
              type="button"
              onClick={() => onOpenLegal('deletion')}
              className="underline hover:text-zen-moss transition-colors"
            >
              {copy.deletionLink}
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
