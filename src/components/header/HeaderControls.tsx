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
  modeToggle: siteHeaderStyles.control(),
  appearance: siteHeaderStyles.control({ shape: "label" }),
  appearanceIcon: "h-4 w-4 shrink-0",
  appearanceLabel: "hidden sm:inline",
} as const;

interface HeaderControlProps {
  readonly onPress: () => void;
}

interface ControlButtonProps extends HeaderControlProps {
  readonly label: string;
  readonly className: string;
  readonly children: React.ReactNode;
}

/** One round hairline control on the header's right. */
const ControlButton = ({ label, className, onPress, children }: ControlButtonProps) => (
  <button type={BUTTON_TYPE} onClick={onPress} className={className} aria-label={label}>
    {children}
  </button>
);

/** The appearance control's word, shown from small tablets up. */
const AppearanceLabel = () => <span className={CLASS_NAMES.appearanceLabel}>{appearanceLabel}</span>;

/** Opens the site menu on narrow screens, where the header links are hidden. */
export const MobileMenuButton = ({ onPress }: HeaderControlProps) => (
  <ControlButton label={mobileMenuAria} className={CLASS_NAMES.mobileMenu} onPress={onPress}>
    <PiListBold className={ICON_SIZES.md} />
  </ControlButton>
);

type ModeToggleProps = HeaderControlProps & { readonly mode: ColorMode };

/** Switches between light and dark; its icon shows the mode a press leads to. */
export const ModeToggle = ({ mode, onPress }: ModeToggleProps) => (
  <ControlButton label={themeToggleAria} className={CLASS_NAMES.modeToggle} onPress={onPress}>
    <OtherModeIcon mode={mode} />
  </ControlButton>
);

/** Opens the drawer for palette, font and text size. */
export const AppearanceButton = ({ onPress }: HeaderControlProps) => (
  <ControlButton label={appearanceAria} className={CLASS_NAMES.appearance} onPress={onPress}>
    <PiSlidersHorizontalDuotone className={CLASS_NAMES.appearanceIcon} />
    <AppearanceLabel />
  </ControlButton>
);
