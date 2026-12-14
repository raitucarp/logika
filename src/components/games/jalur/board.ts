import * as THREE from "three";
import { clamp, map } from "lodash-es";
import { makeBlock, makeRisoMaterial } from "../engine";
import type { GamePalette } from "../engine";
import { makeSari } from "./people";
import { SIZE, type Plan } from "./plan";
import { label, retext, scaleText } from "./sprites";

/**
 * Sari's call board on the bank: three lines (who calls, the rower or the
 * number in large type, what to do or the halving work so far), a strip of
 * the race course with our jalur (a flat boat) and the rival (a cone)
 * moving toward the finish post, and Sari herself beside her drum.
 */

const WOOD = "#7a4a2a";
const BOARD = "#2f3a3a";

export function makeBoard(palette: GamePalette) {
  const group = new THREE.Group();
  const board = makeBlock(1, 1, 0.12, { color: BOARD, halftone: 0.3 }, 0.04);
  const frame = makeBlock(1, 0.14, 0.3, { color: WOOD, halftone: 0.4 }, 0.04);
  const track = makeBlock(1, 0.05, 0.04, { color: palette.water, halftone: 0.2 }, 0.01);
  track.position.set(0, 0.22, 0.08);
  const ours = makeBlock(0.26, 0.07, 0.08, { color: palette.gold, halftone: 0.2 }, 0.02);
  ours.position.set(0, 0.2, 0.12);
  const rival = new THREE.Mesh(new THREE.ConeGeometry(0.06, 0.16, 10), makeRisoMaterial({ color: palette.soga, halftone: 0.2 }));
  rival.position.set(0, 0.3, 0.12);
  const post = makeBlock(0.05, 0.3, 0.05, { color: palette.paper, halftone: 0.2 }, 0.01);
  post.position.set(0, 0.12, 0.1);
  const sari = makeSari(palette);
  const styles = [
    { color: palette.paper, size: SIZE.sub },
    { color: palette.ink, background: palette.paper, border: palette.gold, size: SIZE.big },
    { color: palette.paper, background: palette.soga, border: palette.ink, size: SIZE.title },
  ];
  const lines = map(styles, (s) => label(" ", s));
  group.add(board, frame, track, ours, rival, post, sari, ...lines);
  const shown = ["", "", ""];
  const life = { width: 2, hit: 9 };

  const place = (plan: Plan, parent: THREE.Object3D) => {
    group.position.copy(plan.desk);
    board.scale.set(plan.deskW, plan.boardH, 1);
    frame.scale.x = plan.deskW + 0.1;
    life.width = plan.deskW - 0.5;
    track.scale.x = life.width;
    post.position.x = life.width / 2 + 0.06;
    lines.forEach((l, i) => l.position.set(0, plan.lineY[i], 0.12));
    sari.position.set(plan.deskW / 2 + 0.55, 0, 0.3);
    parent.add(group);
    scaleText(group, plan.k);
  };

  /** Lines bottom to top: what to do, the rower or number, who calls. */
  const setText = (texts: string[]) =>
    texts.forEach((t, i) => {
      if (t === shown[i]) return;
      shown[i] = t;
      retext(lines[i], t, styles[i]);
    });

  /** Course covered by our jalur and by the rival (null hides the race strip or the rival). */
  const setCourse = (p: number | null, r: number | null) => {
    [track, ours, post].forEach((o) => (o.visible = p !== null));
    rival.visible = p !== null && r !== null;
    ours.position.x = (clamp(p ?? 0, 0, 1) - 0.5) * life.width;
    rival.position.x = (clamp(r ?? 0, 0, 1) - 0.5) * life.width;
  };

  /** Sari strikes the drum. */
  const strike = () => (life.hit = 0);

  const tick = (dt: number, elapsed: number) => {
    life.hit += dt;
    sari.rotation.y = -0.5 + Math.sin(elapsed * 0.8) * 0.15;
    sari.position.y = Math.max(0, Math.sin(Math.min(life.hit * 10, Math.PI))) * 0.06;
  };

  return { group, place, setText, setCourse, strike, tick };
}

export type Board = ReturnType<typeof makeBoard>;
