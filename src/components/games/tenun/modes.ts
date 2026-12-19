import { clamp, flatMap, map, max, min, range } from "lodash-es";
import type { IsoStage } from "../engine";
import { createFramer, wideView, type ScreenBox } from "./frame";
import { TOOL_DX } from "./layout";
import { toolGlyph, type OrderInfo } from "./order";
import type { Wide } from "./place";
import { solvePortrait } from "./plan";
import type { Dims } from "./plan-parts";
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

const widest = (texts: string[], size: number) => max(map(texts, (text) => measure(text, size))) ?? 0;

/** The level's sign widths at text scale 1. */
function dimsOf(spec: Spec, labels: Labels, infos: OrderInfo[]): Dims {
  const { toolSignShort, toolSign, rackSign, uraiSign, antarSign } = labels;
  const cards = map(infos, (order) => cardText(order, labels, !!spec.hints));
  const tools = flatMap(infos, ({ tools }) => map(tools, (tool, index) => ({ key: index + 1, glyph: toolGlyph(tool), name: toolName(labels, tool.kind) })));
  return {
    title: widest(map(cards, "title"), 0.3),
    who: widest(map(cards, "who"), 0.3),
    what: widest(map(cards, "what"), 0.3),
    col: Math.max(widest(flatMap(cards, "rows"), 0.28), widest(flatMap(cards, ({ formula }) => (formula ? [formula] : [])), 0.32)),
    colLines: max(map(cards, ({ rows, formula }) => rows.length + (formula ? 1 : 0))) ?? 1,
    tool: Math.max(widest(map(tools, (tool) => fill(toolSignShort, tool)), 0.28), widest(map(tools, "name"), 0.28)),
    full: widest(map(tools, (tool) => fill(toolSign, tool)), 0.28),
    rack: measure(rackSign, 0.28),
    urai: measure(uraiSign, 0.3),
    antar: measure(antarSign, 0.3),
    spools: max(map(infos, ({ rack }) => rack.length)) ?? 1,
  };
}

const union = (boxes: ScreenBox[]): ScreenBox => ({
  sx0: min(map(boxes, "sx0")) ?? -5,
  sx1: max(map(boxes, "sx1")) ?? 5,
  sy0: min(map(boxes, "sy0")) ?? -3,
  sy1: max(map(boxes, "sy1")) ?? 3,
});

export interface LayoutDeps {
  readonly stage: IsoStage;
  readonly scene: Scene;
  readonly spec: Spec;
  readonly labels: Labels;
  readonly infos: OrderInfo[];
  /** Index of the order on the bench now. */
  readonly current: () => number;
  /** Puts the session state back on the rebuilt pieces. */
  readonly refresh: () => void;
}

interface SeenState {
  aspect: number;
  dims: Dims | null;
}

export function createLayout(layoutDeps: LayoutDeps) {
  const { stage, scene, spec, labels, infos, current, refresh } = layoutDeps;
  const framer = createFramer(stage);
  const seen: SeenState = { aspect: -1, dims: null };
  const textOf = (index: number) => cardText(infos[index], labels, !!spec.hints);
  const show = (index: number) => scene.setOrder(infos[index], textOf(index));

  /**
   * Rearranges for the shape and frames the pieces of every order (on wide
   * screens the first order, whose reach already spans every order). Wide
   * screens enlarge the text when the zoom alone would shrink it below 12 px.
   */
  const arrange = (width: number, height: number, isPortrait: boolean) => {
    const dims = (seen.dims ??= dimsOf(spec, labels, infos));
    const wideOf = (k: number): Wide => {
      const toolDx = Math.max(TOOL_DX, dims.full * k + 0.2);
      const { ext } = scene;
      return { k, toolDx, toolX0: Math.max(-((ext.tools - 1) * toolDx) / 2 - 0.3, ext.rackX + ((dims.urai + dims.full) * k) / 2 + 0.15) };
    };
    const frame = (wide: Wide) => {
      scene.setMode(isPortrait ? solvePortrait(scene.ext, dims, scene.ext.tools, width, height) : null, wide);
      return union(
        map(isPortrait ? range(infos.length) : [0], (index) => {
          show(index);
          return scene.frameBox();
        })
      );
    };
    const first = frame(wideOf(1));
    const k = isPortrait ? 1 : clamp(WIDE_TEXT / wideView(first, width, height).ppu, 1, 1.6);
    const box = k > 1.001 ? frame(wideOf(k)) : first;
    show(current());
    refresh();
    framer.refit(box);
  };

  const fit = () => {
    const { clientWidth: w, clientHeight: h } = stage.canvas;
    const isPortrait = w > 0 && h > 0 && w / h < 1.1;
    const aspect = w / Math.max(1, h);
    if (Math.abs(aspect - seen.aspect) > 0.01) {
      seen.aspect = aspect;
      arrange(w, h, isPortrait);
    }
    framer.fit();
  };

  return { fit };
}
