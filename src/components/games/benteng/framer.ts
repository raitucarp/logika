import { range } from "lodash-es";
import type { IsoStage } from "../engine/types";
import { islandBox, LANDSCAPE_VIEW, PORTRAIT_ASPECT, portraitView, unionBox } from "./frame";
import { type Look, PORTRAIT_TEXT, restyle, textFor } from "./look";
import type { PathGeo } from "./path";
import type { Shop } from "./shop";
import { planSigns } from "./signs";
import type { Spec } from "./types";

export interface FramerDeps {
  stage: IsoStage;
  spec: Spec;
  path: PathGeo;
  shop: Shop;
  /** Shared with the views; updated in place when the orientation flips. */
  look: Look;
}

/** Passes that settle the portrait text size (bigger text widens the frame a little). */
const SETTLE = 3;

/**
 * Keeps the layout in step with the canvas: call `fit()` every frame, it only
 * acts when the aspect changes. Wide canvases get the original pier and view;
 * portrait canvases get the build cards under the island, a camera framed on
 * both and text grown until it reads at about 12 CSS px.
 */
export function createFramer({ stage, spec, path, shop, look }: FramerDeps) {
  const seen = { aspect: 0 };

  const arrange = (portrait: boolean, text: number) => {
    const k = portrait ? text : 1;
    const signs = planSigns(spec, k);
    Object.assign(look, { portrait, text: k, signY: portrait ? signs.y : [] });
    restyle(stage.root, k);
    const island = islandBox(spec, path, k, signs.boxes);
    return { island, cards: shop.layout(look, island) };
  };

  const portrait = (aspect: number, height: number) => {
    const viewAt = (text: number) => {
      const { island, cards } = arrange(true, text);
      return portraitView(unionBox(cards ? [island, cards] : [island]), aspect);
    };
    return range(SETTLE).reduce((view) => viewAt(textFor(height / (2 * view.span))), viewAt(PORTRAIT_TEXT));
  };

  const fit = () => {
    const w = stage.canvas.clientWidth;
    const h = stage.canvas.clientHeight;
    const aspect = w / Math.max(1, h);
    if (w === 0 || h === 0 || Math.abs(aspect - seen.aspect) < 0.01) return;
    seen.aspect = aspect;
    if (aspect >= PORTRAIT_ASPECT) {
      arrange(false, 1);
      return stage.setView(LANDSCAPE_VIEW.center, LANDSCAPE_VIEW.half);
    }
    const view = portrait(aspect, h);
    stage.setView(view.center, view.half);
  };
  return { fit };
}
