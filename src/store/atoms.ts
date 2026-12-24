import { atom } from "jotai";

export type ColorMode = "light" | "dark";
export type PaletteId = "soga" | "candi" | "tinta" | "rempah";
export type FontPresetId = "editorial" | "sastra" | "geometris" | "naskah";
export type TextScaleId = "normal" | "nyaman" | "besar";

export interface ThemeSettings {
  readonly mode: ColorMode;
  readonly palette: PaletteId;
  readonly font: FontPresetId;
  readonly textScale: TextScaleId;
}

export const DEFAULT_THEME_SETTINGS: ThemeSettings = {
  mode: "light",
  palette: "soga",
  font: "editorial",
  textScale: "normal",
};

export interface GamificationSnapshot {
  readonly hydrated: boolean;
  readonly totalXp: number;
  readonly streakDays: number;
  readonly lastActiveDate: string;
  readonly streakFreezeAvailable: number;
  readonly completedKeys: readonly string[];
  readonly unlockedBadges: readonly string[];
  readonly challengesSolved: readonly string[];
  /** YYYY-MM-DD days on which the daily Ulang Ingat practice was finished. */
  readonly reviewDays: readonly string[];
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
  reviewDays: [],
};

export interface XpToast {
  readonly id: number;
  readonly title: string;
  readonly xp: number;
  readonly badgeName?: string;
}

export const themeSettingsAtom = atom<ThemeSettings>(DEFAULT_THEME_SETTINGS);
/** Whether the saved appearance was read back: until then the page keeps what the early script put on it. */
export const themeRestoredAtom = atom(false);
export const gamificationAtom = atom<GamificationSnapshot>(DEFAULT_GAMIFICATION);
export const xpToastAtom = atom<XpToast | null>(null);
export const settingsDrawerOpenAtom = atom<boolean>(false);
