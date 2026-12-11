import { useEffect, useState } from 'react';
import type { User } from '@supabase/supabase-js';
import { Toaster, toast } from 'sonner';
import {
  supabase,
  fetchPublicOutlets,
  fetchPublicServices,
  fetchHoldingContact,
  fetchOutletFacilities,
  fetchMemberProfile,
  getMemberPendingRatingCount,
  getMyBookingOverview,
  recordMemberAppTelemetry,
  saveMemberFcmToken,
} from './lib/supabaseClient';
import { LanguageProvider } from './lib/i18n';
import {
  getAppPlatform,
  registerNativeAuthDeepLinkListener,
  registerNativePushNotifications,
  signInWithGoogleOAuth,
} from './lib/nativeBridge';
import type { Outlet, OutletFacility, Service, WebMember } from './types';

import { AppHeader } from './components/AppHeader';
import { BottomNav, type AppTab } from './components/BottomNav';
import { LoginView } from './components/LoginView';

import { HeroSection } from './components/web/HeroSection';
import { NewsPromoSection } from './components/web/NewsPromoSection';
import { PhilosophySection } from './components/web/PhilosophySection';
import { ServicesSection } from './components/web/ServicesSection';
import { OutletsSection } from './components/web/OutletsSection';
import { GallerySection } from './components/web/GallerySection';
import { TestimonialsSection } from './components/web/TestimonialsSection';
import { Footer } from './components/web/Footer';
import { FloatingChatWidget } from './components/web/FloatingChatWidget';
import { TestimonialModal } from './components/web/TestimonialModal';
import { MyPublicReviewsModal } from './components/MyPublicReviewsModal';

import { MemberCardPage } from './pages/MemberCardPage';
import { BookingPage } from './pages/BookingPage';
import { ActivityPage } from './pages/ActivityPage';
import { AccountPage } from './pages/AccountPage';
import { LegalPages, type LegalPageType } from './pages/LegalPages';
import { MemberHomeBanner } from './components/MemberHomeBanner';

function detectLegalPageFromPath(): LegalPageType | null {
  if (typeof window === 'undefined') return null;
  const path = window.location.pathname.toLowerCase();
  if (path.startsWith('/privacy-policy')) return 'privacy';
  if (path.startsWith('/terms-of-service')) return 'terms';
  if (path.startsWith('/account-deletion')) return 'deletion';
  return null;
}

export function App() {
  const [outlets, setOutlets] = useState<Outlet[]>([]);
  const [services, setServices] = useState<Service[]>([]);
  const [holdingContact, setHoldingContact] = useState<Outlet | null>(null);
  const [outletFacilities, setOutletFacilities] = useState<OutletFacility[]>([]);
  const [isLoadingOutlets, setIsLoadingOutlets] = useState(true);
  const [isLoadingServices, setIsLoadingServices] = useState(true);

  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [memberProfile, setMemberProfile] = useState<WebMember | null>(null);
  const [authChecked, setAuthChecked] = useState(false);

  const [showLoginScreen, setShowLoginScreen] = useState<boolean>(true);
  const [activeTab, setActiveTab] = useState<AppTab>('home');
  const [legalPage, setLegalPage] = useState<LegalPageType | null>(() => detectLegalPageFromPath());
  const [isTestimonialModalOpen, setIsTestimonialModalOpen] = useState(false);
  const [isMyReviewsModalOpen, setIsMyReviewsModalOpen] = useState(false);
  const [testimonialRefreshKey, setTestimonialRefreshKey] = useState(0);
  const [pendingRatingCount, setPendingRatingCount] = useState(0);
  const [activeBookingCount, setActiveBookingCount] = useState(0);
  const [accountInitialSubTab, setAccountInitialSubTab] = useState<'profile' | 'wellness'>('profile');
  const [accountSubTabKey, setAccountSubTabKey] = useState(0);

  const openLegalPage = (page: LegalPageType) => {
    setLegalPage(page);
    if (typeof window !== 'undefined') {
      const targetPath =
        page === 'privacy'
          ? '/privacy-policy'
          : page === 'terms'
            ? '/terms-of-service'
            : '/account-deletion';
      if (window.location.pathname !== targetPath) {
        window.history.pushState({ legalPage: page }, '', targetPath);
      }
    }
  };

  const closeLegalPage = () => {
    setLegalPage(null);
    if (typeof window !== 'undefined') {
      const path = window.location.pathname.toLowerCase();
      if (
        path.startsWith('/privacy-policy') ||
        path.startsWith('/terms-of-service') ||
        path.startsWith('/account-deletion')
      ) {
        window.history.pushState({}, '', '/');
      }
    }
  };

  const syncMember = async (user: User) => {
    try {
      const profile = await fetchMemberProfile(
        user.id,
        user.email,
        user.user_metadata?.full_name,
        user.user_metadata?.avatar_url
      );
      setMemberProfile(profile);
      void recordMemberAppTelemetry(user.id, getAppPlatform());
      void getMemberPendingRatingCount().then(setPendingRatingCount);
      void getMyBookingOverview(10)
        .then((res) => setActiveBookingCount(res.active_request_count))
        .catch(() => {});
    } catch (err) {
      console.warn('Failed to sync member profile:', err);
    }
  };

  useEffect(() => {
    const onPopState = () => {
      setLegalPage(detectLegalPageFromPath());
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  useEffect(() => {
    supabase.auth
      .getSession()
      .then(({ data: { session } }) => {
        const user = session?.user ?? null;
        setCurrentUser(user);
        if (user) {
          setShowLoginScreen(false);
          void syncMember(user);
        }
        setAuthChecked(true);
      })
      .catch(() => {
        setAuthChecked(true);
      });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      const user = session?.user ?? null;
      setCurrentUser(user);
      if (user) {
        setShowLoginScreen(false);
        void syncMember(user);
      } else {
        setMemberProfile(null);
        setPendingRatingCount(0);
        setActiveBookingCount(0);
      }
    });

    const unregisterDeepLink = registerNativeAuthDeepLinkListener(() => {
      setShowLoginScreen(false);
    });

    return () => {
      subscription.unsubscribe();
      unregisterDeepLink();
    };
  }, []);

  useEffect(() => {
    if (!currentUser?.id) return;
    let cleanupPush: (() => void) | undefined;
    let active = true;

    void registerNativePushNotifications({
      onToken: async (token) => {
        if (!active) return;
        await saveMemberFcmToken(currentUser.id, token);
        setMemberProfile((prev) => (prev ? { ...prev, fcm_token: token } : prev));
      },
      onForegroundNotification: (n) => {
        if (n.title || n.body) {
          toast.info(n.title || 'Zen Members', {
            description: n.body,
          });
        }
      },
      onNotificationTap: (data) => {
        const tab = data?.tab;
        if (tab === 'card' || tab === 'book' || tab === 'activity' || tab === 'account') {
          setActiveTab(tab);
        } else if (tab === 'wellness') {
          setAccountInitialSubTab('wellness');
          setAccountSubTabKey((k) => k + 1);
          setActiveTab('account');
        } else {
          setActiveTab('home');
        }
      },
    }).then((cleanup) => {
      if (active) {
        cleanupPush = cleanup;
      } else {
        cleanup();
      }
    });

    return () => {
      active = false;
      cleanupPush?.();
    };
  }, [currentUser?.id]);

  useEffect(() => {
    async function loadPublicData() {
      fetchHoldingContact().then(setHoldingContact);

      setIsLoadingOutlets(true);
      const outletsData = await fetchPublicOutlets();
      setOutlets(outletsData);
      setIsLoadingOutlets(false);

      setIsLoadingServices(true);
      const servicesData = await fetchPublicServices();
      setServices(servicesData);
      setIsLoadingServices(false);

      fetchOutletFacilities().then(setOutletFacilities);
    }
    void loadPublicData();
  }, []);

  const handleLogout = async () => {
    await supabase.auth.signOut();
    setCurrentUser(null);
    setMemberProfile(null);
    setPendingRatingCount(0);
    setActiveBookingCount(0);
    setActiveTab('home');
    setShowLoginScreen(true);
  };

  const openAccountProfileForWa = () => {
    setAccountInitialSubTab('profile');
    setAccountSubTabKey((k) => k + 1);
    setActiveTab('account');
  };

  const handleScrollTo = (id: string) => {
    setActiveTab('home');
    setTimeout(() => {
      const el = document.getElementById(id);
      if (el) el.scrollIntoView({ behavior: 'smooth' });
    }, 60);
  };

  return (
    <LanguageProvider>
      <Toaster position="top-center" richColors />

      {legalPage ? (
        <LegalPages
          page={legalPage}
          onBack={closeLegalPage}
          onSwitchPage={(p) => openLegalPage(p)}
        />
      ) : !authChecked ? (
        <div className="min-h-screen bg-zen-linen flex items-center justify-center">
          <img
            src="/Logo150x150.png"
            alt="Zen Family Spa"
            className="w-16 h-16 rounded-full animate-pulse border border-zen-sand"
          />
        </div>
      ) : showLoginScreen && !currentUser ? (
        <LoginView
          onContinueAsGuest={() => setShowLoginScreen(false)}
          onOpenLegal={openLegalPage}
        />
      ) : (
        <div className="min-h-screen flex flex-col bg-zen-linen text-zen-charcoal pb-20">
          <AppHeader
            memberProfile={memberProfile}
            isAuthenticated={!!currentUser}
            onOpenLogin={() => setShowLoginScreen(true)}
            onGoToAccount={() => {
              setAccountInitialSubTab('profile');
              setAccountSubTabKey((k) => k + 1);
              setActiveTab('account');
            }}
          />

          <main className="flex-1">
            {activeTab === 'home' && (
              currentUser ? (
                <>
                  <MemberHomeBanner
                    memberProfile={memberProfile}
                    outlets={outlets}
                    onBookNow={() => setActiveTab('book')}
                    onOpenCard={() => setActiveTab('card')}
                    onVerifyWa={openAccountProfileForWa}
                  />
                  <NewsPromoSection />
                  <ServicesSection
                    services={services}
                    isLoading={isLoadingServices}
                  />
                  <Footer holdingContact={holdingContact} />
                </>
              ) : (
                <>
                  <HeroSection
                    onBookClick={() => handleScrollTo('outlets')}
                  />
                  <NewsPromoSection />
                  <PhilosophySection />
                  <ServicesSection
                    services={services}
                    isLoading={isLoadingServices}
                  />
                  <OutletsSection
                    outlets={outlets}
                    outletFacilities={outletFacilities}
                    isLoading={isLoadingOutlets}
                    onSelectOutlet={() => handleScrollTo('outlets')}
                  />
                  <GallerySection />
                  <TestimonialsSection
                    currentUser={currentUser}
                    onOpenTestimonial={() => setIsTestimonialModalOpen(true)}
                    onOpenMyReviews={() => setIsMyReviewsModalOpen(true)}
                    onLoginGoogle={() => setShowLoginScreen(true)}
                  />
                  <Footer holdingContact={holdingContact} />
                </>
              )
            )}

            {activeTab === 'card' && (
              <MemberCardPage
                memberProfile={memberProfile}
                outlets={outlets}
                isAuthenticated={!!currentUser}
                onOpenLogin={() => setShowLoginScreen(true)}
              />
            )}

            {activeTab === 'book' && (
              <BookingPage
                memberProfile={memberProfile}
                outlets={outlets}
                outletFacilities={outletFacilities}
                isLoadingOutlets={isLoadingOutlets}
                isAuthenticated={!!currentUser}
                onOpenLogin={() => setShowLoginScreen(true)}
                onGoToVerifyWa={openAccountProfileForWa}
                onActiveRequestCountChange={setActiveBookingCount}
              />
            )}

            {activeTab === 'activity' && (
              <ActivityPage
                memberProfile={memberProfile}
                isAuthenticated={!!currentUser}
                onOpenLogin={() => setShowLoginScreen(true)}
                onOpenWriteReview={() => setIsTestimonialModalOpen(true)}
                onPendingCountChange={setPendingRatingCount}
              />
            )}

            {activeTab === 'account' && (
              <AccountPage
                memberProfile={memberProfile}
                outlets={outlets}
                isAuthenticated={!!currentUser}
                initialSubTab={accountInitialSubTab}
                subTabRequestKey={accountSubTabKey}
                onOpenLogin={() => setShowLoginScreen(true)}
                onLogout={handleLogout}
                onOpenLegal={openLegalPage}
                onOpenMyReviews={() => setIsMyReviewsModalOpen(true)}
                onProfileUpdated={(updated) => setMemberProfile(updated)}
              />
            )}
          </main>

          <BottomNav
            activeTab={activeTab}
            onSelectTab={setActiveTab}
            pendingRatingCount={currentUser ? pendingRatingCount : 0}
            activeBookingCount={currentUser ? activeBookingCount : 0}
          />

          <FloatingChatWidget
            currentUser={currentUser}
            memberProfile={memberProfile}
            outlets={outlets}
            holdingContact={holdingContact}
            onLoginGoogle={() => void signInWithGoogleOAuth()}
          />

          {memberProfile && (
            <>
              <MyPublicReviewsModal
                isOpen={isMyReviewsModalOpen}
                memberProfile={memberProfile}
                refreshKey={testimonialRefreshKey}
                onClose={() => setIsMyReviewsModalOpen(false)}
                onOpenWriteReview={() => {
                  setIsMyReviewsModalOpen(false);
                  setIsTestimonialModalOpen(true);
                }}
              />
              <TestimonialModal
                isOpen={isTestimonialModalOpen}
                onClose={() => setIsTestimonialModalOpen(false)}
                member={memberProfile}
                outlets={outlets}
                onSubmitted={() => {
                  setTestimonialRefreshKey((k) => k + 1);
                  setIsTestimonialModalOpen(false);
                }}
              />
            </>
          )}
        </div>
      )}
    </LanguageProvider>
  );
}

export default App;
