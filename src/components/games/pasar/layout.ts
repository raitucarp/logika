import * as THREE from "three";
import { forEach, map } from "lodash-es";
import { groundAt, screenBox, type CanvasKind, type ScreenBox } from "./frame";
import type { Scene } from "./scene";

/**
 * Two layouts of the market. Landscape keeps the diorama as built: the
 * contract board on the front-left pier, the inspector and the reject post
 * on the right quay. Portrait (phones) stacks it in two rows: the stalls
 * with the inspector's pavilion at their right, then the contract board with
 * the reject post at its right; every sign grows so it stays readable (less
 * on tablets, whose canvas is twice as wide). The
 * spool and the merchant step aside there (the HUD counts the ribbons), as
 * do the houses and trees the moved pieces would stand among.
 */

/** Text and panel sizes per layout, relative to the wide one. */
const SIZES: Record<CanvasKind, { board: number; sign: number; label: number; tag: number }> = {
  phone: { board: 1.55, sign: 1.35, label: 1.6, tag: 1.7 },
  tablet: { board: 0.8, sign: 0.75, label: 0.85, tag: 0.85 },
  wide: { board: 1, sign: 1, label: 1, tag: 1 },
};
const GAP = 0.3;

const width = ({ sx1, sx0 }: ScreenBox) => sx1 - sx0;
const height = ({ sy1, sy0 }: ScreenBox) => sy1 - sy0;

/** Slides a group along the ground until its screen box's top-left corner sits at (sx, sy). */
const placeAt = (node: THREE.Object3D, sx: number, sy: number) => {
  const { position } = node;
  const box = screenBox([node]);
  const step = groundAt(sx - box.sx0, sy - box.sy1);
  position.x += step.x;
  position.z += step.z;
};

export function createLayout(scene: Scene, refresh: () => void) {
  const { mode, stalls, ribbons, spool, merchant, scenery, marketBox } = scene;
  const movers = [scene.board.group, scene.inspector.group, scene.reject.group];
  const home = map(movers, ({ position }) => position.clone());

  const setUi = (kind: CanvasKind) => {
    const size = SIZES[kind];
    const isPortrait = kind !== "wide";
    mode.isPortrait = isPortrait;
    scene.board.setUi(size.board);
    scene.inspector.setUi(size.sign);
    scene.reject.setUi(size.sign);
    stalls.forEach(({ setUi }) => setUi(size.label));
    ribbons.setUi(size.tag);
    [spool.group, merchant.group, ...scenery.decor].forEach((group) => (group.visible = !isPortrait));
    refresh();
  };

  /** Applies the layout for the canvas's orientation (hit volumes move with their groups). */
  const arrange = (kind: CanvasKind) => {
    forEach(movers, ({ position }, index) => position.copy(home[index]));
    setUi(kind);
    if (kind === "wide") return;
    const market = marketBox();
    const [board, inspector, reject] = map(movers, (mover) => screenBox([mover]));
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
