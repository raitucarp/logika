"use client";

import React from "react";
import { useAtom } from "jotai";
import { settingsDrawerOpenAtom, themeSettingsAtom } from "@/store/atoms";
import { AlmanacSheet, AlmanacSheetContent } from "@/components/ui/primitives";
import { APPEARANCE_DRAWER_COPY } from "./presets";
import { FontOptions, ModeOptions, PaletteOptions, ScaleOptions, type UpdateTheme } from "./AppearanceOptions";
import { appearanceDrawer as s } from "./AppearanceDrawer.styles";

const { title, subtitle, closeAria, modeLabel, paletteLabel, fontLabel, scaleLabel } = APPEARANCE_DRAWER_COPY;

/** A labelled group of options in the drawer. */
function OptionGroup({ label, children }: { readonly label: string; readonly children: React.ReactNode }) {
  return (
    <div>
      <label className={s.label()}>{label}</label>
      {children}
    </div>
  );
}

export function AppearanceDrawer() {
  const [theme, setTheme] = useAtom(themeSettingsAtom);
  const [isDrawerOpen, setDrawerOpen] = useAtom(settingsDrawerOpenAtom);
  const updateTheme: UpdateTheme = (themeChange) => setTheme((currentTheme) => ({ ...currentTheme, ...themeChange }));
  const optionsProps = { theme, updateTheme };

  return (
    <AlmanacSheet open={isDrawerOpen} onOpenChange={setDrawerOpen}>
      <AlmanacSheetContent title={title} description={subtitle} closeAriaLabel={closeAria}>
        <div className="space-y-6">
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
      </AlmanacSheetContent>
    </AlmanacSheet>
  );
}
