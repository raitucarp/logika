"use client";

import React, { useEffect, useState } from "react";
import { useAtom } from "jotai";
import { GiCompass, GiTreasureMap, GiTrophyCup, GiCampfire, GiSparkles } from "react-icons/gi";
import { PiSunDuotone, PiMoonStarsDuotone, PiSlidersHorizontalDuotone, PiListBold } from "react-icons/pi";
import { gamificationAtom, settingsDrawerOpenAtom, themeSettingsAtom } from "@/store/atoms";
import { getRankForXp } from "@/lib/gamification";
import { AppLink } from "@/components/ui/primitives";
import navCopy from "@/data/copy/navigation.json";
import { TopicJumpDropdown } from "./header/TopicJumpDropdown";
import { MobileNavDrawer } from "./header/MobileNavDrawer";
import { AppearanceDrawer } from "./header/AppearanceDrawer";

export function SiteHeader({ currentSectionId }: { currentSectionId?: string }) {
  const [theme, setTheme] = useAtom(themeSettingsAtom);
  const [gamification] = useAtom(gamificationAtom);
  const [drawerOpen, setDrawerOpen] = useAtom(settingsDrawerOpenAtom);
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const rank = getRankForXp(gamification.totalXp);

  useEffect(() => {
    if (!drawerOpen && !dropdownOpen && !mobileMenuOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setDrawerOpen(false);
        setDropdownOpen(false);
        setMobileMenuOpen(false);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [drawerOpen, dropdownOpen, mobileMenuOpen, setDrawerOpen]);

  return (
    <>
      <header
        className="sticky top-0 z-40 backdrop-blur-md border-b"
        style={{ backgroundColor: "color-mix(in srgb, var(--bg-canvas) 88%, transparent)", borderColor: "var(--border-hairline)" }}
      >
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-2.5 px-4 py-3 sm:px-6">
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              className="lg:hidden flex h-9 w-9 shrink-0 items-center justify-center rounded-full border cursor-pointer"
              style={{ borderColor: "var(--border-hairline)", backgroundColor: "var(--bg-surface)" }}
              aria-label={navCopy.headerActions.mobileMenuAria}
            >
              <PiListBold className="h-4 w-4" />
            </button>
            <AppLink href="/" className="flex items-center gap-2.5 group shrink-0">
              <span
                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl transition-transform group-hover:scale-105"
                style={{ background: "linear-gradient(135deg, var(--accent-primary), var(--accent-secondary))", color: "#fff" }}
              >
                <svg viewBox="0 0 32 32" className="h-5 w-5" fill="none">
                  <circle cx="12.5" cy="16" r="7.5" stroke="currentColor" strokeWidth="2.2" />
                  <circle cx="19.5" cy="16" r="7.5" stroke="rgba(255,255,255,0.75)" strokeWidth="2.2" />
                </svg>
              </span>
              <div className="leading-tight whitespace-nowrap">
                <span className="font-display text-lg font-bold tracking-tight block">{navCopy.brand.name}</span>
                <span className="text-[10px] tracking-[0.14em] hidden xl:block" style={{ color: "var(--ink-muted)" }}>
                  {navCopy.brand.tagline}
                </span>
              </div>
            </AppLink>
          </div>

          <nav className="hidden lg:flex items-center gap-1.5 shrink-0">
            {navCopy.headerNav.map((item) => (
              <AppLink
                key={item.href}
                href={item.href}
                className="flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-sm font-medium whitespace-nowrap shrink-0 transition-colors hover:bg-black/5 dark:hover:bg-white/5"
              >
                {item.icon === "map" && <GiTreasureMap className="h-4 w-4 shrink-0" style={{ color: "var(--accent-primary)" }} />}
                {item.icon === "compass" && <GiCompass className="h-4 w-4 shrink-0" style={{ color: "var(--accent-secondary)" }} />}
                {item.label}
              </AppLink>
            ))}
            <TopicJumpDropdown open={dropdownOpen} setOpen={setDropdownOpen} currentSectionId={currentSectionId} />
          </nav>

          <div className="flex items-center gap-2 shrink-0">
            <AppLink
              href="/profil/"
              className="flex items-center gap-2 rounded-full border px-3 py-1.5 text-xs font-semibold whitespace-nowrap shrink-0 transition-transform hover:scale-[1.03] active:scale-[0.98]"
              style={{ borderColor: "var(--border-hairline)", backgroundColor: "var(--bg-surface)" }}
              title={`${navCopy.headerActions.rankTitlePrefix}${rank.current.title}`}
            >
              <span className="flex items-center gap-1 whitespace-nowrap" style={{ color: "var(--accent-gold)" }}>
                <GiSparkles className="h-3.5 w-3.5 shrink-0" /> {gamification.totalXp} {navCopy.headerActions.pointsUnit}
              </span>
              <span className="opacity-30 hidden sm:inline">|</span>
              <span className="hidden sm:flex items-center gap-1 whitespace-nowrap" style={{ color: "var(--accent-primary)" }}>
                <GiCampfire className="h-3.5 w-3.5 shrink-0" /> {gamification.streakDays} {navCopy.headerActions.streakUnit}
              </span>
              <GiTrophyCup className="h-3.5 w-3.5 shrink-0 hidden sm:inline" style={{ color: "var(--accent-secondary)" }} />
            </AppLink>

            <button
              type="button"
              onClick={() => setTheme((t) => ({ ...t, mode: t.mode === "light" ? "dark" : "light" }))}
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border transition-colors hover:bg-black/5 dark:hover:bg-white/5 cursor-pointer"
              style={{ borderColor: "var(--border-hairline)", backgroundColor: "var(--bg-surface)" }}
              aria-label={navCopy.headerActions.themeToggleAria}
            >
              {theme.mode === "light" ? <PiMoonStarsDuotone className="h-4 w-4" /> : <PiSunDuotone className="h-4 w-4" style={{ color: "var(--accent-gold)" }} />}
            </button>

            <button
              type="button"
              onClick={() => setDrawerOpen(true)}
              className="flex h-9 shrink-0 items-center gap-1.5 rounded-full border px-3 text-xs font-medium whitespace-nowrap transition-colors hover:bg-black/5 dark:hover:bg-white/5 cursor-pointer"
              style={{ borderColor: "var(--border-hairline)", backgroundColor: "var(--bg-surface)" }}
              aria-label={navCopy.headerActions.appearanceAria}
            >
              <PiSlidersHorizontalDuotone className="h-4 w-4 shrink-0" />
              <span className="hidden sm:inline">{navCopy.headerActions.appearanceLabel}</span>
            </button>
          </div>
        </div>
      </header>

      <MobileNavDrawer open={mobileMenuOpen} onClose={() => setMobileMenuOpen(false)} />
      <AppearanceDrawer />
    </>
  );
}
