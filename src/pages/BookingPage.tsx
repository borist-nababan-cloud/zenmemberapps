import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  AlertCircle,
  Calendar,
  CalendarCheck,
  CalendarPlus,
  CheckCircle2,
  Clock,
  HeartHandshake,
  Loader2,
  Lock,
  MapPin,
  MessageCircle,
  Plus,
  RefreshCw,
  ShieldAlert,
  Sparkles,
  Trash2,
  UserCheck,
  Users,
  X,
} from 'lucide-react';
import { toast } from 'sonner';
import { useLanguage } from '../lib/i18n';
import { appCopy } from '../lib/appTranslations';
import {
  cancelMemberBookingRequest,
  createMemberBookingRequest,
  getMyBookingOverview,
  supabase,
} from '../lib/supabaseClient';
import { OutletsSection } from '../components/web/OutletsSection';
import { BookingRequestChatDrawer } from '../components/booking/BookingRequestChatDrawer';
import type {
  BookingRequestGuestInput,
  MemberBookingOverview,
  MemberBookingRequest,
  MemberConfirmedBooking,
  Outlet,
  OutletFacility,
  WebMember,
} from '../types';

interface BookingPageProps {
  memberProfile: WebMember | null;
  outlets: Outlet[];
  outletFacilities: OutletFacility[];
  isLoadingOutlets: boolean;
  isAuthenticated: boolean;
  onOpenLogin: () => void;
  onGoToVerifyWa: () => void;
  onActiveRequestCountChange?: (count: number) => void;
}

type BookingSubTab = 'new' | 'my' | 'branches';

interface GuestDraft {
  localKey: string;
  guest_name: string;
  guest_gender: 'L' | 'P' | '';
  service_type: 'RF' | 'BM';
  preferred_therapist_gender: 'any' | 'female' | 'male';
  guest_notes: string;
}

function getWibTodayStr(): string {
  try {
    return new Intl.DateTimeFormat('en-CA', {
      timeZone: 'Asia/Jakarta',
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
    }).format(new Date());
  } catch {
    return new Date().toISOString().slice(0, 10);
  }
}

function addDaysToYmd(ymd: string, days: number): string {
  const [y, m, d] = ymd.split('-').map(Number);
  const dt = new Date(Date.UTC(y, (m || 1) - 1, d || 1));
  dt.setUTCDate(dt.getUTCDate() + days);
  return dt.toISOString().slice(0, 10);
}

const TIME_SLOTS: string[] = (() => {
  const slots: string[] = [];
  for (let h = 10; h <= 21; h += 1) {
    slots.push(`${String(h).padStart(2, '0')}:00`);
    if (h < 21) slots.push(`${String(h).padStart(2, '0')}:30`);
  }
  return slots;
})();

function mapMemberGender(g?: string | null): 'L' | 'P' | '' {
  if (g === 'male') return 'L';
  if (g === 'female') return 'P';
  return '';
}

export const BookingPage: React.FC<BookingPageProps> = ({
  memberProfile,
  outlets,
  outletFacilities,
  isLoadingOutlets,
  isAuthenticated,
  onOpenLogin,
  onGoToVerifyWa,
  onActiveRequestCountChange,
}) => {
  const { language } = useLanguage();
  const copy = appCopy[language].booking;
  const gateCopy = appCopy[language].authGate;

  const [subTab, setSubTab] = useState<BookingSubTab>('new');
  const todayWib = useMemo(() => getWibTodayStr(), []);
  const maxDateWib = useMemo(() => addDaysToYmd(todayWib, 60), [todayWib]);

  // New Booking Form State
  const [kodeOutlet, setKodeOutlet] = useState('');
  const [requestedDate, setRequestedDate] = useState(todayWib);
  const [requestedTime, setRequestedTime] = useState('14:00');
  const [notes, setNotes] = useState('');
  const [guests, setGuests] = useState<GuestDraft[]>([]);
  const [submitting, setSubmitting] = useState(false);

  // My Bookings Overview State
  const [overview, setOverview] = useState<MemberBookingOverview>({
    active_request_count: 0,
    requests: [],
    bookings: [],
  });
  const [loadingOverview, setLoadingOverview] = useState(false);
  const [chatRequestId, setChatRequestId] = useState<string | null>(null);
  const [cancelTarget, setCancelTarget] = useState<MemberBookingRequest | null>(null);
  const [cancelReason, setCancelReason] = useState('');
  const [cancelling, setCancelling] = useState(false);

  const isWaVerified = Boolean(memberProfile?.phone_otentication && memberProfile?.phone_wa);

  // Initialize branch & guest #1 from member profile
  useEffect(() => {
    if (!kodeOutlet && memberProfile?.preferred_outlet) {
      setKodeOutlet(memberProfile.preferred_outlet);
    }
  }, [memberProfile?.preferred_outlet, kodeOutlet]);

  useEffect(() => {
    if (guests.length > 0) return;
    setGuests([
      {
        localKey: 'guest-1',
        guest_name: memberProfile?.full_name || '',
        guest_gender: mapMemberGender(memberProfile?.gender),
        service_type: 'RF',
        preferred_therapist_gender: memberProfile?.wellness_notes?.preferred_therapist_gender || 'any',
        guest_notes: '',
      },
    ]);
  }, [memberProfile?.full_name, memberProfile?.gender, memberProfile?.wellness_notes?.preferred_therapist_gender, guests.length]);

  const loadOverview = useCallback(async () => {
    if (!isAuthenticated || !memberProfile) return;
    setLoadingOverview(true);
    try {
      const data = await getMyBookingOverview(20);
      setOverview(data);
      onActiveRequestCountChange?.(data.active_request_count);
    } catch (err) {
      console.warn('Error loading booking overview:', err);
    } finally {
      setLoadingOverview(false);
    }
  }, [isAuthenticated, memberProfile, onActiveRequestCountChange]);

  useEffect(() => {
    void loadOverview();
  }, [loadOverview]);

  // Realtime listener for member's web_booking_requests updates
  useEffect(() => {
    if (!isAuthenticated || !memberProfile?.auth_user_id) return;
    const channel = supabase
      .channel(`member_booking_reqs:${memberProfile.auth_user_id}`)
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'web_booking_requests',
          filter: `auth_user_id=eq.${memberProfile.auth_user_id}`,
        },
        () => {
          void loadOverview();
        }
      )
      .subscribe();

    return () => {
      void supabase.removeChannel(channel);
    };
  }, [isAuthenticated, memberProfile?.auth_user_id, loadOverview]);

  const activeChatRequest = useMemo(
    () => overview.requests.find((r) => r.id === chatRequestId) || null,
    [overview.requests, chatRequestId]
  );

  const handleAddGuest = () => {
    if (guests.length >= 20) return;
    setGuests((prev) => [
      ...prev,
      {
        localKey: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        guest_name: '',
        guest_gender: '',
        service_type: 'RF',
        preferred_therapist_gender: 'any',
        guest_notes: '',
      },
    ]);
  };

  const handleRemoveGuest = (localKey: string) => {
    setGuests((prev) => (prev.length <= 1 ? prev : prev.filter((g) => g.localKey !== localKey)));
  };

  const updateGuestField = <K extends keyof GuestDraft>(
    localKey: string,
    field: K,
    value: GuestDraft[K]
  ) => {
    setGuests((prev) =>
      prev.map((g) => (g.localKey === localKey ? { ...g, [field]: value } : g))
    );
  };

  const handleSubmitRequest = async (e: React.FormEvent) => {
    e.preventDefault();
    if (submitting || !isWaVerified) return;

    if (!kodeOutlet) {
      toast.error(copy.errSelectBranch);
      return;
    }

    const cleanGuests: BookingRequestGuestInput[] = [];
    for (const g of guests) {
      if (!g.guest_name.trim()) {
        toast.error(copy.errGuestName);
        return;
      }
      cleanGuests.push({
        guest_name: g.guest_name.trim(),
        guest_gender: g.guest_gender || null,
        service_type: g.service_type,
        preferred_therapist_gender: g.preferred_therapist_gender,
        guest_notes: g.guest_notes.trim() || null,
      });
    }

    setSubmitting(true);
    try {
      const res = await createMemberBookingRequest({
        kode_outlet: kodeOutlet,
        requested_date: requestedDate,
        requested_time: requestedTime,
        notes,
        guests: cleanGuests,
      });

      toast.success(copy.submitSuccess);
      setNotes('');
      setGuests([
        {
          localKey: `guest-${Date.now()}`,
          guest_name: memberProfile?.full_name || '',
          guest_gender: mapMemberGender(memberProfile?.gender),
          service_type: 'RF',
          preferred_therapist_gender:
            memberProfile?.wellness_notes?.preferred_therapist_gender || 'any',
          guest_notes: '',
        },
      ]);

      await loadOverview();
      setSubTab('my');
      setChatRequestId(res.id);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Failed to submit booking request.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleConfirmCancel = async () => {
    if (!cancelTarget || cancelling) return;
    setCancelling(true);
    try {
      await cancelMemberBookingRequest(cancelTarget.id, cancelReason);
      toast.success(copy.cancelSuccess);
      setCancelTarget(null);
      setCancelReason('');
      await loadOverview();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Failed to cancel booking request.');
    } finally {
      setCancelling(false);
    }
  };

  const handleSelectOutletFromBranches = (selectedKode: string) => {
    setKodeOutlet(selectedKode);
    if (!isAuthenticated) {
      onOpenLogin();
      return;
    }
    setSubTab('new');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const renderRequestBadge = (status: MemberBookingRequest['status']) => {
    switch (status) {
      case 'PENDING_CONFIRMATION':
        return (
          <span className="px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-amber-100 text-amber-800 border border-amber-200">
            {copy.statusPending}
          </span>
        );
      case 'IN_DISCUSSION':
        return (
          <span className="px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-sky-100 text-sky-800 border border-sky-200">
            {copy.statusInDiscussion}
          </span>
        );
      case 'APPROVED':
        return (
          <span className="px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-emerald-100 text-emerald-800 border border-emerald-200">
            {copy.statusApproved}
          </span>
        );
      case 'REJECTED':
        return (
          <span className="px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-rose-100 text-rose-800 border border-rose-200">
            {copy.statusRejected}
          </span>
        );
      default:
        return (
          <span className="px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-stone-100 text-stone-700 border border-stone-200">
            {copy.statusCancelled}
          </span>
        );
    }
  };

  const renderOfficialStatusBadge = (status: MemberConfirmedBooking['status']) => {
    switch (status) {
      case 'CONFIRMED':
        return (
          <span className="px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-emerald-100 text-emerald-800 border border-emerald-200">
            {copy.officialConfirmed}
          </span>
        );
      case 'CHECKED_IN':
        return (
          <span className="px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-sky-100 text-sky-800 border border-sky-200">
            {copy.officialCheckedIn}
          </span>
        );
      case 'COMPLETED':
        return (
          <span className="px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-stone-200 text-stone-800 border border-stone-300">
            {copy.officialCompleted}
          </span>
        );
      case 'NO_SHOW':
        return (
          <span className="px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-orange-100 text-orange-800 border border-orange-200">
            {copy.officialNoShow}
          </span>
        );
      default:
        return (
          <span className="px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-rose-100 text-rose-800 border border-rose-200">
            {copy.officialCancelled}
          </span>
        );
    }
  };

  const renderAuthGate = () => (
    <div className="max-w-md mx-auto px-4 py-10 text-center">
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

  return (
    <div className="pb-6">
      {/* Page Header & 3 Sub-Tabs */}
      <div className="max-w-lg mx-auto px-4 pt-6 space-y-4">
        <div className="flex items-start justify-between gap-3">
          <div>
            <h1 className="font-serif text-2xl font-semibold text-zen-charcoal">{copy.title}</h1>
            <p className="text-sm text-zen-charcoal/70">{copy.subtitle}</p>
          </div>
          {isAuthenticated && subTab === 'my' && (
            <button
              type="button"
              onClick={() => void loadOverview()}
              disabled={loadingOverview}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-white border border-zen-sand/70 text-zen-charcoal text-xs font-semibold hover:border-zen-matcha transition-colors disabled:opacity-60 shrink-0"
            >
              <RefreshCw
                className={`w-3.5 h-3.5 text-zen-matcha ${loadingOverview ? 'animate-spin' : ''}`}
              />
              <span>{copy.refreshBtn}</span>
            </button>
          )}
        </div>

        {/* 3 Sub-Tabs */}
        <div className="grid grid-cols-3 bg-white p-1 rounded-2xl border border-zen-sand/50 shadow-sm gap-1">
          <button
            type="button"
            onClick={() => setSubTab('new')}
            className={`py-2.5 px-2 rounded-xl text-xs font-semibold transition-colors inline-flex items-center justify-center gap-1.5 ${
              subTab === 'new' ? 'bg-zen-matcha text-white' : 'text-zen-charcoal/70'
            }`}
          >
            <CalendarPlus className="w-3.5 h-3.5 shrink-0" />
            <span className="truncate">{copy.newTab}</span>
          </button>

          <button
            type="button"
            onClick={() => setSubTab('my')}
            className={`py-2.5 px-2 rounded-xl text-xs font-semibold transition-colors inline-flex items-center justify-center gap-1.5 ${
              subTab === 'my' ? 'bg-zen-matcha text-white' : 'text-zen-charcoal/70'
            }`}
          >
            <CalendarCheck className="w-3.5 h-3.5 shrink-0" />
            <span className="truncate">{copy.myBookingsTab}</span>
            {overview.active_request_count > 0 && (
              <span
                className={`px-1.5 py-0.5 rounded-full text-[10px] font-bold leading-none ${
                  subTab === 'my' ? 'bg-white text-zen-moss' : 'bg-amber-500 text-white'
                }`}
              >
                {overview.active_request_count}
              </span>
            )}
          </button>

          <button
            type="button"
            onClick={() => setSubTab('branches')}
            className={`py-2.5 px-2 rounded-xl text-xs font-semibold transition-colors inline-flex items-center justify-center gap-1.5 ${
              subTab === 'branches' ? 'bg-zen-matcha text-white' : 'text-zen-charcoal/70'
            }`}
          >
            <MapPin className="w-3.5 h-3.5 shrink-0" />
            <span className="truncate">{copy.branchesTab}</span>
          </button>
        </div>
      </div>

      {/* Tab 1: New Booking */}
      {subTab === 'new' && (
        <div className="max-w-lg mx-auto px-4 pt-4">
          {!isAuthenticated || !memberProfile ? (
            renderAuthGate()
          ) : !isWaVerified ? (
            /* Mandatory WhatsApp Verification Gate */
            <div className="bg-white rounded-3xl p-6 sm:p-7 border border-amber-200 shadow-sm space-y-4 text-center">
              <div className="w-14 h-14 rounded-2xl bg-amber-50 text-amber-600 border border-amber-200 flex items-center justify-center mx-auto">
                <ShieldAlert className="w-7 h-7" />
              </div>
              <div className="space-y-1.5">
                <h2 className="font-serif text-xl font-semibold text-zen-charcoal">
                  {copy.waGateTitle}
                </h2>
                <p className="text-xs sm:text-sm text-zen-charcoal/70 leading-relaxed">
                  {copy.waGateDesc}
                </p>
              </div>
              <button
                type="button"
                onClick={onGoToVerifyWa}
                className="w-full py-3.5 rounded-2xl bg-zen-matcha hover:bg-zen-moss text-white font-semibold text-sm flex items-center justify-center gap-2 transition-colors shadow-sm"
              >
                <MessageCircle className="w-4 h-4" />
                <span>{copy.waGateBtn}</span>
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmitRequest} className="space-y-4">
              {/* Pre-Confirmation Education Banner */}
              <div className="rounded-2xl bg-zen-matcha/10 border border-zen-matcha/30 p-3.5 flex items-start gap-2.5 text-xs text-zen-charcoal/85">
                <Sparkles className="w-4 h-4 text-zen-moss shrink-0 mt-0.5" />
                <div className="space-y-1">
                  <p className="leading-relaxed">{copy.preConfirmNotice}</p>
                  <p className="text-[11px] text-zen-moss font-medium">{copy.activeLimitInfo}</p>
                </div>
              </div>

              {/* Branch, Date & Time */}
              <section className="bg-white rounded-3xl p-5 border border-zen-sand/50 shadow-sm space-y-4">
                <div>
                  <label className="block text-xs font-semibold text-zen-charcoal mb-1.5">
                    {copy.branchLabel} <span className="text-red-500">*</span>
                  </label>
                  <select
                    required
                    value={kodeOutlet}
                    onChange={(e) => setKodeOutlet(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-zen-sand/70 bg-zen-linen/40 text-sm text-zen-charcoal focus:outline-none focus:border-zen-matcha"
                  >
                    <option value="">{copy.selectBranchPlaceholder}</option>
                    {outlets.map((o) => (
                      <option key={o.kode_outlet} value={o.kode_outlet}>
                        {o.name_outlet} {o.city ? `(${o.city})` : ''}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-zen-charcoal mb-1.5">
                      {copy.dateLabel} <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="date"
                      required
                      min={todayWib}
                      max={maxDateWib}
                      value={requestedDate}
                      onChange={(e) => setRequestedDate(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-zen-sand/70 bg-zen-linen/40 text-sm text-zen-charcoal focus:outline-none focus:border-zen-matcha"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-zen-charcoal mb-1.5">
                      {copy.timeLabel} <span className="text-red-500">*</span>
                    </label>
                    <select
                      value={requestedTime}
                      onChange={(e) => setRequestedTime(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-zen-sand/70 bg-zen-linen/40 text-sm text-zen-charcoal focus:outline-none focus:border-zen-matcha"
                    >
                      {TIME_SLOTS.map((slot) => (
                        <option key={slot} value={slot}>
                          {slot} WIB
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
              </section>

              {/* Multi-Guest List */}
              <section className="bg-white rounded-3xl p-5 border border-zen-sand/50 shadow-sm space-y-4">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2 text-zen-moss font-semibold text-sm">
                    <Users className="w-4 h-4" />
                    <span>
                      {copy.guestsTitle} ({guests.length})
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={handleAddGuest}
                    disabled={guests.length >= 20}
                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-zen-matcha/15 hover:bg-zen-matcha/25 text-zen-moss text-xs font-semibold transition-colors disabled:opacity-50"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>{copy.addGuestBtn}</span>
                  </button>
                </div>

                <div className="space-y-3">
                  {guests.map((g, idx) => (
                    <div
                      key={g.localKey}
                      className="rounded-2xl border border-zen-sand/60 bg-zen-linen/35 p-3.5 space-y-3"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-bold text-zen-charcoal">
                          {copy.guestPrefix} #{idx + 1}
                        </span>
                        {guests.length > 1 && (
                          <button
                            type="button"
                            onClick={() => handleRemoveGuest(g.localKey)}
                            className="p-1 text-rose-600 hover:bg-rose-50 rounded-lg transition-colors"
                            aria-label="Remove guest"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                        <div>
                          <label className="block text-[11px] font-medium text-zen-charcoal/80 mb-1">
                            {copy.guestNameLabel} <span className="text-red-500">*</span>
                          </label>
                          <input
                            type="text"
                            required
                            value={g.guest_name}
                            onChange={(e) =>
                              updateGuestField(g.localKey, 'guest_name', e.target.value)
                            }
                            placeholder={copy.guestNamePlaceholder}
                            className="w-full px-3 py-2 rounded-xl border border-zen-sand/70 bg-white text-xs text-zen-charcoal focus:outline-none focus:border-zen-matcha"
                          />
                        </div>

                        <div>
                          <label className="block text-[11px] font-medium text-zen-charcoal/80 mb-1">
                            {copy.guestGenderLabel}
                          </label>
                          <select
                            value={g.guest_gender}
                            onChange={(e) =>
                              updateGuestField(
                                g.localKey,
                                'guest_gender',
                                e.target.value as 'L' | 'P' | ''
                              )
                            }
                            className="w-full px-3 py-2 rounded-xl border border-zen-sand/70 bg-white text-xs text-zen-charcoal focus:outline-none focus:border-zen-matcha"
                          >
                            <option value="">{copy.genderNone}</option>
                            <option value="P">{copy.genderFemale}</option>
                            <option value="L">{copy.genderMale}</option>
                          </select>
                        </div>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                        <div>
                          <label className="block text-[11px] font-medium text-zen-charcoal/80 mb-1">
                            {copy.serviceTypeLabel}
                          </label>
                          <div className="grid grid-cols-2 gap-1.5">
                            {(['RF', 'BM'] as const).map((svc) => (
                              <button
                                key={svc}
                                type="button"
                                onClick={() => updateGuestField(g.localKey, 'service_type', svc)}
                                className={`py-2 px-2 rounded-xl text-[11px] font-semibold border transition-colors ${
                                  g.service_type === svc
                                    ? 'bg-zen-matcha text-white border-zen-matcha'
                                    : 'bg-white text-zen-charcoal border-zen-sand/70'
                                }`}
                              >
                                {svc === 'RF' ? 'Reflexology (RF)' : 'Body Massage (BM)'}
                              </button>
                            ))}
                          </div>
                        </div>

                        <div>
                          <label className="block text-[11px] font-medium text-zen-charcoal/80 mb-1">
                            {copy.therapistGenderPrefLabel}
                          </label>
                          <select
                            value={g.preferred_therapist_gender}
                            onChange={(e) =>
                              updateGuestField(
                                g.localKey,
                                'preferred_therapist_gender',
                                e.target.value as 'any' | 'female' | 'male'
                              )
                            }
                            className="w-full px-3 py-2 rounded-xl border border-zen-sand/70 bg-white text-xs text-zen-charcoal focus:outline-none focus:border-zen-matcha"
                          >
                            <option value="any">{copy.prefAny}</option>
                            <option value="female">{copy.prefFemale}</option>
                            <option value="male">{copy.prefMale}</option>
                          </select>
                        </div>
                      </div>

                      <div>
                        <label className="block text-[11px] font-medium text-zen-charcoal/80 mb-1">
                          {copy.guestNotesLabel}
                        </label>
                        <input
                          type="text"
                          value={g.guest_notes}
                          onChange={(e) =>
                            updateGuestField(g.localKey, 'guest_notes', e.target.value)
                          }
                          placeholder={copy.guestNotesPlaceholder}
                          className="w-full px-3 py-2 rounded-xl border border-zen-sand/70 bg-white text-xs text-zen-charcoal focus:outline-none focus:border-zen-matcha"
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </section>

              {/* Additional Notes & Wellness Snapshot Info */}
              <section className="bg-white rounded-3xl p-5 border border-zen-sand/50 shadow-sm space-y-3">
                <div>
                  <label className="block text-xs font-semibold text-zen-charcoal mb-1.5">
                    {copy.overallNotesLabel}
                  </label>
                  <textarea
                    rows={2}
                    maxLength={500}
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    placeholder={copy.overallNotesPlaceholder}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-zen-sand/70 bg-zen-linen/40 text-xs sm:text-sm text-zen-charcoal focus:outline-none focus:border-zen-matcha"
                  />
                </div>

                <div className="rounded-xl bg-zen-linen/60 border border-zen-sand/50 px-3 py-2.5 flex items-start gap-2 text-[11px] text-zen-charcoal/75">
                  <HeartHandshake className="w-4 h-4 text-zen-matcha shrink-0 mt-0.5" />
                  <span>{copy.wellnessAttachedNote}</span>
                </div>
              </section>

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
                    <CalendarPlus className="w-4 h-4" />
                    <span>{copy.submitRequestBtn}</span>
                  </>
                )}
              </button>
            </form>
          )}
        </div>
      )}

      {/* Tab 2: My Bookings */}
      {subTab === 'my' && (
        <div className="max-w-lg mx-auto px-4 pt-4 space-y-6">
          {!isAuthenticated || !memberProfile ? (
            renderAuthGate()
          ) : loadingOverview && overview.requests.length === 0 && overview.bookings.length === 0 ? (
            <div className="space-y-3">
              {[1, 2].map((i) => (
                <div
                  key={i}
                  className="h-32 rounded-3xl bg-white/75 animate-pulse border border-zen-sand/40"
                />
              ))}
            </div>
          ) : (
            <>
              {/* Section 1: Pre-Confirmation Requests */}
              <div className="space-y-3">
                <h2 className="font-serif text-lg font-semibold text-zen-charcoal">
                  {copy.requestsSectionTitle}
                </h2>
                {overview.requests.length === 0 ? (
                  <div className="bg-white rounded-3xl p-6 text-center text-xs sm:text-sm text-zen-charcoal/70 border border-zen-sand/50 shadow-sm">
                    {copy.emptyRequests}
                  </div>
                ) : (
                  overview.requests.map((req) => {
                    const canCancel =
                      req.status === 'PENDING_CONFIRMATION' || req.status === 'IN_DISCUSSION';
                    return (
                      <div
                        key={req.id}
                        className="bg-white rounded-3xl p-4 sm:p-5 border border-zen-sand/50 shadow-sm space-y-3"
                      >
                        <div className="flex items-start justify-between gap-2">
                          <div className="min-w-0">
                            <div className="flex items-center gap-2 flex-wrap">
                              <code className="text-[11px] font-mono font-bold text-zen-moss bg-zen-matcha/10 px-2 py-0.5 rounded">
                                {req.request_number}
                              </code>
                              {req.unread_by_member && (
                                <span className="px-2 py-0.5 rounded-full bg-rose-500 text-white text-[10px] font-bold animate-pulse">
                                  {copy.unreadMsgBadge}
                                </span>
                              )}
                            </div>
                            <h3 className="font-serif text-base font-semibold text-zen-charcoal mt-1 truncate">
                              {req.name_outlet}
                            </h3>
                          </div>
                          {renderRequestBadge(req.status)}
                        </div>

                        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-zen-charcoal/70">
                          <span className="inline-flex items-center gap-1">
                            <Calendar className="w-3.5 h-3.5 text-zen-matcha" />
                            {req.requested_date}
                          </span>
                          <span className="inline-flex items-center gap-1">
                            <Clock className="w-3.5 h-3.5 text-zen-matcha" />
                            {req.requested_time} WIB
                          </span>
                          <span className="inline-flex items-center gap-1">
                            <Users className="w-3.5 h-3.5 text-zen-matcha" />
                            {req.guest_count} {copy.guestCountUnit}
                          </span>
                        </div>

                        {req.guests_payload && req.guests_payload.length > 0 && (
                          <div className="flex flex-wrap gap-1.5">
                            {req.guests_payload.map((g, idx) => (
                              <span
                                key={idx}
                                className="px-2.5 py-1 rounded-full bg-zen-linen border border-zen-sand/60 text-[11px] text-zen-charcoal"
                              >
                                {g.guest_name} • <strong>{g.service_type}</strong>
                              </span>
                            ))}
                          </div>
                        )}

                        {req.status === 'APPROVED' && req.posted_booking_number && (
                          <div className="rounded-xl bg-emerald-50 border border-emerald-200 px-3 py-2 flex items-center justify-between text-xs text-emerald-800">
                            <span className="inline-flex items-center gap-1.5 font-medium">
                              <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                              {copy.officialCodeLabel}
                            </span>
                            <code className="font-mono font-bold">{req.posted_booking_number}</code>
                          </div>
                        )}

                        {req.status === 'REJECTED' && req.rejection_reason && (
                          <div className="rounded-xl bg-rose-50 border border-rose-200 px-3 py-2 flex items-start gap-2 text-xs text-rose-700">
                            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                            <span>{req.rejection_reason}</span>
                          </div>
                        )}

                        <div className="flex flex-wrap items-center gap-2 pt-1">
                          {req.chat_room_id && (
                            <button
                              type="button"
                              onClick={() => setChatRequestId(req.id)}
                              className="flex-1 py-2.5 px-3 rounded-xl bg-zen-matcha hover:bg-zen-moss text-white text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors"
                            >
                              <MessageCircle className="w-3.5 h-3.5" />
                              <span>{copy.chatReceptionBtn}</span>
                            </button>
                          )}

                          {canCancel && (
                            <button
                              type="button"
                              onClick={() => setCancelTarget(req)}
                              className="py-2.5 px-3 rounded-xl border border-rose-200 text-rose-600 hover:bg-rose-50 text-xs font-semibold transition-colors"
                            >
                              {copy.cancelRequestBtn}
                            </button>
                          )}
                        </div>
                      </div>
                    );
                  })
                )}
              </div>

              {/* Section 2: Confirmed Official Bookings */}
              <div className="space-y-3">
                <h2 className="font-serif text-lg font-semibold text-zen-charcoal">
                  {copy.confirmedSectionTitle}
                </h2>
                {overview.bookings.length === 0 ? (
                  <div className="bg-white rounded-3xl p-6 text-center text-xs sm:text-sm text-zen-charcoal/70 border border-zen-sand/50 shadow-sm">
                    {copy.emptyConfirmed}
                  </div>
                ) : (
                  overview.bookings.map((bk) => (
                    <div
                      key={bk.id}
                      className="bg-white rounded-3xl p-4 sm:p-5 border border-zen-sand/50 shadow-sm space-y-3"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <code className="text-xs font-mono font-bold text-zen-moss bg-zen-matcha/10 px-2.5 py-0.5 rounded">
                            {bk.booking_number}
                          </code>
                          <h3 className="font-serif text-base font-semibold text-zen-charcoal mt-1 truncate">
                            {bk.name_outlet}
                          </h3>
                        </div>
                        {renderOfficialStatusBadge(bk.status)}
                      </div>

                      <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-zen-charcoal/70">
                        <span className="inline-flex items-center gap-1">
                          <Calendar className="w-3.5 h-3.5 text-zen-matcha" />
                          {bk.booking_date}
                        </span>
                        <span className="inline-flex items-center gap-1">
                          <Clock className="w-3.5 h-3.5 text-zen-matcha" />
                          {bk.booking_time} WIB
                        </span>
                        <span className="inline-flex items-center gap-1">
                          <Users className="w-3.5 h-3.5 text-zen-matcha" />
                          {bk.guest_count} {copy.guestCountUnit}
                        </span>
                      </div>

                      {bk.guests && bk.guests.length > 0 && (
                        <div className="space-y-1.5 pt-1 border-t border-zen-sand/40">
                          {bk.guests.map((g) => (
                            <div
                              key={g.id}
                              className="flex items-center justify-between gap-2 text-xs text-zen-charcoal/80"
                            >
                              <span className="truncate">
                                {g.guest_order}. {g.guest_name} ({g.service_type})
                              </span>
                              <span
                                className={`inline-flex items-center gap-1 text-[11px] shrink-0 ${
                                  g.therapist_assigned ? 'text-emerald-700' : 'text-zen-charcoal/55'
                                }`}
                              >
                                <UserCheck className="w-3 h-3" />
                                {g.therapist_assigned
                                  ? copy.therapistAssignedYes
                                  : copy.therapistAssignedSoon}
                              </span>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  ))
                )}
              </div>
            </>
          )}
        </div>
      )}

      {/* Tab 3: Branches (Relocated OutletsSection with Book button) */}
      {subTab === 'branches' && (
        <OutletsSection
          outlets={outlets}
          outletFacilities={outletFacilities}
          isLoading={isLoadingOutlets}
          showBookButton
          bookButtonLabel={copy.bookThisBranchBtn}
          compactTop
          onSelectOutlet={handleSelectOutletFromBranches}
        />
      )}

      {/* Realtime Pre-Confirmation Chat Drawer */}
      {memberProfile && (
        <BookingRequestChatDrawer
          request={activeChatRequest}
          memberProfile={memberProfile}
          onClose={() => setChatRequestId(null)}
          onRoomActivity={() => void loadOverview()}
        />
      )}

      {/* Cancel Request Confirmation Dialog */}
      {cancelTarget && (
        <div
          className="fixed inset-0 z-50 bg-black/55 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => {
            if (!cancelling) setCancelTarget(null);
          }}
        >
          <div
            className="bg-white rounded-3xl max-w-md w-full p-6 border border-zen-sand/60 shadow-2xl space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-2">
              <h3 className="font-serif text-lg font-semibold text-zen-charcoal">
                {copy.cancelConfirmTitle}
              </h3>
              <button
                type="button"
                disabled={cancelling}
                onClick={() => setCancelTarget(null)}
                className="p-1.5 rounded-full hover:bg-zen-linen text-zen-charcoal/60"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <p className="text-xs sm:text-sm text-zen-charcoal/70 leading-relaxed">
              {copy.cancelConfirmDesc} ({cancelTarget.request_number})
            </p>

            <textarea
              rows={2}
              value={cancelReason}
              onChange={(e) => setCancelReason(e.target.value)}
              placeholder={copy.cancelReasonPlaceholder}
              className="w-full px-3.5 py-2.5 rounded-xl border border-zen-sand/70 bg-zen-linen/40 text-xs sm:text-sm focus:outline-none focus:border-zen-matcha"
            />

            <div className="flex items-center justify-end gap-2 pt-1">
              <button
                type="button"
                disabled={cancelling}
                onClick={() => setCancelTarget(null)}
                className="px-4 py-2.5 rounded-xl border border-zen-sand/70 text-xs font-semibold text-zen-charcoal"
              >
                {copy.keepRequestBtn}
              </button>
              <button
                type="button"
                disabled={cancelling}
                onClick={handleConfirmCancel}
                className="px-4 py-2.5 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-semibold flex items-center gap-1.5 disabled:opacity-60"
              >
                {cancelling && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                <span>{copy.confirmCancelBtn}</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
