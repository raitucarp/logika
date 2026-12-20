"use client";

import React from "react";
import { useAtom } from "jotai";
import { settingsDrawerOpenAtom, themeSettingsAtom } from "@/store/atoms";
import { AlmanacSheet, AlmanacSheetContent } from "@/components/ui/primitives";
import { trackAppearance } from "@/lib/analytics/activity";
import { APPEARANCE_DRAWER_COPY } from "./presets";
import {
  FontOptions,
  ModeOptions,
  PaletteOptions,
  ScaleOptions,
  type AppearanceOptionsProps,
  type UpdateTheme,
} from "./AppearanceOptions";
import { appearanceDrawer as appearanceDrawerStyles } from "./AppearanceDrawer.styles";
import type { ThemeSettings } from "@/store/atoms";

const { title, subtitle, closeAria, modeLabel, paletteLabel, fontLabel, scaleLabel } = APPEARANCE_DRAWER_COPY;

const GROUPS_CLASS_NAME = "space-y-6";

interface OptionGroupProps {
  readonly label: string;
  readonly children: React.ReactNode;
}

/** A labelled group of options in the drawer. */
function OptionGroup({ label, children }: OptionGroupProps) {
  return (
    <div>
      <label className={appearanceDrawerStyles.label()}>{label}</label>
      {children}
    </div>
  );
}

/** Every choice the drawer offers, group by group. */
const OptionGroups = (optionsProps: AppearanceOptionsProps) => (
  <div className={GROUPS_CLASS_NAME}>
    <OptionGroup label={modeLabel}>
      <ModeOptions {...optionsProps} />
    </OptionGroup>
    <OptionGroup label={paletteLabel}>
      <PaletteOptions {...optionsProps} />
    </OptionGroup>
    <OptionGroup label={fontLabel}>
      <FontOptions {...optionsProps} />
    </OptionGroup>
    <OptionGroup label={scaleLabel}>
      <ScaleOptions {...optionsProps} />
    </OptionGroup>
  </div>
);

export function AppearanceDrawer() {
  const [theme, setTheme] = useAtom(themeSettingsAtom);
  const [isDrawerOpen, setDrawerOpen] = useAtom(settingsDrawerOpenAtom);
  const updateTheme: UpdateTheme = (themeChange) => {
    trackAppearance(themeChange);
    const updateThemeForUpdateTheme = (currentTheme: ThemeSettings) => ({ ...currentTheme, ...themeChange });
    setTheme(updateThemeForUpdateTheme);
  };

  return (
    <AlmanacSheet open={isDrawerOpen} onOpenChange={setDrawerOpen}>
      <AlmanacSheetContent title={title} description={subtitle} closeAriaLabel={closeAria}>
        <OptionGroups theme={theme} updateTheme={updateTheme} />
      </AlmanacSheetContent>
    </AlmanacSheet>
  );
}
