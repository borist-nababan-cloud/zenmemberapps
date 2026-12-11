import React, { useCallback, useEffect, useState } from 'react';
import {
  AlertCircle,
  Calendar,
  ChevronRight,
  Home,
  Lock,
  MapPin,
  RefreshCw,
  Star,
  User as UserIcon,
} from 'lucide-react';
import { useLanguage } from '../lib/i18n';
import { appCopy } from '../lib/appTranslations';
import { formatVisitDate, getTherapistDeptLabel } from '../lib/guestRatingMeta';
import { getMemberGuestRatingsActivity } from '../lib/supabaseClient';
import type {
  PendingGuestRatingItem,
  RatedGuestRatingItem,
  WebMember,
} from '../types';
import { MemberRatingModal } from '../components/rating/MemberRatingModal';
import { RatedVisitDetailModal } from '../components/rating/RatedVisitDetailModal';
import { SmileScorePill } from '../components/rating/SmileRatingSelector';

interface ActivityPageProps {
  memberProfile: WebMember | null;
  isAuthenticated: boolean;
  onOpenLogin: () => void;
  onOpenWriteReview: () => void;
  onPendingCountChange?: (count: number) => void;
}

export const ActivityPage: React.FC<ActivityPageProps> = ({
  memberProfile,
  isAuthenticated,
  onOpenLogin,
  onOpenWriteReview,
  onPendingCountChange,
}) => {
  const { language } = useLanguage();
  const copy = appCopy[language].activity;
  const gateCopy = appCopy[language].authGate;

  const [tab, setTab] = useState<'pending' | 'rated'>('pending');
  const [pendingVisits, setPendingVisits] = useState<PendingGuestRatingItem[]>([]);
  const [ratedVisits, setRatedVisits] = useState<RatedGuestRatingItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [loadError, setLoadError] = useState(false);
  const [selectedPending, setSelectedPending] = useState<PendingGuestRatingItem | null>(null);
  const [selectedRated, setSelectedRated] = useState<RatedGuestRatingItem | null>(null);

  const loadActivity = useCallback(async () => {
    if (!isAuthenticated || !memberProfile) return;
    setLoading(true);
    setLoadError(false);
    try {
      const data = await getMemberGuestRatingsActivity(10);
      setPendingVisits(data.pending);
      setRatedVisits(data.rated);
      onPendingCountChange?.(data.pending_total_count);
    } catch (err) {
      console.warn('Error loading guest ratings activity:', err);
      setLoadError(true);
    } finally {
      setLoading(false);
    }
  }, [isAuthenticated, memberProfile, onPendingCountChange]);

  useEffect(() => {
    void loadActivity();
  }, [loadActivity]);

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
      {/* Page Header */}
      <div className="flex items-start justify-between gap-3">
        <div>
          <h1 className="font-serif text-2xl font-semibold text-zen-charcoal">{copy.title}</h1>
          <p className="text-sm text-zen-charcoal/70">{copy.subtitle}</p>
        </div>
        <button
          type="button"
          onClick={() => void loadActivity()}
          disabled={loading}
          className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-white border border-zen-sand/70 text-zen-charcoal text-xs font-semibold hover:border-zen-matcha transition-colors disabled:opacity-60 shrink-0"
        >
          <RefreshCw className={`w-3.5 h-3.5 text-zen-matcha ${loading ? 'animate-spin' : ''}`} />
          <span>{copy.refreshBtn}</span>
        </button>
      </div>

      {/* 2 Sub Tabs: To Rate | Already Rated */}
      <div className="grid grid-cols-2 bg-white p-1 rounded-2xl border border-zen-sand/50 shadow-sm">
        <button
          type="button"
          onClick={() => setTab('pending')}
          className={`py-2.5 px-2 rounded-xl text-xs font-semibold transition-colors inline-flex items-center justify-center gap-1.5 ${
            tab === 'pending' ? 'bg-zen-matcha text-white' : 'text-zen-charcoal/70'
          }`}
        >
          {pendingVisits.length > 0 && (
            <span
              className={`w-2 h-2 rounded-full shrink-0 ${
                tab === 'pending' ? 'bg-white' : 'bg-zen-matcha'
              }`}
            />
          )}
          <span className="truncate">
            {copy.toRateTab} ({pendingVisits.length})
          </span>
        </button>
        <button
          type="button"
          onClick={() => setTab('rated')}
          className={`py-2.5 px-2 rounded-xl text-xs font-semibold transition-colors inline-flex items-center justify-center gap-1.5 ${
            tab === 'rated' ? 'bg-zen-matcha text-white' : 'text-zen-charcoal/70'
          }`}
        >
          <span className="truncate">
            {copy.ratedTab} ({ratedVisits.length})
          </span>
        </button>
      </div>

      {loadError && (
        <div className="p-4 rounded-2xl bg-red-50 border border-red-200 flex items-center justify-between gap-3 text-xs text-red-700">
          <span className="flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{copy.loadError}</span>
          </span>
          <button
            type="button"
            onClick={() => void loadActivity()}
            className="font-semibold underline shrink-0"
          >
            {copy.refreshBtn}
          </button>
        </div>
      )}

      {loading && pendingVisits.length === 0 && ratedVisits.length === 0 ? (
        <div className="space-y-3">
          {[1, 2, 3].map((i) => (
            <div
              key={i}
              className="h-32 rounded-3xl bg-white/75 animate-pulse border border-zen-sand/40"
            />
          ))}
        </div>
      ) : tab === 'pending' ? (
        pendingVisits.length === 0 ? (
          <div className="bg-white rounded-3xl p-8 text-center text-sm text-zen-charcoal/70 border border-zen-sand/50 shadow-sm">
            {copy.emptyToRate}
          </div>
        ) : (
          <div className="space-y-3">
            {pendingVisits.map((item) => {
              const deptLabel = getTherapistDeptLabel(item.therapist?.departemen, language);
              return (
                <div
                  key={item.uid}
                  className="bg-white rounded-3xl p-4 sm:p-5 border border-zen-sand/50 shadow-sm space-y-3.5"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <h3 className="font-serif text-base font-semibold text-zen-charcoal truncate">
                        {item.outlet.name_outlet}
                      </h3>
                      <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-zen-charcoal/65 mt-1">
                        <span className="inline-flex items-center gap-1">
                          <Calendar className="w-3.5 h-3.5 text-zen-matcha shrink-0" />
                          <span>{formatVisitDate(item.tanggal, language)}</span>
                        </span>
                        {item.outlet.city && (
                          <span className="inline-flex items-center gap-1">
                            <MapPin className="w-3.5 h-3.5 text-zen-matcha shrink-0" />
                            <span>{item.outlet.city}</span>
                          </span>
                        )}
                      </div>
                    </div>

                    {item.room && (
                      <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-zen-linen border border-zen-sand/60 text-[11px] font-medium text-zen-charcoal shrink-0">
                        <Home className="w-3 h-3 text-zen-matcha" />
                        <span>
                          {copy.roomPrefix} {item.room.room_id}
                        </span>
                      </span>
                    )}
                  </div>

                  {/* Privacy-safe Therapist Mini Badge (code & ID only) */}
                  {item.therapist && (
                    <div className="p-2.5 rounded-2xl bg-zen-linen/65 border border-zen-sand/50 flex items-center gap-2.5 text-xs">
                      {item.therapist.photo_url ? (
                        <img
                          src={item.therapist.photo_url}
                          alt={copy.therapistLabel}
                          className="w-9 h-9 rounded-full object-cover border border-zen-matcha/40 shrink-0"
                        />
                      ) : (
                        <div className="w-9 h-9 rounded-full bg-zen-matcha/15 text-zen-moss flex items-center justify-center shrink-0">
                          <UserIcon className="w-4 h-4" />
                        </div>
                      )}
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-x-3 text-[11px] text-zen-charcoal/75">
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
                        {deptLabel && (
                          <p className="text-[11px] font-medium text-zen-moss truncate">
                            {deptLabel}
                          </p>
                        )}
                      </div>
                    </div>
                  )}

                  <button
                    type="button"
                    onClick={() => setSelectedPending(item)}
                    className="w-full py-3 rounded-2xl bg-zen-matcha hover:bg-zen-moss text-white text-xs sm:text-sm font-semibold flex items-center justify-center gap-1.5 transition-colors shadow-sm"
                  >
                    <Star className="w-4 h-4" />
                    <span>{copy.rateNowBtn}</span>
                  </button>
                </div>
              );
            })}
          </div>
        )
      ) : ratedVisits.length === 0 ? (
        <div className="bg-white rounded-3xl p-8 text-center text-sm text-zen-charcoal/70 border border-zen-sand/50 shadow-sm">
          {copy.emptyRated}
        </div>
      ) : (
        <div className="space-y-3">
          {ratedVisits.map((item) => (
            <button
              key={item.uid}
              type="button"
              onClick={() => setSelectedRated(item)}
              className="w-full text-left bg-white rounded-3xl p-4 sm:p-5 border border-zen-sand/50 hover:border-zen-matcha shadow-sm space-y-3 transition-colors"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <h3 className="font-serif text-base font-semibold text-zen-charcoal truncate">
                    {item.outlet.name_outlet}
                  </h3>
                  <p className="text-xs text-zen-charcoal/65 flex items-center gap-1.5 mt-0.5">
                    <Calendar className="w-3.5 h-3.5 text-zen-matcha shrink-0" />
                    <span>{formatVisitDate(item.tanggal, language)}</span>
                  </p>
                </div>

                <div className="flex items-center gap-1.5 shrink-0">
                  <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-zen-matcha/10 text-zen-moss text-xs font-bold">
                    <Star className="w-3.5 h-3.5 fill-zen-matcha text-zen-matcha" />
                    {Number(item.avg_rate).toFixed(1)}
                  </span>
                </div>
              </div>

              <div className="flex flex-wrap gap-1.5">
                <SmileScorePill score={item.outlet_rate} lang={language} prefix={copy.outletLabel} />
                <SmileScorePill score={item.tr_rate} lang={language} prefix={copy.therapistLabel} />
                <SmileScorePill score={item.room_rate} lang={language} prefix={copy.suiteLabel} />
              </div>

              <div className="pt-2.5 border-t border-zen-sand/40 flex items-center justify-between text-[11px] text-zen-charcoal/60">
                <span className="inline-flex items-center gap-1 font-medium">
                  <Lock className="w-3 h-3" />
                  <span>{copy.readOnlyBadge}</span>
                </span>
                <span className="inline-flex items-center gap-1 text-zen-moss font-semibold">
                  <span>{copy.viewDetailsBtn}</span>
                  <ChevronRight className="w-3.5 h-3.5" />
                </span>
              </div>
            </button>
          ))}
        </div>
      )}

      {/* Recent Limit Note */}
      <p className="text-center text-[11px] text-zen-charcoal/55 pt-1">{copy.recentLimitNote}</p>

      {/* In-App Rating Submission Modal */}
      <MemberRatingModal
        visit={selectedPending}
        memberProfile={memberProfile}
        onClose={() => setSelectedPending(null)}
        onSubmitted={() => {
          void loadActivity();
        }}
        onOpenWriteReview={onOpenWriteReview}
      />

      {/* Read-Only Submitted Rating Detail Modal */}
      <RatedVisitDetailModal
        item={selectedRated}
        onClose={() => setSelectedRated(null)}
      />
    </div>
  );
};
