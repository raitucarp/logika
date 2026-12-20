import * as THREE from "three";
import { forEach, map } from "lodash-es";
import { groundAt, screenBox, type ScreenBox } from "./frame";
import { type CanvasKind } from "./frame-canvas";
import type { Scene } from "./scene";
import type { StallView } from "./stall";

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

const width = ({ screenX1, screenX0 }: ScreenBox) => screenX1 - screenX0;
const height = ({ screenY1, screenY0 }: ScreenBox) => screenY1 - screenY0;

/** Slides a group along the ground until its screen box's top-left corner sits at (sx, sy). */
const placeAt = (node: THREE.Object3D, screenX: number, screenY: number) => {
  const { position } = node;
  const box = screenBox([node]);
  const step = groundAt(screenX - box.screenX0, screenY - box.screenY1);
  position.x += step.x;
  position.z += step.z;
};

const cloneMover = ({ position }: THREE.Group) => position.clone();
const measureMoverBox = (mover: THREE.Group) => screenBox([mover]);

export function createLayout(scene: Scene, refresh: VoidFunction) {
  const { mode, stalls, ribbons, spool, merchant, scenery, marketBox } = scene;
  const movers = [scene.board.group, scene.inspector.group, scene.reject.group];
  const home = map(movers, cloneMover);

  const setUi = (kind: CanvasKind) => {
    const size = SIZES[kind];
    const isPortrait = kind !== "wide";
    mode.isPortrait = isPortrait;
    scene.board.setUi(size.board);
    scene.inspector.setUi(size.sign);
    scene.reject.setUi(size.sign);
    const setUiStall = ({ setUi }: StallView) => setUi(size.label);
    stalls.forEach(setUiStall);
    ribbons.setUi(size.tag);
    const setGroupVisible = (group: THREE.Group) => (group.visible = !isPortrait);
    [spool.group, merchant.group, ...scenery.decor].forEach(setGroupVisible);
    refresh();
  };

  /** Applies the layout for the canvas's orientation (hit volumes move with their groups). */
  const arrange = (kind: CanvasKind) => {
    const copyPosition = ({ position }: THREE.Group, index: number) => position.copy(home[index]);
    forEach(movers, copyPosition);
    setUi(kind);
    if (kind === "wide") return;
    const market = marketBox();
    const [board, inspector, reject] = map(movers, measureMoverBox);
    // The stalls stay put; both rows are centred on the same axis.
    const axis = market.screenX0 + (width(market) + GAP + width(inspector)) / 2;
    const left = axis - (width(board) + GAP + width(reject)) / 2;
    const top = market.screenY0 - GAP;
    placeAt(scene.inspector.group, market.screenX1 + GAP, (market.screenY0 + market.screenY1 + height(inspector)) / 2);
    placeAt(scene.board.group, left, top);
    placeAt(scene.reject.group, left + width(board) + GAP, top);
  };

  return { arrange };
}
