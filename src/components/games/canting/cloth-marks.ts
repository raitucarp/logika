import { difference, forEach, includes } from "lodash-es";
import { match } from "ts-pattern";
import type { GamePalette } from "../engine";
import type { ClothBuild } from "./cloth";
import type { Status } from "./rules";
import { retext } from "./sprites";
import type { Labels } from "./types";

/** Marks on a gawangan's labels: row chips with their status, faulty columns found (✕, tinted strip), rows marked for f[C] (✓). */

const FAULT = "#e8c3b6";

interface ShownState {
  readonly chips: Record<string, string>;
  faults: string[];
  marks: string[];
}

export function createClothMarks(build: ClothBuild, palette: GamePalette, labels: Labels) {
  const { statusOk, statusBad } = labels;
  const { paper, sage, soga, ink, inkSoft, gold } = palette;
  const { look, strips, colLabels, rowLabels, chips } = build;
  const { rows } = look.cloth;
  const shown: ShownState = { chips: {}, faults: [], marks: [] };

  const chipLook = (status: Status) =>
    match(status)
      .with("ok", () => ({ mark: ` ${statusOk}`, color: paper, background: sage }))
      .with("bad", () => ({ mark: ` ${statusBad}`, color: paper, background: soga }))
      .with("open", () => ({ mark: "", color: ink, background: paper }))
      .exhaustive();

  const setChips = (status: Record<string, Status>) =>
    forEach(chips, (sprite, row) => {
      const l = chipLook(status[row] ?? "open");
      const text = `${look.counts?.[row] ?? 0}${l.mark}`;
      if (shown.chips[row] === `${text}${l.background}`) return;
      shown.chips[row] = `${text}${l.background}`;
      retext(sprite, text, { color: l.color, background: l.background, border: ink, size: look.size.chip });
    });

  const setFaults = (found: string[]) => {
    difference(found, shown.faults).forEach((col) => {
      retext(colLabels[col], `${col} ${statusBad}`, { color: paper, background: soga, border: ink, size: look.size.label });
      strips[col]?.material.color.set(FAULT);
    });
    shown.faults = found;
  };

  const setMarks = (marked: string[]) => {
    if (marked.join() === shown.marks.join()) return;
    shown.marks = marked;
    rows.forEach((row) => {
      const color: string | undefined = rowLabels[row].userData.color;
      const isOn = includes(marked, row);
      retext(rowLabels[row], isOn ? `${row} ${statusOk}` : row, { color: paper, background: color ?? inkSoft, border: isOn ? gold : ink, size: look.size.label });
    });
  };

  return { setChips, setFaults, setMarks };
}
