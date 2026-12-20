import * as THREE from "three";
import { flatMap, map, range } from "lodash-es";
import { makeBlock, pickable } from "../engine";
import type { GamePalette } from "../engine";
import { type Plan } from "./plan";
import { SIZE } from "./plan-sizes";
import { label, retext, scaleText } from "./sprites";
import type { Labels, TraySpecification } from "./types";

interface PairCellWithIdResult {
  id: string;
  group: THREE.Group;
  setText: (newText: string) => void;
  setLook: (look: CellLook) => void;
}

/**
 * Mei's ledger page on the counter: the map of the old wall cabinet, cut
 * to a window of the endless table of pairs (row n, column m; or numerator
 * and denominator 1, 2, …; or bead strings by length). A cell shows the
 * code written for it, so the page slowly becomes Engkong's numbered table.
 */

const TRAY = "#9b6a3f";
export const CELL = {
  plain: "#f4ead6",
  known: "#ecd39a",
  hint: "#bcd3b0",
  current: "#e0a94a",
  good: "#a9cf9a",
  bad: "#e8a08e",
};
export type CellLook = keyof typeof CELL;

interface ShownState {
  text: string;
  look: CellLook;
}

function makeCell(id: string, at: THREE.Vector3, plan: Plan, palette: GamePalette) {
  const { cellSize } = plan;
  const group = pickable(new THREE.Group(), { cell: id });
  group.position.copy(at);
  const tile = makeBlock(cellSize - 0.07, 0.1, cellSize - 0.07, { color: CELL.plain, halftone: 0.2 }, 0.04);
  const style = { color: palette.ink, size: SIZE.cell };
  const text = label(" ", style);
  text.position.y = 0.16;
  text.visible = false;
  group.add(tile, text);
  const shown: ShownState = { text: "", look: "plain" };
  return {
    id,
    group,
    setText: (newText: string) => {
      text.visible = newText !== "";
      if (newText === shown.text || newText === "") return;
      shown.text = newText;
      retext(text, newText, style);
    },
    setLook: (look: CellLook) => {
      if (look === shown.look) return;
      shown.look = look;
      tile.material.color.set(CELL[look]);
    },
  };
}

export type Cell = ReturnType<typeof makeCell>;

const pairCellWithId = (cell: Cell): [string, PairCellWithIdResult] => [cell.id, cell];

export function makeTray(
  specification: TraySpecification,
  rows: string[][],
  plan: Plan,
  palette: GamePalette,
  labels: Labels
) {
  const { nila, paper, ink } = palette;
  const { cellX, cellZ, trayZ1, trayZ0, trayWidth, trayX0, headX, headZ } = plan;
  const { kind } = specification;
  const group = new THREE.Group();
  const createCell = (row: string[], index: number) => {
    const placeTrayCell = (id: string, otherIndex: number) =>
      makeCell(id, new THREE.Vector3(cellX(otherIndex), 0, cellZ(index)), plan, palette);
    return map(row, placeTrayCell);
  };
  const cells = flatMap(rows, createCell);
  const depth = trayZ1 - trayZ0;
  const base = makeBlock(trayWidth + 0.2, 0.06, depth + 0.1, { color: TRAY, halftone: 0.35, hasGrid: false }, 0.05);
  base.position.set(trayX0 + trayWidth / 2, -0.04, trayZ0 + depth / 2);
  const headStyle = { color: nila, size: SIZE.head };
  const createRowHead = (index: number) => {
    const sprite = label(String(index), headStyle);
    sprite.position.set(headX, 0.1, cellZ(index));
    return sprite;
  };
  const rowHeads = map(range(rows.length), createRowHead);
  const columns = kind === "biner" ? 0 : specification.columns;
  const createColumnHead = (index: number) => {
    const sprite = label(String(kind === "pecahan" ? index + 1 : index), headStyle);
    sprite.position.set(cellX(index), 0.1, headZ);
    return sprite;
  };
  const columnHeads = map(range(columns), createColumnHead);
  const corner = label(labels.corner[kind], { color: paper, background: nila, border: ink, size: SIZE.head });
  corner.position.copy(plan.corner);
  group.add(base, ...map(cells, "group"), ...rowHeads, ...columnHeads, corner);
  scaleText(group, plan.textScale);
  const byId = new Map(map(cells, pairCellWithId));
  return { group, cells, byId };
}

export type Tray = ReturnType<typeof makeTray>;
