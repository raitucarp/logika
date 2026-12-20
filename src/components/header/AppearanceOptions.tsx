"use client";

import React from "react";
import { match } from "ts-pattern";
import { PiSunDuotone, PiMoonStarsDuotone, PiCheckBold } from "react-icons/pi";
import type { ThemeSettings } from "@/store/atoms";
import { BUTTON_TYPE, ICON_SIZES } from "@/components/ui/attributes";
import { FONTS, MODES, PALETTES, SCALES, type FontPreset, type ModePreset, type PalettePreset } from "./presets";
import { appearanceDrawer as appearanceDrawerStyles } from "./AppearanceDrawer.styles";
import type { ScalePreset } from "./presets";

const CLASS_NAMES = {
  modeGrid: appearanceDrawerStyles.options({ columns: 2 }),
  scaleGrid: appearanceDrawerStyles.options({ columns: 3 }),
  palette: "flex items-center gap-3",
  swatches: "flex -space-x-1",
  paletteName: "font-medium leading-tight",
  paletteMark: "h-4 w-4 shrink-0 text-primary",
  fontName: "text-sm font-medium",
  fontSample: appearanceDrawerStyles.hint({ size: "sm" }),
  fontMark: "h-4 w-4 text-primary",
} as const;

export type UpdateTheme = (themeChange: Partial<ThemeSettings>) => void;

export interface AppearanceOptionsProps {
  readonly theme: ThemeSettings;
  readonly updateTheme: UpdateTheme;
}

interface ChosenMarkProps {
  readonly isChosen: boolean;
  readonly className: string;
}

/** A check mark beside the chosen option; nothing beside the others. */
function ChosenMark({ isChosen, className }: ChosenMarkProps) {
  if (!isChosen) return null;
  return <PiCheckBold className={className} />;
}

const whenLight = () => <PiSunDuotone className={ICON_SIZES.md} />;
const whenDark = () => <PiMoonStarsDuotone className={ICON_SIZES.md} />;

interface ModeIconProps {
  readonly mode: ModePreset["id"];
}

const ModeIcon = ({ mode }: ModeIconProps) => match(mode).with("light", whenLight).with("dark", whenDark).exhaustive();

export function ModeOptions({ theme, updateTheme }: AppearanceOptionsProps) {
  const renderModeButton = ({ id, label }: ModePreset) => {
    const optionClassName = appearanceDrawerStyles.option({ layout: "mode", active: theme.mode === id });
    const chooseMode = () => updateTheme({ mode: id });
    return (
      <button key={id} type={BUTTON_TYPE} onClick={chooseMode} className={optionClassName}>
        <ModeIcon mode={id} />
        {label}
      </button>
    );
  };
  const modeButtons = MODES.map(renderModeButton);
  return <div className={CLASS_NAMES.modeGrid}>{modeButtons}</div>;
}

const swatchOf = (swatchColor: string) => {
  const swatchStyle = { backgroundColor: swatchColor };
  return <span key={swatchColor} className={appearanceDrawerStyles.swatch()} style={swatchStyle} />;
};

type PaletteButtonProps = AppearanceOptionsProps & { readonly palette: PalettePreset };

function PaletteButton({ palette, theme, updateTheme }: PaletteButtonProps) {
  const { id, name, subtitle, swatch } = palette;
  const isChosen = theme.palette === id;
  const optionClassName = appearanceDrawerStyles.option({ layout: "palette", active: isChosen });
  const choosePalette = () => updateTheme({ palette: id });
  const swatches = swatch.map(swatchOf);
  return (
    <button type={BUTTON_TYPE} onClick={choosePalette} className={optionClassName}>
      <div className={CLASS_NAMES.palette}>
        <div className={CLASS_NAMES.swatches}>{swatches}</div>
        <div>
          <div className={CLASS_NAMES.paletteName}>{name}</div>
          <div className={appearanceDrawerStyles.hint()}>{subtitle}</div>
        </div>
      </div>
      <ChosenMark isChosen={isChosen} className={CLASS_NAMES.paletteMark} />
    </button>
  );
}

export function PaletteOptions(optionsProps: AppearanceOptionsProps) {
  const renderPaletteButton = (palette: PalettePreset) => (
    <PaletteButton key={palette.id} palette={palette} {...optionsProps} />
  );
  const paletteButtons = PALETTES.map(renderPaletteButton);
  return <div className={appearanceDrawerStyles.options()}>{paletteButtons}</div>;
}

type FontButtonProps = AppearanceOptionsProps & { readonly font: FontPreset };

function FontButton({ font, theme, updateTheme }: FontButtonProps) {
  const { id, name, sample } = font;
  const isChosen = theme.font === id;
  const optionClassName = appearanceDrawerStyles.option({ layout: "font", active: isChosen });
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
  const renderFontButton = (font: FontPreset) => <FontButton key={font.id} font={font} {...optionsProps} />;
  const fontButtons = FONTS.map(renderFontButton);
  return <div className={appearanceDrawerStyles.options()}>{fontButtons}</div>;
}

export function ScaleOptions({ theme, updateTheme }: AppearanceOptionsProps) {
  const renderScale = ({ id, label }: ScalePreset) => {
    const optionClassName = appearanceDrawerStyles.option({ layout: "scale", active: theme.textScale === id });
    const chooseScale = () => updateTheme({ textScale: id });
    return (
      <button key={id} type={BUTTON_TYPE} onClick={chooseScale} className={optionClassName}>
        {label}
      </button>
    );
  };
  const scaleButtons = SCALES.map(renderScale);
  return <div className={CLASS_NAMES.scaleGrid}>{scaleButtons}</div>;
}
