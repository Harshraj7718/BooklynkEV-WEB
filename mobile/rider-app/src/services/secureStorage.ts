import { Platform } from "react-native";
import * as SecureStore from "expo-secure-store";

const ACCESS_TOKEN_KEY = "booklynk_access_token";
const REFRESH_TOKEN_KEY = "booklynk_refresh_token";
const THEME_PREFERENCE_KEY = "booklynk_theme_preference";

/**
 * expo-secure-store has no web implementation at all — its web module is
 * a literal empty stub (`export default {}`), confirmed by reading
 * node_modules/expo-secure-store/src/ExpoSecureStore.web.ts directly, so
 * calling it on web throws immediately. This app targets Android/iOS
 * only (per the project spec); web is used here purely as this dev
 * environment's only way to run/verify the app (no device/simulator
 * access). This in-memory fallback exists ONLY so that testing doesn't
 * crash — it is NOT a production code path, holds nothing across a page
 * reload, and is never AsyncStorage or any other persistent web
 * storage. Real builds (Android/iOS) always use SecureStore, never this.
 */
const memoryFallback = new Map<string, string>();
const isWeb = Platform.OS === "web";

async function getItem(key: string): Promise<string | null> {
  if (isWeb) return memoryFallback.get(key) ?? null;
  return SecureStore.getItemAsync(key);
}

async function setItem(key: string, value: string): Promise<void> {
  if (isWeb) {
    memoryFallback.set(key, value);
    return;
  }
  await SecureStore.setItemAsync(key, value);
}

async function deleteItem(key: string): Promise<void> {
  if (isWeb) {
    memoryFallback.delete(key);
    return;
  }
  await SecureStore.deleteItemAsync(key);
}

export interface TokenPair {
  accessToken: string;
  refreshToken: string;
}

export async function getStoredTokens(): Promise<TokenPair | null> {
  const [accessToken, refreshToken] = await Promise.all([
    getItem(ACCESS_TOKEN_KEY),
    getItem(REFRESH_TOKEN_KEY),
  ]);
  if (!accessToken || !refreshToken) return null;
  return { accessToken, refreshToken };
}

export async function getAccessToken(): Promise<string | null> {
  return getItem(ACCESS_TOKEN_KEY);
}

export async function setStoredTokens(tokens: TokenPair): Promise<void> {
  await Promise.all([
    setItem(ACCESS_TOKEN_KEY, tokens.accessToken),
    setItem(REFRESH_TOKEN_KEY, tokens.refreshToken),
  ]);
}

export async function clearStoredTokens(): Promise<void> {
  await Promise.all([deleteItem(ACCESS_TOKEN_KEY), deleteItem(REFRESH_TOKEN_KEY)]);
}

/** Manual theme override (Settings → Theme) — "system" isn't persisted as a distinct choice from "never set", both just mean "no override". */
export async function getStoredThemePreference(): Promise<string | null> {
  return getItem(THEME_PREFERENCE_KEY);
}

export async function setStoredThemePreference(preference: string): Promise<void> {
  await setItem(THEME_PREFERENCE_KEY, preference);
}
