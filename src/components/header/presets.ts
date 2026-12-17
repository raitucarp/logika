import type { ColorMode, FontPresetId, PaletteId, TextScaleId } from "@/store/atoms";
import appearanceCopy from "@/data/copy/appearance.json";

export interface PalettePreset {
  id: PaletteId;
  name: string;
  subtitle: string;
  swatch: [string, string, string];
}

export interface FontPreset {
  id: FontPresetId;
  name: string;
  sample: string;
  shortLabel?: string;
}

export interface ScalePreset {
  id: TextScaleId;
  label: string;
  compactLabel?: string;
}

export interface ModePreset {
  readonly id: ColorMode;
  readonly label: string;
}

// The JSON's ids are plain strings; these lists narrow them to the ids the theme store accepts.
export const MODES: ModePreset[] = appearanceCopy.drawer.modes as ModePreset[];
export const PALETTES: PalettePreset[] = appearanceCopy.palettes as PalettePreset[];
export const FONTS: FontPreset[] = appearanceCopy.fonts as FontPreset[];
export const SCALES: ScalePreset[] = appearanceCopy.scales as ScalePreset[];
export const APPEARANCE_DRAWER_COPY = appearanceCopy.drawer;
