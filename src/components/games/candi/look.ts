import * as THREE from "three";
import { flatMap, map } from "lodash-es";
import type { IsometricStage } from "../engine";
import { LOOK, anchorsOf, projectionAngle, shortTrays, type LookKind, type Projection } from "./framing";
import type { Grid } from "./grid";
import { place } from "./placement";
import { bagGrow, pickView, type View } from "./view-fit";

const SCREEN_RIGHT = new THREE.Vector3(1, 0, -1).normalize();
const UP = 2 / Math.sqrt(6);

interface Base {
  readonly width: number;
  readonly height: number;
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
  const builtBase: Base = { width: scale.x, height: scale.y, at: position.clone() };
  userData.base ??= builtBase;
  return userData.base;
};

const toScreen = ({ x, z, y }: THREE.Vector3) => ({
  screenX: (x - z) / Math.SQRT2,
  screenY: (2 * y - x - z) / Math.sqrt(6),
});

interface LookMode {
  size: string;
  view: View | null;
  key: string;
  floating: THREE.Sprite[];
}

const isFloatingLabel = (sprite: THREE.Sprite) => sprite.visible && lookOf(sprite) !== "tag";
const hasParent = ({ parent }: THREE.Sprite) => parent;

/**
 * Keeps the courtyard laid out for the canvas: the isometric diamond on wide
 * canvases, the turned 3/4 view on narrow ones; labels sized in CSS px, drawn
 * on top and placed so they never overlap, leave the HUD and the buttons
 * free, and send clicks to their own tile. `frame()` runs every frame and only
 * works when the canvas size or the set of labels changes.
 */
export function createLook(stage: IsometricStage, board: THREE.Group, grid: Grid, rows: string[], trays: boolean[]) {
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
    const view = pickView(grid.columns, grid.rows, anchors, { width, height });
    mode.view = view;
    board.rotation.y = projectionAngle(view.projection);
    setView(view.center, view.halfHeight);
  };

  const layout = (sprites: THREE.Sprite[], { labelHeight, band, buttons }: View) => {
    const grow = bagGrow(labelHeight);
    const scaleLabel = (sprite: THREE.Sprite) => {
      const { scale, userData } = sprite;
      const base = baseOf(sprite);
      const scaleFactor = (lookOf(sprite) === "tag" ? labelHeight / grow : labelHeight) / base.height;
      scale.set(base.width * scaleFactor, base.height * scaleFactor, 1);
      sprite.material.depthTest = false;
      sprite.visible = lookOf(sprite) !== "tray" || Boolean(userData.short) === isShort;
    };
    sprites.forEach(scaleLabel);
    const floating = sprites.filter(isFloatingLabel);
    mode.floating = floating;
    const toAnchorPoint = (sprite: THREE.Sprite) =>
      (sprite.parent ?? board).localToWorld(
        new THREE.Vector3(baseOf(sprite).at.x, LOOK[lookOf(sprite)].y, baseOf(sprite).at.z)
      );
    const anchorsAt = map(floating, toAnchorPoint);
    const createTag = (sprite: THREE.Sprite, index: number) => ({
      ...toScreen(anchorsAt[index]),
      width: sprite.scale.x,
      height: sprite.scale.y,
      rank: LOOK[lookOf(sprite)].rank,
    });
    const tags = map(floating, createTag);
    const shifts = place(tags, band, buttons);
    const shiftLabel = ({ userData, position, parent }: THREE.Sprite, index: number) => {
      const tile = board.worldToLocal(anchorsAt[index].clone());
      Object.assign(userData, { pick: true, tile: { x: Math.round(tile.x), z: Math.round(tile.z) } });
      const spot = anchorsAt[index].clone().addScaledVector(SCREEN_RIGHT, shifts[index].deltaX);
      spot.y += shifts[index].deltaY / UP;
      position.copy((parent ?? board).worldToLocal(spot));
    };
    floating.forEach(shiftLabel);
  };

  return {
    /** Current projection (`null` before the canvas has a size). */
    projection: (): Projection | null => mode.view?.projection ?? null,
    /** Labels drawn on top of the courtyard: clicks try them before any mesh. */
    labels: () => mode.floating.filter(hasParent),
    /** Scale of the pilgrim's floating bag. */
    bagScale: () => (mode.view ? bagGrow(mode.view.labelHeight) : 1),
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
