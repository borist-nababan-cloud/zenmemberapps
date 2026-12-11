import React, { useEffect, useRef, useState } from 'react';
import {
  AlertCircle,
  Calendar,
  CheckCircle2,
  Home,
  Loader2,
  MapPin,
  MessageSquarePlus,
  Send,
  ShieldCheck,
  Sparkles,
  Star,
  User as UserIcon,
  X,
} from 'lucide-react';
import { toast } from 'sonner';
import { useLanguage } from '../../lib/i18n';
import { appCopy } from '../../lib/appTranslations';
import {
  formatVisitDate,
  getQuickTags,
  getTherapistDeptLabel,
  mapGuestRatingError,
} from '../../lib/guestRatingMeta';
import { submitMemberGuestRating } from '../../lib/supabaseClient';
import type {
  PendingGuestRatingItem,
  SubmitMemberRatingResult,
  WebMember,
} from '../../types';
import { QuickTagPicker } from './QuickTagPicker';
import { SmileRatingSelector } from './SmileRatingSelector';

interface MemberRatingModalProps {
  visit: PendingGuestRatingItem | null;
  memberProfile: WebMember;
  onClose: () => void;
  onSubmitted: () => void;
  onOpenWriteReview: () => void;
}

const EMAIL_REGEX = /^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$/;

export const MemberRatingModal: React.FC<MemberRatingModalProps> = ({
  visit,
  memberProfile,
  onClose,
  onSubmitted,
  onOpenWriteReview,
}) => {
  const { language } = useLanguage();
  const copy = appCopy[language].activity;

  const [outletRate, setOutletRate] = useState(0);
  const [outletTags, setOutletTags] = useState<string[]>([]);
  const [outletNotes, setOutletNotes] = useState('');

  const [trRate, setTrRate] = useState(0);
  const [trTags, setTrTags] = useState<string[]>([]);
  const [trNotes, setTrNotes] = useState('');

  const [roomRate, setRoomRate] = useState(0);
  const [roomTags, setRoomTags] = useState<string[]>([]);
  const [roomNotes, setRoomNotes] = useState('');

  // Opsi A: default non-anonymous using logged-in member profile
  const [asAnonim, setAsAnonim] = useState(false);
  const [guestName, setGuestName] = useState('');
  const [guestEmail, setGuestEmail] = useState('');

  const [validationErrors, setValidationErrors] = useState<Record<string, string>>({});
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [photoFailed, setPhotoFailed] = useState(false);
  const [submittedResult, setSubmittedResult] = useState<
    Extract<SubmitMemberRatingResult, { success: true }> | null
  >(null);

  const submittingRef = useRef(false);

  useEffect(() => {
    if (!visit) return;
    setOutletRate(0);
    setOutletTags([]);
    setOutletNotes('');
    setTrRate(0);
    setTrTags([]);
    setTrNotes('');
    setRoomRate(0);
    setRoomTags([]);
    setRoomNotes('');
    setAsAnonim(false);
    setGuestName((memberProfile.full_name || '').trim());
    setGuestEmail((memberProfile.email || '').trim());
    setValidationErrors({});
    setSubmitError(null);
    setSubmitting(false);
    setPhotoFailed(false);
    setSubmittedResult(null);
    submittingRef.current = false;
  }, [visit, memberProfile.full_name, memberProfile.email]);

  if (!visit) return null;

  const hasValidProfileIdentity =
    (memberProfile.full_name || '').trim().length >= 2 &&
    EMAIL_REGEX.test((memberProfile.email || '').trim());

  const clearError = (key: string) => {
    setValidationErrors((prev) => {
      if (!prev[key]) return prev;
      const next = { ...prev };
      delete next[key];
      return next;
    });
  };

  const handleScoreChange = (
    dimension: 'outlet' | 'therapist' | 'room',
    nextScore: number
  ) => {
    const validBucketTags = getQuickTags(language, dimension, nextScore);
    if (dimension === 'outlet') {
      setOutletRate(nextScore);
      setOutletTags((prev) => prev.filter((t) => validBucketTags.includes(t)));
      clearError('outlet_rate');
    } else if (dimension === 'therapist') {
      setTrRate(nextScore);
      setTrTags((prev) => prev.filter((t) => validBucketTags.includes(t)));
      clearError('tr_rate');
    } else {
      setRoomRate(nextScore);
      setRoomTags((prev) => prev.filter((t) => validBucketTags.includes(t)));
      clearError('room_rate');
    }
  };

  const toggleTag = (dimension: 'outlet' | 'therapist' | 'room', tag: string) => {
    const updater = (prev: string[]) => {
      if (prev.includes(tag)) return prev.filter((item) => item !== tag);
      if (prev.length >= 5) return prev;
      return [...prev, tag];
    };
    if (dimension === 'outlet') setOutletTags(updater);
    else if (dimension === 'therapist') setTrTags(updater);
    else setRoomTags(updater);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (submittingRef.current) return;

    const nextErrors: Record<string, string> = {};
    if (outletRate < 1 || outletRate > 5) nextErrors.outlet_rate = copy.errOutletRate;
    if (trRate < 1 || trRate > 5) nextErrors.tr_rate = copy.errTrRate;
    if (roomRate < 1 || roomRate > 5) nextErrors.room_rate = copy.errRoomRate;

    if (!asAnonim) {
      if (guestName.trim().length < 2) nextErrors.guest_name = copy.errGuestName;
      if (!EMAIL_REGEX.test(guestEmail.trim())) nextErrors.guest_email = copy.errGuestEmail;
    }

    if (Object.keys(nextErrors).length > 0) {
      setValidationErrors(nextErrors);
      return;
    }

    setValidationErrors({});
    setSubmitError(null);
    setSubmitting(true);
    submittingRef.current = true;

    try {
      const result = await submitMemberGuestRating({
        ratingcode: visit.ratingcode,
        outlet_rate: outletRate,
        tr_rate: trRate,
        room_rate: roomRate,
        outlet_tags: outletTags,
        outlet_notes: outletNotes,
        tr_tags: trTags,
        tr_notes: trNotes,
        room_tags: roomTags,
        room_notes: roomNotes,
        as_anonim: asAnonim,
        guest_name: guestName,
        guest_email: guestEmail,
        language,
      });

      if (result.success) {
        setSubmittedResult(result);
        onSubmitted();
        return;
      }

      if (result.code === 'ALREADY_SUBMITTED') {
        toast.info(copy.errAlreadySubmitted);
        onSubmitted();
        onClose();
        return;
      }

      setSubmitError(mapGuestRatingError(result.code, language));
    } catch {
      setSubmitError(copy.errSubmitGeneric);
    } finally {
      setSubmitting(false);
      submittingRef.current = false;
    }
  };

  const outletTagOptions = getQuickTags(language, 'outlet', outletRate);
  const therapistTagOptions = getQuickTags(language, 'therapist', trRate);
  const roomTagOptions = getQuickTags(language, 'room', roomRate);
  const deptLabel = getTherapistDeptLabel(visit.therapist?.departemen, language);

  return (
    <div
      className="fixed inset-0 z-50 bg-black/55 backdrop-blur-sm flex items-end sm:items-center justify-center p-0 sm:p-4"
      onClick={() => {
        if (!submitting) onClose();
      }}
    >
      <div
        className="bg-zen-linen w-full sm:max-w-lg max-h-[92dvh] rounded-t-3xl sm:rounded-3xl border border-zen-sand/60 shadow-2xl flex flex-col overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Sticky Modal Header */}
        <div className="bg-white px-5 py-4 border-b border-zen-sand/50 flex items-center justify-between gap-3 shrink-0">
          <div className="min-w-0">
            <h2 className="font-serif text-lg font-semibold text-zen-charcoal truncate">
              {visit.outlet.name_outlet}
            </h2>
            <p className="text-xs text-zen-charcoal/65 flex items-center gap-1.5 mt-0.5">
              <Calendar className="w-3.5 h-3.5 text-zen-matcha shrink-0" />
              <span>{formatVisitDate(visit.tanggal, language)}</span>
            </p>
          </div>
          <button
            type="button"
            disabled={submitting}
            onClick={onClose}
            aria-label={copy.closeBtn}
            className="p-2 rounded-full hover:bg-zen-linen text-zen-charcoal/70 disabled:opacity-40 shrink-0"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Scrollable Body */}
        <div className="flex-1 overflow-y-auto overscroll-contain p-4 sm:p-5">
          {submittedResult ? (
            <div className="bg-white rounded-3xl border border-zen-sand/60 p-6 text-center space-y-5 shadow-sm">
              <div className="w-16 h-16 rounded-full bg-zen-matcha/15 text-zen-moss flex items-center justify-center mx-auto">
                <CheckCircle2 className="w-9 h-9" />
              </div>

              <div className="space-y-1.5">
                <h3 className="font-serif text-2xl font-semibold text-zen-charcoal">
                  {copy.thankYouTitle}
                </h3>
                <p className="text-xs sm:text-sm text-zen-charcoal/70 leading-relaxed">
                  {copy.thankYouDesc}
                </p>
              </div>

              <div className="inline-flex flex-col items-center px-6 py-3 rounded-2xl bg-zen-linen border border-zen-sand/60">
                <span className="text-[11px] uppercase tracking-wider font-semibold text-zen-charcoal/60">
                  {copy.overallRatingLabel}
                </span>
                <span className="inline-flex items-center gap-1.5 text-2xl font-bold text-zen-moss mt-0.5">
                  <Star className="w-5 h-5 fill-zen-matcha text-zen-matcha" />
                  {Number(submittedResult.avg_rate).toFixed(1)} / 5.0
                </span>
              </div>

              {/* Opsi 1 Optional Public Review Bridge */}
              <div className="rounded-2xl bg-zen-matcha/10 border border-zen-matcha/30 p-4 space-y-3">
                <p className="text-xs text-zen-charcoal/80 leading-relaxed">
                  {copy.publicReviewPrompt}
                </p>
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onOpenWriteReview();
                  }}
                  className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl bg-white border border-zen-matcha text-zen-moss text-xs font-semibold hover:bg-zen-matcha hover:text-white transition-colors"
                >
                  <MessageSquarePlus className="w-4 h-4" />
                  <span>{copy.writePublicReviewBtn}</span>
                </button>
              </div>

              <button
                type="button"
                onClick={onClose}
                className="w-full py-3.5 rounded-2xl bg-zen-matcha hover:bg-zen-moss text-white font-semibold text-sm transition-colors shadow-sm"
              >
                {copy.doneBtn}
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4" noValidate>
              {/* Visit Meta Strip */}
              <div className="bg-white rounded-2xl border border-zen-sand/60 px-4 py-3 flex flex-wrap items-center justify-between gap-2 text-xs text-zen-charcoal/70">
                {visit.outlet.city && (
                  <span className="inline-flex items-center gap-1">
                    <MapPin className="w-3.5 h-3.5 text-zen-matcha" />
                    <span>{visit.outlet.city}</span>
                  </span>
                )}
                <span className="inline-flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5 text-zen-matcha" />
                  <span>{copy.ratingCodeLabel}:</span>
                  <code className="font-mono text-[11px] bg-zen-linen px-2 py-0.5 rounded border border-zen-sand/60 text-zen-charcoal">
                    {visit.ratingcode}
                  </code>
                </span>
              </div>

              {submitError && (
                <div className="p-3.5 rounded-2xl bg-red-50 border border-red-200 flex items-start gap-2.5 text-xs sm:text-sm text-red-700">
                  <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                  <span>{submitError}</span>
                </div>
              )}

              {/* 1. Branch & Reception */}
              <section className="bg-white rounded-3xl border border-zen-sand/60 shadow-sm p-5">
                <div className="flex items-start gap-3 mb-4">
                  <div className="w-9 h-9 rounded-xl bg-zen-linen border border-zen-sand/60 text-zen-matcha flex items-center justify-center shrink-0">
                    <MapPin className="w-4 h-4" />
                  </div>
                  <div>
                    <h3 className="font-serif text-base sm:text-lg font-semibold text-zen-charcoal">
                      {copy.sectionOutletTitle}
                    </h3>
                    <p className="text-xs text-zen-charcoal/65 mt-0.5">{copy.sectionOutletSub}</p>
                  </div>
                </div>

                <SmileRatingSelector
                  value={outletRate}
                  onChange={(score) => handleScoreChange('outlet', score)}
                  lang={language}
                  error={validationErrors.outlet_rate}
                />

                <QuickTagPicker
                  label={outletRate >= 4 ? copy.quickTagsPositive : copy.quickTagsImprove}
                  options={outletTagOptions}
                  selected={outletTags}
                  onToggle={(tag) => toggleTag('outlet', tag)}
                />

                <div className="mt-4">
                  <div className="flex items-center justify-between mb-1">
                    <label className="text-xs font-semibold text-zen-charcoal/70" htmlFor="m_outlet_notes">
                      {copy.optionalNotesLabel}
                    </label>
                    <span className="text-[11px] text-zen-charcoal/55">
                      {outletNotes.length}/1000 {copy.charCountSuffix}
                    </span>
                  </div>
                  <textarea
                    id="m_outlet_notes"
                    rows={2}
                    maxLength={1000}
                    value={outletNotes}
                    onChange={(e) => setOutletNotes(e.target.value)}
                    placeholder={copy.sectionOutletPlaceholder}
                    className="w-full px-3.5 py-2.5 text-sm rounded-xl border border-zen-sand/70 bg-zen-linen/40 text-zen-charcoal placeholder:text-zen-charcoal/40 focus:outline-none focus:border-zen-matcha"
                  />
                </div>
              </section>

              {/* 2. Therapist (Privacy-safe: code & ID only) */}
              <section className="bg-white rounded-3xl border border-zen-sand/60 shadow-sm p-5">
                <div className="flex items-start gap-3 mb-4">
                  <div className="w-9 h-9 rounded-xl bg-zen-linen border border-zen-sand/60 text-zen-matcha flex items-center justify-center shrink-0">
                    <UserIcon className="w-4 h-4" />
                  </div>
                  <div>
                    <h3 className="font-serif text-base sm:text-lg font-semibold text-zen-charcoal">
                      {copy.sectionTherapistTitle}
                    </h3>
                    <p className="text-xs text-zen-charcoal/65 mt-0.5">{copy.sectionTherapistSub}</p>
                  </div>
                </div>

                {visit.therapist ? (
                  <div className="mb-4 p-3 rounded-2xl bg-zen-linen/70 border border-zen-sand/60 flex items-center gap-3">
                    {visit.therapist.photo_url && !photoFailed ? (
                      <img
                        src={visit.therapist.photo_url}
                        alt={copy.therapistLabel}
                        onError={() => setPhotoFailed(true)}
                        className="w-12 h-12 rounded-full object-cover border-2 border-zen-matcha/40 shrink-0"
                      />
                    ) : (
                      <div className="w-12 h-12 rounded-full bg-zen-matcha/15 border border-zen-matcha/30 text-zen-moss flex items-center justify-center shrink-0">
                        <UserIcon className="w-5 h-5" />
                      </div>
                    )}
                    <div className="min-w-0 flex-1 space-y-0.5">
                      <div className="flex flex-wrap items-center gap-x-3 gap-y-0.5 text-xs">
                        <span className="text-zen-charcoal/65">
                          {copy.therapistCodeLabel}:{' '}
                          <strong className="font-mono font-semibold text-zen-charcoal">
                            {visit.therapist.kodekaryawan || '-'}
                          </strong>
                        </span>
                        <span className="text-zen-charcoal/65">
                          {copy.therapistIdLabel}:{' '}
                          <strong className="font-mono font-semibold text-zen-charcoal">
                            {visit.therapist.idkaryawan || '-'}
                          </strong>
                        </span>
                      </div>
                      {deptLabel && (
                        <p className="text-xs font-medium text-zen-moss truncate">{deptLabel}</p>
                      )}
                    </div>
                  </div>
                ) : (
                  <div className="mb-4 p-3 rounded-xl bg-zen-linen border border-zen-sand/50 text-xs text-zen-charcoal/65">
                    {copy.sectionTherapistMissing}
                  </div>
                )}

                <SmileRatingSelector
                  value={trRate}
                  onChange={(score) => handleScoreChange('therapist', score)}
                  lang={language}
                  error={validationErrors.tr_rate}
                />

                <QuickTagPicker
                  label={trRate >= 4 ? copy.quickTagsPositive : copy.quickTagsImprove}
                  options={therapistTagOptions}
                  selected={trTags}
                  onToggle={(tag) => toggleTag('therapist', tag)}
                />

                <div className="mt-4">
                  <div className="flex items-center justify-between mb-1">
                    <label className="text-xs font-semibold text-zen-charcoal/70" htmlFor="m_tr_notes">
                      {copy.optionalNotesLabel}
                    </label>
                    <span className="text-[11px] text-zen-charcoal/55">
                      {trNotes.length}/1000 {copy.charCountSuffix}
                    </span>
                  </div>
                  <textarea
                    id="m_tr_notes"
                    rows={2}
                    maxLength={1000}
                    value={trNotes}
                    onChange={(e) => setTrNotes(e.target.value)}
                    placeholder={copy.sectionTherapistPlaceholder}
                    className="w-full px-3.5 py-2.5 text-sm rounded-xl border border-zen-sand/70 bg-zen-linen/40 text-zen-charcoal placeholder:text-zen-charcoal/40 focus:outline-none focus:border-zen-matcha"
                  />
                </div>
              </section>

              {/* 3. Treatment Suite */}
              <section className="bg-white rounded-3xl border border-zen-sand/60 shadow-sm p-5">
                <div className="flex items-start gap-3 mb-4">
                  <div className="w-9 h-9 rounded-xl bg-zen-linen border border-zen-sand/60 text-zen-matcha flex items-center justify-center shrink-0">
                    <Home className="w-4 h-4" />
                  </div>
                  <div>
                    <h3 className="font-serif text-base sm:text-lg font-semibold text-zen-charcoal">
                      {copy.sectionRoomTitle}
                    </h3>
                    <p className="text-xs text-zen-charcoal/65 mt-0.5">{copy.sectionRoomSub}</p>
                  </div>
                </div>

                {visit.room ? (
                  <div className="mb-4 px-3.5 py-2.5 rounded-2xl bg-zen-linen/70 border border-zen-sand/60 flex flex-wrap items-center gap-2 text-xs">
                    <span className="font-semibold text-zen-charcoal">
                      {copy.roomPrefix} {visit.room.room_id}
                    </span>
                    {visit.room.jenis_jasa && (
                      <span className="px-2 py-0.5 rounded-full bg-white border border-zen-sand/60 text-zen-charcoal/70">
                        {visit.room.jenis_jasa}
                      </span>
                    )}
                    {visit.room.room_gender && (
                      <span className="px-2 py-0.5 rounded-full bg-white border border-zen-sand/60 text-zen-charcoal/70">
                        {visit.room.room_gender}
                      </span>
                    )}
                    {visit.room.keterangan && (
                      <span className="text-zen-charcoal/65">• {visit.room.keterangan}</span>
                    )}
                  </div>
                ) : (
                  <div className="mb-4 p-3 rounded-xl bg-zen-linen border border-zen-sand/50 text-xs text-zen-charcoal/65">
                    {copy.sectionRoomMissing}
                  </div>
                )}

                <SmileRatingSelector
                  value={roomRate}
                  onChange={(score) => handleScoreChange('room', score)}
                  lang={language}
                  error={validationErrors.room_rate}
                />

                <QuickTagPicker
                  label={roomRate >= 4 ? copy.quickTagsPositive : copy.quickTagsImprove}
                  options={roomTagOptions}
                  selected={roomTags}
                  onToggle={(tag) => toggleTag('room', tag)}
                />

                <div className="mt-4">
                  <div className="flex items-center justify-between mb-1">
                    <label className="text-xs font-semibold text-zen-charcoal/70" htmlFor="m_room_notes">
                      {copy.optionalNotesLabel}
                    </label>
                    <span className="text-[11px] text-zen-charcoal/55">
                      {roomNotes.length}/1000 {copy.charCountSuffix}
                    </span>
                  </div>
                  <textarea
                    id="m_room_notes"
                    rows={2}
                    maxLength={1000}
                    value={roomNotes}
                    onChange={(e) => setRoomNotes(e.target.value)}
                    placeholder={copy.sectionRoomPlaceholder}
                    className="w-full px-3.5 py-2.5 text-sm rounded-xl border border-zen-sand/70 bg-zen-linen/40 text-zen-charcoal placeholder:text-zen-charcoal/40 focus:outline-none focus:border-zen-matcha"
                  />
                </div>
              </section>

              {/* 4. Opsi A: Member Identity Default + Optional Anonymous Toggle */}
              <section className="bg-white rounded-3xl border border-zen-sand/60 shadow-sm p-5 space-y-4">
                <label className="flex items-start gap-3 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={asAnonim}
                    onChange={(e) => {
                      setAsAnonim(e.target.checked);
                      clearError('guest_name');
                      clearError('guest_email');
                    }}
                    className="mt-1 h-4 w-4 rounded border-zen-sand text-zen-matcha focus:ring-zen-matcha"
                  />
                  <div>
                    <span className="text-sm font-semibold text-zen-charcoal flex items-center gap-1.5">
                      <ShieldCheck className="w-4 h-4 text-zen-matcha" />
                      <span>{copy.anonTitle}</span>
                    </span>
                    <span className="block text-xs text-zen-charcoal/65 mt-0.5 leading-relaxed">
                      {copy.anonDesc}
                    </span>
                  </div>
                </label>

                {!asAnonim && (
                  <div className="pt-3 border-t border-zen-sand/50 space-y-3">
                    {hasValidProfileIdentity ? (
                      <div className="p-3.5 rounded-2xl bg-zen-matcha/10 border border-zen-matcha/30 flex items-center gap-3">
                        <CheckCircle2 className="w-5 h-5 text-zen-moss shrink-0" />
                        <div className="min-w-0">
                          <p className="text-[11px] font-semibold text-zen-moss uppercase tracking-wide">
                            {copy.memberIdentityBadge}
                          </p>
                          <p className="text-xs font-semibold text-zen-charcoal truncate">
                            {guestName}
                          </p>
                          <p className="text-xs text-zen-charcoal/70 truncate">{guestEmail}</p>
                        </div>
                      </div>
                    ) : (
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <div>
                          <label className="block text-xs font-semibold text-zen-charcoal mb-1" htmlFor="m_guest_name">
                            {copy.nameLabel} <span className="text-red-500">*</span>
                          </label>
                          <input
                            id="m_guest_name"
                            type="text"
                            maxLength={120}
                            value={guestName}
                            onChange={(e) => {
                              setGuestName(e.target.value);
                              clearError('guest_name');
                            }}
                            placeholder={copy.namePlaceholder}
                            className={`w-full px-3.5 py-2.5 text-sm rounded-xl border bg-zen-linen/40 text-zen-charcoal focus:outline-none focus:border-zen-matcha ${
                              validationErrors.guest_name ? 'border-red-400' : 'border-zen-sand/70'
                            }`}
                          />
                          {validationErrors.guest_name && (
                            <p className="text-xs text-red-600 mt-1">{validationErrors.guest_name}</p>
                          )}
                        </div>

                        <div>
                          <label className="block text-xs font-semibold text-zen-charcoal mb-1" htmlFor="m_guest_email">
                            {copy.emailLabel} <span className="text-red-500">*</span>
                          </label>
                          <input
                            id="m_guest_email"
                            type="email"
                            maxLength={150}
                            value={guestEmail}
                            onChange={(e) => {
                              setGuestEmail(e.target.value);
                              clearError('guest_email');
                            }}
                            placeholder={copy.emailPlaceholder}
                            className={`w-full px-3.5 py-2.5 text-sm rounded-xl border bg-zen-linen/40 text-zen-charcoal focus:outline-none focus:border-zen-matcha ${
                              validationErrors.guest_email ? 'border-red-400' : 'border-zen-sand/70'
                            }`}
                          />
                          {validationErrors.guest_email && (
                            <p className="text-xs text-red-600 mt-1">{validationErrors.guest_email}</p>
                          )}
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </section>

              {/* Validation Summary & Submit */}
              {Object.keys(validationErrors).length > 0 && (
                <div className="p-3.5 rounded-2xl bg-red-50 border border-red-200 text-xs text-red-700">
                  <p className="font-semibold mb-1">{copy.fixErrorsHeading}</p>
                  <ul className="list-disc pl-4 space-y-0.5">
                    {Object.entries(validationErrors).map(([field, msg]) => (
                      <li key={field}>{msg}</li>
                    ))}
                  </ul>
                </div>
              )}

              <button
                type="submit"
                disabled={submitting}
                className="w-full py-3.5 rounded-2xl bg-zen-matcha hover:bg-zen-moss text-white font-semibold text-sm flex items-center justify-center gap-2 transition-colors shadow-md disabled:opacity-60"
              >
                {submitting ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>{copy.submittingBtn}</span>
                  </>
                ) : (
                  <>
                    <Send className="w-4 h-4" />
                    <span>{copy.submitBtn}</span>
                  </>
                )}
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};
