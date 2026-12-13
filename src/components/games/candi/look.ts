import * as THREE from "three";
import { flatMap, map } from "lodash-es";
import type { IsoStage } from "../engine";
import { frameFor, type Grid } from "./grid";
import { place } from "./placement";
import {
  BAG_GROW,
  LOOK,
  PORTRAIT_ASPECT,
  anchorsOf,
  bandOf,
  pickTurn,
  portraitBox,
  portraitView,
  shortTrays,
  turnAngle,
  type Box,
  type LookKind,
  type Turn,
} from "./portrait";

/** Sideways inset (courtyard units) that keeps labels off the canvas edge. */
const PAD = 0.1;
const SCREEN_RIGHT = new THREE.Vector3(1, 0, -1).normalize();
const UP = 2 / Math.sqrt(6);

interface Base {
  w: number;
  h: number;
  at: THREE.Vector3;
}

const lookOf = (o: THREE.Object3D) => o.userData.look as LookKind | undefined;

/** Labelled sprites under `o` (the bag tags included). */
const labelled = (o: THREE.Object3D): THREE.Sprite[] => [
  ...(o instanceof THREE.Sprite && lookOf(o) ? [o] : []),
  ...flatMap(o.children, labelled),
];

/** Size and spot a label was given for the landscape diorama, recorded on first sight. */
const baseOf = (s: THREE.Sprite): Base => {
  s.userData.base ??= { w: s.scale.x, h: s.scale.y, at: s.position.clone() };
  return s.userData.base as Base;
};

const toScreen = (p: THREE.Vector3) => ({ sx: (p.x - p.z) / Math.SQRT2, sy: (2 * p.y - p.x - p.z) / Math.sqrt(6) });

/**
 * Keeps the courtyard laid out for the canvas shape: the isometric diamond on
 * wide canvases, the turned 3/4 view with large, non-overlapping labels on
 * portrait ones. `frame()` runs every frame and only works when the aspect or
 * the set of labels changes.
 */
export function createLook(stage: IsoStage, board: THREE.Group, grid: Grid, rows: string[], trays: boolean[]) {
  const anchors = anchorsOf(rows, trays);
  const short = shortTrays(trays.filter(Boolean).length);
  const mode = { aspect: 0, turn: null as Turn | null, band: null as Box | null, key: "" };

  const fit = () => {
    const w = stage.canvas.clientWidth;
    const h = stage.canvas.clientHeight;
    const aspect = w / Math.max(1, h);
    if (w < 1 || h < 1 || Math.abs(aspect - mode.aspect) < 0.01) return;
    mode.aspect = aspect;
    if (aspect >= PORTRAIT_ASPECT) {
      Object.assign(mode, { turn: null, band: null });
      board.rotation.y = 0;
      const view = frameFor(grid);
      stage.setView(view.center, view.halfHeight);
      return;
    }
    const turn = pickTurn(grid.cols, grid.rows, anchors, aspect);
    const view = portraitView(portraitBox(grid.cols, grid.rows, turn, anchors), aspect);
    Object.assign(mode, { turn, band: bandOf(view, aspect, PAD) });
    board.rotation.y = turnAngle(turn);
    stage.setView(view.center, view.halfHeight);
  };

  const landscape = (sprites: THREE.Sprite[]) =>
    sprites.forEach((s) => {
      const base = baseOf(s);
      s.scale.set(base.w, base.h, 1);
      s.position.copy(base.at);
      s.material.depthTest = true;
      s.visible = !s.userData.short;
    });

  const portrait = (sprites: THREE.Sprite[], band: Box) => {
    sprites.forEach((s) => {
      const base = baseOf(s);
      const k = LOOK[lookOf(s) ?? "floor"].h / base.h;
      s.scale.set(base.w * k, base.h * k, 1);
      s.material.depthTest = false;
      s.visible = lookOf(s) !== "tray" || Boolean(s.userData.short) === short;
    });
    const floating = sprites.filter((s) => s.visible && lookOf(s) !== "tag");
    const anchorsAt = map(floating, (s) => {
      const parent = s.parent ?? board;
      return parent.localToWorld(new THREE.Vector3(baseOf(s).at.x, LOOK[lookOf(s) ?? "floor"].y, baseOf(s).at.z));
    });
    const tags = map(floating, (s, i) => ({ ...toScreen(anchorsAt[i]), w: s.scale.x, h: s.scale.y, rank: LOOK[lookOf(s) ?? "floor"].rank }));
    const shifts = place(tags, band);
    floating.forEach((s, i) => {
      const spot = anchorsAt[i].clone().addScaledVector(SCREEN_RIGHT, shifts[i].dx);
      spot.y += shifts[i].dy / UP;
      s.position.copy((s.parent ?? board).worldToLocal(spot));
    });
  };

  return {
    /** Grid turn in portrait, `null` in landscape. */
    turn: () => mode.turn,
    /** Scale of the pilgrim's floating bag. */
    bagScale: () => (mode.turn === null ? 1 : BAG_GROW),
    frame: () => {
      fit();
      board.updateMatrixWorld(true);
      const sprites = labelled(board);
      const key = `${mode.aspect}|${map(sprites, "id").join(",")}`;
      if (key === mode.key) return;
      mode.key = key;
      if (mode.band) portrait(sprites, mode.band);
      else landscape(sprites);
    },
  };
}
