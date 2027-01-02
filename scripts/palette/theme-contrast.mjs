/**
 * Checks that a stage's footer band keeps its text readable in every site palette, by day and by night: the band's
 * stops are mixed into each palette's surface exactly as the `stage-wash` utility in globals.css mixes them, and the
 * muted text, the chapter numbers and both accents are measured against every stop (WCAG AA, 4.5 to 1).
 */
import { readFileSync } from "node:fs";
import { every, filter, flatMap, fromPairs, map, minBy, zip } from "lodash-es";
import { contrastOf, mixOf } from "./oklab.mjs";

/** Share of each stop's tint in the surface, from, via and to; keep equal to the `stage-wash` utility. */
export const MIX_SHARES = { day: [0.16, 0.08, 0.13], night: [0.34, 0.16, 0.26] };
export const LEAST_CONTRAST = 4.5;
const TEXT_TOKENS = ["--ink-muted", "--ink-secondary", "--accent-primary", "--accent-secondary"];

const THEME_BLOCK = /([^{}]*)\{([^{}]*--bg-surface[^{}]*)\}/g;
const TOKEN = /(--[\w-]+):\s*(#[\da-f]{6})\b/gi;

const tokenPairOf = ([, name, hex]) => [name, hex.toLowerCase()];
const tokensOf = (body) => fromPairs(map([...body.matchAll(TOKEN)], tokenPairOf));

const isPalette = ({ tokens }) => {
  const isDefined = (token) => token in tokens;
  return every(["--bg-surface", ...TEXT_TOKENS], isDefined);
};

/** Every palette block of the stylesheet: its selector, whether it is a night block, and its colour tokens. */
export const themesOf = (stylesheetPath) => {
  const stylesheet = readFileSync(stylesheetPath, "utf8");
  const themeOf = ([, selectorWithComments, body]) => {
    const selector = selectorWithComments.split("*/").at(-1).trim();
    return { name: selector.split(/\s*,\s*/).at(-1), isNight: selector.includes("dark"), tokens: tokensOf(body) };
  };
  return filter(map([...stylesheet.matchAll(THEME_BLOCK)], themeOf), isPalette);
};

/** The weakest contrast of any text token over any stop of this stage's band, in each theme. */
export const weakestContrastsOf = (wash, themes) => {
  const contrastsInTheme = ({ name, isNight, tokens }) => {
    const tints = isNight ? wash.night : wash.day;
    const shares = isNight ? MIX_SHARES.night : MIX_SHARES.day;
    const stopOf = ([tint, share]) => mixOf(tint, share, tokens["--bg-surface"]);
    const stops = map(zip(tints, shares), stopOf);
    const contrastsOverStop = (stop) => {
      const contrastOfToken = (token) => ({ token, ratio: contrastOf(tokens[token], stop) });
      return map(TEXT_TOKENS, contrastOfToken);
    };
    const pairs = flatMap(stops, contrastsOverStop);
    return { theme: name, isNight, ...minBy(pairs, "ratio") };
  };
  return map(themes, contrastsInTheme);
};
