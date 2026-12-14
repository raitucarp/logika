import { difference, forEach, includes } from "lodash-es";
import { match } from "ts-pattern";
import type { GamePalette } from "../engine";
import type { ClothBuild } from "./cloth";
import type { Status } from "./rules";
import { retext } from "./sprites";
import type { Labels } from "./types";

/** Marks on a gawangan's labels: row chips with their status, faulty columns found (✕, tinted strip), rows marked for f[C] (✓). */

const FAULT = "#e8c3b6";

export function createClothMarks(build: ClothBuild, palette: GamePalette, labels: Labels) {
  const { look, strips, colLabels, rowLabels, chips } = build;
  const { rows } = look.cloth;
  const shown = { chips: {} as Record<string, string>, faults: [] as string[], marks: [] as string[] };

  const chipLook = (s: Status) =>
    match(s)
      .with("ok", () => ({ mark: ` ${labels.statusOk}`, color: palette.paper, background: palette.sage }))
      .with("bad", () => ({ mark: ` ${labels.statusBad}`, color: palette.paper, background: palette.soga }))
      .with("open", () => ({ mark: "", color: palette.ink, background: palette.paper }))
      .exhaustive();

  const setChips = (status: Record<string, Status>) =>
    forEach(chips, (sprite, row) => {
      const l = chipLook(status[row] ?? "open");
      const text = `${look.counts?.[row] ?? 0}${l.mark}`;
      if (shown.chips[row] === `${text}${l.background}`) return;
      shown.chips[row] = `${text}${l.background}`;
      retext(sprite, text, { color: l.color, background: l.background, border: palette.ink, size: look.size.chip });
    });

  const setFaults = (found: string[]) => {
    difference(found, shown.faults).forEach((col) => {
      retext(colLabels[col], `${col} ${labels.statusBad}`, { color: palette.paper, background: palette.soga, border: palette.ink, size: look.size.label });
      strips[col]?.material.color.set(FAULT);
    });
    shown.faults = found;
  };

  const setMarks = (marked: string[]) => {
    if (marked.join() === shown.marks.join()) return;
    shown.marks = marked;
    rows.forEach((row) => {
      const color = rowLabels[row].userData.color as string | undefined;
      const on = includes(marked, row);
      retext(rowLabels[row], on ? `${row} ${labels.statusOk}` : row, { color: palette.paper, background: color ?? palette.inkSoft, border: on ? palette.gold : palette.ink, size: look.size.label });
    });
  };

  return { setChips, setFaults, setMarks };
}
