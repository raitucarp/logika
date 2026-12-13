import * as THREE from "three";
import { flatMap, map, minBy, range, sumBy } from "lodash-es";
import { match } from "ts-pattern";
import { makeRisoMaterial, shadowed } from "../engine";
import type { GamePalette } from "../engine";
import { fitText, grown, type TextFit } from "./fit";
import { textSprite } from "./sprites";
import { liftFor, toScreen, type Layout } from "./layout";
import { cellKey, type Cell } from "./rules";
import type { Labels } from "./types";

/**
 * What a cast leaves behind on its crossing: a buoy with the ripple reading
 * (empty net), a reef rock (torn net) or a tick (caught). Kept per crossing so
 * hovering it can re-explain what happened there. The three-number readings
 * of a layered bay are too wide for their neighbours at a readable size:
 * only the newest one and the one under the pointer or aim are shown, slid
 * sideways (or lifted) if needed to clear the axis signs.
 */

export type MarkKind = "miss" | "reef" | "caught";

const READING = 0.22;
/** Screen height of the reading's centre above its crossing (it grows upward from the flag). */
const readingSy = (h: number) => Math.max(0.474, 0.36 + h / 2);
/** Flat bays: neighbouring readings sit 0.41 screen units apart, so never taller than that. */
const capOf = (layout: Layout) => (layout.layers === 1 ? 0.4 : Infinity);

/** Screen height of a reading's top edge above its crossing. */
export const readingTop = (fit: TextFit, layout: Layout) => {
  const h = READING * grown(READING, fit, capOf(layout));
  return readingSy(h) + h / 2;
};

/** Screen box of a sprite placed directly in a group at the origin. */
const boxOf = (s: THREE.Sprite) => {
  const c = toScreen(s.position.x, s.position.y, s.position.z);
  return { x0: c.sx - s.scale.x / 2, x1: c.sx + s.scale.x / 2, y0: c.sy - s.scale.y / 2, y1: c.sy + s.scale.y / 2 };
};
/** Sideways first, then lifted: screen offsets [dx, dy] tried in turn. */
const SHIFTS = flatMap([0, 0.3, 0.6, 0.9], (dy) => map([0, ...flatMap(range(1, 10), (i) => [i * 0.2, -i * 0.2])], (dx) => [dx, dy]));

/** `signs`: the axis and layer signs a reading must not cover. */
export function createMarks(root: THREE.Group, layout: Layout, palette: GamePalette, labels: Labels, fit: TextFit, signs: THREE.Sprite[]) {
  const marks = new Map<string, THREE.Object3D>();
  const readings = new Map<string, THREE.Sprite>();
  const keys = { latest: "", focus: "" };

  const buoy = (text: string) => {
    const g = new THREE.Group();
    const ball = shadowed(new THREE.Mesh(new THREE.SphereGeometry(0.11, 12, 10), makeRisoMaterial({ color: palette.gold, halftone: 0.3 })));
    ball.position.y = 0.1;
    const flag = shadowed(new THREE.Mesh(new THREE.ConeGeometry(0.05, 0.22, 6), makeRisoMaterial({ color: palette.ink })));
    flag.position.y = 0.3;
    const sign = textSprite(text, { color: palette.ink, background: palette.paper, border: palette.gold, size: READING });
    sign.userData.cap = capOf(layout);
    g.add(ball, flag, sign);
    return { g, sign };
  };

  const reef = () => {
    const g = new THREE.Group();
    const rock = shadowed(new THREE.Mesh(new THREE.DodecahedronGeometry(0.22, 0), makeRisoMaterial({ color: palette.inkSoft, halftone: 0.5 })));
    rock.scale.set(1.2, 0.8, 1);
    rock.position.y = 0.08;
    const cross = textSprite(labels.reefMark, { color: palette.paper, background: palette.soga, size: 0.24 });
    cross.position.y = 0.45;
    g.add(rock, cross);
    return g;
  };

  const caught = () => {
    const g = new THREE.Group();
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.17, 0.035, 8, 24), makeRisoMaterial({ color: palette.sage, halftone: 0.2 }));
    ring.rotation.x = -Math.PI / 2;
    ring.position.y = 0.07;
    const tick = textSprite(labels.doneMark, { color: palette.paper, background: palette.sage, size: 0.22 });
    tick.position.y = 0.36;
    g.add(ring, tick);
    return g;
  };

  /** Re-size every reading for the current fit and show the ones there is room for. */
  const sync = () => {
    const boxes = map(signs, boxOf);
    readings.forEach((s, key) => {
      fitText(s, fit);
      s.visible = layout.layers === 1 || key === keys.latest || key === keys.focus;
      const at = s.parent?.position ?? new THREE.Vector3();
      const y = liftFor(readingSy(s.scale.y));
      const c = toScreen(at.x, at.y + y, at.z);
      const [hw, hh] = [s.scale.x / 2, s.scale.y / 2];
      const cover = ([dx, dy]: number[]) =>
        sumBy(boxes, (b) => {
          const ox = Math.min(c.sx + dx + hw, b.x1) - Math.max(c.sx + dx - hw, b.x0);
          const oy = Math.min(c.sy + dy + hh, b.y1) - Math.max(c.sy + dy - hh, b.y0);
          return Math.max(0, ox) * Math.max(0, oy);
        });
      // The first offset that covers nothing, else the one that covers least.
      const [dx, dy] = minBy(SHIFTS, cover) ?? [0, 0];
      s.position.set(dx / Math.SQRT2, y + liftFor(dy), -dx / Math.SQRT2);
    });
  };

  const put = (cell: Cell, kind: MarkKind, text = "") => {
    const key = cellKey(cell);
    const made = match(kind)
      .with("miss", () => buoy(text))
      .with("reef", () => ({ g: reef(), sign: null }))
      .with("caught", () => ({ g: caught(), sign: null }))
      .exhaustive();
    const obj = made.g;
    obj.position.copy(layout.cellPos(cell));
    fitText(obj, fit);
    obj.scale.setScalar(0.01);
    root.add(obj);
    marks.set(key, obj);
    if (made.sign) readings.set(key, made.sign);
    keys.latest = made.sign ? key : keys.latest;
    sync();
    return obj;
  };

  /** The crossing under the pointer or aim (its reading is always shown). */
  const focus = (cell: Cell | null) => {
    const key = cell ? cellKey(cell) : "";
    if (key === keys.focus) return;
    keys.focus = key;
    sync();
  };

  const has = (cell: Cell) => marks.has(cellKey(cell));
  return { put, has, focus, sync };
}
