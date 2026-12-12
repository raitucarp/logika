import * as THREE from "three";
import { P, match } from "ts-pattern";
import type { IsoStage } from "../engine";
import { BOARD, at } from "./layout";

/**
 * Camera framing: every station, token, tile and sign must fit the canvas
 * (scenery such as pillars, trees, the gate and the floor's far tips may be
 * cropped, so the playing band is framed large), with the top ~16% left
 * free for the HUD chips. Wide canvases fit the
 * height, portrait canvases (the stage widens the view there) fit the width.
 */

const HUD_SHARE = 0.16;
const MARGIN = 0.2;
const S2 = Math.SQRT2;
const S6 = Math.sqrt(6);

const toScreen = (p: THREE.Vector3) => ({ sx: (p.x - p.z) / S2, sy: (2 * p.y - p.x - p.z) / S6 });

interface Bounds {
  sx0: number;
  sx1: number;
  sy0: number;
  sy1: number;
}

const grow = (b: Bounds, sx: number, sy: number) =>
  Object.assign(b, { sx0: Math.min(b.sx0, sx), sx1: Math.max(b.sx1, sx), sy0: Math.min(b.sy0, sy), sy1: Math.max(b.sy1, sy) });

/** Screen-space bounds of every mesh and sprite under `roots`, plus a few extra world points. */
export function screenBounds(roots: THREE.Object3D[], extra: THREE.Vector3[]): Bounds {
  const b: Bounds = { sx0: Infinity, sx1: -Infinity, sy0: Infinity, sy1: -Infinity };
  const box = new THREE.Box3();
  const corner = new THREE.Vector3();
  roots.forEach((r) => r.updateWorldMatrix(true, true));
  const visit = (o: THREE.Object3D) =>
    match(o)
      .with(P.instanceOf(THREE.Sprite), (sp) => {
        const c = toScreen(sp.getWorldPosition(corner));
        grow(b, c.sx - sp.scale.x / 2, c.sy - sp.scale.y / 2);
        grow(b, c.sx + sp.scale.x / 2, c.sy + sp.scale.y / 2);
      })
      .with(P.instanceOf(THREE.Mesh), (m) => {
        if (!m.geometry.boundingBox) m.geometry.computeBoundingBox();
        box.copy(m.geometry.boundingBox as THREE.Box3).applyMatrix4(m.matrixWorld);
        [0, 1, 2, 3, 4, 5, 6, 7].forEach((i) => {
          corner.set(i & 1 ? box.max.x : box.min.x, i & 2 ? box.max.y : box.min.y, i & 4 ? box.max.z : box.min.z);
          const c = toScreen(corner);
          grow(b, c.sx, c.sy);
        });
      })
      .otherwise(() => undefined);
  roots.forEach((r) => r.traverse(visit));
  extra.forEach((p) => {
    const c = toScreen(p);
    grow(b, c.sx, c.sy);
  });
  return b;
}

/** Room for the order board on the gate (whatever its text) and for both scribe corners. */
export const FRAME_ROOM = [
  at(BOARD.x + BOARD.z, -4.4, BOARD.y + 0.2),
  at(BOARD.x + BOARD.z, 4.4, BOARD.y - 0.2),
  at(5.4, -8.5, 0),
  at(5.4, 8.5, 0),
];

/** Keeps the stage framed on `b`; call `fit()` every frame (it only acts when the aspect changes). */
export function createFramer(stage: IsoStage, b: Bounds) {
  const halfW = (b.sx1 - b.sx0) / 2 + MARGIN;
  const halfH = (b.sy1 - b.sy0 + 2 * MARGIN) / (1 - HUD_SHARE) / 2;
  const centerSy = b.sy0 - MARGIN + halfH;
  const centerSx = (b.sx0 + b.sx1) / 2;
  const ground = { x: (S2 * centerSx - S6 * centerSy) / 2, z: (-S2 * centerSx - S6 * centerSy) / 2 };
  const seen = { aspect: 0 };
  const fit = () => {
    const aspect = stage.canvas.clientWidth / Math.max(1, stage.canvas.clientHeight);
    if (Math.abs(aspect - seen.aspect) < 0.01) return;
    seen.aspect = aspect;
    const half = aspect < 1.1 ? Math.max(halfW / 1.25, (halfH * aspect) / 1.25) : Math.max(halfH, halfW / aspect);
    stage.setView(ground, half);
  };
  return { fit };
}
