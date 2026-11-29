import React, { useEffect, useState } from 'react';
import { Lock, MessageSquarePlus, Star } from 'lucide-react';
import { useLanguage } from '../lib/i18n';
import { appCopy } from '../lib/appTranslations';
import { getMyMemberRatings, getMyMemberTestimonials } from '../lib/supabaseClient';
import type { MemberRatingItem, WebMember, WebTestimonial } from '../types';

interface ActivityPageProps {
  memberProfile: WebMember | null;
  isAuthenticated: boolean;
  onOpenLogin: () => void;
  onOpenWriteReview: () => void;
}

export const ActivityPage: React.FC<ActivityPageProps> = ({
  memberProfile,
  isAuthenticated,
  onOpenLogin,
  onOpenWriteReview,
}) => {
  const { language } = useLanguage();
  const copy = appCopy[language].activity;
  const gateCopy = appCopy[language].authGate;

  const [tab, setTab] = useState<'ratings' | 'reviews'>('ratings');
  const [ratings, setRatings] = useState<MemberRatingItem[]>([]);
  const [reviews, setReviews] = useState<WebTestimonial[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!isAuthenticated || !memberProfile) return;
    setLoading(true);
    Promise.all([
      getMyMemberRatings(20),
      getMyMemberTestimonials(memberProfile.auth_user_id),
    ])
      .then(([rData, tData]) => {
        setRatings(rData);
        setReviews(tData);
      })
      .finally(() => setLoading(false));
  }, [isAuthenticated, memberProfile]);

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

  return (
    <div className="max-w-lg mx-auto px-4 py-6 space-y-5">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h1 className="font-serif text-2xl font-semibold text-zen-charcoal">{copy.title}</h1>
          <p className="text-sm text-zen-charcoal/70">{copy.subtitle}</p>
        </div>
        <button
          type="button"
          onClick={onOpenWriteReview}
          className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-zen-matcha text-white text-xs font-semibold hover:bg-zen-moss transition-colors shrink-0"
        >
          <MessageSquarePlus className="w-4 h-4" />
          <span>{copy.writeReviewCta}</span>
        </button>
      </div>

      {/* Sub Tabs */}
      <div className="grid grid-cols-2 bg-white p-1 rounded-2xl border border-zen-sand/50">
        <button
          type="button"
          onClick={() => setTab('ratings')}
          className={`py-2 rounded-xl text-xs font-semibold transition-colors ${
            tab === 'ratings' ? 'bg-zen-matcha text-white' : 'text-zen-charcoal/70'
          }`}
        >
          {copy.ratingsTab} ({ratings.length})
        </button>
        <button
          type="button"
          onClick={() => setTab('reviews')}
          className={`py-2 rounded-xl text-xs font-semibold transition-colors ${
            tab === 'reviews' ? 'bg-zen-matcha text-white' : 'text-zen-charcoal/70'
          }`}
        >
          {copy.reviewsTab} ({reviews.length})
        </button>
      </div>

      {loading ? (
        <div className="space-y-3">
          {[1, 2].map((i) => (
            <div key={i} className="h-24 rounded-2xl bg-white/70 animate-pulse border border-zen-sand/40" />
          ))}
        </div>
      ) : tab === 'ratings' ? (
        ratings.length === 0 ? (
          <div className="bg-white rounded-2xl p-8 text-center text-sm text-zen-charcoal/65 border border-zen-sand/50">
            {copy.emptyRatings}
          </div>
        ) : (
          <div className="space-y-3">
            {ratings.map((item) => (
              <div
                key={item.uid}
                className="bg-white rounded-2xl p-4 border border-zen-sand/50 shadow-sm space-y-2"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-semibold text-sm text-zen-charcoal">{item.name_outlet}</span>
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-zen-matcha/10 text-zen-moss text-xs font-semibold">
                    <Star className="w-3.5 h-3.5 fill-zen-matcha text-zen-matcha" />
                    {Number(item.avg_rate).toFixed(1)}
                  </span>
                </div>
                {item.notes && <p className="text-xs text-zen-charcoal/80">{item.notes}</p>}
                <p className="text-[11px] text-zen-charcoal/50">
                  {new Date(item.created_at).toLocaleDateString(
                    language === 'en' ? 'en-US' : 'id-ID',
                    { day: 'numeric', month: 'short', year: 'numeric' }
                  )}
                </p>
              </div>
            ))}
          </div>
        )
      ) : reviews.length === 0 ? (
        <div className="bg-white rounded-2xl p-8 text-center text-sm text-zen-charcoal/65 border border-zen-sand/50">
          {copy.emptyReviews}
        </div>
      ) : (
        <div className="space-y-3">
          {reviews.map((rev) => (
            <div
              key={rev.id}
              className="bg-white rounded-2xl p-4 border border-zen-sand/50 shadow-sm space-y-2"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="font-semibold text-sm text-zen-charcoal">
                  {rev.master_outlet?.name_outlet || 'Zen Family Spa'}
                </span>
                <span
                  className={`px-2 py-0.5 rounded-full text-[10px] font-semibold ${
                    rev.published
                      ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                      : 'bg-amber-50 text-amber-700 border border-amber-200'
                  }`}
                >
                  {rev.published ? copy.published : copy.pendingMod}
                </span>
              </div>
              <p className="text-xs text-zen-charcoal/80">{rev.comment}</p>
              <p className="text-[11px] text-zen-charcoal/50">
                {new Date(rev.created_at).toLocaleDateString(
                  language === 'en' ? 'en-US' : 'id-ID',
                  { day: 'numeric', month: 'short', year: 'numeric' }
                )}
              </p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
