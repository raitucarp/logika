import * as THREE from "three";
import { P, match } from "ts-pattern";
import type { IsoStage } from "../engine";
import { at, WIDE } from "./layout";

/**
 * Camera framing: every station, token, tile and sign must fit the canvas
 * (scenery such as pillars, trees, the gate and the floor's far tips may be
 * cropped, so the playing band is framed large), with the top ~16% left
 * free for the HUD chips. Wide canvases fit the height. Portrait canvases
 * keep the HUD rows (about 112 px) and the two buttons at the bottom
 * (about 56 px) clear and fit whichever of width or height is tighter.
 */

const HUD_SHARE = 0.16;
const PORTRAIT_TOP_PX = 112;
const PORTRAIT_BOTTOM_PX = 56;
const MARGIN = 0.2;
const S2 = Math.SQRT2;
const S6 = Math.sqrt(6);

const toScreen = (p: THREE.Vector3) => ({ sx: (p.x - p.z) / S2, sy: (2 * p.y - p.x - p.z) / S6 });

export interface Bounds {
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
  at(WIDE.board.x + WIDE.board.z, -4.4, WIDE.board.y + 0.2),
  at(WIDE.board.x + WIDE.board.z, 4.4, WIDE.board.y - 0.2),
  at(5.4, -8.5, 0),
  at(5.4, 8.5, 0),
];

const groundAt = (sx: number, sy: number) => ({ x: (S2 * sx - S6 * sy) / 2, z: (-S2 * sx - S6 * sy) / 2 });

/**
 * Keeps the stage framed; call `fit()` every frame (it only acts when the aspect changes).
 * `boundsFor` lays the scene out for a wide or a portrait canvas and returns what must stay in view.
 */
export function createFramer(stage: IsoStage, boundsFor: (portrait: boolean) => Bounds) {
  const seen = { aspect: 0 };
  const fit = () => {
    const h = Math.max(1, stage.canvas.clientHeight);
    const aspect = stage.canvas.clientWidth / h;
    if (Math.abs(aspect - seen.aspect) < 0.01) return;
    seen.aspect = aspect;
    const portrait = aspect < 1.1;
    const b = boundsFor(portrait);
    const halfW = (b.sx1 - b.sx0) / 2 + MARGIN;
    const centerSx = (b.sx0 + b.sx1) / 2;
    if (!portrait) {
      const halfH = (b.sy1 - b.sy0 + 2 * MARGIN) / (1 - HUD_SHARE) / 2;
      stage.setView(groundAt(centerSx, b.sy0 - MARGIN + halfH), Math.max(halfH, halfW / aspect));
      return;
    }
    // The stage shows `half × 1.25 / aspect` above and below the centre on portrait canvases.
    const top = Math.min(0.3, PORTRAIT_TOP_PX / h);
    const bottom = Math.min(0.2, PORTRAIT_BOTTOM_PX / h);
    const view = Math.max((b.sy1 - b.sy0 + 2 * MARGIN) / (1 - top - bottom) / 2, halfW / aspect);
    stage.setView(groundAt(centerSx, (b.sy0 + b.sy1) / 2 + view * (top - bottom)), (view * aspect) / 1.25);
  };
  return { fit };
}
