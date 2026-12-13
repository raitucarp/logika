import * as THREE from "three";
import { match } from "ts-pattern";
import { makeRisoMaterial, shadowed } from "../engine";
import type { GamePalette } from "../engine";
import { fitText, grown, type TextFit } from "./fit";
import { textSprite } from "./sprites";
import { liftFor, type Layout } from "./layout";
import { cellKey, type Cell } from "./rules";
import type { Labels } from "./types";

/**
 * What a cast leaves behind on its crossing: a buoy with the ripple reading
 * (empty net), a reef rock (torn net) or a tick (caught). Kept per crossing so
 * hovering it can re-explain what happened there. On portrait phones the
 * three-number readings of a layered bay are too wide for their neighbours:
 * only the newest one and the one under the pointer or aim are shown there.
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

export function createMarks(root: THREE.Group, layout: Layout, palette: GamePalette, labels: Labels, fit: TextFit) {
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
  const sync = () =>
    readings.forEach((s, key) => {
      fitText(s, fit);
      s.position.y = liftFor(readingSy(s.scale.y));
      s.visible = !fit.tall || layout.layers === 1 || key === keys.latest || key === keys.focus;
    });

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
