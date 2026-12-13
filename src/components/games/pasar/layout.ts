import * as THREE from "three";
import { forEach, map } from "lodash-es";
import { groundAt, screenBox, type ScreenBox } from "./frame";
import type { Scene } from "./scene";

/**
 * Two layouts of the market. Landscape keeps the diorama as built: the
 * contract board on the front-left pier, the inspector and the reject post
 * on the right quay. Portrait (phones) stacks it in two rows: the stalls
 * with the inspector's pavilion at their right, then the contract board with
 * the reject post at its right; every sign grows so it stays readable. The
 * spool and the merchant step aside there (the HUD counts the ribbons), as
 * do the houses and trees the moved pieces would stand among.
 */

export const PORTRAIT_UI = { board: 1.55, sign: 1.35, label: 1.6, tag: 1.5 };
const GAP = 0.3;

const width = (b: ScreenBox) => b.sx1 - b.sx0;
const height = (b: ScreenBox) => b.sy1 - b.sy0;

/** Slides a group along the ground until its screen box's top-left corner sits at (sx, sy). */
const placeAt = (o: THREE.Object3D, sx: number, sy: number) => {
  const box = screenBox([o]);
  const step = groundAt(sx - box.sx0, sy - box.sy1);
  o.position.x += step.x;
  o.position.z += step.z;
};

export function createLayout(scene: Scene, refresh: () => void) {
  const movers = [scene.board.group, scene.inspector.group, scene.reject.group];
  const home = map(movers, (o) => o.position.clone());

  const setUi = (portrait: boolean) => {
    const size = (n: number) => (portrait ? n : 1);
    scene.board.setUi(size(PORTRAIT_UI.board));
    scene.inspector.setUi(size(PORTRAIT_UI.sign));
    scene.reject.setUi(size(PORTRAIT_UI.sign));
    scene.stalls.forEach((s) => s.setUi(size(PORTRAIT_UI.label)));
    scene.ribbons.setUi(size(PORTRAIT_UI.tag));
    forEach([scene.spool.group, scene.merchant.group, ...scene.scenery.decor], (o) => (o.visible = !portrait));
    refresh();
  };

  /** Applies the layout for the canvas's orientation (hit volumes move with their groups). */
  const arrange = (portrait: boolean) => {
    forEach(movers, (o, i) => o.position.copy(home[i]));
    setUi(portrait);
    if (!portrait) return;
    const market = scene.marketBox();
    const [board, inspector, reject] = map(movers, (o) => screenBox([o]));
    // The stalls stay put; both rows are centred on the same axis.
    const axis = market.sx0 + (width(market) + GAP + width(inspector)) / 2;
    const left = axis - (width(board) + GAP + width(reject)) / 2;
    const top = market.sy0 - GAP;
    placeAt(scene.inspector.group, market.sx1 + GAP, (market.sy0 + market.sy1 + height(inspector)) / 2);
    placeAt(scene.board.group, left, top);
    placeAt(scene.reject.group, left + width(board) + GAP, top);
  };

  return { arrange };
}
