import React, { useEffect, useState } from 'react';
import {
  BellRing,
  Check,
  HeartHandshake,
  Loader2,
  Lock,
  Mail,
  MessageCircle,
  Newspaper,
} from 'lucide-react';
import { toast } from 'sonner';
import { useLanguage } from '../lib/i18n';
import { appCopy } from '../lib/appTranslations';
import {
  updateMemberCommunicationPrefs,
  updateMemberWellnessAndProfile,
} from '../lib/supabaseClient';
import type { WebMember, WellnessNotes } from '../types';

interface WellnessProfilePageProps {
  memberProfile: WebMember | null;
  isAuthenticated: boolean;
  onOpenLogin: () => void;
  onProfileUpdated: (updated: WebMember) => void;
  embedded?: boolean;
}

export const WellnessProfilePage: React.FC<WellnessProfilePageProps> = ({
  memberProfile,
  isAuthenticated,
  onOpenLogin,
  onProfileUpdated,
  embedded = false,
}) => {
  const { language } = useLanguage();
  const copy = appCopy[language].wellness;
  const gateCopy = appCopy[language].authGate;

  const [pressureLevel, setPressureLevel] = useState<'soft' | 'medium' | 'hard'>('medium');
  const [therapistGender, setTherapistGender] = useState<'any' | 'male' | 'female'>('any');
  const [allergies, setAllergies] = useState('');
  const [medicalConditions, setMedicalConditions] = useState('');
  const [isSaving, setIsSaving] = useState(false);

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
    const notes: WellnessNotes = memberProfile.wellness_notes || {};
    setPressureLevel(notes.pressure_level || 'medium');
    setTherapistGender(notes.preferred_therapist_gender || 'any');
    setAllergies(notes.allergies || '');
    setMedicalConditions(notes.medical_conditions || '');
    setSendBillWa(memberProfile.send_bill_wa ?? true);
    setSendBillEmail(memberProfile.send_bill_email ?? true);
    setSubscribeNewsletter(memberProfile.subscribe_newsletter ?? true);
  }, [memberProfile]);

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
      const updated = await updateMemberWellnessAndProfile(memberProfile.auth_user_id, {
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
    <div className={embedded ? 'space-y-5' : 'max-w-lg mx-auto px-4 py-6'}>
      {!embedded && (
        <div className="mb-5">
          <h1 className="font-serif text-2xl font-semibold text-zen-charcoal">{copy.title}</h1>
          <p className="text-sm text-zen-charcoal/70">{copy.subtitle}</p>
        </div>
      )}

      <form onSubmit={handleSave} className="space-y-5">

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
                  ? copy.sendBillWaDesc.replace('{phone}', memberProfile.phone_wa || '-')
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

    </div>
  );
};
