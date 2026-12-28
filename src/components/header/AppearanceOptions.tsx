"use client";

import { map } from "lodash-es";
import React, { type ReactNode } from "react";
import type { ThemeSettings } from "@/store/atoms";
import { FONTS, MODES, PALETTES, SCALES, type FontPreset, type ModePreset, type PalettePreset } from "./presets";
import { appearanceDrawer as appearanceDrawerStyles } from "./AppearanceDrawer.styles";
import type { ScalePreset } from "./presets";
import { ChoiceButton } from "@/components/ui/ChoiceButton";
import { ChosenMark, ModeIcon } from "./AppearanceOptionParts";
import { flexBox, iconStyle } from "@/components/ui/recipes";

const CLASS_NAMES = {
  modeGrid: appearanceDrawerStyles.options({ columns: 2 }),
  scaleGrid: appearanceDrawerStyles.options({ columns: 3 }),
  palette: flexBox({ gap: "3" }),
  swatches: "flex -space-x-1",
  paletteName: "font-medium leading-tight",
  paletteMark: iconStyle({ tone: "primary", shrink: true }),
  fontName: "text-sm font-medium",
  fontSample: appearanceDrawerStyles.hint({ size: "sm" }),
  fontMark: "h-4 w-4 text-primary",
} as const;

export type UpdateTheme = (themeChange: Partial<ThemeSettings>) => void;

export interface AppearanceOptionsProps {
  readonly theme: ThemeSettings;
  readonly updateTheme: UpdateTheme;
}

interface OptionGroupProps {
  readonly className?: string;
  readonly children: ReactNode;
}

/** The choices of one setting, side by side or stacked. */
const OptionGroup = ({ className = appearanceDrawerStyles.options(), children }: OptionGroupProps) => (
  <div className={className}>{children}</div>
);

interface SwatchProps {
  readonly swatchColor: string;
}

/** One colour of a palette, as a small round dot. */
function Swatch({ swatchColor }: SwatchProps) {
  const swatchStyle = { backgroundColor: swatchColor };
  return <span className={appearanceDrawerStyles.swatch()} style={swatchStyle} />;
}

export function ModeOptions({ theme, updateTheme }: AppearanceOptionsProps) {
  const renderModeButton = ({ id, label }: ModePreset) => {
    const isChosen = theme.mode === id;
    const optionClassName = appearanceDrawerStyles.option({ layout: "mode", active: isChosen });
    const chooseMode = () => updateTheme({ mode: id });
    return (
      <ChoiceButton key={id} onChoose={chooseMode} isPressed={isChosen} className={optionClassName}>
        <ModeIcon mode={id} />
        {label}
      </ChoiceButton>
    );
  };
  const modeButtons = map(MODES, renderModeButton);
  return <OptionGroup className={CLASS_NAMES.modeGrid}>{modeButtons}</OptionGroup>;
}

const swatchOf = (swatchColor: string) => <Swatch key={swatchColor} swatchColor={swatchColor} />;

type PaletteButtonProps = AppearanceOptionsProps & { readonly palette: PalettePreset };

function PaletteButton({ palette, theme, updateTheme }: PaletteButtonProps) {
  const { id, name, subtitle, swatch } = palette;
  const isChosen = theme.palette === id;
  const optionClassName = appearanceDrawerStyles.option({ layout: "palette", active: isChosen });
  const choosePalette = () => updateTheme({ palette: id });
  const swatches = map(swatch, swatchOf);
  return (
    <ChoiceButton onChoose={choosePalette} isPressed={isChosen} className={optionClassName}>
      <div className={CLASS_NAMES.palette}>
        <div className={CLASS_NAMES.swatches}>{swatches}</div>
        <div>
          <div className={CLASS_NAMES.paletteName}>{name}</div>
          <div className={appearanceDrawerStyles.hint()}>{subtitle}</div>
        </div>
      </div>
      <ChosenMark isChosen={isChosen} className={CLASS_NAMES.paletteMark} />
    </ChoiceButton>
  );
}

export function PaletteOptions(optionsProps: AppearanceOptionsProps) {
  const renderPaletteButton = (palette: PalettePreset) => (
    <PaletteButton key={palette.id} palette={palette} {...optionsProps} />
  );
  const paletteButtons = map(PALETTES, renderPaletteButton);
  return <OptionGroup>{paletteButtons}</OptionGroup>;
}

type FontButtonProps = AppearanceOptionsProps & { readonly font: FontPreset };

function FontButton({ font, theme, updateTheme }: FontButtonProps) {
  const { id, name, sample } = font;
  const isChosen = theme.font === id;
  const optionClassName = appearanceDrawerStyles.option({ layout: "font", active: isChosen });
  const chooseFont = () => updateTheme({ font: id });
  return (
    <ChoiceButton onChoose={chooseFont} isPressed={isChosen} className={optionClassName}>
      <div>
        <div className={CLASS_NAMES.fontName}>{name}</div>
        <div className={CLASS_NAMES.fontSample}>{sample}</div>
      </div>
      <ChosenMark isChosen={isChosen} className={CLASS_NAMES.fontMark} />
    </ChoiceButton>
  );
}

export function FontOptions(optionsProps: AppearanceOptionsProps) {
  const renderFontButton = (font: FontPreset) => <FontButton key={font.id} font={font} {...optionsProps} />;
  const fontButtons = map(FONTS, renderFontButton);
  return <OptionGroup>{fontButtons}</OptionGroup>;
}

export function ScaleOptions({ theme, updateTheme }: AppearanceOptionsProps) {
  const renderScale = ({ id, label }: ScalePreset) => {
    const isChosen = theme.textScale === id;
    const optionClassName = appearanceDrawerStyles.option({ layout: "scale", active: isChosen });
    const chooseScale = () => updateTheme({ textScale: id });
    return (
      <ChoiceButton key={id} onChoose={chooseScale} isPressed={isChosen} className={optionClassName}>
        {label}
      </ChoiceButton>
    );
  };
  const scaleButtons = map(SCALES, renderScale);
  return <OptionGroup className={CLASS_NAMES.scaleGrid}>{scaleButtons}</OptionGroup>;
}
