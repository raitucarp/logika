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
  title: string;
  order: string;
  next: string;
}

export function buildBoard(plan: Plan, text: BoardText, palette: GamePalette) {
  const k = plan.k;
  const look = {
    title: { color: palette.paper, background: palette.nila, border: palette.ink, size: SIZE.title * k },
    order: { color: palette.ink, background: palette.paper, border: palette.gold, size: SIZE.order * k },
    next: { color: palette.inkSoft, background: palette.paperDeep, size: SIZE.next * k },
  };
  const title = label(text.title, look.title);
  const order = label(text.order, look.order);
  const next = label(text.next, look.next);
  const { board } = plan;
  title.position.set(board.title.x, board.title.y, board.title.z);
  order.position.set(board.order.x, board.order.y, board.order.z);
  next.position.set(board.next.x, board.next.y, board.next.z);
  const width = board.width;
  const plinth = makeBlock(width + 0.6, 0.25, 1, { color: "#a8b07a", halftone: 0.35 }, 0.12);
  plinth.position.set(board.next.x, -0.25, board.next.z);
  const post = makeBlock(0.12, 0.5, 0.12, { color: "#7a5634", halftone: 0.4 }, 0.02);
  post.position.set(board.next.x, 0, board.next.z - 0.2);
  const ali = makeFigure(palette.soga, palette.ink);
  ali.scale.setScalar(0.7);
  ali.position.set(board.next.x - width / 2, 0, board.next.z + 0.25);
  const group = addAll(new THREE.Group(), plinth, post, ali, title, order, next);

  const set = (t: BoardText) => {
    retext(title, t.title, look.title);
    retext(order, t.order, look.order);
    retext(next, t.next, look.next);
  };

  /** A little nod while waiting; a shake of the head after a wrong bush. */
  const mood = { shake: 0 };
  const tick = (dt: number, elapsed: number) => {
    mood.shake = Math.max(0, mood.shake - dt);
    ali.rotation.y = 0.4 + Math.sin(elapsed * 0.6) * 0.2 + Math.sin(elapsed * 30) * mood.shake * 0.5;
  };
  const frown = () => {
    mood.shake = 0.6;
  };

  return { group, set, tick, frown };
}

export type Board = ReturnType<typeof buildBoard>;
