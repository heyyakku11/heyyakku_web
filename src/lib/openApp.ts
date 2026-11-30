// Store links and platform detection. The custom-scheme "Open in Yakku" link is in appDeepLink.ts.

import { appConfig } from 'virtual:app-config';
// Package name comes from config/appsettings.{environment}.json (see config/appConfigPlugin.ts).
const ANDROID_PACKAGE = appConfig.android.packageName;
export const androidStoreUrl =
  import.meta.env.VITE_ANDROID_STORE_URL || `https://play.google.com/store/apps/details?id=${ANDROID_PACKAGE}`;
export const iosStoreUrl = import.meta.env.VITE_IOS_STORE_URL || 'https://apps.apple.com/app/yakku';

export type MobilePlatform = 'android' | 'ios' | null;

export function mobilePlatform(): MobilePlatform {
  const ua = navigator.userAgent;
  if (/android/i.test(ua)) return 'android';
  if (/iphone|ipad|ipod/i.test(ua) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1)) return 'ios';
  return null;
}
