import React from 'react';
import { CalendarPlus, CheckCircle2, MapPin, QrCode, ShieldAlert } from 'lucide-react';
import { useLanguage } from '../lib/i18n';
import { appCopy } from '../lib/appTranslations';
import type { Outlet, WebMember } from '../types';

interface MemberHomeBannerProps {
  memberProfile: WebMember | null;
  outlets: Outlet[];
  onBookNow: () => void;
  onOpenCard: () => void;
  onVerifyWa: () => void;
}

export const MemberHomeBanner: React.FC<MemberHomeBannerProps> = ({
  memberProfile,
  outlets,
  onBookNow,
  onOpenCard,
  onVerifyWa,
}) => {
  const { language } = useLanguage();
  const copy = appCopy[language].homeMember;

  const firstName = (memberProfile?.full_name || 'Member').trim().split(/\s+/)[0] || 'Member';
  const preferredOutlet = outlets.find(
    (o) => o.kode_outlet === memberProfile?.preferred_outlet
  );
  const isWaVerified = Boolean(memberProfile?.phone_otentication);

  return (
    <section className="px-4 pt-5 pb-2 max-w-5xl mx-auto">
      <div className="bg-white rounded-3xl p-5 sm:p-6 border border-zen-sand/60 shadow-sm space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div className="min-w-0 space-y-1">
            <p className="text-xs font-medium text-zen-moss">{copy.greetingPrefix}</p>
            <h1 className="font-serif text-2xl sm:text-3xl font-semibold text-zen-charcoal truncate">
              {firstName}
            </h1>
            <p className="text-xs sm:text-sm text-zen-charcoal/70 leading-relaxed">
              {copy.subtitle}
            </p>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={onBookNow}
              className="flex-1 sm:flex-initial px-5 py-3 rounded-2xl bg-zen-matcha hover:bg-zen-moss text-white font-semibold text-sm inline-flex items-center justify-center gap-2 shadow-sm transition-colors cursor-pointer"
            >
              <CalendarPlus className="w-4 h-4" />
              <span>{copy.bookNowBtn}</span>
            </button>

            <button
              type="button"
              onClick={onOpenCard}
              className="px-4 py-3 rounded-2xl bg-zen-linen hover:bg-zen-sand/35 text-zen-charcoal border border-zen-sand/70 font-semibold text-xs sm:text-sm inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
            >
              <QrCode className="w-4 h-4 text-zen-moss" />
              <span>{copy.viewCardBtn}</span>
            </button>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-zen-sand/40 text-[11px]">
          {preferredOutlet && (
            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-zen-linen border border-zen-sand/60 text-zen-charcoal/80">
              <MapPin className="w-3 h-3 text-zen-matcha" />
              <span>
                {copy.preferredBranchLabel}: <strong>{preferredOutlet.name_outlet}</strong>
              </span>
            </span>
          )}

          {isWaVerified ? (
            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-700 font-medium">
              <CheckCircle2 className="w-3 h-3" />
              <span>{copy.waVerifiedPill}</span>
            </span>
          ) : (
            <button
              type="button"
              onClick={onVerifyWa}
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-amber-50 hover:bg-amber-100 border border-amber-200 text-amber-800 font-medium transition-colors cursor-pointer"
            >
              <ShieldAlert className="w-3 h-3" />
              <span>{copy.waVerifyPrompt}</span>
            </button>
          )}
        </div>
      </div>
    </section>
  );
};
