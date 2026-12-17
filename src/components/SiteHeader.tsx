"use client";

import React, { useEffect, useState } from "react";
import { useAtom } from "jotai";
import { PiSlidersHorizontalDuotone, PiListBold } from "react-icons/pi";
import { gamificationAtom, settingsDrawerOpenAtom, themeSettingsAtom, type ColorMode } from "@/store/atoms";
import { getRankForXp } from "@/lib/gamification";
import { container } from "@/components/ui/recipes";
import { cn } from "@/lib/utils";
import navCopy from "@/data/copy/navigation.json";
import { siteHeader as s } from "./SiteHeader.styles";
import { TopicJumpDropdown } from "./header/TopicJumpDropdown";
import { MobileNavDrawer } from "./header/MobileNavDrawer";
import { AppearanceDrawer } from "./header/AppearanceDrawer";
import { BrandLink, HeaderNavLinks, HeaderStats, OtherModeIcon } from "./header/HeaderParts";

const { mobileMenuAria, themeToggleAria, appearanceAria, appearanceLabel } = navCopy.headerActions;

const otherModeOf = (mode: ColorMode): ColorMode => (mode === "light" ? "dark" : "light");

/** Escape closes whatever the header has open: the appearance drawer, the topic menu, the mobile menu. */
function useEscapeClosesAll(isAnythingOpen: boolean, closeAll: () => void) {
  useEffect(() => {
    if (!isAnythingOpen) return;
    const handleKeyDown = ({ key }: KeyboardEvent) => {
      if (key === "Escape") closeAll();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isAnythingOpen, closeAll]);
}

export function SiteHeader({ currentSectionId }: { readonly currentSectionId?: string }) {
  const [theme, setTheme] = useAtom(themeSettingsAtom);
  const [{ totalXp, streakDays }] = useAtom(gamificationAtom);
  const [isDrawerOpen, setDrawerOpen] = useAtom(settingsDrawerOpenAtom);
  const [isDropdownOpen, setDropdownOpen] = useState(false);
  const [isMobileMenuOpen, setMobileMenuOpen] = useState(false);
  const { current: currentRank } = getRankForXp(totalXp);
  const isAnythingOpen = isDrawerOpen || isDropdownOpen || isMobileMenuOpen;
  const closeAll = React.useCallback(() => {
    setDrawerOpen(false);
    setDropdownOpen(false);
    setMobileMenuOpen(false);
  }, [setDrawerOpen]);
  useEscapeClosesAll(isAnythingOpen, closeAll);

  const openMobileMenu = () => setMobileMenuOpen(true);
  const closeMobileMenu = () => setMobileMenuOpen(false);
  const openDrawer = () => setDrawerOpen(true);
  const toggleMode = () => setTheme((currentTheme) => ({ ...currentTheme, mode: otherModeOf(currentTheme.mode) }));
  const barClassName = cn(container(), s.bar());
  const mobileMenuClassName = s.control({ className: "lg:hidden" });

  return (
    <>
      <header className={s.root()}>
        <div className={barClassName}>
          <div className={s.cluster()}>
            <button type="button" onClick={openMobileMenu} className={mobileMenuClassName} aria-label={mobileMenuAria}>
              <PiListBold className="h-4 w-4" />
            </button>
            <BrandLink />
          </div>

          <nav className={s.nav()}>
            <HeaderNavLinks />
            <TopicJumpDropdown open={isDropdownOpen} setOpen={setDropdownOpen} currentSectionId={currentSectionId} />
          </nav>

          <div className={s.cluster()}>
            <HeaderStats rankTitle={currentRank.title} totalXp={totalXp} streakDays={streakDays} />

            <button type="button" onClick={toggleMode} className={s.control()} aria-label={themeToggleAria}>
              <OtherModeIcon mode={theme.mode} />
            </button>

            <button type="button" onClick={openDrawer} className={s.control({ shape: "label" })} aria-label={appearanceAria}>
              <PiSlidersHorizontalDuotone className="h-4 w-4 shrink-0" />
              <span className="hidden sm:inline">{appearanceLabel}</span>
            </button>
          </div>
        </div>
      </header>

      <MobileNavDrawer open={isMobileMenuOpen} onClose={closeMobileMenu} />
      <AppearanceDrawer />
    </>
  );
}
