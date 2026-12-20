import { difference, forEach, includes } from "lodash-es";
import { match } from "ts-pattern";
import type { GamePalette } from "../engine";
import type { ClothBuild } from "./cloth";
import type { Status } from "./rules";
import { retext } from "./sprites";
import type { Labels } from "./types";
import type * as THREE from "three";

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
  const { look, strips, columnLabels, rowLabels, chips } = build;
  const { rows } = look.cloth;
  const shown: ShownState = { chips: {}, faults: [], marks: [] };

  const chipLook = (status: Status) => {
    const whenOk = () => ({ mark: ` ${statusOk}`, color: paper, background: sage });
    const whenBad = () => ({ mark: ` ${statusBad}`, color: paper, background: soga });
    const whenOpen = () => ({ mark: "", color: ink, background: paper });
    return match(status).with("ok", whenOk).with("bad", whenBad).with("open", whenOpen).exhaustive();
  };

  const setChips = (status: Record<string, Status>) => {
    const refreshChip = (sprite: THREE.Sprite, row: string) => {
      const chipStyle = chipLook(status[row] ?? "open");
      const text = `${look.counts?.[row] ?? 0}${chipStyle.mark}`;
      if (shown.chips[row] === `${text}${chipStyle.background}`) return;
      shown.chips[row] = `${text}${chipStyle.background}`;
      retext(sprite, text, {
        color: chipStyle.color,
        background: chipStyle.background,
        border: ink,
        size: look.size.chip,
      });
    };
    return forEach(chips, refreshChip);
  };

  const setFaults = (found: string[]) => {
    const markFaultyColumn = (column: string) => {
      retext(columnLabels[column], `${column} ${statusBad}`, {
        color: paper,
        background: soga,
        border: ink,
        size: look.size.label,
      });
      strips[column]?.material.color.set(FAULT);
    };
    difference(found, shown.faults).forEach(markFaultyColumn);
    shown.faults = found;
  };

  const setMarks = (marked: string[]) => {
    if (marked.join() === shown.marks.join()) return;
    shown.marks = marked;
    const markRowLabel = (row: string) => {
      const color: string | undefined = rowLabels[row].userData.color;
      const isOn = includes(marked, row);
      retext(rowLabels[row], isOn ? `${row} ${statusOk}` : row, {
        color: paper,
        background: color ?? inkSoft,
        border: isOn ? gold : ink,
        size: look.size.label,
      });
    };
    rows.forEach(markRowLabel);
  };

  return { setChips, setFaults, setMarks };
}
