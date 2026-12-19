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
  const { headW, colW, isStagger } = grid;
  const { ink, soga, gold, paper, nila, inkSoft, sage } = palette;
  const { replies, signals } = spec;
  const group = new THREE.Group();
  const rows = deskRows(desk);
  const left = -grid.w / 2;
  const xOf = (j: number) => left + headW + (j + 0.5) * colW;
  const yOf = (index: number) => rows.gridTop - rows.headH - (index + 0.5) * PANEL.row;
  const headY = (j: number) => rows.gridTop - rows.headH + PANEL.row / 2 + (isStagger && j % 2 === 1 ? PANEL.row * 0.7 : 0);

  const cellGeo = new THREE.BoxGeometry(PANEL.cell, PANEL.cell, 0.04);
  const dotGeo = new THREE.CylinderGeometry(0.1, 0.1, 0.03, 18).rotateX(Math.PI / 2);
  const ringGeo = new THREE.RingGeometry(0.15, 0.2, 28);
  const mats = {
    cell: makeRisoMaterial({ color: "#d9c9a3", halftone: 0.2 }),
    hot: makeRisoMaterial({ color: "#f0c869", halftone: 0.2 }),
    ink: makeRisoMaterial({ color: ink, halftone: 0.1 }),
    bad: makeRisoMaterial({ color: soga, halftone: 0.1 }),
    ring: new THREE.MeshBasicMaterial({ color: gold, transparent: true, opacity: 0.95, depthWrite: false }),
  };

  const replyHeads = map(replies, (reply, index) => {
    const sprite = pickable(label(reply, { color: ink, background: paper, border: nila, size: TEXT.item }), { row: reply });
    sprite.position.set(left + headW / 2, yOf(index), 0.1);
    return sprite;
  });
  const colLook = (isBad: boolean) =>
    isBad ? { color: paper, background: soga, border: ink, size: TEXT.item } : { color: ink, background: paper, border: nila, size: TEXT.item };
  const signalHeads = map(signals, (signal, index) => {
    const sprite = pickable(label(signal, colLook(false)), { col: signal });
    sprite.position.set(xOf(index), headY(index), 0.1);
    return sprite;
  });
  const marks = map(signals, (signal, index) => {
    const sprite = pickable(label(labels.statusNone, { color: inkSoft, size: TEXT.item }), { col: signal });
    sprite.position.set(xOf(index), rows.statusY, 0.1);
    return sprite;
  });
  const cells = flatMap(signals, (signal, index) =>
    map(replies, (reply, replyIndex) => {
      const cell = pickable(new THREE.Mesh(cellGeo, mats.cell), { cell: cellKey(signal, reply) });
      cell.position.set(xOf(index), yOf(replyIndex), 0.05);
      const dot = new THREE.Mesh(dotGeo, mats.ink);
      dot.position.set(xOf(index), yOf(replyIndex), 0.085);
      const ring = new THREE.Mesh(ringGeo, mats.ring);
      ring.position.set(xOf(index), yOf(replyIndex), 0.1);
      ring.renderOrder = 6;
      return { x: signal, y: reply, cell, dot, ring };
    })
  );
  addAll(group, ...replyHeads, ...signalHeads, ...marks, ...flatMap(cells, ({ cell, dot, ring }) => [cell, dot, ring]));
  const shown = fromPairs(map(signals, (signal) => [signal, ""]));

  const markOf = (n: number) =>
    match(n)
      .with(0, () => ({ text: labels.statusNone, color: inkSoft }))
      .with(1, () => ({ text: labels.statusOne, color: sage }))
      .otherwise(() => ({ text: labels.statusMany, color: soga }));

  /** Dots, struck columns, marks and gold rings follow the book and the log. */
  const sync = (book: Pair[], lit: Pair[], hot: string | null) => {
    forEach(cells, (cell) => {
      const { dot, ring } = cell;
      dot.visible = hasPair(book, [cell.x, cell.y]);
      dot.material = repliesOf(book, cell.x).length > 1 ? mats.bad : mats.ink;
      ring.visible = hasPair(lit, [cell.x, cell.y]);
      cell.cell.material = hot === cellKey(cell.x, cell.y) ? mats.hot : mats.cell;
    });
    forEach(signals, (signal, index) => {
      const n = repliesOf(book, signal).length;
      if (shown[signal] === String(n)) return;
      shown[signal] = String(n);
      retext(signalHeads[index], signal, colLook(n > 1));
      const mark = markOf(n);
      retext(marks[index], mark.text, { color: mark.color, size: TEXT.item });
    });
  };

  return { group, sync };
}

export type Book = ReturnType<typeof makeBook>;
