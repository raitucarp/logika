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
  readonly w: number;
  readonly h: number;
  readonly at: THREE.Vector3;
}

const lookOf = ({ userData }: THREE.Object3D): LookKind => userData.look ?? "floor";

/** Labelled sprites under `o` (the bag tags included). */
const labelled = (node: THREE.Object3D): THREE.Sprite[] => [
  ...(node instanceof THREE.Sprite && node.userData.look ? [node] : []),
  ...flatMap(node.children, labelled),
];

/** Size and spot a label was built with, recorded on first sight. */
const baseOf = ({ userData, scale, position }: THREE.Sprite): Base => {
  userData.base ??= { w: scale.x, h: scale.y, at: position.clone() };
  return userData.base;
};

const toScreen = ({ x, z, y }: THREE.Vector3) => ({ sx: (x - z) / Math.SQRT2, sy: (2 * y - x - z) / Math.sqrt(6) });

interface LookMode {
  size: string;
  view: View | null;
  key: string;
  floating: THREE.Sprite[];
}

/**
 * Keeps the courtyard laid out for the canvas: the isometric diamond on wide
 * canvases, the turned 3/4 view on narrow ones; labels sized in CSS px, drawn
 * on top and placed so they never overlap, leave the HUD and the buttons
 * free, and send clicks to their own tile. `frame()` runs every frame and only
 * works when the canvas size or the set of labels changes.
 */
export function createLook(stage: IsoStage, board: THREE.Group, grid: Grid, rows: string[], trays: boolean[]) {
  const { canvas, setView } = stage;
  const anchors = anchorsOf(rows, trays);
  const isShort = shortTrays(trays.filter(Boolean).length);
  const mode: LookMode = { size: "", view: null, key: "", floating: [] };

  const fit = () => {
    const width = canvas.clientWidth;
    const height = canvas.clientHeight;
    const size = `${width}x${height}`;
    if (width < 1 || height < 1 || size === mode.size) return;
    mode.size = size;
    const view = pickView(grid.cols, grid.rows, anchors, { w: width, h: height });
    mode.view = view;
    board.rotation.y = projAngle(view.proj);
    setView(view.center, view.halfHeight);
  };

  const layout = (sprites: THREE.Sprite[], { h, band, buttons }: View) => {
    const grow = bagGrow(h);
    sprites.forEach((sprite) => {
      const { scale, userData } = sprite;
      const base = baseOf(sprite);
      const k = (lookOf(sprite) === "tag" ? h / grow : h) / base.h;
      scale.set(base.w * k, base.h * k, 1);
      sprite.material.depthTest = false;
      sprite.visible = lookOf(sprite) !== "tray" || Boolean(userData.short) === isShort;
    });
    const floating = sprites.filter((sprite) => sprite.visible && lookOf(sprite) !== "tag");
    mode.floating = floating;
    const anchorsAt = map(floating, (sprite) =>
      (sprite.parent ?? board).localToWorld(new THREE.Vector3(baseOf(sprite).at.x, LOOK[lookOf(sprite)].y, baseOf(sprite).at.z))
    );
    const tags = map(floating, (sprite, index) => ({ ...toScreen(anchorsAt[index]), w: sprite.scale.x, h: sprite.scale.y, rank: LOOK[lookOf(sprite)].rank }));
    const shifts = place(tags, band, buttons);
    floating.forEach(({ userData, position, parent }, index) => {
      const tile = board.worldToLocal(anchorsAt[index].clone());
      Object.assign(userData, { pick: true, tile: { x: Math.round(tile.x), z: Math.round(tile.z) } });
      const spot = anchorsAt[index].clone().addScaledVector(SCREEN_RIGHT, shifts[index].dx);
      spot.y += shifts[index].dy / UP;
      position.copy((parent ?? board).worldToLocal(spot));
    });
  };

  return {
    /** Current projection (`null` before the canvas has a size). */
    proj: (): Proj | null => mode.view?.proj ?? null,
    /** Labels drawn on top of the courtyard: clicks try them before any mesh. */
    labels: () => mode.floating.filter(({ parent }) => parent),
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
