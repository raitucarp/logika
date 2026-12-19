import * as THREE from "three";
import { flatMap, map, range } from "lodash-es";
import { makeBlock, pickable } from "../engine";
import type { GamePalette } from "../engine";
import { SIZE, type Plan } from "./plan";
import { label, retext, scaleText } from "./sprites";
import type { Labels, TraySpec } from "./types";

/**
 * Mei's ledger page on the counter: the map of the old wall cabinet, cut
 * to a window of the endless table of pairs (row n, column m; or numerator
 * and denominator 1, 2, …; or bead strings by length). A cell shows the
 * code written for it, so the page slowly becomes Engkong's numbered table.
 */

const TRAY = "#9b6a3f";
export const CELL = { plain: "#f4ead6", known: "#ecd39a", hint: "#bcd3b0", current: "#e0a94a", good: "#a9cf9a", bad: "#e8a08e" };
export type CellLook = keyof typeof CELL;

function makeCell(id: string, at: THREE.Vector3, plan: Plan, palette: GamePalette) {
  const group = pickable(new THREE.Group(), { cell: id });
  group.position.copy(at);
  const tile = makeBlock(plan.cs - 0.07, 0.1, plan.cs - 0.07, { color: CELL.plain, halftone: 0.2 }, 0.04);
  const style = { color: palette.ink, size: SIZE.cell };
  const text = label(" ", style);
  text.position.y = 0.16;
  text.visible = false;
  group.add(tile, text);
  const shown = { text: "", look: "plain" as CellLook };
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
      (tile.material as THREE.MeshStandardMaterial).color.set(CELL[look]);
    },
  };
}

export type Cell = ReturnType<typeof makeCell>;

export function makeTray(spec: TraySpec, rows: string[][], plan: Plan, palette: GamePalette, labels: Labels) {
  const group = new THREE.Group();
  const cells = flatMap(rows, (row, r) =>
    map(row, (id, c) => makeCell(id, new THREE.Vector3(plan.cellX(c), 0, plan.cellZ(r)), plan, palette))
  );
  const depth = plan.trayZ1 - plan.trayZ0;
  const base = makeBlock(plan.trayW + 0.2, 0.06, depth + 0.1, { color: TRAY, halftone: 0.35, hasGrid: false }, 0.05);
  base.position.set(plan.trayX0 + plan.trayW / 2, -0.04, plan.trayZ0 + depth / 2);
  const headStyle = { color: palette.nila, size: SIZE.head };
  const rowHeads = map(range(rows.length), (r) => {
    const s = label(String(r), headStyle);
    s.position.set(plan.headX, 0.1, plan.cellZ(r));
    return s;
  });
  const cols = spec.kind === "biner" ? 0 : spec.cols;
  const colHeads = map(range(cols), (c) => {
    const s = label(String(spec.kind === "pecahan" ? c + 1 : c), headStyle);
    s.position.set(plan.cellX(c), 0.1, plan.headZ);
    return s;
  });
  const corner = label(labels.corner[spec.kind], { color: palette.paper, background: palette.nila, border: palette.ink, size: SIZE.head });
  corner.position.copy(plan.corner);
  group.add(base, ...map(cells, "group"), ...rowHeads, ...colHeads, corner);
  scaleText(group, plan.k);
  const byId = new Map(map(cells, (c) => [c.id, c]));
  return { group, cells, byId };
}

export type Tray = ReturnType<typeof makeTray>;
