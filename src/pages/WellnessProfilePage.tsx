import React, { useEffect, useState } from 'react';
import {
  BellRing,
  Check,
  CheckCircle2,
  Clock,
  HeartHandshake,
  Loader2,
  Lock,
  Mail,
  MessageCircle,
  Newspaper,
  RefreshCw,
  ShieldAlert,
  UserCheck,
  X,
} from 'lucide-react';
import { toast } from 'sonner';
import { useLanguage } from '../lib/i18n';
import { appCopy } from '../lib/appTranslations';
import {
  checkMemberPhoneWaAvailable,
  getMyLatestWaChangeRequest,
  sendWaOtp,
  submitWaChangeRequest,
  updateMemberCommunicationPrefs,
  updateMemberWellnessAndProfile,
  verifyWaOtp,
} from '../lib/supabaseClient';
import type { Outlet, WaChangeRequest, WebMember, WellnessNotes } from '../types';

interface WellnessProfilePageProps {
  memberProfile: WebMember | null;
  outlets: Outlet[];
  isAuthenticated: boolean;
  onOpenLogin: () => void;
  onProfileUpdated: (updated: WebMember) => void;
}

export const WellnessProfilePage: React.FC<WellnessProfilePageProps> = ({
  memberProfile,
  outlets,
  isAuthenticated,
  onOpenLogin,
  onProfileUpdated,
}) => {
  const { language } = useLanguage();
  const copy = appCopy[language].wellness;
  const gateCopy = appCopy[language].authGate;

  const [fullName, setFullName] = useState('');
  const [phoneWa, setPhoneWa] = useState('');
  const [birthDate, setBirthDate] = useState('');
  const [gender, setGender] = useState<'male' | 'female' | ''>('');
  const [city, setCity] = useState('');
  const [preferredOutlet, setPreferredOutlet] = useState('');
  const [pressureLevel, setPressureLevel] = useState<'soft' | 'medium' | 'hard'>('medium');
  const [therapistGender, setTherapistGender] = useState<'any' | 'male' | 'female'>('any');
  const [allergies, setAllergies] = useState('');
  const [medicalConditions, setMedicalConditions] = useState('');
  const [isSaving, setIsSaving] = useState(false);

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

  // Communication & receipt delivery preferences (auto-saved on slide toggle)
  const [sendBillWa, setSendBillWa] = useState(true);
  const [sendBillEmail, setSendBillEmail] = useState(true);
  const [subscribeNewsletter, setSubscribeNewsletter] = useState(true);
  const [savingPrefKey, setSavingPrefKey] = useState<
    'send_bill_wa' | 'send_bill_email' | 'subscribe_newsletter' | null
  >(null);

  const isWaVerified = Boolean(memberProfile?.phone_otentication);

  useEffect(() => {
    if (!memberProfile) return;
    setFullName(memberProfile.full_name || '');
    setPhoneWa((prev) => memberProfile.phone_wa || prev);
    setBirthDate(memberProfile.birth_date || '');
    setGender(memberProfile.gender || '');
    setCity(memberProfile.city || '');
    setPreferredOutlet(memberProfile.preferred_outlet || '');
    const notes: WellnessNotes = memberProfile.wellness_notes || {};
    setPressureLevel(notes.pressure_level || 'medium');
    setTherapistGender(notes.preferred_therapist_gender || 'any');
    setAllergies(notes.allergies || '');
    setMedicalConditions(notes.medical_conditions || '');
    setSendBillWa(memberProfile.send_bill_wa ?? true);
    setSendBillEmail(memberProfile.send_bill_email ?? true);
    setSubscribeNewsletter(memberProfile.subscribe_newsletter ?? true);

    if (memberProfile.phone_otentication) {
      getMyLatestWaChangeRequest(memberProfile.id).then(setLatestChangeReq);
    }
  }, [memberProfile]);

  useEffect(() => {
    if (resendCooldown <= 0) return;
    const timer = setTimeout(() => setResendCooldown((prev) => prev - 1), 1000);
    return () => clearTimeout(timer);
  }, [resendCooldown]);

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

  const handleSendOtp = async () => {
    const cleanPhone = phoneWa.trim();
    if (!cleanPhone) {
      toast.error(copy.phonePlaceholder);
      return;
    }
    setIsSendingOtp(true);
    try {
      const res = await sendWaOtp(cleanPhone);
      setPhoneWa(res.phone_wa);
      setOtpPhone(res.phone_wa);
      setOtpStepOpen(true);
      setResendCooldown(60);
      toast.success(copy.waOtpSent);
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : copy.saveError);
    } finally {
      setIsSendingOtp(false);
    }
  };

  const handleVerifyOtp = async () => {
    if (otpCode.replace(/\D/g, '').length !== 6) {
      toast.error(copy.waOtpPlaceholder);
      return;
    }
    const phoneForVerify = (otpPhone || phoneWa).trim();
    if (!phoneForVerify) {
      toast.error(copy.phonePlaceholder);
      return;
    }
    setIsVerifyingOtp(true);
    try {
      const updated = await verifyWaOtp(phoneForVerify, otpCode.trim());
      onProfileUpdated(updated);
      setOtpStepOpen(false);
      setOtpCode('');
      toast.success(copy.waVerifySuccess);
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : copy.saveError);
    } finally {
      setIsVerifyingOtp(false);
    }
  };

  const handleSubmitWaChangeRequest = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newWaInput.trim() || !changeReasonInput.trim()) return;
    setIsSubmittingChange(true);
    try {
      const cleanNew = newWaInput.trim();
      const available = await checkMemberPhoneWaAvailable(memberProfile.id, cleanNew);
      if (!available) {
        toast.error(copy.phoneInUse);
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
      toast.success(copy.waChangeSuccess);
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : copy.saveError);
    } finally {
      setIsSubmittingChange(false);
    }
  };

  const handleToggleCommPref = async (
    key: 'send_bill_wa' | 'send_bill_email' | 'subscribe_newsletter',
    nextValue: boolean
  ) => {
    if (key === 'send_bill_wa' && !isWaVerified) {
      toast.info(copy.sendBillWaVerifyToast);
      return;
    }
    if (savingPrefKey !== null) return;

    const prevValue =
      key === 'send_bill_wa'
        ? sendBillWa
        : key === 'send_bill_email'
          ? sendBillEmail
          : subscribeNewsletter;

    if (key === 'send_bill_wa') setSendBillWa(nextValue);
    else if (key === 'send_bill_email') setSendBillEmail(nextValue);
    else setSubscribeNewsletter(nextValue);

    setSavingPrefKey(key);
    try {
      const updated = await updateMemberCommunicationPrefs(memberProfile.auth_user_id, {
        [key]: nextValue,
      });
      onProfileUpdated(updated);
      toast.success(copy.commPrefSaved);
    } catch {
      if (key === 'send_bill_wa') setSendBillWa(prevValue);
      else if (key === 'send_bill_email') setSendBillEmail(prevValue);
      else setSubscribeNewsletter(prevValue);
      toast.error(copy.commPrefError);
    } finally {
      setSavingPrefKey(null);
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);
    try {
      const cleanPhone = phoneWa.trim();
      if (!isWaVerified && cleanPhone && cleanPhone !== (memberProfile.phone_wa || '').trim()) {
        const available = await checkMemberPhoneWaAvailable(memberProfile.id, cleanPhone);
        if (!available) {
          toast.error(copy.phoneInUse);
          setIsSaving(false);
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
        wellness_notes: {
          pressure_level: pressureLevel,
          preferred_therapist_gender: therapistGender,
          allergies: allergies.trim(),
          medical_conditions: medicalConditions.trim(),
        },
      });

      onProfileUpdated(updated);
      toast.success(copy.saveSuccess);
    } catch (err: unknown) {
      console.warn('Save wellness error:', err);
      toast.error(copy.saveError);
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="max-w-lg mx-auto px-4 py-6">
      <div className="mb-5">
        <h1 className="font-serif text-2xl font-semibold text-zen-charcoal">{copy.title}</h1>
        <p className="text-sm text-zen-charcoal/70">{copy.subtitle}</p>
      </div>

      {/* Future Member ID & Digital Receipt Announcement */}
      <div className="mb-5 rounded-2xl bg-zen-matcha/10 border border-zen-matcha/30 p-4 flex items-start gap-3">
        <div className="w-8 h-8 rounded-xl bg-zen-matcha text-white flex items-center justify-center shrink-0 mt-0.5">
          <BellRing className="w-4 h-4" />
        </div>
        <div>
          <p className="text-xs font-semibold text-zen-moss">{copy.waFutureNotifTitle}</p>
          <p className="text-xs text-zen-charcoal/80 mt-0.5 leading-relaxed">
            {copy.waFutureNotifDesc}
          </p>
        </div>
      </div>

      <form onSubmit={handleSave} className="space-y-5">
        {/* Personal Info */}
        <section className="bg-white rounded-3xl p-5 border border-zen-sand/50 shadow-sm space-y-4">
          <div className="flex items-center gap-2 text-zen-moss font-semibold text-sm">
            <UserCheck className="w-4 h-4" />
            <span>{copy.personalInfo}</span>
          </div>

          <div>
            <label className="block text-xs font-medium text-zen-charcoal/80 mb-1">
              {copy.fullName}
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
              <label className="text-xs font-medium text-zen-charcoal/85">{copy.phoneWa}</label>
              {isWaVerified ? (
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 text-[11px] font-semibold">
                  <CheckCircle2 className="w-3 h-3" />
                  {copy.waVerifiedBadge}
                </span>
              ) : (
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-amber-50 text-amber-700 border border-amber-200 text-[11px] font-semibold">
                  <ShieldAlert className="w-3 h-3" />
                  {copy.waUnverifiedBadge}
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
                  placeholder={copy.phonePlaceholder}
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
                      ? copy.waSendingOtp
                      : resendCooldown > 0
                        ? `${copy.waResendIn} ${resendCooldown}s`
                        : otpStepOpen
                          ? copy.waResendBtn
                          : copy.waVerifyBtn}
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
                  placeholder={copy.waOtpPlaceholder}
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
                  <span>{isVerifyingOtp ? copy.waVerifying : copy.waVerifyOtpBtn}</span>
                </button>
              </div>
            )}
            {!isWaVerified && otpStepOpen && (
              <p className="text-[11px] text-zen-charcoal/65">{copy.waVerifyNoSaveHint}</p>
            )}

            {/* Verified Lock Hint & Request Change WA Number */}
            {isWaVerified && (
              <div className="space-y-2 pt-1">
                <p className="text-[11px] text-zen-charcoal/65">{copy.waLockedHint}</p>

                {latestChangeReq?.status === 'PENDING' ? (
                  <div className="flex items-center gap-2 px-3 py-2 rounded-xl bg-amber-50 border border-amber-200 text-amber-800 text-xs">
                    <Clock className="w-4 h-4 shrink-0" />
                    <span>
                      {copy.waPendingBanner.replace('{phone}', latestChangeReq.new_phone_wa)}
                    </span>
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => setChangeModalOpen(true)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white border border-zen-sand/80 hover:border-zen-matcha text-zen-charcoal text-xs font-semibold transition-colors"
                  >
                    <RefreshCw className="w-3.5 h-3.5 text-zen-matcha" />
                    <span>{copy.waRequestChangeBtn}</span>
                  </button>
                )}
              </div>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-zen-charcoal/80 mb-1">
                {copy.birthDate}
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
                {copy.gender}
              </label>
              <select
                value={gender}
                onChange={(e) => setGender(e.target.value as 'male' | 'female' | '')}
                className="w-full px-3.5 py-2.5 rounded-xl border border-zen-sand/70 bg-zen-linen/40 text-sm focus:outline-none focus:border-zen-matcha"
              >
                <option value="">{copy.genderNone}</option>
                <option value="female">{copy.genderFemale}</option>
                <option value="male">{copy.genderMale}</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-zen-charcoal/80 mb-1">
                {copy.city}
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
                {copy.preferredOutlet}
              </label>
              <select
                value={preferredOutlet}
                onChange={(e) => setPreferredOutlet(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-zen-sand/70 bg-zen-linen/40 text-sm focus:outline-none focus:border-zen-matcha"
              >
                <option value="">{copy.selectOutlet}</option>
                {outlets.map((outlet) => (
                  <option key={outlet.kode_outlet} value={outlet.kode_outlet}>
                    {outlet.name_outlet} {outlet.city ? `(${outlet.city})` : ''}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </section>

        {/* Wellness Preferences */}
        <section className="bg-white rounded-3xl p-5 border border-zen-sand/50 shadow-sm space-y-4">
          <div className="flex items-center gap-2 text-zen-moss font-semibold text-sm">
            <HeartHandshake className="w-4 h-4" />
            <span>{copy.preferencesTitle}</span>
          </div>

          <div>
            <label className="block text-xs font-medium text-zen-charcoal/80 mb-2">
              {copy.pressureLevel}
            </label>
            <div className="grid grid-cols-3 gap-2">
              {(
                [
                  { id: 'soft', label: copy.pressureSoft },
                  { id: 'medium', label: copy.pressureMedium },
                  { id: 'hard', label: copy.pressureHard },
                ] as const
              ).map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setPressureLevel(opt.id)}
                  className={`py-2.5 rounded-xl text-xs font-semibold border transition-colors ${
                    pressureLevel === opt.id
                      ? 'bg-zen-matcha text-white border-zen-matcha'
                      : 'bg-zen-linen/50 text-zen-charcoal border-zen-sand/60'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-zen-charcoal/80 mb-2">
              {copy.therapistGender}
            </label>
            <div className="grid grid-cols-3 gap-2">
              {(
                [
                  { id: 'any', label: copy.therapistAny },
                  { id: 'female', label: copy.therapistFemale },
                  { id: 'male', label: copy.therapistMale },
                ] as const
              ).map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setTherapistGender(opt.id)}
                  className={`py-2.5 rounded-xl text-xs font-semibold border transition-colors ${
                    therapistGender === opt.id
                      ? 'bg-zen-matcha text-white border-zen-matcha'
                      : 'bg-zen-linen/50 text-zen-charcoal border-zen-sand/60'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-zen-charcoal/80 mb-1">
              {copy.allergies}
            </label>
            <textarea
              rows={2}
              value={allergies}
              onChange={(e) => setAllergies(e.target.value)}
              placeholder={copy.allergiesPlaceholder}
              className="w-full px-3.5 py-2.5 rounded-xl border border-zen-sand/70 bg-zen-linen/40 text-sm focus:outline-none focus:border-zen-matcha"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-zen-charcoal/80 mb-1">
              {copy.medicalConditions}
            </label>
            <textarea
              rows={2}
              value={medicalConditions}
              onChange={(e) => setMedicalConditions(e.target.value)}
              placeholder={copy.medicalPlaceholder}
              className="w-full px-3.5 py-2.5 rounded-xl border border-zen-sand/70 bg-zen-linen/40 text-sm focus:outline-none focus:border-zen-matcha"
            />
          </div>
        </section>

        <button
          type="submit"
          disabled={isSaving}
          className="w-full py-3.5 rounded-2xl bg-zen-matcha hover:bg-zen-moss text-white font-semibold text-sm flex items-center justify-center gap-2 transition-colors shadow-sm disabled:opacity-60"
        >
          {isSaving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Check className="w-4 h-4" />}
          <span>{isSaving ? copy.saving : copy.saveBtn}</span>
        </button>
      </form>

      {/* Receipts & Communications Auto-Save Preferences */}
      <section className="mt-5 bg-white rounded-3xl p-5 border border-zen-sand/50 shadow-sm space-y-3.5">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 text-zen-moss font-semibold text-sm">
            <BellRing className="w-4 h-4" />
            <span>{copy.commPrefsTitle}</span>
          </div>
          <span className="text-[11px] text-zen-charcoal/60">{copy.commPrefsAutoSaveHint}</span>
        </div>

        {/* 1. Send Bill via WhatsApp (requires verified WA) */}
        <div
          className={`flex items-center justify-between gap-3 rounded-2xl border p-3.5 transition-colors ${
            isWaVerified
              ? 'border-zen-sand/60 bg-zen-linen/30'
              : 'border-amber-200/80 bg-amber-50/40'
          }`}
        >
          <div className="flex items-start gap-3 min-w-0">
            <div
              className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 mt-0.5 ${
                isWaVerified
                  ? 'bg-zen-matcha/15 text-zen-moss'
                  : 'bg-amber-100 text-amber-700'
              }`}
            >
              <MessageCircle className="w-4 h-4" />
            </div>
            <div className="min-w-0">
              <p className="text-xs font-semibold text-zen-charcoal flex items-center gap-1.5">
                <span>{copy.sendBillWaLabel}</span>
                {!isWaVerified && <Lock className="w-3 h-3 text-amber-600 shrink-0" />}
              </p>
              <p className="text-[11px] text-zen-charcoal/70 mt-0.5 leading-relaxed">
                {isWaVerified
                  ? copy.sendBillWaDesc.replace('{phone}', memberProfile.phone_wa || phoneWa || '-')
                  : copy.sendBillWaNeedVerify}
              </p>
            </div>
          </div>

          <button
            type="button"
            role="switch"
            aria-checked={isWaVerified ? sendBillWa : false}
            aria-label={copy.sendBillWaLabel}
            disabled={savingPrefKey === 'send_bill_wa'}
            onClick={() => handleToggleCommPref('send_bill_wa', !sendBillWa)}
            className={`relative inline-flex h-7 w-12 shrink-0 cursor-pointer items-center rounded-full border-2 border-transparent transition-colors duration-200 focus:outline-none ${
              !isWaVerified
                ? 'bg-stone-300 opacity-70'
                : sendBillWa
                  ? 'bg-zen-matcha'
                  : 'bg-stone-300'
            }`}
          >
            <span
              className={`pointer-events-none flex h-6 w-6 transform items-center justify-center rounded-full bg-white shadow-sm transition-transform duration-200 ${
                isWaVerified && sendBillWa ? 'translate-x-5' : 'translate-x-0'
              }`}
            >
              {savingPrefKey === 'send_bill_wa' && (
                <Loader2 className="w-3 h-3 animate-spin text-zen-moss" />
              )}
            </span>
          </button>
        </div>

        {/* 2. Send Bill via Email */}
        <div className="flex items-center justify-between gap-3 rounded-2xl border border-zen-sand/60 bg-zen-linen/30 p-3.5">
          <div className="flex items-start gap-3 min-w-0">
            <div className="w-9 h-9 rounded-xl bg-zen-matcha/15 text-zen-moss flex items-center justify-center shrink-0 mt-0.5">
              <Mail className="w-4 h-4" />
            </div>
            <div className="min-w-0">
              <p className="text-xs font-semibold text-zen-charcoal">{copy.sendBillEmailLabel}</p>
              <p className="text-[11px] text-zen-charcoal/70 mt-0.5 leading-relaxed break-all">
                {copy.sendBillEmailDesc.replace('{email}', memberProfile.email || '-')}
              </p>
            </div>
          </div>

          <button
            type="button"
            role="switch"
            aria-checked={sendBillEmail}
            aria-label={copy.sendBillEmailLabel}
            disabled={savingPrefKey === 'send_bill_email'}
            onClick={() => handleToggleCommPref('send_bill_email', !sendBillEmail)}
            className={`relative inline-flex h-7 w-12 shrink-0 cursor-pointer items-center rounded-full border-2 border-transparent transition-colors duration-200 focus:outline-none ${
              sendBillEmail ? 'bg-zen-matcha' : 'bg-stone-300'
            }`}
          >
            <span
              className={`pointer-events-none flex h-6 w-6 transform items-center justify-center rounded-full bg-white shadow-sm transition-transform duration-200 ${
                sendBillEmail ? 'translate-x-5' : 'translate-x-0'
              }`}
            >
              {savingPrefKey === 'send_bill_email' && (
                <Loader2 className="w-3 h-3 animate-spin text-zen-moss" />
              )}
            </span>
          </button>
        </div>

        {/* 3. Subscribe Newsletter */}
        <div className="flex items-center justify-between gap-3 rounded-2xl border border-zen-sand/60 bg-zen-linen/30 p-3.5">
          <div className="flex items-start gap-3 min-w-0">
            <div className="w-9 h-9 rounded-xl bg-zen-matcha/15 text-zen-moss flex items-center justify-center shrink-0 mt-0.5">
              <Newspaper className="w-4 h-4" />
            </div>
            <div className="min-w-0">
              <p className="text-xs font-semibold text-zen-charcoal">
                {copy.subscribeNewsletterLabel}
              </p>
              <p className="text-[11px] text-zen-charcoal/70 mt-0.5 leading-relaxed">
                {copy.subscribeNewsletterDesc}
              </p>
            </div>
          </div>

          <button
            type="button"
            role="switch"
            aria-checked={subscribeNewsletter}
            aria-label={copy.subscribeNewsletterLabel}
            disabled={savingPrefKey === 'subscribe_newsletter'}
            onClick={() => handleToggleCommPref('subscribe_newsletter', !subscribeNewsletter)}
            className={`relative inline-flex h-7 w-12 shrink-0 cursor-pointer items-center rounded-full border-2 border-transparent transition-colors duration-200 focus:outline-none ${
              subscribeNewsletter ? 'bg-zen-matcha' : 'bg-stone-300'
            }`}
          >
            <span
              className={`pointer-events-none flex h-6 w-6 transform items-center justify-center rounded-full bg-white shadow-sm transition-transform duration-200 ${
                subscribeNewsletter ? 'translate-x-5' : 'translate-x-0'
              }`}
            >
              {savingPrefKey === 'subscribe_newsletter' && (
                <Loader2 className="w-3 h-3 animate-spin text-zen-moss" />
              )}
            </span>
          </button>
        </div>
      </section>

      {/* Request Change WA Number Modal */}
      {changeModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 border border-zen-sand/60 shadow-xl space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-serif text-lg font-semibold text-zen-charcoal">
                {copy.waChangeModalTitle}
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
                  {copy.waChangeNewLabel}
                </label>
                <input
                  type="tel"
                  required
                  value={newWaInput}
                  onChange={(e) => setNewWaInput(e.target.value)}
                  placeholder={copy.phonePlaceholder}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-zen-sand/70 bg-zen-linen/40 text-sm focus:outline-none focus:border-zen-matcha"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-zen-charcoal/80 mb-1">
                  {copy.waChangeReasonLabel}
                </label>
                <textarea
                  rows={3}
                  required
                  value={changeReasonInput}
                  onChange={(e) => setChangeReasonInput(e.target.value)}
                  placeholder={copy.waChangeReasonPlaceholder}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-zen-sand/70 bg-zen-linen/40 text-sm focus:outline-none focus:border-zen-matcha"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setChangeModalOpen(false)}
                  className="px-4 py-2.5 rounded-xl border border-zen-sand/70 text-xs font-semibold text-zen-charcoal"
                >
                  {copy.waChangeCancel}
                </button>
                <button
                  type="submit"
                  disabled={isSubmittingChange}
                  className="px-4 py-2.5 rounded-xl bg-zen-matcha hover:bg-zen-moss text-white text-xs font-semibold flex items-center gap-1.5 disabled:opacity-60"
                >
                  {isSubmittingChange && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                  <span>{copy.waChangeSubmitBtn}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
