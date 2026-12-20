"use client";

import React, { useEffect, useState } from "react";
import { useAtom } from "jotai";
import { gamificationAtom, settingsDrawerOpenAtom, themeSettingsAtom, type ColorMode } from "@/store/atoms";
import { getRankForXp } from "@/lib/gamification";
import { container } from "@/components/ui/recipes";
import { trackAppearance } from "@/lib/analytics/activity";
import { cn } from "@/lib/utils";
import { siteHeader as s } from "./SiteHeader.styles";
import { TopicJumpDropdown } from "./header/TopicJumpDropdown";
import { MobileNavDrawer } from "./header/MobileNavDrawer";
import { AppearanceDrawer } from "./header/AppearanceDrawer";
import { AppearanceButton, MobileMenuButton, ModeToggle } from "./header/HeaderControls";
import { BrandLink, HeaderNavLinks, HeaderStats } from "./header/HeaderParts";

const BAR_CLASS_NAME = cn(container(), s.bar());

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
  const toggleMode = () => {
    const mode = otherModeOf(theme.mode);
    trackAppearance({ mode });
    setTheme((currentTheme) => ({ ...currentTheme, mode }));
  };

  return (
    <>
      <header className={s.root()}>
        <div className={BAR_CLASS_NAME}>
          <div className={s.cluster()}>
            <MobileMenuButton onPress={openMobileMenu} />
            <BrandLink />
          </div>

          <nav className={s.nav()}>
            <HeaderNavLinks />
            <TopicJumpDropdown open={isDropdownOpen} setOpen={setDropdownOpen} currentSectionId={currentSectionId} />
          </nav>

          <div className={s.cluster()}>
            <HeaderStats rankTitle={currentRank.title} totalXp={totalXp} streakDays={streakDays} />
            <ModeToggle mode={theme.mode} onPress={toggleMode} />
            <AppearanceButton onPress={openDrawer} />
          </div>
        </div>
      </header>

      <MobileNavDrawer open={isMobileMenuOpen} onClose={closeMobileMenu} />
      <AppearanceDrawer />
    </>
  );
}
