"use client";

import React, { useEffect, useState } from "react";
import { useAtom } from "jotai";
import { gamificationAtom, settingsDrawerOpenAtom, themeSettingsAtom, type ColorMode } from "@/store/atoms";
import { getRankForXp } from "@/lib/gamification";
import { container } from "@/components/ui/recipes";
import { trackAppearance } from "@/lib/analytics/activity";
import { joinClassNames } from "@/lib/class-names";
import { siteHeader as siteHeaderStyles } from "./SiteHeader.styles";
import { TopicJumpDropdown } from "./header/TopicJumpDropdown";
import { MobileNavigationDrawer } from "./header/MobileNavigationDrawer";
import { AppearanceDrawer } from "./header/AppearanceDrawer";
import { AppearanceButton, MobileMenuButton, ModeToggle } from "./header/HeaderControls";
import { BrandLink, HeaderNavigationLinks, HeaderStatistics } from "./header/HeaderParts";
import type { ThemeSettings } from "@/store/atoms";

const BAR_CLASS_NAME = joinClassNames(container(), siteHeaderStyles.bar());

const otherModeOf = (mode: ColorMode): ColorMode => (mode === "light" ? "dark" : "light");

/** Escape closes whatever the header has open: the appearance drawer, the topic menu, the mobile menu. */
function useEscapeClosesAll(isAnythingOpen: boolean, closeAll: VoidFunction) {
  const closeOnEscape = () => {
    if (!isAnythingOpen) return;
    const handleKeyDown = ({ key }: KeyboardEvent) => {
      if (key === "Escape") closeAll();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  };
  useEffect(closeOnEscape, [isAnythingOpen, closeAll]);
}

interface FrameProps {
  readonly children: React.ReactNode;
}

/** The sticky bar across the top, its content kept to the page container. */
const HeaderBar = ({ children }: FrameProps) => (
  <header className={siteHeaderStyles.root()}>
    <div className={BAR_CLASS_NAME}>{children}</div>
  </header>
);

const HeaderCluster = ({ children }: FrameProps) => <div className={siteHeaderStyles.cluster()}>{children}</div>;

/** The main links and the topic menu, shown from laptops up. */
const HeaderNavigation = ({ children }: FrameProps) => <nav className={siteHeaderStyles.nav()}>{children}</nav>;

interface SiteHeaderProps {
  readonly currentSectionId?: string;
}

export function SiteHeader({ currentSectionId }: SiteHeaderProps) {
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
    const updateMode = (currentTheme: ThemeSettings) => ({ ...currentTheme, mode });
    setTheme(updateMode);
  };

  return (
    <>
      <HeaderBar>
        <HeaderCluster>
          <MobileMenuButton onPress={openMobileMenu} />
          <BrandLink />
        </HeaderCluster>

        <HeaderNavigation>
          <HeaderNavigationLinks />
          <TopicJumpDropdown open={isDropdownOpen} setOpen={setDropdownOpen} currentSectionId={currentSectionId} />
        </HeaderNavigation>

        <HeaderCluster>
          <HeaderStatistics rankTitle={currentRank.title} totalXp={totalXp} streakDays={streakDays} />
          <ModeToggle mode={theme.mode} onPress={toggleMode} />
          <AppearanceButton onPress={openDrawer} />
        </HeaderCluster>
      </HeaderBar>

      <MobileNavigationDrawer open={isMobileMenuOpen} onClose={closeMobileMenu} />
      <AppearanceDrawer />
    </>
  );
}
