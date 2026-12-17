"use client";

import React from "react";
import { match } from "ts-pattern";
import { PiSunDuotone, PiMoonStarsDuotone, PiCheckBold } from "react-icons/pi";
import type { ThemeSettings } from "@/store/atoms";
import { FONTS, MODES, PALETTES, SCALES, type FontPreset, type ModePreset, type PalettePreset } from "./presets";
import { appearanceDrawer as s } from "./AppearanceDrawer.styles";

export type UpdateTheme = (themeChange: Partial<ThemeSettings>) => void;

export interface AppearanceOptionsProps {
  readonly theme: ThemeSettings;
  readonly updateTheme: UpdateTheme;
}

/** A check mark beside the chosen option; nothing beside the others. */
function ChosenMark({ isChosen, className }: { readonly isChosen: boolean; readonly className: string }) {
  if (!isChosen) return null;
  return <PiCheckBold className={className} />;
}

const ModeIcon = ({ mode }: { readonly mode: ModePreset["id"] }) =>
  match(mode)
    .with("light", () => <PiSunDuotone className="h-4 w-4" />)
    .with("dark", () => <PiMoonStarsDuotone className="h-4 w-4" />)
    .exhaustive();

export function ModeOptions({ theme, updateTheme }: AppearanceOptionsProps) {
  const modeButtons = MODES.map(({ id, label }) => {
    const optionClassName = s.option({ layout: "mode", active: theme.mode === id });
    const chooseMode = () => updateTheme({ mode: id });
    return (
      <button key={id} type="button" onClick={chooseMode} className={optionClassName}>
        <ModeIcon mode={id} />
        {label}
      </button>
    );
  });
  return <div className={s.options({ cols: 2 })}>{modeButtons}</div>;
}

const swatchOf = (swatchColor: string) => {
  const swatchStyle = { backgroundColor: swatchColor };
  return <span key={swatchColor} className={s.swatch()} style={swatchStyle} />;
};

function PaletteButton({ palette, theme, updateTheme }: AppearanceOptionsProps & { readonly palette: PalettePreset }) {
  const { id, name, subtitle, swatch } = palette;
  const isChosen = theme.palette === id;
  const optionClassName = s.option({ layout: "palette", active: isChosen });
  const choosePalette = () => updateTheme({ palette: id });
  const swatches = swatch.map(swatchOf);
  return (
    <button type="button" onClick={choosePalette} className={optionClassName}>
      <div className="flex items-center gap-3">
        <div className="flex -space-x-1">{swatches}</div>
        <div>
          <div className="font-medium leading-tight">{name}</div>
          <div className={s.hint()}>{subtitle}</div>
        </div>
      </div>
      <ChosenMark isChosen={isChosen} className="h-4 w-4 shrink-0 text-primary" />
    </button>
  );
}

export function PaletteOptions(optionsProps: AppearanceOptionsProps) {
  const paletteButtons = PALETTES.map((palette) => <PaletteButton key={palette.id} palette={palette} {...optionsProps} />);
  return <div className={s.options()}>{paletteButtons}</div>;
}

function FontButton({ font, theme, updateTheme }: AppearanceOptionsProps & { readonly font: FontPreset }) {
  const { id, name, sample } = font;
  const isChosen = theme.font === id;
  const optionClassName = s.option({ layout: "font", active: isChosen });
  const chooseFont = () => updateTheme({ font: id });
  return (
    <button type="button" onClick={chooseFont} className={optionClassName}>
      <div>
        <div className="text-sm font-medium">{name}</div>
        <div className={s.hint({ size: "sm" })}>{sample}</div>
      </div>
      <ChosenMark isChosen={isChosen} className="h-4 w-4 text-primary" />
    </button>
  );
}

export function FontOptions(optionsProps: AppearanceOptionsProps) {
  const fontButtons = FONTS.map((font) => <FontButton key={font.id} font={font} {...optionsProps} />);
  return <div className={s.options()}>{fontButtons}</div>;
}

export function ScaleOptions({ theme, updateTheme }: AppearanceOptionsProps) {
  const scaleButtons = SCALES.map(({ id, label }) => {
    const optionClassName = s.option({ layout: "scale", active: theme.textScale === id });
    const chooseScale = () => updateTheme({ textScale: id });
    return (
      <button key={id} type="button" onClick={chooseScale} className={optionClassName}>
        {label}
      </button>
    );
  });
  return <div className={s.options({ cols: 3 })}>{scaleButtons}</div>;
}
