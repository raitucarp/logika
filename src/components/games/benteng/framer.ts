import type * as THREE from "three";
import { map, range } from "lodash-es";
import type { IsoStage } from "../engine/types";
import { islandBox, PORTRAIT_ASPECT, screenBox, unionBox, viewFor } from "./frame";
import { FIRST_TEXT, type Look, readablePx, restyle, textFor } from "./look";
import type { PathGeo } from "./path";
import type { Shop } from "./shop";
import { planSigns } from "./signs";
import type { Spec } from "./types";

export interface FramerDeps {
  stage: IsoStage;
  spec: Spec;
  path: PathGeo;
  shop: Shop;
  /** Shared with the views; updated in place on every layout. */
  look: Look;
  /** Board, paving, cave and gate (kept out of the HUD band), and the palms (dropped where they would reach it). */
  island: { backdrop: THREE.Object3D[]; trees: THREE.Object3D[] };
}

/** Passes that settle the text size (bigger text widens the frame a little). */
const SETTLE = 3;

/**
 * Keeps the layout in step with the canvas: call `fit()` every frame, it only
 * acts when the canvas size changes. Wide canvases keep the pier in front of
 * the island, portrait canvases get the build cards under it; either way the
 * camera frames the island and the shop between the HUD and the buttons, and
 * text grows until it reads at 12–16 CSS px (see `readablePx`).
 */
export function createFramer({ stage, spec, path, shop, look, island: scenery }: FramerDeps) {
  const seen = { w: 0, h: 0 };
  // Scenery may be cropped at the sides, but nothing may reach up behind the HUD.
  const backdropTop = screenBox(scenery.backdrop).sy1;
  const treeTops = map(scenery.trees, (t) => screenBox([t]).sy1);

  const arrange = (portrait: boolean, k: number) => {
    const signs = planSigns(spec, k);
    Object.assign(look, { portrait, text: k, signY: signs.y });
    restyle(stage.root, k);
    const island = islandBox(spec, path, k, signs.boxes);
    const box = unionBox([island, shop.layout(look, island)]);
    const framed = { ...box, sy1: Math.max(box.sy1, backdropTop) };
    scenery.trees.forEach((t, i) => (t.visible = treeTops[i] <= framed.sy1));
    return framed;
  };

  const fit = () => {
    const w = stage.canvas.clientWidth;
    const h = stage.canvas.clientHeight;
    if (w === 0 || h === 0 || (w === seen.w && h === seen.h)) return;
    Object.assign(seen, { w, h });
    const portrait = w / h < PORTRAIT_ASPECT;
    const px = readablePx(w, h);
    const viewAt = (k: number) => viewFor(arrange(portrait, k), w, h);
    const view = range(SETTLE).reduce((v) => viewAt(textFor(v.perUnit, px)), viewAt(FIRST_TEXT));
    stage.setView(view.center, view.half);
  };
  return { fit };
}
