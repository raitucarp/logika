"use client";

import React, { useEffect } from "react";
import { Provider, useAtom, useSetAtom } from "jotai";
import { AnimatePresence, motion } from "framer-motion";
import { GiSparkles, GiMedal } from "react-icons/gi";
import {
  DEFAULT_THEME_SETTINGS,
  gamificationAtom,
  themeSettingsAtom,
  xpToastAtom,
  type ThemeSettings,
} from "@/store/atoms";
import { loadGamificationSnapshot } from "@/lib/gamification";
import { iconTile } from "@/components/ui/recipes";
import gamificationCopy from "@/data/copy/gamification.json";
import { xpToast as s } from "./Providers.styles";
import { GameStarsSync } from "./GameStarsSync";

const THEME_STORAGE_KEY = "logika-theme-settings-v1";

function RuntimeHydrator({ children }: { children: React.ReactNode }) {
  const [theme, setTheme] = useAtom(themeSettingsAtom);
  const setGamification = useSetAtom(gamificationAtom);
  const [toast, setToast] = useAtom(xpToastAtom);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(THEME_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as Partial<ThemeSettings>;
        setTheme({ ...DEFAULT_THEME_SETTINGS, ...parsed });
      }
    } catch {
      // ignore
    }
  }, [setTheme]);

  useEffect(() => {
    const root = document.documentElement;
    root.setAttribute("data-mode", theme.mode);
    root.setAttribute("data-palette", theme.palette);
    root.setAttribute("data-font", theme.font);
    if (theme.mode === "dark") {
      root.classList.add("dark");
    } else {
      root.classList.remove("dark");
    }
    const scaleMap = { normal: "16px", nyaman: "17.5px", besar: "19px" };
    root.style.fontSize = scaleMap[theme.textScale];

    try {
      localStorage.setItem(THEME_STORAGE_KEY, JSON.stringify(theme));
    } catch {
      // ignore
    }
  }, [theme]);

  useEffect(() => {
    loadGamificationSnapshot().then((snap) => setGamification(snap));
  }, [setGamification]);

  useEffect(() => {
    if (!("serviceWorker" in navigator)) return;
    // Only a built site gets the worker: in development a chunk keeps its name while its code changes, so a
    // cached copy would hide edits. A worker left over from an earlier build is removed.
    if (process.env.NODE_ENV === "production") navigator.serviceWorker.register("/sw.js").catch(() => {});
    else navigator.serviceWorker.getRegistrations().then((all) => all.forEach((reg) => reg.unregister()));
  }, []);

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), 4200);
    return () => clearTimeout(t);
  }, [toast, setToast]);

  return (
    <>
      {children}
      <GameStarsSync />
      <AnimatePresence>
        {toast && (
          <motion.div
            key={toast.id}
            initial={{ opacity: 0, y: 28, scale: 0.94 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 18, scale: 0.94 }}
            transition={{ type: "spring", stiffness: 320, damping: 24 }}
            className={s.root()}
          >
            <div className={s.row()}>
              <div className={iconTile({ tone: "gold" })}>
                {toast.badgeName ? <GiMedal className="h-5 w-5" /> : <GiSparkles className="h-5 w-5" />}
              </div>
              <div>
                <p className={s.kicker()}>
                  +{toast.xp} {gamificationCopy.toast.pointsSuffix}
                </p>
                <p className={s.title()}>{toast.title}</p>
                {toast.badgeName && (
                  <p className={s.badge()}>
                    {gamificationCopy.toast.badgeUnlockedLabel} <strong>{toast.badgeName}</strong>
                  </p>
                )}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}

export function Providers({ children }: { children: React.ReactNode }) {
  return (
    <Provider>
      <RuntimeHydrator>{children}</RuntimeHydrator>
    </Provider>
  );
}
