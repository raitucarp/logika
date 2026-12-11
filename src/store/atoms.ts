import { atom } from "jotai";

export type ColorMode = "light" | "dark";
export type PaletteId = "soga" | "candi" | "tinta" | "rempah";
export type FontPresetId = "editorial" | "sastra" | "geometris" | "naskah";
export type TextScaleId = "normal" | "nyaman" | "besar";

export interface ThemeSettings {
  mode: ColorMode;
  palette: PaletteId;
  font: FontPresetId;
  textScale: TextScaleId;
}

export const DEFAULT_THEME_SETTINGS: ThemeSettings = {
  mode: "light",
  palette: "soga",
  font: "editorial",
  textScale: "normal",
};

export interface GamificationSnapshot {
  hydrated: boolean;
  totalXp: number;
  streakDays: number;
  lastActiveDate: string;
  streakFreezeAvailable: number;
  completedKeys: string[];
  unlockedBadges: string[];
  challengesSolved: string[];
}

export const DEFAULT_GAMIFICATION: GamificationSnapshot = {
  hydrated: false,
  totalXp: 0,
  streakDays: 0,
  lastActiveDate: "",
  streakFreezeAvailable: 1,
  completedKeys: [],
  unlockedBadges: [],
  challengesSolved: [],
};

export interface XpToast {
  id: number;
  title: string;
  xp: number;
  badgeName?: string;
}

export const themeSettingsAtom = atom<ThemeSettings>(DEFAULT_THEME_SETTINGS);
export const gamificationAtom = atom<GamificationSnapshot>(DEFAULT_GAMIFICATION);
export const xpToastAtom = atom<XpToast | null>(null);
export const settingsDrawerOpenAtom = atom<boolean>(false);
