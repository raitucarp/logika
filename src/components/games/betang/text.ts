import { flatMap, join, map, minBy, range } from "lodash-es";
import { doorText } from "./rules";
import type { Measure } from "./sprites";
import type { Labels, ProgramRound, Start } from "./types";

/** Wording helpers: placeholders, start values and line wrapping. */

/** Fills `{key}` placeholders; unknown keys (and KaTeX groups) are left untouched. */
export const fill = (template: string, variables: Record<string, string | number>) => {
  const fillPlaceholder = (whole: string, key: string) => (key in variables ? String(variables[key]) : whole);
  return template.replace(/\{(\w+)\}/g, fillPlaceholder);
};

export const listOf = ({ listJoin, none }: Labels, items: string[]) => (items.length ? join(items, listJoin) : none);

/** A start value as written on the start tile ("terakhir" for Bue Itak's last door). */
export const startValue = ({ lastDoor }: Labels, start: Start) => (start === "last" ? lastDoor : doorText(start));

/** The start tile's text for a start value. */
export const startTileText = (labels: Labels, { startText }: ProgramRound, start: Start) =>
  fill(startText ?? labels.startTile, { d: startValue(labels, start) });

/** Every text the start tile of a round can show. */
export const startTexts = (labels: Labels, programRound: ProgramRound) => {
  const writeStartText = (start: Start) => startTileText(labels, programRound, start);
  return map(programRound.starts, writeStartText);
};

/**
 * A board line that is too wide for the board is split in two at the
 * space nearest its middle (and again, if a half is still too wide).
 */
export function wrapLine(text: string, maxWidth: number, size: number, measure: Measure): string[] {
  if (measure(text, size) <= maxWidth) return [text];
  const createSpace = (index: number) => (text[index] === " " ? [index] : []);
  const spaces = flatMap(range(text.length), createSpace);
  const measureMiddleDistance = (space: number) => Math.abs(space - text.length / 2);
  const at = minBy(spaces, measureMiddleDistance);
  if (at === undefined) return [text];
  return [
    ...wrapLine(text.slice(0, at), maxWidth, size, measure),
    ...wrapLine(text.slice(at + 1), maxWidth, size, measure),
  ];
}

export const wrapLines = (lines: string[], maxWidth: number, size: number, measure: Measure) => {
  const wrapLineLine = (line: string) => wrapLine(line, maxWidth, size, measure);
  return flatMap(lines, wrapLineLine);
};
