import * as THREE from "three";
import { flatMap, forEach, fromPairs, map } from "lodash-es";
import { match } from "ts-pattern";
import { makeRisoMaterial, pickable } from "../engine";
import type { GamePalette } from "../engine";
import { PANEL, TEXT } from "./layout";
import { deskRows, type Desk, type Grid } from "./plan";
import { hasPair, repliesOf } from "./rules";
import { label, retext } from "./sprites";
import type { Labels, Pair, Spec } from "./types";
import { addAll } from "@/lib/three-add";

/**
 * The code book as Nurul draws it on the lamp-room wall: a column per
 * lantern signal (A), a row per answer (B), a dot in the square ⟨x, y⟩
 * when the book pairs them. The dots are the graph R ⊆ A × B. Under each
 * column a mark tells its state: one dot (defined), none (dark), two
 * (struck in soga red: not a partial function). Squares lit tonight get a
 * gold ring: the log of lit pairs.
 */

export const cellKey = (x: string, y: string) => `${x}|${y}`;

export function makeBook(spec: Spec, labels: Labels, palette: GamePalette, desk: Desk, grid: Grid) {
  const group = new THREE.Group();
  const rows = deskRows(desk);
  const left = -grid.w / 2;
  const xOf = (j: number) => left + grid.headW + (j + 0.5) * grid.colW;
  const yOf = (i: number) => rows.gridTop - rows.headH - (i + 0.5) * PANEL.row;
  const headY = (j: number) => rows.gridTop - rows.headH + PANEL.row / 2 + (grid.stagger && j % 2 === 1 ? PANEL.row * 0.7 : 0);

  const cellGeo = new THREE.BoxGeometry(PANEL.cell, PANEL.cell, 0.04);
  const dotGeo = new THREE.CylinderGeometry(0.1, 0.1, 0.03, 18).rotateX(Math.PI / 2);
  const ringGeo = new THREE.RingGeometry(0.15, 0.2, 28);
  const mats = {
    cell: makeRisoMaterial({ color: "#d9c9a3", halftone: 0.2 }),
    hot: makeRisoMaterial({ color: "#f0c869", halftone: 0.2 }),
    ink: makeRisoMaterial({ color: palette.ink, halftone: 0.1 }),
    bad: makeRisoMaterial({ color: palette.soga, halftone: 0.1 }),
    ring: new THREE.MeshBasicMaterial({ color: palette.gold, transparent: true, opacity: 0.95, depthWrite: false }),
  };

  const replyHeads = map(spec.replies, (y, i) => {
    const s = pickable(label(y, { color: palette.ink, background: palette.paper, border: palette.nila, size: TEXT.item }), { row: y });
    s.position.set(left + grid.headW / 2, yOf(i), 0.1);
    return s;
  });
  const colLook = (bad: boolean) =>
    bad ? { color: palette.paper, background: palette.soga, border: palette.ink, size: TEXT.item } : { color: palette.ink, background: palette.paper, border: palette.nila, size: TEXT.item };
  const signalHeads = map(spec.signals, (x, j) => {
    const s = pickable(label(x, colLook(false)), { col: x });
    s.position.set(xOf(j), headY(j), 0.1);
    return s;
  });
  const marks = map(spec.signals, (x, j) => {
    const s = pickable(label(labels.statusNone, { color: palette.inkSoft, size: TEXT.item }), { col: x });
    s.position.set(xOf(j), rows.statusY, 0.1);
    return s;
  });
  const cells = flatMap(spec.signals, (x, j) =>
    map(spec.replies, (y, i) => {
      const cell = pickable(new THREE.Mesh(cellGeo, mats.cell), { cell: cellKey(x, y) });
      cell.position.set(xOf(j), yOf(i), 0.05);
      const dot = new THREE.Mesh(dotGeo, mats.ink);
      dot.position.set(xOf(j), yOf(i), 0.085);
      const ring = new THREE.Mesh(ringGeo, mats.ring);
      ring.position.set(xOf(j), yOf(i), 0.1);
      ring.renderOrder = 6;
      return { x, y, cell, dot, ring };
    })
  );
  addAll(group, ...replyHeads, ...signalHeads, ...marks, ...flatMap(cells, (c) => [c.cell, c.dot, c.ring]));
  const shown = fromPairs(map(spec.signals, (x) => [x, ""]));

  const markOf = (n: number) =>
    match(n)
      .with(0, () => ({ text: labels.statusNone, color: palette.inkSoft }))
      .with(1, () => ({ text: labels.statusOne, color: palette.sage }))
      .otherwise(() => ({ text: labels.statusMany, color: palette.soga }));

  /** Dots, struck columns, marks and gold rings follow the book and the log. */
  const sync = (book: Pair[], lit: Pair[], hot: string | null) => {
    forEach(cells, (c) => {
      c.dot.visible = hasPair(book, [c.x, c.y]);
      c.dot.material = repliesOf(book, c.x).length > 1 ? mats.bad : mats.ink;
      c.ring.visible = hasPair(lit, [c.x, c.y]);
      c.cell.material = hot === cellKey(c.x, c.y) ? mats.hot : mats.cell;
    });
    forEach(spec.signals, (x, j) => {
      const n = repliesOf(book, x).length;
      if (shown[x] === String(n)) return;
      shown[x] = String(n);
      retext(signalHeads[j], x, colLook(n > 1));
      const m = markOf(n);
      retext(marks[j], m.text, { color: m.color, size: TEXT.item });
    });
  };

  return { group, sync };
}

export type Book = ReturnType<typeof makeBook>;
