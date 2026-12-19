"use client";

import React from "react";
import { match } from "ts-pattern";
import { PiSunDuotone, PiMoonStarsDuotone, PiCheckBold } from "react-icons/pi";
import type { ThemeSettings } from "@/store/atoms";
import { BUTTON_TYPE, ICON_SIZES } from "@/components/ui/attributes";
import { FONTS, MODES, PALETTES, SCALES, type FontPreset, type ModePreset, type PalettePreset } from "./presets";
import { appearanceDrawer as s } from "./AppearanceDrawer.styles";

const CLASS_NAMES = {
  modeGrid: s.options({ cols: 2 }),
  scaleGrid: s.options({ cols: 3 }),
  palette: "flex items-center gap-3",
  swatches: "flex -space-x-1",
  paletteName: "font-medium leading-tight",
  paletteMark: "h-4 w-4 shrink-0 text-primary",
  fontName: "text-sm font-medium",
  fontSample: s.hint({ size: "sm" }),
  fontMark: "h-4 w-4 text-primary",
} as const;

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
    .with("light", () => <PiSunDuotone className={ICON_SIZES.md} />)
    .with("dark", () => <PiMoonStarsDuotone className={ICON_SIZES.md} />)
    .exhaustive();

export function ModeOptions({ theme, updateTheme }: AppearanceOptionsProps) {
  const modeButtons = MODES.map(({ id, label }) => {
    const optionClassName = s.option({ layout: "mode", active: theme.mode === id });
    const chooseMode = () => updateTheme({ mode: id });
    return (
      <button key={id} type={BUTTON_TYPE} onClick={chooseMode} className={optionClassName}>
        <ModeIcon mode={id} />
        {label}
      </button>
    );
  });
  return <div className={CLASS_NAMES.modeGrid}>{modeButtons}</div>;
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
    <button type={BUTTON_TYPE} onClick={choosePalette} className={optionClassName}>
      <div className={CLASS_NAMES.palette}>
        <div className={CLASS_NAMES.swatches}>{swatches}</div>
        <div>
          <div className={CLASS_NAMES.paletteName}>{name}</div>
          <div className={s.hint()}>{subtitle}</div>
        </div>
      </div>
      <ChosenMark isChosen={isChosen} className={CLASS_NAMES.paletteMark} />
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
    <button type={BUTTON_TYPE} onClick={chooseFont} className={optionClassName}>
      <div>
        <div className={CLASS_NAMES.fontName}>{name}</div>
        <div className={CLASS_NAMES.fontSample}>{sample}</div>
      </div>
      <ChosenMark isChosen={isChosen} className={CLASS_NAMES.fontMark} />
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
      <button key={id} type={BUTTON_TYPE} onClick={chooseScale} className={optionClassName}>
        {label}
      </button>
    );
  });
  return <div className={CLASS_NAMES.scaleGrid}>{scaleButtons}</div>;
}
