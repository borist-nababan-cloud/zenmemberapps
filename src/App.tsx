import { useEffect, useState } from 'react';
import type { User } from '@supabase/supabase-js';
import { Toaster } from 'sonner';
import {
  supabase,
  fetchPublicOutlets,
  fetchPublicServices,
  fetchHoldingContact,
  fetchOutletFacilities,
  fetchMemberProfile,
  recordMemberAppTelemetry,
} from './lib/supabaseClient';
import { LanguageProvider } from './lib/i18n';
import { getAppPlatform, registerNativeAuthDeepLinkListener, signInWithGoogleOAuth } from './lib/nativeBridge';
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
  const [isTestimonialModalOpen, setIsTestimonialModalOpen] = useState(false);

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

      {!authChecked ? (
        <div className="min-h-screen bg-zen-linen flex items-center justify-center">
          <img
            src="/Logo150x150.png"
            alt="Zen Family Spa"
            className="w-16 h-16 rounded-full animate-pulse border border-zen-sand"
          />
        </div>
      ) : showLoginScreen && !currentUser ? (
        <LoginView onContinueAsGuest={() => setShowLoginScreen(false)} />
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
