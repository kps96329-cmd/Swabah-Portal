declare global {
  interface Window {
    OneSignalDeferred?: Array<(OneSignal: any) => void>;
  }
}

const appId = import.meta.env.VITE_ONESIGNAL_APP_ID || '';
const restApiKey = import.meta.env.VITE_ONESIGNAL_REST_API_KEY || '';

export const isOneSignalConfigured = Boolean(appId);

export function initOneSignal() {
  if (!appId || typeof window === 'undefined') return;
  window.OneSignalDeferred = window.OneSignalDeferred || [];
  window.OneSignalDeferred.push(async function (OneSignal: any) {
    await OneSignal.init({
      appId,
      allowLocalhostAsSecureOrigin: true,
    });
  });
}

export async function promptOneSignalPush() {
  if (!appId || typeof window === 'undefined') return;
  window.OneSignalDeferred = window.OneSignalDeferred || [];
  window.OneSignalDeferred.push(async function (OneSignal: any) {
    await OneSignal.Notifications.requestPermission();
  });
}

export async function sendBatchPushNotification(title: string, message: string) {
  if (!appId || !restApiKey) return;
  try {
    await fetch('https://onesignal.com/api/v1/notifications', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Basic ${restApiKey}`,
      },
      body: JSON.stringify({
        app_id: appId,
        included_segments: ['Subscribed Users'],
        headings: { en: title },
        contents: { en: message },
        url: window.location.origin,
      }),
    });
  } catch {
    // Ignore push errors so posting never fails
  }
}
