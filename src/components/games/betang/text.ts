import { flatMap, join, map, minBy, range } from "lodash-es";
import { doorText } from "./rules";
import type { Measure } from "./sprites";
import type { Labels, ProgramRound, Start } from "./types";

/** Wording helpers: placeholders, start values and line wrapping. */

/** Fills `{key}` placeholders; unknown keys (and KaTeX groups) are left untouched. */
export const fill = (template: string, vars: Record<string, string | number>) =>
  template.replace(/\{(\w+)\}/g, (whole, key: string) => (key in vars ? String(vars[key]) : whole));

export const listOf = (labels: Labels, items: string[]) => (items.length ? join(items, labels.listJoin) : labels.none);

/** A start value as written on the start tile ("terakhir" for Bue Itak's last door). */
export const startValue = (labels: Labels, s: Start) => (s === "last" ? labels.lastDoor : doorText(s));

/** The start tile's text for a start value. */
export const startTileText = (labels: Labels, r: ProgramRound, s: Start) => fill(r.startText ?? labels.startTile, { d: startValue(labels, s) });

/** Every text the start tile of a round can show. */
export const startTexts = (labels: Labels, r: ProgramRound) => map(r.starts, (s) => startTileText(labels, r, s));

/**
 * A board line that is too wide for the board is split in two at the
 * space nearest its middle (and again, if a half is still too wide).
 */
export function wrapLine(text: string, maxW: number, size: number, measure: Measure): string[] {
  if (measure(text, size) <= maxW) return [text];
  const spaces = flatMap(range(text.length), (i) => (text[i] === " " ? [i] : []));
  const at = minBy(spaces, (i) => Math.abs(i - text.length / 2));
  if (at === undefined) return [text];
  return [...wrapLine(text.slice(0, at), maxW, size, measure), ...wrapLine(text.slice(at + 1), maxW, size, measure)];
}

export const wrapLines = (lines: string[], maxW: number, size: number, measure: Measure) =>
  flatMap(lines, (l) => wrapLine(l, maxW, size, measure));
