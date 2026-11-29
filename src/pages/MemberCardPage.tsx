import React, { useEffect, useState } from 'react';
import QRCode from 'qrcode';
import { Award, Calendar, Lock, MapPin, QrCode, Sparkles } from 'lucide-react';
import { useLanguage } from '../lib/i18n';
import { appCopy } from '../lib/appTranslations';
import type { Outlet, WebMember } from '../types';

interface MemberCardPageProps {
  memberProfile: WebMember | null;
  outlets: Outlet[];
  isAuthenticated: boolean;
  onOpenLogin: () => void;
}

export const MemberCardPage: React.FC<MemberCardPageProps> = ({
  memberProfile,
  outlets,
  isAuthenticated,
  onOpenLogin,
}) => {
  const { language } = useLanguage();
  const copy = appCopy[language].card;
  const gateCopy = appCopy[language].authGate;
  const [qrDataUrl, setQrDataUrl] = useState<string>('');

  const memberCode =
    memberProfile?.member_code ||
    (memberProfile?.id ? `ZM-${memberProfile.id.replace(/-/g, '').slice(0, 8).toUpperCase()}` : '');

  useEffect(() => {
    if (!memberCode) {
      setQrDataUrl('');
      return;
    }
    QRCode.toDataURL(memberCode, {
      width: 240,
      margin: 1,
      color: { dark: '#3C3C32', light: '#FFFFFF' },
    })
      .then(setQrDataUrl)
      .catch(() => setQrDataUrl(''));
  }, [memberCode]);

  if (!isAuthenticated || !memberProfile) {
    return (
      <div className="max-w-md mx-auto px-4 py-14 text-center">
        <div className="bg-white rounded-3xl p-8 border border-zen-sand/50 shadow-sm">
          <div className="w-14 h-14 rounded-2xl bg-zen-matcha/10 text-zen-moss flex items-center justify-center mx-auto mb-4">
            <Lock className="w-7 h-7" />
          </div>
          <h2 className="font-serif text-2xl font-semibold text-zen-charcoal mb-2">
            {gateCopy.title}
          </h2>
          <p className="text-sm text-zen-charcoal/70 mb-6">{gateCopy.desc}</p>
          <button
            type="button"
            onClick={onOpenLogin}
            className="w-full py-3 rounded-2xl bg-zen-matcha hover:bg-zen-moss text-white font-semibold text-sm transition-colors"
          >
            {gateCopy.loginNow}
          </button>
        </div>
      </div>
    );
  }

  const preferredOutletName =
    outlets.find((o) => o.kode_outlet === memberProfile.preferred_outlet)?.name_outlet ||
    copy.notSet;

  const memberSince = new Date(memberProfile.register_date || Date.now()).toLocaleDateString(
    language === 'en' ? 'en-US' : 'id-ID',
    { month: 'short', year: 'numeric' }
  );

  return (
    <div className="max-w-lg mx-auto px-4 py-6 space-y-5">
      <div>
        <h1 className="font-serif text-2xl font-semibold text-zen-charcoal">{copy.title}</h1>
        <p className="text-sm text-zen-charcoal/70">{copy.subtitle}</p>
      </div>

      {/* Luxury Digital Member Card */}
      <div className="rounded-3xl bg-gradient-to-br from-zen-charcoal via-[#49493E] to-zen-moss text-white p-6 shadow-lg relative overflow-hidden">
        <div className="flex items-start justify-between gap-3 mb-5">
          <div className="flex items-center gap-3">
            {memberProfile.avatar_url ? (
              <img
                src={memberProfile.avatar_url}
                alt={memberProfile.full_name}
                className="w-12 h-12 rounded-full object-cover border-2 border-zen-sand/70"
              />
            ) : (
              <div className="w-12 h-12 rounded-full bg-zen-matcha flex items-center justify-center font-serif text-lg font-bold">
                {memberProfile.full_name.charAt(0).toUpperCase()}
              </div>
            )}
            <div>
              <p className="font-serif text-lg font-semibold leading-tight">
                {memberProfile.full_name}
              </p>
              <p className="text-xs text-zen-sand/90">{memberProfile.email}</p>
            </div>
          </div>
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-white/15 border border-white/20 text-[11px] font-semibold tracking-wider">
            <Award className="w-3.5 h-3.5 text-zen-sand" />
            {memberProfile.tier_level || 'SILVER'}
          </span>
        </div>

        {/* QR Code Box */}
        <div className="bg-white rounded-2xl p-4 flex flex-col items-center justify-center text-zen-charcoal mb-5">
          {qrDataUrl ? (
            <img src={qrDataUrl} alt={memberCode} className="w-44 h-44 object-contain" />
          ) : (
            <div className="w-44 h-44 flex items-center justify-center text-zen-charcoal/40">
              <QrCode className="w-16 h-16" />
            </div>
          )}
          <span className="mt-2 font-mono text-sm font-bold tracking-widest text-zen-charcoal">
            {memberCode}
          </span>
          <p className="text-[11px] text-center text-zen-charcoal/65 mt-1 max-w-xs">
            {copy.scanInstruction}
          </p>
        </div>

        {/* Card Footer Stats */}
        <div className="grid grid-cols-3 gap-2 pt-2 border-t border-white/15 text-xs">
          <div>
            <p className="text-white/60 text-[10px] uppercase tracking-wider">{copy.pointsLabel}</p>
            <p className="font-semibold text-sm">{memberProfile.loyalty_points ?? 0} pts</p>
          </div>
          <div>
            <p className="text-white/60 text-[10px] uppercase tracking-wider">{copy.memberSince}</p>
            <p className="font-semibold text-sm flex items-center gap-1">
              <Calendar className="w-3 h-3 text-zen-sand" />
              {memberSince}
            </p>
          </div>
          <div>
            <p className="text-white/60 text-[10px] uppercase tracking-wider">{copy.preferredBranch}</p>
            <p className="font-semibold text-sm truncate flex items-center gap-1">
              <MapPin className="w-3 h-3 text-zen-sand shrink-0" />
              <span className="truncate">{preferredOutletName}</span>
            </p>
          </div>
        </div>
      </div>

      {/* Upcoming Phases Notice */}
      <div className="bg-white rounded-2xl p-4 border border-zen-sand/50 flex items-start gap-3">
        <div className="w-9 h-9 rounded-xl bg-zen-matcha/10 text-zen-moss flex items-center justify-center shrink-0">
          <Sparkles className="w-5 h-5" />
        </div>
        <div>
          <h3 className="text-sm font-semibold text-zen-charcoal">{copy.bookingSoonTitle}</h3>
          <p className="text-xs text-zen-charcoal/70 mt-0.5 leading-relaxed">
            {copy.bookingSoonDesc}
          </p>
        </div>
      </div>
    </div>
  );
};
