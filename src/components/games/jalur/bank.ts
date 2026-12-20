import * as THREE from "three";
import { flatMap, map, range } from "lodash-es";
import { makeBlock, pickable } from "../engine";
import type { GamePalette } from "../engine";
import { clanColor, makeWaiting } from "./people";
import { type Plan } from "./plan";
import { SIZE } from "./plan-sizes";
import { pairId } from "./rules";
import { label, retext, scaleText } from "./sprites";
import type { Labels } from "./types";

interface CreateCellEntryResult {
  id: string;
  group: THREE.Group;
  setText: (newText: string) => void;
  setLook: (look: CellLook) => void;
  setWaiting: (isOn: boolean) => boolean;
  bob: (elapsed: number) => number;
}

/**
 * The bank where the clans gather: a mat of cells, one row per clan n and
 * one column per rower m (the source's table of pairs, cut to a window).
 * A rower still waiting stands on its cell; once a seat is known, the cell
 * shows the seat number, so the bank slowly becomes the table of seats.
 */

const DECK = "#8a5a34";
export const CELL = { plain: "#f4ead6", known: "#ecd39a", current: "#e0a94a", good: "#a9cf9a", bad: "#e8a08e" };
export type CellLook = keyof typeof CELL;

interface ShownState {
  text: string;
  look: CellLook;
}

function makeCell(id: string, clanNumber: number, at: THREE.Vector3, plan: Plan, palette: GamePalette) {
  const { cellSize } = plan;
  const group = pickable(new THREE.Group(), { cell: id });
  group.position.copy(at);
  const tile = makeBlock(cellSize - 0.07, 0.1, cellSize - 0.07, { color: CELL.plain, halftone: 0.2 }, 0.04);
  const style = { color: palette.ink, size: SIZE.cell };
  const text = label(" ", style);
  text.position.y = 0.16;
  text.visible = false;
  const waiting = makeWaiting(clanColor(palette, clanNumber));
  waiting.position.set(0, 0.1, 0);
  waiting.visible = false;
  group.add(tile, waiting, text);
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
    setWaiting: (isOn: boolean) => (waiting.visible = isOn),
    bob: (elapsed: number) => (waiting.rotation.y = Math.sin(elapsed * 1.3 + clanNumber) * 0.4),
  };
}

export type Cell = ReturnType<typeof makeCell>;

const createCellEntry = (cell: Cell): [string, CreateCellEntryResult] => [cell.id, cell];

export function makeBank(rows: number, columns: number, plan: Plan, palette: GamePalette, labels: Labels) {
  const { nila, paper, ink } = palette;
  const { cellX, cellZ, tableZ1, tableZ0, tableWidth, tableX0, headX, headZ } = plan;
  const group = new THREE.Group();
  const createCell = (row: number) => {
    const makeCellIndex = (index: number) =>
      makeCell(pairId(row, index), row, new THREE.Vector3(cellX(index), 0, cellZ(row)), plan, palette);
    return map(range(columns), makeCellIndex);
  };
  const cells = flatMap(range(rows), createCell);
  const depth = tableZ1 - tableZ0;
  const base = makeBlock(tableWidth + 0.2, 0.06, depth + 0.1, { color: DECK, halftone: 0.35 }, 0.05);
  base.position.set(tableX0 + tableWidth / 2, -0.04, tableZ0 + depth / 2);
  const headStyle = { color: nila, size: SIZE.head };
  const createRowHead = (row: number) => {
    const sprite = label(String(row), headStyle);
    sprite.position.set(headX, 0.1, cellZ(row));
    return sprite;
  };
  const rowHeads = map(range(rows), createRowHead);
  const createColumnHead = (index: number) => {
    const sprite = label(String(index), headStyle);
    sprite.position.set(cellX(index), 0.1, headZ);
    return sprite;
  };
  const columnHeads = map(range(columns), createColumnHead);
  const corner = label(labels.corner, { color: paper, background: nila, border: ink, size: SIZE.head });
  corner.position.copy(plan.corner);
  group.add(base, ...map(cells, "group"), ...rowHeads, ...columnHeads, corner);
  scaleText(group, plan.textScale);
  const byId = new Map(map(cells, createCellEntry));
  const tick = (elapsed: number) => {
    const bobCell = ({ bob }: Cell) => bob(elapsed);
    return cells.forEach(bobCell);
  };
  return { group, cells, byId, tick };
}

export type Bank = ReturnType<typeof makeBank>;
