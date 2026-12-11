import React, { useEffect, useState } from 'react';
import { Calendar, MessageSquarePlus, X } from 'lucide-react';
import { useLanguage } from '../lib/i18n';
import { appCopy } from '../lib/appTranslations';
import { getMyMemberTestimonials } from '../lib/supabaseClient';
import type { WebMember, WebTestimonial } from '../types';
import { SmileScorePill } from './rating/SmileRatingSelector';

interface MyPublicReviewsModalProps {
  isOpen: boolean;
  memberProfile: WebMember;
  refreshKey: number;
  onClose: () => void;
  onOpenWriteReview: () => void;
}

export const MyPublicReviewsModal: React.FC<MyPublicReviewsModalProps> = ({
  isOpen,
  memberProfile,
  refreshKey,
  onClose,
  onOpenWriteReview,
}) => {
  const { language } = useLanguage();
  const copy = appCopy[language].account;

  const [reviews, setReviews] = useState<WebTestimonial[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!isOpen || !memberProfile.auth_user_id) return;
    let active = true;
    setLoading(true);
    getMyMemberTestimonials(memberProfile.auth_user_id)
      .then((data) => {
        if (active) setReviews(data);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [isOpen, memberProfile.auth_user_id, refreshKey]);

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 bg-black/55 backdrop-blur-sm flex items-end sm:items-center justify-center p-0 sm:p-4"
      onClick={onClose}
    >
      <div
        className="bg-zen-linen w-full sm:max-w-lg max-h-[90dvh] rounded-t-3xl sm:rounded-3xl border border-zen-sand/60 shadow-2xl flex flex-col overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="bg-white px-5 py-4 border-b border-zen-sand/50 flex items-start justify-between gap-3 shrink-0">
          <div className="min-w-0">
            <h2 className="font-serif text-lg font-semibold text-zen-charcoal">
              {copy.myReviewsModalTitle}
            </h2>
            <p className="text-xs text-zen-charcoal/65 mt-0.5">{copy.myReviewsModalSubtitle}</p>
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

        {/* Scrollable Content */}
        <div className="flex-1 overflow-y-auto overscroll-contain p-4 sm:p-5 space-y-3">
          {loading ? (
            <div className="space-y-3">
              {[1, 2].map((i) => (
                <div
                  key={i}
                  className="h-28 rounded-2xl bg-white/80 animate-pulse border border-zen-sand/40"
                />
              ))}
              <p className="text-center text-xs text-zen-charcoal/60">{copy.loadingReviews}</p>
            </div>
          ) : reviews.length === 0 ? (
            <div className="bg-white rounded-3xl p-8 text-center text-sm text-zen-charcoal/70 border border-zen-sand/50 space-y-4">
              <p>{copy.emptyReviews}</p>
              <button
                type="button"
                onClick={onOpenWriteReview}
                className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-zen-matcha hover:bg-zen-moss text-white text-xs font-semibold transition-colors"
              >
                <MessageSquarePlus className="w-4 h-4" />
                <span>{copy.writeReviewCta}</span>
              </button>
            </div>
          ) : (
            reviews.map((rev) => (
              <div
                key={rev.id}
                className="bg-white rounded-2xl p-4 border border-zen-sand/50 shadow-sm space-y-2.5"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <span className="font-semibold text-sm text-zen-charcoal block truncate">
                      {rev.master_outlet?.name_outlet || 'Zen Family Spa'}
                    </span>
                    <div className="mt-1">
                      <SmileScorePill score={rev.rating} lang={language} showLabel />
                    </div>
                  </div>
                  <span
                    className={`px-2.5 py-0.5 rounded-full text-[10px] font-semibold shrink-0 ${
                      rev.published
                        ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                        : 'bg-amber-50 text-amber-700 border border-amber-200'
                    }`}
                  >
                    {rev.published ? copy.published : copy.pendingMod}
                  </span>
                </div>

                <p className="text-xs text-zen-charcoal/85 leading-relaxed">{rev.comment}</p>

                {rev.photo_url && (
                  <img
                    src={rev.photo_url}
                    alt={rev.master_outlet?.name_outlet || 'Zen Family Spa'}
                    className="w-full h-32 object-cover rounded-xl border border-zen-sand/50"
                    loading="lazy"
                  />
                )}

                <p className="text-[11px] text-zen-charcoal/55 flex items-center gap-1">
                  <Calendar className="w-3 h-3" />
                  <span>
                    {new Date(rev.created_at).toLocaleDateString(
                      language === 'en' ? 'en-US' : 'id-ID',
                      { day: 'numeric', month: 'short', year: 'numeric' }
                    )}
                  </span>
                </p>
              </div>
            ))
          )}
        </div>

        {/* Footer */}
        <div className="bg-white px-5 py-3.5 border-t border-zen-sand/50 flex items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={onClose}
            className="flex-1 py-3 rounded-2xl border border-zen-sand/70 text-zen-charcoal text-xs sm:text-sm font-semibold hover:bg-zen-linen transition-colors"
          >
            {copy.closeBtn}
          </button>
          <button
            type="button"
            onClick={onOpenWriteReview}
            className="flex-1 py-3 rounded-2xl bg-zen-matcha hover:bg-zen-moss text-white text-xs sm:text-sm font-semibold inline-flex items-center justify-center gap-1.5 transition-colors shadow-sm"
          >
            <MessageSquarePlus className="w-4 h-4" />
            <span>{copy.writeReviewCta}</span>
          </button>
        </div>
      </div>
    </div>
  );
};
