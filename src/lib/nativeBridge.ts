import { Capacitor, type PluginListenerHandle } from '@capacitor/core';
import { Browser } from '@capacitor/browser';
import { App as CapacitorApp } from '@capacitor/app';
import { Haptics, ImpactStyle } from '@capacitor/haptics';
import {
  PushNotifications,
  type ActionPerformed,
  type PushNotificationSchema,
  type Token,
} from '@capacitor/push-notifications';
import { supabase } from './supabaseClient';

export const APP_URL_SCHEME = 'id.zenfamilyspa.members';
export const APP_LINK_HOSTS = new Set(['members.zenfamilyspa.id', 'trial-members.zenfamilyspa.id']);
export const ZEN_PUSH_CHANNEL_ID = 'zen_members_updates';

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

function isSupportedAuthCallbackUrl(url: string): boolean {
  if (url.startsWith(`${APP_URL_SCHEME}://auth/callback`)) {
    return true;
  }
  try {
    const parsed = new URL(url);
    return (
      parsed.protocol === 'https:' &&
      APP_LINK_HOSTS.has(parsed.hostname) &&
      parsed.pathname.startsWith('/auth/callback')
    );
  } catch {
    return false;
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
 * Registers Deep Link & Android App Links listener for Capacitor native OAuth callback.
 */
export function registerNativeAuthDeepLinkListener(onComplete?: () => void): () => void {
  if (!Capacitor.isNativePlatform()) {
    return () => {};
  }

  let removed = false;
  const handleAuthUrl = async (url: string) => {
    if (removed || !isSupportedAuthCallbackUrl(url)) return;
    try {
      const parsed = new URL(url);
      const code = parsed.searchParams.get('code');
      if (code) {
        await supabase.auth.exchangeCodeForSession(code);
      } else if (parsed.hash) {
        const hashParams = new URLSearchParams(parsed.hash.replace(/^#/, ''));
        const accessToken = hashParams.get('access_token');
        const refreshToken = hashParams.get('refresh_token');
        if (accessToken && refreshToken) {
          await supabase.auth.setSession({
            access_token: accessToken,
            refresh_token: refreshToken,
          });
        }
      }
      await Browser.close().catch(() => undefined);
      onComplete?.();
    } catch (err) {
      console.warn('Deep link auth exchange error:', err);
    }
  };

  void CapacitorApp.getLaunchUrl()
    .then((launch) => {
      if (launch?.url) {
        void handleAuthUrl(launch.url);
      }
    })
    .catch(() => undefined);

  const handlePromise = CapacitorApp.addListener('appUrlOpen', ({ url }) => {
    void handleAuthUrl(url);
  });

  return () => {
    removed = true;
    handlePromise.then((h) => h.remove()).catch(() => undefined);
  };
}

export interface NativePushRegistrationOptions {
  onToken: (token: string) => void | Promise<void>;
  onForegroundNotification?: (notification: {
    title?: string;
    body?: string;
    data?: Record<string, unknown>;
  }) => void;
  onNotificationTap?: (data?: Record<string, unknown>) => void;
  onRegistrationError?: (errorMessage: string) => void;
}

/**
 * Registers FCM Push Notifications on Capacitor Native (Android/iOS).
 * Gracefully handles missing Firebase config (`google-services.json`) or denied permissions.
 */
export async function registerNativePushNotifications(
  options: NativePushRegistrationOptions
): Promise<() => void> {
  if (!Capacitor.isNativePlatform()) {
    return () => {};
  }

  const handles: PluginListenerHandle[] = [];
  let disposed = false;

  try {
    let permStatus = await PushNotifications.checkPermissions();
    if (permStatus.receive === 'prompt') {
      permStatus = await PushNotifications.requestPermissions();
    }
    if (permStatus.receive !== 'granted') {
      return () => {};
    }

    if (Capacitor.getPlatform() === 'android') {
      await PushNotifications.createChannel({
        id: ZEN_PUSH_CHANNEL_ID,
        name: 'Zen Members Updates',
        description: 'Promotions, membership updates, and reservation alerts',
        importance: 4,
        visibility: 1,
        sound: 'default',
        vibration: true,
      }).catch(() => undefined);
    }

    handles.push(
      await PushNotifications.addListener('registration', (token: Token) => {
        if (!disposed && token?.value) {
          void options.onToken(token.value);
        }
      })
    );

    handles.push(
      await PushNotifications.addListener('registrationError', (err: unknown) => {
        const msg =
          typeof err === 'object' && err !== null && 'error' in err
            ? String((err as { error?: unknown }).error)
            : 'Push registration unavailable';
        console.warn('FCM registration notice:', msg);
        if (!disposed) {
          options.onRegistrationError?.(msg);
        }
      })
    );

    handles.push(
      await PushNotifications.addListener(
        'pushNotificationReceived',
        (notification: PushNotificationSchema) => {
          if (!disposed) {
            options.onForegroundNotification?.({
              title: notification.title,
              body: notification.body,
              data: notification.data as Record<string, unknown> | undefined,
            });
          }
        }
      )
    );

    handles.push(
      await PushNotifications.addListener(
        'pushNotificationActionPerformed',
        (action: ActionPerformed) => {
          if (!disposed) {
            options.onNotificationTap?.(
              action.notification?.data as Record<string, unknown> | undefined
            );
          }
        }
      )
    );

    await PushNotifications.register();
  } catch (err) {
    console.warn('Push notification initialization skipped:', err);
  }

  return () => {
    disposed = true;
    handles.forEach((h) => {
      void h.remove().catch(() => undefined);
    });
  };
}
