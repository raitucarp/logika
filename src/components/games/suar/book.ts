import * as THREE from "three";
import { flatMap, forEach, fromPairs, map } from "lodash-es";
import { match } from "ts-pattern";
import { makeRisoMaterial, pickable } from "../engine";
import type { GamePalette } from "../engine";
import { PANEL, TEXT } from "./layout";
import { deskRows } from "./plan";
import { type Desk, type Grid } from "./plan-types";
import { hasPair, repliesOf } from "./signal-table";
import { label, retext } from "./sprites";
import type { Labels, Pair, Specification } from "./types";
import { addAll } from "@/lib/three-add";

interface ListCellPartsInput {
  cell: THREE.Mesh<THREE.BoxGeometry, THREE.MeshStandardMaterial>;
  dot: THREE.Mesh<THREE.CylinderGeometry, THREE.MeshStandardMaterial>;
  ring: THREE.Mesh<THREE.RingGeometry, THREE.MeshBasicMaterial>;
}

interface Cell {
  x: string;
  y: string;
  cell: THREE.Mesh<THREE.BoxGeometry, THREE.MeshStandardMaterial>;
  dot: THREE.Mesh<THREE.CylinderGeometry, THREE.MeshStandardMaterial>;
  ring: THREE.Mesh<THREE.RingGeometry, THREE.MeshBasicMaterial>;
}

/**
 * The code book as Nurul draws it on the lamp-room wall: a column per
 * lantern signal (A), a row per answer (B), a dot in the square ⟨x, y⟩
 * when the book pairs them. The dots are the graph R ⊆ A × B. Under each
 * column a mark tells its state: one dot (defined), none (dark), two
 * (struck in soga red: not a partial function). Squares lit tonight get a
 * gold ring: the log of lit pairs.
 */

export const cellKey = (x: string, y: string) => `${x}|${y}`;

const listCellParts = ({ cell, dot, ring }: ListCellPartsInput) => [cell, dot, ring];
const createBlankCount = (signal: string): [string, string] => [signal, ""];

export function makeBook(specification: Specification, labels: Labels, palette: GamePalette, desk: Desk, grid: Grid) {
  const { headWidth, columnWidth, isStagger } = grid;
  const { ink, soga, gold, paper, nila, inkSoft, sage } = palette;
  const { replies, signals } = specification;
  const group = new THREE.Group();
  const rows = deskRows(desk);
  const left = -grid.width / 2;
  const xOf = (index: number) => left + headWidth + (index + 0.5) * columnWidth;
  const yOf = (index: number) => rows.gridTop - rows.headHeight - (index + 0.5) * PANEL.row;
  const headY = (index: number) =>
    rows.gridTop - rows.headHeight + PANEL.row / 2 + (isStagger && index % 2 === 1 ? PANEL.row * 0.7 : 0);

  const cellGeometry = new THREE.BoxGeometry(PANEL.cell, PANEL.cell, 0.04);
  const dotGeometry = new THREE.CylinderGeometry(0.1, 0.1, 0.03, 18).rotateX(Math.PI / 2);
  const ringGeometry = new THREE.RingGeometry(0.15, 0.2, 28);
  const materials = {
    cell: makeRisoMaterial({ color: "#d9c9a3", halftone: 0.2 }),
    hot: makeRisoMaterial({ color: "#f0c869", halftone: 0.2 }),
    ink: makeRisoMaterial({ color: ink, halftone: 0.1 }),
    bad: makeRisoMaterial({ color: soga, halftone: 0.1 }),
    ring: new THREE.MeshBasicMaterial({ color: gold, transparent: true, opacity: 0.95, depthWrite: false }),
  };
  const createReplyHead = (reply: string, index: number) => {
    const sprite = pickable(label(reply, { color: ink, background: paper, border: nila, size: TEXT.item }), {
      row: reply,
    });
    sprite.position.set(left + headWidth / 2, yOf(index), 0.1);
    return sprite;
  };

  const replyHeads = map(replies, createReplyHead);
  const columnLook = (isBad: boolean) =>
    isBad
      ? { color: paper, background: soga, border: ink, size: TEXT.item }
      : { color: ink, background: paper, border: nila, size: TEXT.item };
  const createSignalHead = (signal: string, index: number) => {
    const sprite = pickable(label(signal, columnLook(false)), { column: signal });
    sprite.position.set(xOf(index), headY(index), 0.1);
    return sprite;
  };
  const signalHeads = map(signals, createSignalHead);
  const createSprite = (signal: string, index: number) => {
    const sprite = pickable(label(labels.statusNone, { color: inkSoft, size: TEXT.item }), { column: signal });
    sprite.position.set(xOf(index), rows.statusY, 0.1);
    return sprite;
  };
  const marks = map(signals, createSprite);
  const createCell = (signal: string, index: number) => {
    const createBookCell = (reply: string, replyIndex: number) => {
      const cell = pickable(new THREE.Mesh(cellGeometry, materials.cell), { cell: cellKey(signal, reply) });
      cell.position.set(xOf(index), yOf(replyIndex), 0.05);
      const dot = new THREE.Mesh(dotGeometry, materials.ink);
      dot.position.set(xOf(index), yOf(replyIndex), 0.085);
      const ring = new THREE.Mesh(ringGeometry, materials.ring);
      ring.position.set(xOf(index), yOf(replyIndex), 0.1);
      ring.renderOrder = 6;
      return { x: signal, y: reply, cell, dot, ring };
    };
    return map(replies, createBookCell);
  };
  const cells = flatMap(signals, createCell);
  addAll(group, ...replyHeads, ...signalHeads, ...marks, ...flatMap(cells, listCellParts));
  const shown = fromPairs(map(signals, createBlankCount));

  const markOf = (replyCount: number) => {
    const whenZero = () => ({ text: labels.statusNone, color: inkSoft });
    const whenOne = () => ({ text: labels.statusOne, color: sage });
    const otherwiseManyReplies = () => ({ text: labels.statusMany, color: soga });
    return match(replyCount).with(0, whenZero).with(1, whenOne).otherwise(otherwiseManyReplies);
  };

  /** Dots, struck columns, marks and gold rings follow the book and the log. */
  const synchronize = (book: Pair[], lit: Pair[], hot: string | null) => {
    const refreshCell = (cell: Cell) => {
      const { dot, ring } = cell;
      dot.visible = hasPair(book, [cell.x, cell.y]);
      dot.material = repliesOf(book, cell.x).length > 1 ? materials.bad : materials.ink;
      ring.visible = hasPair(lit, [cell.x, cell.y]);
      cell.cell.material = hot === cellKey(cell.x, cell.y) ? materials.hot : materials.cell;
    };
    forEach(cells, refreshCell);
    const refreshSignalColumn = (signal: string, index: number) => {
      const replies = repliesOf(book, signal).length;
      if (shown[signal] === String(replies)) return;
      shown[signal] = String(replies);
      retext(signalHeads[index], signal, columnLook(replies > 1));
      const mark = markOf(replies);
      retext(marks[index], mark.text, { color: mark.color, size: TEXT.item });
    };
    forEach(signals, refreshSignalColumn);
  };

  return { group, synchronize };
}

export type Book = ReturnType<typeof makeBook>;
