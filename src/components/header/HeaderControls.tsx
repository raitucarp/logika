"use client";

import React from "react";
import { PiListBold, PiSlidersHorizontalDuotone } from "react-icons/pi";
import type { ColorMode } from "@/store/atoms";
import { BUTTON_TYPE, ICON_SIZES } from "@/components/ui/attributes";
import navigationCopy from "@/data/copy/navigation.json";
import { siteHeader as siteHeaderStyles } from "../SiteHeader.styles";
import { OtherModeIcon } from "./HeaderParts";

const { mobileMenuAria, themeToggleAria, appearanceAria, appearanceLabel } = navigationCopy.headerActions;
const CLASS_NAMES = {
  mobileMenu: siteHeaderStyles.control({ className: "lg:hidden" }),
  appearance: siteHeaderStyles.control({ shape: "label" }),
  appearanceIcon: "h-4 w-4 shrink-0",
  appearanceLabel: "hidden sm:inline",
} as const;

interface HeaderControlProps {
  readonly onPress: () => void;
}

/** Opens the site menu on narrow screens, where the header links are hidden. */
export const MobileMenuButton = ({ onPress }: HeaderControlProps) => (
  <button type={BUTTON_TYPE} onClick={onPress} className={CLASS_NAMES.mobileMenu} aria-label={mobileMenuAria}>
    <PiListBold className={ICON_SIZES.md} />
  </button>
);

type ModeToggleProps = HeaderControlProps & { readonly mode: ColorMode };

/** Switches between light and dark; its icon shows the mode a press leads to. */
export const ModeToggle = ({ mode, onPress }: ModeToggleProps) => (
  <button type={BUTTON_TYPE} onClick={onPress} className={siteHeaderStyles.control()} aria-label={themeToggleAria}>
    <OtherModeIcon mode={mode} />
  </button>
);

/** Opens the drawer for palette, font and text size. */
export const AppearanceButton = ({ onPress }: HeaderControlProps) => (
  <button type={BUTTON_TYPE} onClick={onPress} className={CLASS_NAMES.appearance} aria-label={appearanceAria}>
    <PiSlidersHorizontalDuotone className={CLASS_NAMES.appearanceIcon} />
    <span className={CLASS_NAMES.appearanceLabel}>{appearanceLabel}</span>
  </button>
);
