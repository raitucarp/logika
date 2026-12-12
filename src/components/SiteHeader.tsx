"use client";

import React, { useEffect, useState } from "react";
import { useAtom } from "jotai";
import { GiCompass, GiTreasureMap, GiTrophyCup, GiCampfire, GiSparkles } from "react-icons/gi";
import { PiSunDuotone, PiMoonStarsDuotone, PiSlidersHorizontalDuotone, PiListBold } from "react-icons/pi";
import { gamificationAtom, settingsDrawerOpenAtom, themeSettingsAtom } from "@/store/atoms";
import { getRankForXp } from "@/lib/gamification";
import { AppLink } from "@/components/ui/primitives";
import { container } from "@/components/ui/recipes";
import { cn } from "@/lib/utils";
import navCopy from "@/data/copy/navigation.json";
import { siteHeader as s } from "./SiteHeader.styles";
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
      <header className={s.root()}>
        <div className={cn(container(), s.bar())}>
          <div className={s.cluster()}>
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              className={s.control({ className: "lg:hidden" })}
              aria-label={navCopy.headerActions.mobileMenuAria}
            >
              <PiListBold className="h-4 w-4" />
            </button>
            <AppLink href="/" className={s.brand()}>
              <span className={s.logoMark()}>
                <svg viewBox="0 0 32 32" className="h-5 w-5" fill="none">
                  <circle cx="12.5" cy="16" r="7.5" stroke="currentColor" strokeWidth="2.2" />
                  <circle cx="19.5" cy="16" r="7.5" stroke="rgba(255,255,255,0.75)" strokeWidth="2.2" />
                </svg>
              </span>
              <div className="leading-tight whitespace-nowrap">
                <span className={s.brandName()}>{navCopy.brand.name}</span>
                <span className={s.tagline()}>{navCopy.brand.tagline}</span>
              </div>
            </AppLink>
          </div>

          <nav className={s.nav()}>
            {navCopy.headerNav.map((item) => (
              <AppLink key={item.href} href={item.href} className={s.navLink()}>
                {item.icon === "map" && <GiTreasureMap className={s.navIcon({ icon: "map" })} />}
                {item.icon === "compass" && <GiCompass className={s.navIcon({ icon: "compass" })} />}
                {item.label}
              </AppLink>
            ))}
            <TopicJumpDropdown open={dropdownOpen} setOpen={setDropdownOpen} currentSectionId={currentSectionId} />
          </nav>

          <div className={s.cluster()}>
            <AppLink
              href="/profil/"
              className={s.stats()}
              title={`${navCopy.headerActions.rankTitlePrefix}${rank.current.title}`}
            >
              <span className={s.stat({ kind: "points" })}>
                <GiSparkles className={s.statIcon()} /> {gamification.totalXp} {navCopy.headerActions.pointsUnit}
              </span>
              <span className="opacity-30 hidden sm:inline">|</span>
              <span className={s.stat({ kind: "streak" })}>
                <GiCampfire className={s.statIcon()} /> {gamification.streakDays} {navCopy.headerActions.streakUnit}
              </span>
              <GiTrophyCup className={s.trophy()} />
            </AppLink>

            <button
              type="button"
              onClick={() => setTheme((t) => ({ ...t, mode: t.mode === "light" ? "dark" : "light" }))}
              className={s.control()}
              aria-label={navCopy.headerActions.themeToggleAria}
            >
              {theme.mode === "light" ? <PiMoonStarsDuotone className="h-4 w-4" /> : <PiSunDuotone className="h-4 w-4 text-gold" />}
            </button>

            <button
              type="button"
              onClick={() => setDrawerOpen(true)}
              className={s.control({ shape: "label" })}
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
