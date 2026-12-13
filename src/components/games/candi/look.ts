import * as THREE from "three";
import { flatMap, map } from "lodash-es";
import type { IsoStage } from "../engine";
import { LOOK, anchorsOf, projAngle, shortTrays, type LookKind, type Proj } from "./framing";
import type { Grid } from "./grid";
import { place } from "./placement";
import { bagGrow, pickView, type View } from "./view-fit";

const SCREEN_RIGHT = new THREE.Vector3(1, 0, -1).normalize();
const UP = 2 / Math.sqrt(6);

interface Base {
  w: number;
  h: number;
  at: THREE.Vector3;
}

const lookOf = (o: THREE.Object3D): LookKind => (o.userData.look as LookKind | undefined) ?? "floor";

/** Labelled sprites under `o` (the bag tags included). */
const labelled = (o: THREE.Object3D): THREE.Sprite[] => [
  ...(o instanceof THREE.Sprite && o.userData.look ? [o] : []),
  ...flatMap(o.children, labelled),
];

/** Size and spot a label was built with, recorded on first sight. */
const baseOf = (s: THREE.Sprite): Base => {
  s.userData.base ??= { w: s.scale.x, h: s.scale.y, at: s.position.clone() };
  return s.userData.base as Base;
};

const toScreen = (p: THREE.Vector3) => ({ sx: (p.x - p.z) / Math.SQRT2, sy: (2 * p.y - p.x - p.z) / Math.sqrt(6) });

/**
 * Keeps the courtyard laid out for the canvas: the isometric diamond on wide
 * canvases, the turned 3/4 view on narrow ones; labels sized in CSS px, drawn
 * on top and placed so they never overlap, leave the HUD and the buttons
 * free, and send clicks to their own tile. `frame()` runs every frame and only
 * works when the canvas size or the set of labels changes.
 */
export function createLook(stage: IsoStage, board: THREE.Group, grid: Grid, rows: string[], trays: boolean[]) {
  const anchors = anchorsOf(rows, trays);
  const short = shortTrays(trays.filter(Boolean).length);
  const mode = { size: "", view: null as View | null, key: "", floating: [] as THREE.Sprite[] };

  const fit = () => {
    const w = stage.canvas.clientWidth;
    const h = stage.canvas.clientHeight;
    const size = `${w}x${h}`;
    if (w < 1 || h < 1 || size === mode.size) return;
    mode.size = size;
    const view = pickView(grid.cols, grid.rows, anchors, { w, h });
    mode.view = view;
    board.rotation.y = projAngle(view.proj);
    stage.setView(view.center, view.halfHeight);
  };

  const layout = (sprites: THREE.Sprite[], view: View) => {
    const grow = bagGrow(view.h);
    sprites.forEach((s) => {
      const base = baseOf(s);
      const k = (lookOf(s) === "tag" ? view.h / grow : view.h) / base.h;
      s.scale.set(base.w * k, base.h * k, 1);
      s.material.depthTest = false;
      s.visible = lookOf(s) !== "tray" || Boolean(s.userData.short) === short;
    });
    const floating = sprites.filter((s) => s.visible && lookOf(s) !== "tag");
    mode.floating = floating;
    const anchorsAt = map(floating, (s) =>
      (s.parent ?? board).localToWorld(new THREE.Vector3(baseOf(s).at.x, LOOK[lookOf(s)].y, baseOf(s).at.z))
    );
    const tags = map(floating, (s, i) => ({ ...toScreen(anchorsAt[i]), w: s.scale.x, h: s.scale.y, rank: LOOK[lookOf(s)].rank }));
    const shifts = place(tags, view.band, view.buttons);
    floating.forEach((s, i) => {
      const tile = board.worldToLocal(anchorsAt[i].clone());
      Object.assign(s.userData, { pick: true, tile: { x: Math.round(tile.x), z: Math.round(tile.z) } });
      const spot = anchorsAt[i].clone().addScaledVector(SCREEN_RIGHT, shifts[i].dx);
      spot.y += shifts[i].dy / UP;
      s.position.copy((s.parent ?? board).worldToLocal(spot));
    });
  };

  return {
    /** Current projection (`null` before the canvas has a size). */
    proj: (): Proj | null => mode.view?.proj ?? null,
    /** Labels drawn on top of the courtyard: clicks try them before any mesh. */
    labels: () => mode.floating.filter((s) => s.parent),
    /** Scale of the pilgrim's floating bag. */
    bagScale: () => (mode.view ? bagGrow(mode.view.h) : 1),
    frame: () => {
      fit();
      if (!mode.view) return;
      board.updateMatrixWorld(true);
      const sprites = labelled(board);
      const key = `${mode.size}|${map(sprites, "id").join(",")}`;
      if (key === mode.key) return;
      mode.key = key;
      layout(sprites, mode.view);
    },
  };
}
