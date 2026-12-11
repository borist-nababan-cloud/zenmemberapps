import React, { useEffect, useState } from 'react';
import {
  Bell,
  BellRing,
  Check,
  CheckCircle2,
  ChevronRight,
  Clock,
  FileText,
  Globe,
  HeartHandshake,
  Loader2,
  Lock,
  LogIn,
  LogOut,
  MessageCircle,
  MessageSquareHeart,
  RefreshCw,
  Scale,
  ShieldAlert,
  ShieldCheck,
  Trash2,
  UserCheck,
  X,
} from 'lucide-react';
import { toast } from 'sonner';
import { useLanguage } from '../lib/i18n';
import { appCopy } from '../lib/appTranslations';
import { isNativePlatform } from '../lib/nativeBridge';
import {
  checkMemberPhoneWaAvailable,
  getMyLatestWaChangeRequest,
  sendWaOtp,
  submitWaChangeRequest,
  updateMemberWellnessAndProfile,
  verifyWaOtp,
} from '../lib/supabaseClient';
import { MemberAvatar } from '../components/MemberAvatar';
import { WellnessProfilePage } from './WellnessProfilePage';
import type { Outlet, WaChangeRequest, WebMember } from '../types';
import type { LegalPageType } from './LegalPages';

interface AccountPageProps {
  memberProfile: WebMember | null;
  outlets: Outlet[];
  isAuthenticated: boolean;
  initialSubTab?: 'profile' | 'wellness';
  subTabRequestKey?: number;
  onOpenLogin: () => void;
  onLogout: () => void;
  onOpenLegal: (page: LegalPageType) => void;
  onOpenMyReviews: () => void;
  onProfileUpdated: (updated: WebMember) => void;
}

export const AccountPage: React.FC<AccountPageProps> = ({
  memberProfile,
  outlets,
  isAuthenticated,
  initialSubTab = 'profile',
  subTabRequestKey = 0,
  onOpenLogin,
  onLogout,
  onOpenLegal,
  onOpenMyReviews,
  onProfileUpdated,
}) => {
  const { language, setLanguage } = useLanguage();
  const copy = appCopy[language].account;
  const wellnessCopy = appCopy[language].wellness;
  const isStaging = import.meta.env.VITE_APP_MODE !== 'PROD';
  const native = isNativePlatform();
  const hasFcmToken = Boolean(memberProfile?.fcm_token);

  const [subTab, setSubTab] = useState<'profile' | 'wellness'>(initialSubTab);

  useEffect(() => {
    setSubTab(initialSubTab);
  }, [initialSubTab, subTabRequestKey]);

  const [fullName, setFullName] = useState('');
  const [phoneWa, setPhoneWa] = useState('');
  const [birthDate, setBirthDate] = useState('');
  const [gender, setGender] = useState<'male' | 'female' | ''>('');
  const [city, setCity] = useState('');
  const [preferredOutlet, setPreferredOutlet] = useState('');
  const [isSavingProfile, setIsSavingProfile] = useState(false);

  // WhatsApp OTP verification state
  const [otpStepOpen, setOtpStepOpen] = useState(false);
  const [otpCode, setOtpCode] = useState('');
  // Nomor yang dipakai saat OTP dikirim; dipertahankan agar tidak ter-reset oleh refresh memberProfile.
  const [otpPhone, setOtpPhone] = useState('');
  const [isSendingOtp, setIsSendingOtp] = useState(false);
  const [isVerifyingOtp, setIsVerifyingOtp] = useState(false);
  const [resendCooldown, setResendCooldown] = useState(0);

  // Request Change WA Number modal state
  const [latestChangeReq, setLatestChangeReq] = useState<WaChangeRequest | null>(null);
  const [changeModalOpen, setChangeModalOpen] = useState(false);
  const [newWaInput, setNewWaInput] = useState('');
  const [changeReasonInput, setChangeReasonInput] = useState('');
  const [isSubmittingChange, setIsSubmittingChange] = useState(false);

  const isWaVerified = Boolean(memberProfile?.phone_otentication);

  useEffect(() => {
    if (!memberProfile) return;
    setFullName(memberProfile.full_name || '');
    setPhoneWa((prev) => memberProfile.phone_wa || prev);
    setBirthDate(memberProfile.birth_date || '');
    setGender(memberProfile.gender || '');
    setCity(memberProfile.city || '');
    setPreferredOutlet(memberProfile.preferred_outlet || '');

    if (memberProfile.phone_otentication) {
      getMyLatestWaChangeRequest(memberProfile.id).then(setLatestChangeReq);
    }
  }, [memberProfile]);

  useEffect(() => {
    if (resendCooldown <= 0) return;
    const timer = setTimeout(() => setResendCooldown((prev) => prev - 1), 1000);
    return () => clearTimeout(timer);
  }, [resendCooldown]);

  const handleSendOtp = async () => {
    const cleanPhone = phoneWa.trim();
    if (!cleanPhone) {
      toast.error(wellnessCopy.phonePlaceholder);
      return;
    }
    setIsSendingOtp(true);
    try {
      const res = await sendWaOtp(cleanPhone);
      setPhoneWa(res.phone_wa);
      setOtpPhone(res.phone_wa);
      setOtpStepOpen(true);
      setResendCooldown(60);
      toast.success(wellnessCopy.waOtpSent);
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : wellnessCopy.saveError);
    } finally {
      setIsSendingOtp(false);
    }
  };

  const handleVerifyOtp = async () => {
    if (otpCode.replace(/\D/g, '').length !== 6) {
      toast.error(wellnessCopy.waOtpPlaceholder);
      return;
    }
    const phoneForVerify = (otpPhone || phoneWa).trim();
    if (!phoneForVerify) {
      toast.error(wellnessCopy.phonePlaceholder);
      return;
    }
    setIsVerifyingOtp(true);
    try {
      const updated = await verifyWaOtp(phoneForVerify, otpCode.trim());
      onProfileUpdated(updated);
      setOtpStepOpen(false);
      setOtpCode('');
      toast.success(wellnessCopy.waVerifySuccess);
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : wellnessCopy.saveError);
    } finally {
      setIsVerifyingOtp(false);
    }
  };

  const handleSubmitWaChangeRequest = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!memberProfile || !newWaInput.trim() || !changeReasonInput.trim()) return;
    setIsSubmittingChange(true);
    try {
      const cleanNew = newWaInput.trim();
      const available = await checkMemberPhoneWaAvailable(memberProfile.id, cleanNew);
      if (!available) {
        toast.error(wellnessCopy.phoneInUse);
        setIsSubmittingChange(false);
        return;
      }
      const req = await submitWaChangeRequest({
        memberId: memberProfile.id,
        authUserId: memberProfile.auth_user_id,
        oldPhoneWa: memberProfile.phone_wa || phoneWa,
        newPhoneWa: cleanNew,
        reason: changeReasonInput,
      });
      setLatestChangeReq(req);
      setChangeModalOpen(false);
      setNewWaInput('');
      setChangeReasonInput('');
      toast.success(wellnessCopy.waChangeSuccess);
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : wellnessCopy.saveError);
    } finally {
      setIsSubmittingChange(false);
    }
  };

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!memberProfile) return;
    setIsSavingProfile(true);
    try {
      const cleanPhone = phoneWa.trim();
      if (!isWaVerified && cleanPhone && cleanPhone !== (memberProfile.phone_wa || '').trim()) {
        const available = await checkMemberPhoneWaAvailable(memberProfile.id, cleanPhone);
        if (!available) {
          toast.error(wellnessCopy.phoneInUse);
          setIsSavingProfile(false);
          return;
        }
      }

      const updated = await updateMemberWellnessAndProfile(memberProfile.auth_user_id, {
        full_name: fullName.trim() || memberProfile.full_name,
        ...(isWaVerified ? {} : { phone_wa: cleanPhone || null }),
        birth_date: birthDate || null,
        gender: gender || null,
        city: city.trim() || null,
        preferred_outlet: preferredOutlet || null,
      });

      onProfileUpdated(updated);
      toast.success(copy.saveProfileSuccess);
    } catch (err: unknown) {
      console.warn('Save personal profile error:', err);
      toast.error(wellnessCopy.saveError);
    } finally {
      setIsSavingProfile(false);
    }
  };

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

      {isAuthenticated && memberProfile && (
        <>
          {/* Profile | Wellness Sub-tabs */}
          <div className="grid grid-cols-2 bg-white p-1 rounded-2xl border border-zen-sand/50 shadow-sm">
            <button
              type="button"
              onClick={() => setSubTab('profile')}
              className={`py-2.5 px-3 rounded-xl text-xs font-semibold transition-colors inline-flex items-center justify-center gap-1.5 ${
                subTab === 'profile' ? 'bg-zen-matcha text-white' : 'text-zen-charcoal/70'
              }`}
            >
              <UserCheck className="w-3.5 h-3.5" />
              <span>{copy.profileTab}</span>
            </button>
            <button
              type="button"
              onClick={() => setSubTab('wellness')}
              className={`py-2.5 px-3 rounded-xl text-xs font-semibold transition-colors inline-flex items-center justify-center gap-1.5 ${
                subTab === 'wellness' ? 'bg-zen-matcha text-white' : 'text-zen-charcoal/70'
              }`}
            >
              <HeartHandshake className="w-3.5 h-3.5" />
              <span>{copy.wellnessTab}</span>
            </button>
          </div>

          {subTab === 'wellness' ? (
            <WellnessProfilePage
              memberProfile={memberProfile}
              isAuthenticated={isAuthenticated}
              onOpenLogin={onOpenLogin}
              onProfileUpdated={onProfileUpdated}
              embedded
            />
          ) : (
            <>
              {/* Future Member ID & Digital Receipt Announcement */}
              <div className="rounded-2xl bg-zen-matcha/10 border border-zen-matcha/30 p-4 flex items-start gap-3">
                <div className="w-8 h-8 rounded-xl bg-zen-matcha text-white flex items-center justify-center shrink-0 mt-0.5">
                  <BellRing className="w-4 h-4" />
                </div>
                <div>
                  <p className="text-xs font-semibold text-zen-moss">{wellnessCopy.waFutureNotifTitle}</p>
                  <p className="text-xs text-zen-charcoal/80 mt-0.5 leading-relaxed">
                    {wellnessCopy.waFutureNotifDesc}
                  </p>
                </div>
              </div>

              {/* Personal Information Card + Save Profile Button */}
          <form onSubmit={handleSaveProfile} className="space-y-4">
            <section className="bg-white rounded-3xl p-5 border border-zen-sand/50 shadow-sm space-y-4">
              <div className="flex items-center gap-2 text-zen-moss font-semibold text-sm">
                <UserCheck className="w-4 h-4" />
                <span>{wellnessCopy.personalInfo}</span>
              </div>

              <div>
                <label className="block text-xs font-medium text-zen-charcoal/80 mb-1">
                  {wellnessCopy.fullName}
                </label>
                <input
                  type="text"
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-zen-sand/70 bg-zen-linen/40 text-sm focus:outline-none focus:border-zen-matcha"
                />
              </div>

              {/* WhatsApp Verification & Lock Section */}
              <div className="rounded-2xl border border-zen-sand/60 bg-zen-linen/30 p-3.5 space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <label className="text-xs font-medium text-zen-charcoal/85">{wellnessCopy.phoneWa}</label>
                  {isWaVerified ? (
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 text-[11px] font-semibold">
                      <CheckCircle2 className="w-3 h-3" />
                      {wellnessCopy.waVerifiedBadge}
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-amber-50 text-amber-700 border border-amber-200 text-[11px] font-semibold">
                      <ShieldAlert className="w-3 h-3" />
                      {wellnessCopy.waUnverifiedBadge}
                    </span>
                  )}
                </div>

                <div className="flex flex-col sm:flex-row gap-2">
                  <div className="relative flex-1">
                    <input
                      type="tel"
                      disabled={isWaVerified}
                      value={phoneWa}
                      onChange={(e) => {
                        setPhoneWa(e.target.value);
                        // Nomor berubah di tengah alur OTP -> batalkan langkah OTP agar wajib kirim ulang
                        if (otpStepOpen) {
                          setOtpStepOpen(false);
                          setOtpCode('');
                          setOtpPhone('');
                        }
                      }}
                      placeholder={wellnessCopy.phonePlaceholder}
                      className={`w-full px-3.5 py-2.5 rounded-xl border text-sm focus:outline-none ${
                        isWaVerified
                          ? 'bg-stone-100 border-stone-200 text-zen-charcoal/70 cursor-not-allowed pr-9'
                          : 'bg-white border-zen-sand/70 focus:border-zen-matcha'
                      }`}
                    />
                    {isWaVerified && (
                      <Lock className="w-4 h-4 text-zen-charcoal/45 absolute right-3 top-1/2 -translate-y-1/2" />
                    )}
                  </div>

                  {!isWaVerified && (
                    <button
                      type="button"
                      onClick={handleSendOtp}
                      disabled={isSendingOtp || resendCooldown > 0}
                      className="px-4 py-2.5 rounded-xl bg-zen-matcha hover:bg-zen-moss text-white text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors disabled:opacity-60 shrink-0"
                    >
                      {isSendingOtp ? (
                        <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      ) : (
                        <MessageCircle className="w-3.5 h-3.5" />
                      )}
                      <span>
                        {isSendingOtp
                          ? wellnessCopy.waSendingOtp
                          : resendCooldown > 0
                            ? `${wellnessCopy.waResendIn} ${resendCooldown}s`
                            : otpStepOpen
                              ? wellnessCopy.waResendBtn
                              : wellnessCopy.waVerifyBtn}
                      </span>
                    </button>
                  )}
                </div>

                {/* OTP Input Box */}
                {!isWaVerified && otpStepOpen && (
                  <div className="pt-2 border-t border-zen-sand/50 flex flex-col sm:flex-row gap-2">
                    <input
                      type="text"
                      inputMode="numeric"
                      maxLength={6}
                      value={otpCode}
                      onChange={(e) => setOtpCode(e.target.value.replace(/\D/g, ''))}
                      placeholder={wellnessCopy.waOtpPlaceholder}
                      className="flex-1 px-3.5 py-2.5 rounded-xl border border-zen-matcha/60 bg-white text-sm font-mono tracking-widest text-center focus:outline-none focus:border-zen-moss"
                    />
                    <button
                      type="button"
                      onClick={handleVerifyOtp}
                      disabled={isVerifyingOtp || otpCode.length !== 6 || !(otpPhone || phoneWa).trim()}
                      className="px-4 py-2.5 rounded-xl bg-zen-charcoal hover:bg-zen-moss text-white text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors disabled:opacity-50 shrink-0"
                    >
                      {isVerifyingOtp ? (
                        <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      ) : (
                        <Check className="w-3.5 h-3.5" />
                      )}
                      <span>{isVerifyingOtp ? wellnessCopy.waVerifying : wellnessCopy.waVerifyOtpBtn}</span>
                    </button>
                  </div>
                )}
                {!isWaVerified && otpStepOpen && (
                  <p className="text-[11px] text-zen-charcoal/65">{wellnessCopy.waVerifyNoSaveHint}</p>
                )}

                {/* Verified Lock Hint & Request Change WA Number */}
                {isWaVerified && (
                  <div className="space-y-2 pt-1">
                    <p className="text-[11px] text-zen-charcoal/65">{wellnessCopy.waLockedHint}</p>

                    {latestChangeReq?.status === 'PENDING' ? (
                      <div className="flex items-center gap-2 px-3 py-2 rounded-xl bg-amber-50 border border-amber-200 text-amber-800 text-xs">
                        <Clock className="w-4 h-4 shrink-0" />
                        <span>
                          {wellnessCopy.waPendingBanner.replace('{phone}', latestChangeReq.new_phone_wa)}
                        </span>
                      </div>
                    ) : (
                      <button
                        type="button"
                        onClick={() => setChangeModalOpen(true)}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white border border-zen-sand/80 hover:border-zen-matcha text-zen-charcoal text-xs font-semibold transition-colors"
                      >
                        <RefreshCw className="w-3.5 h-3.5 text-zen-matcha" />
                        <span>{wellnessCopy.waRequestChangeBtn}</span>
                      </button>
                    )}
                  </div>
                )}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-zen-charcoal/80 mb-1">
                    {wellnessCopy.birthDate}
                  </label>
                  <input
                    type="date"
                    value={birthDate}
                    onChange={(e) => setBirthDate(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-zen-sand/70 bg-zen-linen/40 text-sm focus:outline-none focus:border-zen-matcha"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-zen-charcoal/80 mb-1">
                    {wellnessCopy.gender}
                  </label>
                  <select
                    value={gender}
                    onChange={(e) => setGender(e.target.value as 'male' | 'female' | '')}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-zen-sand/70 bg-zen-linen/40 text-sm focus:outline-none focus:border-zen-matcha"
                  >
                    <option value="">{wellnessCopy.genderNone}</option>
                    <option value="female">{wellnessCopy.genderFemale}</option>
                    <option value="male">{wellnessCopy.genderMale}</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-zen-charcoal/80 mb-1">
                    {wellnessCopy.city}
                  </label>
                  <input
                    type="text"
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-zen-sand/70 bg-zen-linen/40 text-sm focus:outline-none focus:border-zen-matcha"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-zen-charcoal/80 mb-1">
                    {wellnessCopy.preferredOutlet}
                  </label>
                  <select
                    value={preferredOutlet}
                    onChange={(e) => setPreferredOutlet(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-zen-sand/70 bg-zen-linen/40 text-sm focus:outline-none focus:border-zen-matcha"
                  >
                    <option value="">{wellnessCopy.selectOutlet}</option>
                    {outlets.map((outlet) => (
                      <option key={outlet.kode_outlet} value={outlet.kode_outlet}>
                        {outlet.name_outlet} {outlet.city ? `(${outlet.city})` : ''}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <button
                type="submit"
                disabled={isSavingProfile}
                className="w-full py-3.5 rounded-2xl bg-zen-matcha hover:bg-zen-moss text-white font-semibold text-sm flex items-center justify-center gap-2 transition-colors shadow-sm disabled:opacity-60"
              >
                {isSavingProfile ? <Loader2 className="w-4 h-4 animate-spin" /> : <Check className="w-4 h-4" />}
                <span>{isSavingProfile ? wellnessCopy.saving : copy.saveProfileBtn}</span>
              </button>
            </section>
          </form>
            </>
          )}
        </>
      )}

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

      {/* My Public Reviews (Opsi 1) */}
      {isAuthenticated && memberProfile && (
        <button
          type="button"
          onClick={onOpenMyReviews}
          className="w-full bg-white rounded-3xl px-5 py-4 border border-zen-sand/50 shadow-sm flex items-center justify-between gap-3 text-left hover:border-zen-matcha transition-colors"
        >
          <div className="flex items-start gap-3 min-w-0">
            <div className="w-9 h-9 rounded-xl bg-zen-matcha/10 text-zen-moss flex items-center justify-center shrink-0">
              <MessageSquareHeart className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <p className="text-sm font-semibold text-zen-charcoal">{copy.myPublicReviewsLabel}</p>
              <p className="text-xs text-zen-charcoal/65">{copy.myPublicReviewsDesc}</p>
            </div>
          </div>
          <ChevronRight className="w-4 h-4 text-zen-charcoal/40 shrink-0" />
        </button>
      )}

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
          onClick={() => onOpenLegal('terms')}
          className="w-full px-5 py-4 flex items-center justify-between gap-3 text-left hover:bg-zen-linen/50 transition-colors"
        >
          <div className="flex items-center gap-3">
            <Scale className="w-4 h-4 text-zen-moss shrink-0" />
            <span className="text-sm font-medium text-zen-charcoal">{copy.termsLabel}</span>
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

      {/* Request Change WA Number Modal */}
      {isAuthenticated && memberProfile && changeModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 border border-zen-sand/60 shadow-xl space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-serif text-lg font-semibold text-zen-charcoal">
                {wellnessCopy.waChangeModalTitle}
              </h3>
              <button
                type="button"
                onClick={() => setChangeModalOpen(false)}
                className="p-1.5 rounded-full hover:bg-zen-linen text-zen-charcoal/60"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSubmitWaChangeRequest} className="space-y-4">
              <div>
                <label className="block text-xs font-medium text-zen-charcoal/80 mb-1">
                  {wellnessCopy.waChangeNewLabel}
                </label>
                <input
                  type="tel"
                  required
                  value={newWaInput}
                  onChange={(e) => setNewWaInput(e.target.value)}
                  placeholder={wellnessCopy.phonePlaceholder}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-zen-sand/70 bg-zen-linen/40 text-sm focus:outline-none focus:border-zen-matcha"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-zen-charcoal/80 mb-1">
                  {wellnessCopy.waChangeReasonLabel}
                </label>
                <textarea
                  rows={3}
                  required
                  value={changeReasonInput}
                  onChange={(e) => setChangeReasonInput(e.target.value)}
                  placeholder={wellnessCopy.waChangeReasonPlaceholder}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-zen-sand/70 bg-zen-linen/40 text-sm focus:outline-none focus:border-zen-matcha"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setChangeModalOpen(false)}
                  className="px-4 py-2.5 rounded-xl border border-zen-sand/70 text-xs font-semibold text-zen-charcoal"
                >
                  {wellnessCopy.waChangeCancel}
                </button>
                <button
                  type="submit"
                  disabled={isSubmittingChange}
                  className="px-4 py-2.5 rounded-xl bg-zen-matcha hover:bg-zen-moss text-white text-xs font-semibold flex items-center gap-1.5 disabled:opacity-60"
                >
                  {isSubmittingChange && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                  <span>{wellnessCopy.waChangeSubmitBtn}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
