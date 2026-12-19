import * as THREE from "three";
import { flatMap, map, range } from "lodash-es";
import { makeBlock, pickable } from "../engine";
import type { GamePalette } from "../engine";
import { clanColor, makeWaiting } from "./people";
import { SIZE, type Plan } from "./plan";
import { pairId } from "./rules";
import { label, retext, scaleText } from "./sprites";
import type { Labels } from "./types";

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

function makeCell(id: string, n: number, at: THREE.Vector3, plan: Plan, palette: GamePalette) {
  const { cs } = plan;
  const group = pickable(new THREE.Group(), { cell: id });
  group.position.copy(at);
  const tile = makeBlock(cs - 0.07, 0.1, cs - 0.07, { color: CELL.plain, halftone: 0.2 }, 0.04);
  const style = { color: palette.ink, size: SIZE.cell };
  const text = label(" ", style);
  text.position.y = 0.16;
  text.visible = false;
  const waiting = makeWaiting(clanColor(palette, n));
  waiting.position.set(0, 0.1, 0);
  waiting.visible = false;
  group.add(tile, waiting, text);
  const shown: ShownState = { text: "", look: "plain" };
  return {
    id,
    group,
    setText: (t: string) => {
      text.visible = t !== "";
      if (t === shown.text || t === "") return;
      shown.text = t;
      retext(text, t, style);
    },
    setLook: (look: CellLook) => {
      if (look === shown.look) return;
      shown.look = look;
      tile.material.color.set(CELL[look]);
    },
    setWaiting: (isOn: boolean) => (waiting.visible = isOn),
    bob: (elapsed: number) => (waiting.rotation.y = Math.sin(elapsed * 1.3 + n) * 0.4),
  };
}

export type Cell = ReturnType<typeof makeCell>;

export function makeBank(rows: number, cols: number, plan: Plan, palette: GamePalette, labels: Labels) {
  const { nila, paper, ink } = palette;
  const { cellX, cellZ, tableZ1, tableZ0, tableW, tableX0, headX, headZ } = plan;
  const group = new THREE.Group();
  const cells = flatMap(range(rows), (n) =>
    map(range(cols), (m) => makeCell(pairId(n, m), n, new THREE.Vector3(cellX(m), 0, cellZ(n)), plan, palette))
  );
  const depth = tableZ1 - tableZ0;
  const base = makeBlock(tableW + 0.2, 0.06, depth + 0.1, { color: DECK, halftone: 0.35 }, 0.05);
  base.position.set(tableX0 + tableW / 2, -0.04, tableZ0 + depth / 2);
  const headStyle = { color: nila, size: SIZE.head };
  const rowHeads = map(range(rows), (n) => {
    const sprite = label(String(n), headStyle);
    sprite.position.set(headX, 0.1, cellZ(n));
    return sprite;
  });
  const colHeads = map(range(cols), (m) => {
    const sprite = label(String(m), headStyle);
    sprite.position.set(cellX(m), 0.1, headZ);
    return sprite;
  });
  const corner = label(labels.corner, { color: paper, background: nila, border: ink, size: SIZE.head });
  corner.position.copy(plan.corner);
  group.add(base, ...map(cells, "group"), ...rowHeads, ...colHeads, corner);
  scaleText(group, plan.k);
  const byId = new Map(map(cells, (cell) => [cell.id, cell]));
  const tick = (elapsed: number) => cells.forEach(({ bob }) => bob(elapsed));
  return { group, cells, byId, tick };
}

export type Bank = ReturnType<typeof makeBank>;
