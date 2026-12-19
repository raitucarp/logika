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
 * hovering it can re-explain what happened there. Every reading of a flat
 * bay is shown while, capped to the gap between neighbours, it stays
 * readable. Otherwise (three-number readings of a layered bay, or a small
 * canvas) the readings are sparse: only the newest one and the one under
 * the pointer or aim are shown, at full size, slid sideways (or lifted) if
 * needed to clear the axis signs.
 */

export type MarkKind = "miss" | "reef" | "caught";

const READING = 0.22;
/** Screen height of the reading's centre above its crossing (it grows upward from the flag). */
const readingSy = (height: number) => Math.max(0.474, 0.36 + height / 2);
/** Neighbouring readings sit 0.41 screen units apart: all of them shown, none is taller than this. */
export const READING_CAP = 0.4;

/** Screen height of a reading's top edge above its crossing (at most). */
export const readingTop = (fit: TextFit) => {
  const height = READING * grown(READING, fit);
  return readingSy(height) + height / 2;
};

/** Screen box of a sprite placed directly in a group at the origin. */
const boxOf = ({ position, scale }: THREE.Sprite) => {
  const c = toScreen(position.x, position.y, position.z);
  return { x0: c.sx - scale.x / 2, x1: c.sx + scale.x / 2, y0: c.sy - scale.y / 2, y1: c.sy + scale.y / 2 };
};
/** Sideways first, then lifted: screen offsets [dx, dy] tried in turn. */
const SHIFTS = flatMap([0, 0.3, 0.6, 0.9, 1.2, -0.3], (dy) => map([0, ...flatMap(range(1, 13), (index) => [index * 0.2, -index * 0.2])], (dx) => [dx, dy]));

/** `signs`: the axis and layer signs a reading must not cover. */
export function createMarks(root: THREE.Group, layout: Layout, palette: GamePalette, labels: Labels, fit: TextFit, signs: THREE.Sprite[]) {
  const { reefMark, doneMark } = labels;
  const { gold, ink, paper, inkSoft, soga, sage } = palette;
  const { layers, cellPos } = layout;
  const marks = new Map<string, THREE.Object3D>();
  const readings = new Map<string, THREE.Sprite>();
  const keys = { latest: "", focus: "", isSparse: layers > 1 };

  const buoy = (text: string) => {
    const group = new THREE.Group();
    const ball = shadowed(new THREE.Mesh(new THREE.SphereGeometry(0.11, 12, 10), makeRisoMaterial({ color: gold, halftone: 0.3 })));
    ball.position.y = 0.1;
    const flag = shadowed(new THREE.Mesh(new THREE.ConeGeometry(0.05, 0.22, 6), makeRisoMaterial({ color: ink })));
    flag.position.y = 0.3;
    const sign = textSprite(text, { color: ink, background: paper, border: gold, size: READING });
    group.add(ball, flag, sign);
    return { g: group, sign };
  };

  const reef = () => {
    const group = new THREE.Group();
    const rock = shadowed(new THREE.Mesh(new THREE.DodecahedronGeometry(0.22, 0), makeRisoMaterial({ color: inkSoft, halftone: 0.5 })));
    rock.scale.set(1.2, 0.8, 1);
    rock.position.y = 0.08;
    const cross = textSprite(reefMark, { color: paper, background: soga, size: 0.24 });
    cross.position.y = 0.45;
    group.add(rock, cross);
    return group;
  };

  const caught = () => {
    const group = new THREE.Group();
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.17, 0.035, 8, 24), makeRisoMaterial({ color: sage, halftone: 0.2 }));
    ring.rotation.x = -Math.PI / 2;
    ring.position.y = 0.07;
    const tick = textSprite(doneMark, { color: paper, background: sage, size: 0.22 });
    tick.position.y = 0.36;
    group.add(ring, tick);
    return group;
  };

  /** Re-size every reading for the current fit and show the ones there is room for. */
  const sync = () => {
    const boxes = map(signs, boxOf);
    readings.forEach((reading, key) => {
      const { userData, parent, scale, position } = reading;
      userData.cap = keys.isSparse ? undefined : READING_CAP;
      fitText(reading, fit);
      reading.visible = !keys.isSparse || key === keys.latest || key === keys.focus;
      const at = parent?.position ?? new THREE.Vector3();
      const lift = liftFor(readingSy(scale.y));
      const c = toScreen(at.x, at.y + lift, at.z);
      const [hw, hh] = [scale.x / 2, scale.y / 2];
      const cover = ([dx, dy]: number[]) =>
        sumBy(boxes, ({ x1, x0, y1, y0 }) => {
          const ox = Math.min(c.sx + dx + hw, x1) - Math.max(c.sx + dx - hw, x0);
          const oy = Math.min(c.sy + dy + hh, y1) - Math.max(c.sy + dy - hh, y0);
          return Math.max(0, ox) * Math.max(0, oy);
        });
      // The first offset that covers nothing, else the one that covers least.
      const [dx, dy] = minBy(SHIFTS, cover) ?? [0, 0];
      position.set(dx / Math.SQRT2, lift + liftFor(dy), -dx / Math.SQRT2);
    });
  };

  const put = (cell: Cell, kind: MarkKind, text = "") => {
    const key = cellKey(cell);
    const made = match(kind)
      .with("miss", () => buoy(text))
      .with("reef", () => ({ g: reef(), sign: null }))
      .with("caught", () => ({ g: caught(), sign: null }))
      .exhaustive();
    const node = made.g;
    node.position.copy(cellPos(cell));
    fitText(node, fit);
    node.scale.setScalar(0.01);
    root.add(node);
    marks.set(key, node);
    if (made.sign) readings.set(key, made.sign);
    keys.latest = made.sign ? key : keys.latest;
    sync();
    return node;
  };

  /** The crossing under the pointer or aim (its reading is always shown). */
  const focus = (cell: Cell | null) => {
    const key = cell ? cellKey(cell) : "";
    if (key === keys.focus) return;
    keys.focus = key;
    sync();
  };

  const has = (cell: Cell) => marks.has(cellKey(cell));
  /** Show only the newest and focused readings (always so in a layered bay). */
  const spread = (isSparse: boolean) => {
    keys.isSparse = layers > 1 || isSparse;
    sync();
  };

  return { put, has, focus, sync, spread };
}
