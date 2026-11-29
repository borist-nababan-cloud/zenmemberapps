import { Capacitor } from '@capacitor/core';
import { Browser } from '@capacitor/browser';
import { App as CapacitorApp } from '@capacitor/app';
import { Haptics, ImpactStyle } from '@capacitor/haptics';
import { supabase } from './supabaseClient';

export const APP_URL_SCHEME = 'id.zenfamilyspa.members';

export function isNativePlatform(): boolean {
  return Capacitor.isNativePlatform();
}

export function getAppPlatform(): 'android' | 'ios' | 'pwa' | 'web' {
  if (Capacitor.isNativePlatform()) {
    const p = Capacitor.getPlatform();
    return p === 'ios' ? 'ios' : 'android';
  }
  if (typeof window !== 'undefined' && window.matchMedia('(display-mode: standalone)').matches) {
    return 'pwa';
  }
  return 'web';
}

export async function triggerHapticLight(): Promise<void> {
  if (!Capacitor.isNativePlatform()) return;
  try {
    await Haptics.impact({ style: ImpactStyle.Light });
  } catch {
    // Ignore on unsupported devices
  }
}

/**
 * Starts Google OAuth flow.
 * - On Web / PWA: standard redirect back to current origin.
 * - On Capacitor Native (Android / iOS): opens system browser (Custom Tabs / SFSafariViewController)
 *   with Deep Link redirect so Google does not block with Error 403 disallowed_useragent.
 */
export async function signInWithGoogleOAuth(): Promise<{ error?: string }> {
  try {
    if (Capacitor.isNativePlatform()) {
      const redirectTo = `${APP_URL_SCHEME}://auth/callback`;
      const { data, error } = await supabase.auth.signInWithOAuth({
        provider: 'google',
        options: {
          redirectTo,
          skipBrowserRedirect: true,
        },
      });
      if (error) return { error: error.message };
      if (data?.url) {
        await Browser.open({ url: data.url, presentationStyle: 'popover' });
      }
      return {};
    }

    const redirectUrl = window.location.origin.replace(/\/$/, '') + (window.location.pathname || '/');
    const { error } = await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: {
        redirectTo: redirectUrl,
      },
    });
    if (error) return { error: error.message };
    return {};
  } catch (err: unknown) {
    return { error: err instanceof Error ? err.message : 'OAuth error' };
  }
}

/**
 * Registers Deep Link listener for Capacitor native OAuth callback.
 */
export function registerNativeAuthDeepLinkListener(onComplete?: () => void): () => void {
  if (!Capacitor.isNativePlatform()) {
    return () => {};
  }

  let removed = false;
  const handlePromise = CapacitorApp.addListener('appUrlOpen', async ({ url }) => {
    if (removed || !url.startsWith(`${APP_URL_SCHEME}://auth/callback`)) return;
    try {
      const parsed = new URL(url);
      const code = parsed.searchParams.get('code');
      if (code) {
        await supabase.auth.exchangeCodeForSession(code);
      }
      await Browser.close().catch(() => undefined);
      onComplete?.();
    } catch (err) {
      console.warn('Deep link auth exchange error:', err);
    }
  });

  return () => {
    removed = true;
    handlePromise.then((h) => h.remove()).catch(() => undefined);
  };
}
