import { clamp, flatMap, map, max, min, range } from "lodash-es";
import type { IsoStage } from "../engine";
import { createFramer, wideView, type ScreenBox } from "./frame";
import { TOOL_DX } from "./layout";
import { toolGlyph, type OrderInfo } from "./order";
import type { Wide } from "./place";
import { solvePortrait, type Dims } from "./plan";
import type { Scene } from "./scene";
import { measure } from "./sprites";
import { cardText, fill, toolName } from "./text";
import type { Labels, Spec } from "./types";

/**
 * Picks the arrangement for the canvas shape: when it turns portrait
 * (aspect < 1.1), changes shape there, or turns wide again, the workshop is rearranged and the camera
 * reframed on the pieces of every order of the level, so it never jumps
 * between orders. Call `fit()` every frame; it only acts on a change.
 */

/** CSS px per unit of label size on wide screens: a 0.28 label gets glyphs of at least 12.3 px. */
const WIDE_TEXT = 66;

const widest = (texts: string[], size: number) => max(map(texts, (t) => measure(t, size))) ?? 0;

/** The level's sign widths at text scale 1. */
function dimsOf(spec: Spec, labels: Labels, infos: OrderInfo[]): Dims {
  const cards = map(infos, (r) => cardText(r, labels, !!spec.hints));
  const tools = flatMap(infos, (r) => map(r.tools, (t, i) => ({ key: i + 1, glyph: toolGlyph(t), name: toolName(labels, t.kind) })));
  return {
    title: widest(map(cards, "title"), 0.3),
    who: widest(map(cards, "who"), 0.3),
    what: widest(map(cards, "what"), 0.3),
    col: Math.max(widest(flatMap(cards, "rows"), 0.28), widest(flatMap(cards, (c) => (c.formula ? [c.formula] : [])), 0.32)),
    colLines: max(map(cards, (c) => c.rows.length + (c.formula ? 1 : 0))) ?? 1,
    tool: Math.max(widest(map(tools, (v) => fill(labels.toolSignShort, v)), 0.28), widest(map(tools, "name"), 0.28)),
    full: widest(map(tools, (v) => fill(labels.toolSign, v)), 0.28),
    rack: measure(labels.rackSign, 0.28),
    urai: measure(labels.uraiSign, 0.3),
    antar: measure(labels.antarSign, 0.3),
    spools: max(map(infos, (r) => r.rack.length)) ?? 1,
  };
}

const union = (boxes: ScreenBox[]): ScreenBox => ({
  sx0: min(map(boxes, "sx0")) ?? -5,
  sx1: max(map(boxes, "sx1")) ?? 5,
  sy0: min(map(boxes, "sy0")) ?? -3,
  sy1: max(map(boxes, "sy1")) ?? 3,
});

export interface LayoutDeps {
  stage: IsoStage;
  scene: Scene;
  spec: Spec;
  labels: Labels;
  infos: OrderInfo[];
  /** Index of the order on the bench now. */
  current: () => number;
  /** Puts the session state back on the rebuilt pieces. */
  refresh: () => void;
}

export function createLayout(d: LayoutDeps) {
  const { stage, scene, spec, labels, infos } = d;
  const framer = createFramer(stage);
  const seen = { aspect: -1, dims: null as Dims | null };
  const textOf = (i: number) => cardText(infos[i], labels, !!spec.hints);
  const show = (i: number) => scene.setOrder(infos[i], textOf(i));

  /**
   * Rearranges for the shape and frames the pieces of every order (on wide
   * screens the first order, whose reach already spans every order). Wide
   * screens enlarge the text when the zoom alone would shrink it below 12 px.
   */
  const arrange = (w: number, h: number, portrait: boolean) => {
    const dims = (seen.dims ??= dimsOf(spec, labels, infos));
    const wideOf = (k: number): Wide => {
      const toolDx = Math.max(TOOL_DX, dims.full * k + 0.2);
      const ext = scene.ext;
      return { k, toolDx, toolX0: Math.max(-((ext.tools - 1) * toolDx) / 2 - 0.3, ext.rackX + ((dims.urai + dims.full) * k) / 2 + 0.15) };
    };
    const frame = (wide: Wide) => {
      scene.setMode(portrait ? solvePortrait(scene.ext, dims, scene.ext.tools, w, h) : null, wide);
      return union(
        map(portrait ? range(infos.length) : [0], (i) => {
          show(i);
          return scene.frameBox();
        })
      );
    };
    const first = frame(wideOf(1));
    const k = portrait ? 1 : clamp(WIDE_TEXT / wideView(first, w, h).ppu, 1, 1.6);
    const box = k > 1.001 ? frame(wideOf(k)) : first;
    show(d.current());
    d.refresh();
    framer.refit(box);
  };

  const fit = () => {
    const { clientWidth: w, clientHeight: h } = stage.canvas;
    const portrait = w > 0 && h > 0 && w / h < 1.1;
    const aspect = w / Math.max(1, h);
    if (Math.abs(aspect - seen.aspect) > 0.01) {
      seen.aspect = aspect;
      arrange(w, h, portrait);
    }
    framer.fit();
  };

  return { fit };
}
