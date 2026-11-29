import React, { useEffect, useState } from 'react';
import { Check, HeartHandshake, Loader2, Lock, UserCheck } from 'lucide-react';
import { toast } from 'sonner';
import { useLanguage } from '../lib/i18n';
import { appCopy } from '../lib/appTranslations';
import {
  checkMemberPhoneWaAvailable,
  updateMemberWellnessAndProfile,
} from '../lib/supabaseClient';
import type { Outlet, WebMember, WellnessNotes } from '../types';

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

  useEffect(() => {
    if (!memberProfile) return;
    setFullName(memberProfile.full_name || '');
    setPhoneWa(memberProfile.phone_wa || '');
    setBirthDate(memberProfile.birth_date || '');
    setGender(memberProfile.gender || '');
    setCity(memberProfile.city || '');
    setPreferredOutlet(memberProfile.preferred_outlet || '');
    const notes: WellnessNotes = memberProfile.wellness_notes || {};
    setPressureLevel(notes.pressure_level || 'medium');
    setTherapistGender(notes.preferred_therapist_gender || 'any');
    setAllergies(notes.allergies || '');
    setMedicalConditions(notes.medical_conditions || '');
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

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);
    try {
      const cleanPhone = phoneWa.trim();
      if (cleanPhone && cleanPhone !== (memberProfile.phone_wa || '').trim()) {
        const available = await checkMemberPhoneWaAvailable(memberProfile.id, cleanPhone);
        if (!available) {
          toast.error(copy.phoneInUse);
          setIsSaving(false);
          return;
        }
      }

      const updated = await updateMemberWellnessAndProfile(memberProfile.auth_user_id, {
        full_name: fullName.trim() || memberProfile.full_name,
        phone_wa: cleanPhone || null,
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

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-zen-charcoal/80 mb-1">
                {copy.phoneWa}
              </label>
              <input
                type="tel"
                value={phoneWa}
                onChange={(e) => setPhoneWa(e.target.value)}
                placeholder={copy.phonePlaceholder}
                className="w-full px-3.5 py-2.5 rounded-xl border border-zen-sand/70 bg-zen-linen/40 text-sm focus:outline-none focus:border-zen-matcha"
              />
            </div>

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
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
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
    </div>
  );
};
