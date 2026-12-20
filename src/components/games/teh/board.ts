import * as THREE from "three";
import { makeBlock, makeFigure } from "../engine";
import type { GamePalette } from "../engine";
import { addAll } from "@/lib/three-add";
import { SIZE, type Plan } from "./plan";
import { label, retext } from "./sprites";

/**
 * Depati Ali's order board: a post with three lines (the title, the order
 * in large type, and the next orders), and Depati Ali himself beside it,
 * fussy and patient for now. Rebuilt by `place` when the text scale changes.
 */

export interface BoardText {
  readonly title: string;
  readonly order: string;
  readonly next: string;
}

export function buildBoard(plan: Plan, text: BoardText, palette: GamePalette) {
  const { paper, nila, ink, gold, inkSoft, paperDeep, soga } = palette;
  const { textScale } = plan;
  const look = {
    title: { color: paper, background: nila, border: ink, size: SIZE.title * textScale },
    order: { color: ink, background: paper, border: gold, size: SIZE.order * textScale },
    next: { color: inkSoft, background: paperDeep, size: SIZE.next * textScale },
  };
  const title = label(text.title, look.title);
  const order = label(text.order, look.order);
  const next = label(text.next, look.next);
  const { board } = plan;
  title.position.set(board.title.x, board.title.y, board.title.z);
  order.position.set(board.order.x, board.order.y, board.order.z);
  next.position.set(board.next.x, board.next.y, board.next.z);
  const { width } = board;
  const plinth = makeBlock(width + 0.6, 0.25, 1, { color: "#a8b07a", halftone: 0.35 }, 0.12);
  plinth.position.set(board.next.x, -0.25, board.next.z);
  const post = makeBlock(0.12, 0.5, 0.12, { color: "#7a5634", halftone: 0.4 }, 0.02);
  post.position.set(board.next.x, 0, board.next.z - 0.2);
  const ali = makeFigure(soga, ink);
  ali.scale.setScalar(0.7);
  ali.position.set(board.next.x - width / 2, 0, board.next.z + 0.25);
  const group = addAll(new THREE.Group(), plinth, post, ali, title, order, next);

  const set = (boardText: BoardText) => {
    retext(title, boardText.title, look.title);
    retext(order, boardText.order, look.order);
    retext(next, boardText.next, look.next);
  };

  /** A little nod while waiting; a shake of the head after a wrong bush. */
  const mood = { shake: 0 };
  const tick = (deltaSeconds: number, elapsed: number) => {
    mood.shake = Math.max(0, mood.shake - deltaSeconds);
    ali.rotation.y = 0.4 + Math.sin(elapsed * 0.6) * 0.2 + Math.sin(elapsed * 30) * mood.shake * 0.5;
  };
  const frown = () => {
    mood.shake = 0.6;
  };

  return { group, set, tick, frown };
}

export type Board = ReturnType<typeof buildBoard>;
