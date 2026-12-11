import React, { useState } from 'react';
import {
  Calendar,
  Home,
  Lock,
  MapPin,
  ShieldCheck,
  Star,
  User as UserIcon,
  UserCheck,
  X,
} from 'lucide-react';
import { useLanguage } from '../../lib/i18n';
import { appCopy } from '../../lib/appTranslations';
import {
  formatSubmittedDateTime,
  formatVisitDate,
  getTherapistDeptLabel,
} from '../../lib/guestRatingMeta';
import type { RatedGuestRatingItem } from '../../types';
import { SmileScorePill } from './SmileRatingSelector';

interface RatedVisitDetailModalProps {
  item: RatedGuestRatingItem | null;
  onClose: () => void;
}

export const RatedVisitDetailModal: React.FC<RatedVisitDetailModalProps> = ({ item, onClose }) => {
  const { language } = useLanguage();
  const copy = appCopy[language].activity;
  const [photoFailed, setPhotoFailed] = useState(false);

  if (!item) return null;

  const deptLabel = getTherapistDeptLabel(item.therapist?.departemen, language);

  const renderDimensionCard = (
    title: string,
    icon: React.ReactNode,
    score: number,
    tags: string[],
    notes?: string | null,
    subHeader?: React.ReactNode
  ) => (
    <section className="bg-white rounded-3xl border border-zen-sand/60 shadow-sm p-4 sm:p-5 space-y-3">
      <div className="flex items-start justify-between gap-2">
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="w-8 h-8 rounded-xl bg-zen-linen border border-zen-sand/60 text-zen-matcha flex items-center justify-center shrink-0">
            {icon}
          </div>
          <h3 className="font-serif text-base font-semibold text-zen-charcoal truncate">{title}</h3>
        </div>
        <SmileScorePill score={score} lang={language} showLabel />
      </div>

      {subHeader}

      {tags && tags.length > 0 && (
        <div className="flex flex-wrap gap-1.5">
          {tags.map((tag) => (
            <span
              key={tag}
              className="px-2.5 py-1 rounded-full bg-zen-matcha/10 border border-zen-matcha/25 text-zen-moss text-[11px] font-medium"
            >
              {tag}
            </span>
          ))}
        </div>
      )}

      <p className="text-xs text-zen-charcoal/80 leading-relaxed bg-zen-linen/45 rounded-xl px-3.5 py-2.5 border border-zen-sand/40">
        {notes && notes.trim() ? notes : <span className="italic text-zen-charcoal/50">{copy.noCommentsText}</span>}
      </p>
    </section>
  );

  return (
    <div
      className="fixed inset-0 z-50 bg-black/55 backdrop-blur-sm flex items-end sm:items-center justify-center p-0 sm:p-4"
      onClick={onClose}
    >
      <div
        className="bg-zen-linen w-full sm:max-w-lg max-h-[92dvh] rounded-t-3xl sm:rounded-3xl border border-zen-sand/60 shadow-2xl flex flex-col overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="bg-white px-5 py-4 border-b border-zen-sand/50 flex items-center justify-between gap-3 shrink-0">
          <div className="min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <h2 className="font-serif text-lg font-semibold text-zen-charcoal truncate">
                {copy.detailTitle}
              </h2>
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-stone-100 border border-stone-200 text-zen-charcoal/70 text-[10px] font-semibold">
                <Lock className="w-3 h-3" />
                {copy.readOnlyBadge}
              </span>
            </div>
            <p className="text-xs text-zen-charcoal/65 mt-0.5 truncate">
              {item.outlet.name_outlet}
              {item.outlet.city ? ` • ${item.outlet.city}` : ''}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={copy.closeBtn}
            className="p-2 rounded-full hover:bg-zen-linen text-zen-charcoal/70 shrink-0"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Scrollable Body */}
        <div className="flex-1 overflow-y-auto overscroll-contain p-4 sm:p-5 space-y-4">
          {/* Summary Card */}
          <div className="bg-white rounded-3xl border border-zen-sand/60 p-4 space-y-3 shadow-sm">
            <div className="flex items-center justify-between gap-3">
              <div className="space-y-1 text-xs text-zen-charcoal/70">
                <p className="flex items-center gap-1.5">
                  <Calendar className="w-3.5 h-3.5 text-zen-matcha shrink-0" />
                  <span>
                    {copy.visitDateLabel}:{' '}
                    <strong className="text-zen-charcoal">{formatVisitDate(item.tanggal, language)}</strong>
                  </span>
                </p>
                <p>
                  {copy.submittedOnLabel}:{' '}
                  <strong className="text-zen-charcoal">
                    {formatSubmittedDateTime(item.submitted_at || item.created_at, language)}
                  </strong>
                </p>
              </div>
              <div className="px-3.5 py-2 rounded-2xl bg-zen-matcha/10 border border-zen-matcha/30 text-center shrink-0">
                <span className="inline-flex items-center gap-1 text-base font-bold text-zen-moss">
                  <Star className="w-4 h-4 fill-zen-matcha text-zen-matcha" />
                  {Number(item.avg_rate).toFixed(1)}
                </span>
              </div>
            </div>

            <div className="pt-2.5 border-t border-zen-sand/40 flex flex-wrap items-center justify-between gap-2 text-[11px]">
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-zen-linen border border-zen-sand/60 text-zen-charcoal/75 font-medium">
                {item.as_anonim ? (
                  <>
                    <ShieldCheck className="w-3.5 h-3.5 text-zen-matcha" />
                    <span>{copy.submittedAnonBadge}</span>
                  </>
                ) : (
                  <>
                    <UserCheck className="w-3.5 h-3.5 text-zen-moss" />
                    <span>{copy.submittedMemberBadge}</span>
                  </>
                )}
              </span>
              <code className="font-mono text-[10px] text-zen-charcoal/60 bg-zen-linen px-2 py-0.5 rounded border border-zen-sand/50">
                {item.ratingcode}
              </code>
            </div>
          </div>

          {/* Dimension 1: Outlet */}
          {renderDimensionCard(
            copy.outletLabel,
            <MapPin className="w-4 h-4" />,
            item.outlet_rate,
            item.outlet_tags || [],
            item.outlet_notes
          )}

          {/* Dimension 2: Therapist (Privacy-safe: code & ID only) */}
          {renderDimensionCard(
            copy.therapistLabel,
            <UserIcon className="w-4 h-4" />,
            item.tr_rate,
            item.tr_tags || [],
            item.tr_notes,
            item.therapist ? (
              <div className="p-2.5 rounded-2xl bg-zen-linen/60 border border-zen-sand/50 flex items-center gap-2.5 text-xs">
                {item.therapist.photo_url && !photoFailed ? (
                  <img
                    src={item.therapist.photo_url}
                    alt={copy.therapistLabel}
                    onError={() => setPhotoFailed(true)}
                    className="w-10 h-10 rounded-full object-cover border border-zen-matcha/40 shrink-0"
                  />
                ) : (
                  <div className="w-10 h-10 rounded-full bg-zen-matcha/15 text-zen-moss flex items-center justify-center shrink-0">
                    <UserIcon className="w-4 h-4" />
                  </div>
                )}
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap gap-x-3 text-[11px] text-zen-charcoal/75">
                    <span>
                      {copy.therapistCodeLabel}:{' '}
                      <strong className="font-mono text-zen-charcoal">
                        {item.therapist.kodekaryawan || '-'}
                      </strong>
                    </span>
                    <span>
                      {copy.therapistIdLabel}:{' '}
                      <strong className="font-mono text-zen-charcoal">
                        {item.therapist.idkaryawan || '-'}
                      </strong>
                    </span>
                  </div>
                  {deptLabel && <p className="text-[11px] font-medium text-zen-moss truncate">{deptLabel}</p>}
                </div>
              </div>
            ) : null
          )}

          {/* Dimension 3: Treatment Suite */}
          {renderDimensionCard(
            copy.suiteLabel,
            <Home className="w-4 h-4" />,
            item.room_rate,
            item.room_tags || [],
            item.room_notes,
            item.room ? (
              <div className="px-3 py-2 rounded-xl bg-zen-linen/60 border border-zen-sand/50 flex flex-wrap items-center gap-2 text-[11px]">
                <span className="font-semibold text-zen-charcoal">
                  {copy.roomPrefix} {item.room.room_id}
                </span>
                {item.room.jenis_jasa && (
                  <span className="px-2 py-0.5 rounded-full bg-white border border-zen-sand/60 text-zen-charcoal/70">
                    {item.room.jenis_jasa}
                  </span>
                )}
                {item.room.room_gender && (
                  <span className="px-2 py-0.5 rounded-full bg-white border border-zen-sand/60 text-zen-charcoal/70">
                    {item.room.room_gender}
                  </span>
                )}
              </div>
            ) : null
          )}
        </div>

        {/* Footer */}
        <div className="bg-white px-5 py-3.5 border-t border-zen-sand/50 shrink-0">
          <button
            type="button"
            onClick={onClose}
            className="w-full py-3 rounded-2xl bg-zen-charcoal hover:bg-zen-moss text-white text-sm font-semibold transition-colors"
          >
            {copy.closeBtn}
          </button>
        </div>
      </div>
    </div>
  );
};
