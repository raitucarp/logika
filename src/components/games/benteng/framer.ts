import type * as THREE from "three";
import { map, range } from "lodash-es";
import type { IsometricStage } from "../engine/types";
import { islandBox, PORTRAIT_ASPECT, screenBox, viewFor } from "./frame";
import { unionBox } from "./frame-boxes";
import { FIRST_TEXT, type Look, readablePixels, restyle, textFor } from "./look";
import type { PathGeometry } from "./path";
import type { Shop } from "./shop-types";
import { planSigns } from "./signs";
import type { Specification } from "./types";

interface SettleViewInput {
  perUnit: number;
}

export interface FramerDependencies {
  readonly stage: IsometricStage;
  readonly specification: Specification;
  readonly path: PathGeometry;
  readonly shop: Shop;
  /** Shared with the views; updated in place on every layout. */
  readonly look: Look;
  /** Board, paving, cave and gate (kept out of the HUD band), and the palms (dropped where they would reach it). */
  readonly island: { readonly backdrop: THREE.Object3D[]; readonly trees: THREE.Object3D[] };
}

/** Passes that settle the text size (bigger text widens the frame a little). */
const SETTLE = 3;

const createTreeTop = (tree: THREE.Object3D) => screenBox([tree]).screenY1;

/**
 * Keeps the layout in step with the canvas: call `fit()` every frame, it only
 * acts when the canvas size changes. Wide canvases keep the pier in front of
 * the island, portrait canvases get the build cards under it; either way the
 * camera frames the island and the shop between the HUD and the buttons, and
 * text grows until it reads at 12–16 CSS px (see `readablePx`).
 */
export function createFramer({ stage, specification, path, shop, look, island: scenery }: FramerDependencies) {
  const seen = { width: 0, height: 0 };
  // Scenery may be cropped at the sides, but nothing may reach up behind the HUD.
  const backdropTop = screenBox(scenery.backdrop).screenY1;
  const treeTops = map(scenery.trees, createTreeTop);

  const arrange = (isPortrait: boolean, textScale: number) => {
    const signs = planSigns(specification, textScale);
    Object.assign(look, { isPortrait, text: textScale, signY: signs.y });
    restyle(stage.root, textScale);
    const island = islandBox(specification, path, textScale, signs.boxes);
    const box = unionBox([island, shop.layout(look, island)]);
    const framed = { ...box, screenY1: Math.max(box.screenY1, backdropTop) };
    const setTreeVisible = (tree: THREE.Object3D, index: number) => (tree.visible = treeTops[index] <= framed.screenY1);
    scenery.trees.forEach(setTreeVisible);
    return framed;
  };

  const fit = () => {
    const width = stage.canvas.clientWidth;
    const height = stage.canvas.clientHeight;
    if (width === 0 || height === 0 || (width === seen.width && height === seen.height)) return;
    Object.assign(seen, { width, height });
    const isPortrait = width / height < PORTRAIT_ASPECT;
    const pixels = readablePixels(width, height);
    const viewAt = (textScale: number) => viewFor(arrange(isPortrait, textScale), width, height);
    const settleView = ({ perUnit }: SettleViewInput) => viewAt(textFor(perUnit, pixels));
    const view = range(SETTLE).reduce(settleView, viewAt(FIRST_TEXT));
    stage.setView(view.center, view.half);
  };
  return { fit };
}
