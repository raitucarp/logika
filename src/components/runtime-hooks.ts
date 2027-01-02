"use client";

import { useEffect } from "react";
import { useAtomValue, useSetAtom } from "jotai";
import { forEach } from "lodash-es";
import { DEFAULT_GAMIFICATION, DEFAULT_THEME_SETTINGS, themeRestoredAtom } from "@/store/atoms";
import type { ThemeSettings, TextScaleId } from "@/store/atoms";
import { PROGRESS_ATTRIBUTE, PROGRESS_OFF } from "@/lib/analytics/early-scripts";
import { useConsent } from "@/lib/analytics/hooks";
import { loadGamificationSnapshot } from "@/lib/gamification";
import type { GamificationSnapshot, ColorMode, PaletteId, FontPresetId } from "@/store/atoms";

const THEME_STORAGE_KEY = "logika-theme-settings-v1";
const ROOT_FONT_SIZES: Record<TextScaleId, string> = { normal: "16px", nyaman: "17.5px", besar: "19px" };
const TOAST_DURATION_MILLISECONDS = 4200;

type SetThemeFunction = (theme: ThemeSettings) => void;

/** Restores the reader's saved appearance once, on the first visit of the session. */
export function useStoredTheme(setTheme: SetThemeFunction) {
  const setThemeRestored = useSetAtom(themeRestoredAtom);
  const restoreStoredTheme = () => {
    try {
      const storedJson = localStorage.getItem(THEME_STORAGE_KEY);
      if (!storedJson) return;
      const storedTheme: Partial<ThemeSettings> = JSON.parse(storedJson);
      setTheme({ ...DEFAULT_THEME_SETTINGS, ...storedTheme });
    } catch {
      // A broken or blocked store leaves the default appearance.
    } finally {
      setThemeRestored(true);
    }
  };
  useEffect(restoreStoredTheme, [setTheme, setThemeRestored]);
}

/**
 * Puts the appearance on the document (mode, palette, font, text size) and saves it for the next visit. Nothing is put
 * or saved before the saved appearance is read back, or the default would replace the reader's choice.
 */
export function useThemeOnDocument(theme: ThemeSettings) {
  const isThemeRestored = useAtomValue(themeRestoredAtom);
  const applyThemeToDocument = () => {
    if (!isThemeRestored) return;
    const { documentElement: root } = document;
    const { mode, palette, font, textScale } = theme;
    const isDark = mode === "dark";
    const documentAttributes = { "data-mode": mode, "data-palette": palette, "data-font": font };
    const setAttributeForUseThemeOnDocument = (
      attributeValue: ColorMode | PaletteId | FontPresetId,
      attributeName: string
    ) => root.setAttribute(attributeName, attributeValue);
    forEach(documentAttributes, setAttributeForUseThemeOnDocument);
    root.classList.toggle("dark", isDark);
    root.style.setProperty("font-size", ROOT_FONT_SIZES[textScale]);

    try {
      localStorage.setItem(THEME_STORAGE_KEY, JSON.stringify(theme));
    } catch {
      // A blocked store only means the choice is not remembered.
    }
  };
  useEffect(applyThemeToDocument, [theme, isThemeRestored]);
}

type SetGamificationFunction = (snapshot: GamificationSnapshot) => void;

/**
 * Loads the learner's progress from the browser database. While the visitor does not allow it to be kept, the page
 * shows none of it: what was saved earlier stays where it is and comes back when they allow it again.
 */
export function useLoadedGamification(setGamification: SetGamificationFunction) {
  const isProgressOff = useConsent() === "denied";
  const loadProgress = () => {
    const { documentElement: root } = document;
    if (isProgressOff) {
      root.setAttribute(PROGRESS_ATTRIBUTE, PROGRESS_OFF);
      setGamification(DEFAULT_GAMIFICATION);
      return;
    }
    root.removeAttribute(PROGRESS_ATTRIBUTE);
    /** Whether the page moved on before the progress arrived: a ref-like box the cleanup sets. */
    const isCancelled = { current: false };
    const showProgress = (snapshot: GamificationSnapshot) => {
      if (!isCancelled.current) setGamification(snapshot);
    };
    loadGamificationSnapshot().then(showProgress);
    return () => {
      isCancelled.current = true;
    };
  };
  useEffect(loadProgress, [isProgressOff, setGamification]);
}

const ignoreFailedRegistration = () => {};
const unregisterWorker = (registration: ServiceWorkerRegistration) => registration.unregister();
const removeOldWorkers = (registrations: readonly ServiceWorkerRegistration[]) =>
  forEach(registrations, unregisterWorker);
const registerServiceWorker = () => {
  const canUseWorkers = "serviceWorker" in navigator;
  if (!canUseWorkers) return;
  const { serviceWorker } = navigator;
  const isBuiltSite = process.env.NODE_ENV === "production";
  if (isBuiltSite) {
    serviceWorker.register("/sw.js").catch(ignoreFailedRegistration);
    return;
  }
  serviceWorker.getRegistrations().then(removeOldWorkers);
};

/**
 * Only a built site gets the service worker: in development a chunk keeps its name while its code changes, so a
 * cached copy would hide edits. A worker left over from an earlier build is removed.
 */
export function useServiceWorker() {
  useEffect(registerServiceWorker, []);
}

/** Clears a toast a few seconds after it appears. */
export function useToastTimeout(toast: unknown, clearToast: VoidFunction) {
  const scheduleToastClear = () => {
    if (!toast) return;
    const timeoutId = setTimeout(clearToast, TOAST_DURATION_MILLISECONDS);
    return () => clearTimeout(timeoutId);
  };
  useEffect(scheduleToastClear, [toast, clearToast]);
}

const markDocumentHydrated = () => {
  document.documentElement.setAttribute("data-hydrated", "");
};

/**
 * Marks the page once React has taken it over, so the browser tests wait for that instead of a fixed pause. It runs
 * after the children's effects, because a parent's effect always follows its children's.
 */
export function useHydrationMark() {
  useEffect(markDocumentHydrated, []);
}
