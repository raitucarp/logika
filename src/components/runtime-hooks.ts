"use client";

import { useEffect } from "react";
import { forEach } from "lodash-es";
import { DEFAULT_GAMIFICATION, DEFAULT_THEME_SETTINGS, type ThemeSettings, type TextScaleId } from "@/store/atoms";
import { PROGRESS_ATTRIBUTE, PROGRESS_OFF } from "@/lib/analytics/early-scripts";
import { useConsent } from "@/lib/analytics/hooks";
import { loadGamificationSnapshot } from "@/lib/gamification";
import type { GamificationSnapshot } from "@/store/atoms";

const THEME_STORAGE_KEY = "logika-theme-settings-v1";
const ROOT_FONT_SIZES: Record<TextScaleId, string> = { normal: "16px", nyaman: "17.5px", besar: "19px" };
const TOAST_DURATION_MS = 4200;

/** Restores the reader's saved appearance once, on the first visit of the session. */
export function useStoredTheme(setTheme: (theme: ThemeSettings) => void) {
  useEffect(() => {
    try {
      const storedJson = localStorage.getItem(THEME_STORAGE_KEY);
      if (!storedJson) return;
      const storedTheme: Partial<ThemeSettings> = JSON.parse(storedJson);
      setTheme({ ...DEFAULT_THEME_SETTINGS, ...storedTheme });
    } catch {
      // A broken or blocked store leaves the default appearance.
    }
  }, [setTheme]);
}

/** Puts the appearance on the document (mode, palette, font, text size) and saves it for the next visit. */
export function useThemeOnDocument(theme: ThemeSettings) {
  useEffect(() => {
    const { documentElement: root } = document;
    const { mode, palette, font, textScale } = theme;
    const isDark = mode === "dark";
    const documentAttributes = { "data-mode": mode, "data-palette": palette, "data-font": font };
    forEach(documentAttributes, (attributeValue, attributeName) => root.setAttribute(attributeName, attributeValue));
    root.classList.toggle("dark", isDark);
    root.style.fontSize = ROOT_FONT_SIZES[textScale];

    try {
      localStorage.setItem(THEME_STORAGE_KEY, JSON.stringify(theme));
    } catch {
      // A blocked store only means the choice is not remembered.
    }
  }, [theme]);
}

/**
 * Loads the learner's progress from the browser database. While the visitor does not allow it to be kept, the page
 * shows none of it: what was saved earlier stays where it is and comes back when they allow it again.
 */
export function useLoadedGamification(setGamification: (snapshot: GamificationSnapshot) => void) {
  const isProgressOff = useConsent() === "denied";
  useEffect(() => {
    const { documentElement: root } = document;
    if (isProgressOff) {
      root.setAttribute(PROGRESS_ATTRIBUTE, PROGRESS_OFF);
      setGamification(DEFAULT_GAMIFICATION);
      return;
    }
    root.removeAttribute(PROGRESS_ATTRIBUTE);
    const loading = { isCancelled: false };
    const showProgress = (snapshot: GamificationSnapshot) => {
      if (!loading.isCancelled) setGamification(snapshot);
    };
    loadGamificationSnapshot().then(showProgress);
    return () => {
      loading.isCancelled = true;
    };
  }, [isProgressOff, setGamification]);
}

/**
 * Only a built site gets the service worker: in development a chunk keeps its name while its code changes, so a
 * cached copy would hide edits. A worker left over from an earlier build is removed.
 */
export function useServiceWorker() {
  useEffect(() => {
    const canUseWorkers = "serviceWorker" in navigator;
    if (!canUseWorkers) return;
    const { serviceWorker } = navigator;
    const isBuiltSite = process.env.NODE_ENV === "production";
    if (isBuiltSite) {
      serviceWorker.register("/sw.js").catch(() => {});
      return;
    }
    serviceWorker.getRegistrations().then((registrations) => registrations.forEach((registration) => registration.unregister()));
  }, []);
}

/** Clears a toast a few seconds after it appears. */
export function useToastTimeout(toast: unknown, clearToast: () => void) {
  useEffect(() => {
    if (!toast) return;
    const timeoutId = setTimeout(clearToast, TOAST_DURATION_MS);
    return () => clearTimeout(timeoutId);
  }, [toast, clearToast]);
}
