import { useSyncExternalStore } from "react";

/**
 * The light a game's stage is really lit by, which its HUD follows rather than the site's theme: a board of the old
 * engine has no night, so it stays in daylight with a daylight HUD even when the site is dark; a Realisme Daluang
 * scene turns to night with the site. The frame announces it (data-stage-tone), and inside a day stage the site's dark
 * styles stand down (see the dark variant and the HUD daluang block in globals.css).
 */
export type StageTone = "day" | "night";

const DEFAULT_PALETTE = "soga";
const DARK_CLASS = "dark";
const DARK_MODE = "dark";
const WATCHED = { attributes: true, attributeFilter: ["class", "data-palette", "data-mode"] };

/** Called when the page switches theme or palette. */
type PageChange = () => void;

const watchPage = (onChange: PageChange) => {
  const observer = new MutationObserver(onChange);
  observer.observe(document.documentElement, WATCHED);
  return () => observer.disconnect();
};
const isPageDark = () => {
  const { classList, dataset } = document.documentElement;
  return classList.contains(DARK_CLASS) || dataset.mode === DARK_MODE;
};
const paletteOfPage = () => document.documentElement.dataset.palette ?? DEFAULT_PALETTE;
const assumeLight = () => false;
const assumeDefaultPalette = () => DEFAULT_PALETTE;

/** What a game's frame carries: its tone, and, for a day stage on a dark site, the palette to light it with. */
export interface StageFrameAttributes {
  readonly "data-stage-tone": StageTone;
  readonly "data-palette"?: string;
}

export function useStageTone(hasNightWorld: boolean): StageFrameAttributes {
  const isDark = useSyncExternalStore(watchPage, isPageDark, assumeLight);
  const palette = useSyncExternalStore(watchPage, paletteOfPage, assumeDefaultPalette);
  const tone: StageTone = isDark && hasNightWorld ? "night" : "day";
  const isDayOnDarkSite = isDark && tone === "day";
  return isDayOnDarkSite ? { "data-stage-tone": tone, "data-palette": palette } : { "data-stage-tone": tone };
}
