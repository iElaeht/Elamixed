"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  useSyncExternalStore,
} from "react";
import { THEME_STORAGE_KEY, isValidThemeId, type ThemeId } from "@/config/themes";

const CONSENT_COOKIE_KEY = "elamixed_consent_v1";
const CONSENT_VERSION = 1;
const COOKIE_MAX_AGE = 180 * 24 * 60 * 60;
const CONSENT_CHANGE_EVENT = "elamixed:consent-change";

export const THEME_COOKIE_KEY = "elamixed_theme";

export interface CookieConsent {
  essential: boolean;
  preferences: boolean;
  analytics: boolean;
  version: number;
}

const DEFAULT_CONSENT: CookieConsent = {
  essential: true,
  preferences: false,
  analytics: false,
  version: CONSENT_VERSION,
};

interface CookieConsentContextValue {
  consent: CookieConsent;
  hasConsented: boolean;
  isReady: boolean;
  setConsent: (next: Partial<CookieConsent> & { version?: number }) => void;
  openPreferences: () => void;
  closePreferences: () => void;
  preferencesOpen: boolean;
  persistThemePreference: (theme: ThemeId) => void;
  readPersistedTheme: () => ThemeId | null;
}

const CookieConsentContext = createContext<CookieConsentContextValue | undefined>(
  undefined
);

function parseConsentJson(raw: string | null): CookieConsent | null {
  if (!raw) return null;
  try {
    const parsed = JSON.parse(raw) as Partial<CookieConsent>;
    if (
      parsed &&
      typeof parsed.version === "number" &&
      parsed.version === CONSENT_VERSION
    ) {
      return {
        essential: true,
        preferences: Boolean(parsed.preferences),
        analytics: Boolean(parsed.analytics),
        version: CONSENT_VERSION,
      };
    }
  } catch {
    // Ignorar JSON corrupto
  }
  return null;
}

function getCookieValue(key: string): string | null {
  if (typeof document === "undefined") return null;
  try {
    const row = document.cookie
      .split("; ")
      .find((entry) => entry.startsWith(`${key}=`));
    if (!row) return null;
    return decodeURIComponent(row.split("=").slice(1).join("="));
  } catch {
    return null;
  }
}

function setCookieValue(key: string, value: string, maxAge = COOKIE_MAX_AGE): void {
  if (typeof document === "undefined") return;
  try {
    const secure =
      typeof window !== "undefined" && window.location.protocol === "https:"
        ? "; Secure"
        : "";
    document.cookie = `${key}=${encodeURIComponent(value)}; Path=/; Max-Age=${maxAge}; SameSite=Lax${secure}`;
  } catch {
    // Ignorar si el navegador restringe cookies
  }
}

function deleteCookieValue(key: string): void {
  if (typeof document === "undefined") return;
  try {
    document.cookie = `${key}=; Path=/; Max-Age=0; SameSite=Lax`;
  } catch {
    // Ignorar
  }
}

function readStoredConsentRaw(): string | null {
  if (typeof window === "undefined") return null;

  const cookieRaw = getCookieValue(CONSENT_COOKIE_KEY);
  if (cookieRaw && parseConsentJson(cookieRaw)) {
    return cookieRaw;
  }

  try {
    const raw = window.localStorage.getItem(CONSENT_COOKIE_KEY);
    if (raw && parseConsentJson(raw)) {
      return raw;
    }
  } catch {
    // Ignorar errores de localStorage
  }

  return null;
}

function subscribeConsent(callback: () => void): () => void {
  if (typeof window === "undefined") return () => {};

  const handleStorage = (event: StorageEvent) => {
    if (event.key === null || event.key === CONSENT_COOKIE_KEY) {
      callback();
    }
  };

  window.addEventListener(CONSENT_CHANGE_EVENT, callback);
  window.addEventListener("storage", handleStorage);

  return () => {
    window.removeEventListener(CONSENT_CHANGE_EVENT, callback);
    window.removeEventListener("storage", handleStorage);
  };
}

function getServerConsentSnapshot(): string | null {
  return null;
}

function writeStoredConsent(updated: CookieConsent): void {
  const serialized = JSON.stringify(updated);
  setCookieValue(CONSENT_COOKIE_KEY, serialized);

  try {
    window.localStorage.setItem(CONSENT_COOKIE_KEY, serialized);
  } catch {
    // Ignorar si el navegador restringe localStorage
  }

  if (!updated.preferences) {
    deleteCookieValue(THEME_COOKIE_KEY);
  } else {
    try {
      const currentTheme = window.localStorage.getItem(THEME_STORAGE_KEY);
      if (isValidThemeId(currentTheme)) {
        setCookieValue(THEME_COOKIE_KEY, currentTheme);
      }
    } catch {
      // Ignorar
    }
  }

  if (typeof window !== "undefined") {
    window.dispatchEvent(new Event(CONSENT_CHANGE_EVENT));
  }
}

export function CookieConsentProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const rawConsent = useSyncExternalStore(
    subscribeConsent,
    readStoredConsentRaw,
    getServerConsentSnapshot
  );

  const [isReady, setIsReady] = useState(false);
  const [preferencesOpen, setPreferencesOpen] = useState(false);

  useEffect(() => {
    const frameId = window.requestAnimationFrame(() => {
      setIsReady(true);
    });
    return () => window.cancelAnimationFrame(frameId);
  }, []);

  const parsedConsent = parseConsentJson(rawConsent);
  const hasConsented = parsedConsent !== null;
  const effectiveConsent = parsedConsent ?? DEFAULT_CONSENT;

  const setConsent = useCallback(
    (next: Partial<CookieConsent> & { version?: number }) => {
      const base = parseConsentJson(readStoredConsentRaw()) ?? DEFAULT_CONSENT;
      const updated: CookieConsent = {
        ...DEFAULT_CONSENT,
        ...base,
        ...next,
        essential: true,
        version: CONSENT_VERSION,
      };
      writeStoredConsent(updated);
    },
    []
  );

  const persistThemePreference = useCallback(
    (theme: ThemeId) => {
      try {
        window.localStorage.setItem(THEME_STORAGE_KEY, theme);
      } catch {
        // Ignorar
      }
      if (effectiveConsent.preferences) {
        setCookieValue(THEME_COOKIE_KEY, theme);
      }
    },
    [effectiveConsent.preferences]
  );

  const readPersistedTheme = useCallback((): ThemeId | null => {
    try {
      const fromStorage = window.localStorage.getItem(THEME_STORAGE_KEY);
      if (isValidThemeId(fromStorage)) {
        if (effectiveConsent.preferences && !getCookieValue(THEME_COOKIE_KEY)) {
          setCookieValue(THEME_COOKIE_KEY, fromStorage);
        }
        return fromStorage;
      }
    } catch {
      // Ignorar
    }

    const fromCookie = getCookieValue(THEME_COOKIE_KEY);
    if (isValidThemeId(fromCookie)) {
      return fromCookie;
    }

    return null;
  }, [effectiveConsent.preferences]);

  const openPreferences = useCallback(() => setPreferencesOpen(true), []);
  const closePreferences = useCallback(() => setPreferencesOpen(false), []);

  useEffect(() => {
    if (!preferencesOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        closePreferences();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [preferencesOpen, closePreferences]);

  return (
    <CookieConsentContext.Provider
      value={{
        consent: effectiveConsent,
        hasConsented,
        isReady,
        setConsent,
        openPreferences,
        closePreferences,
        preferencesOpen,
        persistThemePreference,
        readPersistedTheme,
      }}
    >
      {children}
    </CookieConsentContext.Provider>
  );
}

export function useCookieConsent() {
  const ctx = useContext(CookieConsentContext);
  if (!ctx) {
    throw new Error(
      "useCookieConsent debe usarse dentro de CookieConsentProvider"
    );
  }
  return ctx;
}