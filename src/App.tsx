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

import { MemberCardPage } from './pages/MemberCardPage';
import { WellnessProfilePage } from './pages/WellnessProfilePage';
import { ActivityPage } from './pages/ActivityPage';
import { AccountPage } from './pages/AccountPage';
import { LegalPages, type LegalPageType } from './pages/LegalPages';

function detectLegalPageFromPath(): LegalPageType | null {
  if (typeof window === 'undefined') return null;
  const path = window.location.pathname.toLowerCase();
  if (path.startsWith('/privacy-policy')) return 'privacy';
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

  const openLegalPage = (page: LegalPageType) => {
    setLegalPage(page);
    if (typeof window !== 'undefined') {
      const targetPath = page === 'privacy' ? '/privacy-policy' : '/account-deletion';
      if (window.location.pathname !== targetPath) {
        window.history.pushState({ legalPage: page }, '', targetPath);
      }
    }
  };

  const closeLegalPage = () => {
    setLegalPage(null);
    if (typeof window !== 'undefined') {
      const path = window.location.pathname.toLowerCase();
      if (path.startsWith('/privacy-policy') || path.startsWith('/account-deletion')) {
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
        if (tab === 'card' || tab === 'wellness' || tab === 'activity' || tab === 'account') {
          setActiveTab(tab);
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
    setActiveTab('home');
    setShowLoginScreen(true);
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
            onGoToAccount={() => setActiveTab('account')}
          />

          <main className="flex-1">
            {activeTab === 'home' && (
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
                  onLoginGoogle={() => setShowLoginScreen(true)}
                />
                <Footer holdingContact={holdingContact} />
              </>
            )}

            {activeTab === 'card' && (
              <MemberCardPage
                memberProfile={memberProfile}
                outlets={outlets}
                isAuthenticated={!!currentUser}
                onOpenLogin={() => setShowLoginScreen(true)}
              />
            )}

            {activeTab === 'wellness' && (
              <WellnessProfilePage
                memberProfile={memberProfile}
                outlets={outlets}
                isAuthenticated={!!currentUser}
                onOpenLogin={() => setShowLoginScreen(true)}
                onProfileUpdated={(updated) => setMemberProfile(updated)}
              />
            )}

            {activeTab === 'activity' && (
              <ActivityPage
                memberProfile={memberProfile}
                isAuthenticated={!!currentUser}
                onOpenLogin={() => setShowLoginScreen(true)}
                onOpenWriteReview={() => setIsTestimonialModalOpen(true)}
              />
            )}

            {activeTab === 'account' && (
              <AccountPage
                memberProfile={memberProfile}
                isAuthenticated={!!currentUser}
                onOpenLogin={() => setShowLoginScreen(true)}
                onLogout={handleLogout}
                onOpenLegal={openLegalPage}
              />
            )}
          </main>

          <BottomNav activeTab={activeTab} onSelectTab={setActiveTab} />

          <FloatingChatWidget
            currentUser={currentUser}
            memberProfile={memberProfile}
            outlets={outlets}
            holdingContact={holdingContact}
            onLoginGoogle={() => void signInWithGoogleOAuth()}
          />

          {memberProfile && (
            <TestimonialModal
              isOpen={isTestimonialModalOpen}
              onClose={() => setIsTestimonialModalOpen(false)}
              member={memberProfile}
              outlets={outlets}
              onSubmitted={() => setIsTestimonialModalOpen(false)}
            />
          )}
        </div>
      )}
    </LanguageProvider>
  );
}

export default App;
