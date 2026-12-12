import type { FontPresetId, PaletteId, TextScaleId } from "@/store/atoms";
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

export const PALETTES: PalettePreset[] = appearanceCopy.palettes as PalettePreset[];
export const FONTS: FontPreset[] = appearanceCopy.fonts as FontPreset[];
export const SCALES: ScalePreset[] = appearanceCopy.scales as ScalePreset[];
export const APPEARANCE_DRAWER_COPY = appearanceCopy.drawer;
