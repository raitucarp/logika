import { clamp, flatMap, map, max, maxBy, memoize, min, range, times } from "lodash-es";
import { match } from "ts-pattern";
import type { IsoStage } from "../engine";
import { frameView, isTall, type ScreenBox } from "./frame";
import { TEXT } from "./layout";
import { unionBox } from "./names";
import type { BoardMode, Scene } from "./scene";
import type { SessionState } from "./state";
import type { View } from "./view";
import type { Spec } from "./types";

/**
 * Text scale, board arrangement and camera for the canvas size. Text is sized
 * from real CSS pixels: the smallest sign reaches about 12.3 px on a phone,
 * 14–15 px on a tablet and 13–16 px on laptop and desktop canvases. On wide
 * canvases the two boards hang in a column right of the sea, in a row right
 * of it, or in a row below it; on tall ones one sheet at a time below the
 * sea (two or three lane pairs a row, ledger pages of any length, three or
 * two rows) — whichever shows the sea largest.
 */

export type Arrangement = "column" | "beside" | "below" | "stack";

interface Plan {
  how: Arrangement;
  mode: BoardMode;
}

interface Size {
  w: number;
  h: number;
}

interface Spot {
  sx: number;
  sy: number;
}

const SMALLEST = min(Object.values(TEXT)) ?? 0.26;

/** Font size (CSS px) wanted for the smallest sign on a canvas. */
export const targetPx = (w: number, h: number) => (isTall(w, h) ? Math.max(12.3, 8 + w / 110) : clamp(w / 75, 11, 18));

/** A glyph is 2/3 of a sign's height. */
const fontPx = (ui: number, ppu: number) => (SMALLEST * ui * ppu * 2) / 3;

const plansOf = (w: number, h: number): Plan[] =>
  isTall(w, h)
    ? flatMap([2, 3], (perRow) => map([Infinity, 3, 2], (pageRows) => ({ how: "stack" as const, mode: { tall: true, perRow, pageRows } })))
    : map(["column", "beside", "below"] as Arrangement[], (how) => ({ how, mode: { tall: false, perRow: 2, pageRows: Infinity } }));

/** Top-left corners of the ledger and the order board round the sea box. */
export const spotsOf = (sea: ScreenBox, ledger: Size, orders: Size, gap: number, how: Arrangement): [Spot, Spot] =>
  match(how)
    .with("column", (): [Spot, Spot] => [{ sx: sea.sx1 + gap, sy: sea.sy1 }, { sx: sea.sx1 + gap, sy: sea.sy1 - ledger.h - gap }])
    .with("beside", (): [Spot, Spot] => [{ sx: sea.sx1 + gap, sy: sea.sy1 }, { sx: sea.sx1 + ledger.w + 2 * gap, sy: sea.sy1 }])
    .with("below", (): [Spot, Spot] => [{ sx: sea.sx0, sy: sea.sy0 - gap }, { sx: sea.sx0 + ledger.w + gap, sy: sea.sy0 - gap }])
    .with("stack", (): [Spot, Spot] => {
      const spot = { sx: (sea.sx0 + sea.sx1) / 2 - Math.max(ledger.w, orders.w) / 2, sy: sea.sy0 - gap };
      return [spot, spot];
    })
    .exhaustive();

const rectOf = (p: Spot, s: Size): ScreenBox => ({ sx0: p.sx, sx1: p.sx + s.w, sy0: p.sy - s.h, sy1: p.sy });

const largest = (sizes: Size[], k: number): Size => ({ w: (max(map(sizes, "w")) ?? 0) * k, h: (max(map(sizes, "h")) ?? 0) * k });

export function createFit(stage: IsoStage, spec: Spec, scene: Scene, view: View, state: SessionState) {
  const ids = map(spec.harbours, "id");
  /** Every look of the boards: each task, the write page with all of V, the voyage with every order settled. */
  const looks: SessionState[] = [
    ...(spec.chart ? [{ ...state, phase: "chart" as const }] : []),
    ...(spec.write ? [{ ...state, phase: "write" as const, vDraft: ids }] : []),
    { ...state, phase: "voyage" },
    { ...state, phase: "voyage", voyage: { ...state.voyage, done: range(spec.orders.length) } },
  ];
  /** Largest ledger and order board (any sheet) of a board mode, at text scale 1 (they grow in proportion with the text). */
  const sizesOf = memoize(
    (mode: BoardMode): [Size, Size] => {
      Object.assign(scene.mode, mode);
      const sizes = flatMap(looks, (look) =>
        times(view.sheetCount(look), (sheet) => {
          view.sync({ ...look, tab: { phase: look.phase, sheet } });
          return [scene.ledger.size(), scene.orders.size()];
        })
      );
      view.sync(state);
      return [largest(map(sizes, 0), 1 / current.ui), largest(map(sizes, 1), 1 / current.ui)];
    },
    (mode) => `${mode.tall}|${mode.perRow}|${mode.pageRows}`
  );
  const current = { ui: 1 };

  const boxAt = (ui: number, plan: Plan) => {
    current.ui = ui;
    Object.assign(scene.mode, plan.mode);
    scene.setUi(ui);
    const sea = scene.seaBox();
    const [ledger, orders] = map(sizesOf(plan.mode), (s) => largest([s], ui));
    const spots = spotsOf(sea, ledger, orders, 0.3 * ui, plan.how);
    return { spots, box: unionBox([sea, rectOf(spots[0], ledger), rectOf(spots[1], orders)]) };
  };

  type Try = ReturnType<typeof boxAt> & { ui: number; px: number; cam: ReturnType<typeof frameView> };

  /** Text scale that brings the smallest sign to the wanted size (the boards grow with it, hence a few rounds). */
  const solve = (w: number, h: number, plan: Plan): Try => {
    const want = targetPx(w, h);
    const floor = isTall(w, h) ? 0.6 : 1;
    const round = (ui: number, prev: Try | null, left: number): Try => {
      const at = boxAt(ui, plan);
      const cam = frameView(at.box, w, h);
      const now = { ...at, ui, cam, px: fontPx(ui, cam.ppu) };
      if (left === 0 || Math.abs(now.px - want) < 0.01 * want || (ui <= floor && now.px >= want)) return now;
      const lift = prev && Math.abs(Math.log(ui / prev.ui)) > 1e-4 ? Math.log(now.px / prev.px) / Math.log(ui / prev.ui) : 1;
      return round(clamp(ui * (want / now.px) ** (1 / clamp(lift, 0.15, 1)), floor, 4), now, left - 1);
    };
    return round(1, null, 6);
  };

  const apply = (w: number, h: number) => {
    const want = targetPx(w, h);
    const tries = map(plansOf(w, h), (plan) => ({ plan, best: solve(w, h, plan) }));
    // Among plans that reach the text size the largest sea wins (paging the ledger costs a little); else the largest text.
    const score = ({ plan, best }: (typeof tries)[number]) =>
      best.px >= 0.985 * want ? 1e6 + best.cam.ppu * (plan.mode.pageRows === Infinity ? 1 : plan.mode.pageRows === 3 ? 0.85 : 0.75) : best.px;
    const pick = maxBy(tries, score) ?? tries[0];
    Object.assign(scene.mode, pick.plan.mode);
    const done = boxAt(pick.best.ui, pick.plan);
    view.sync(state);
    scene.ledger.place(done.spots[0].sx, done.spots[0].sy);
    scene.orders.place(done.spots[1].sx, done.spots[1].sy);
    stage.setView(pick.best.cam.center, pick.best.cam.half);
    return { ...pick, box: done.box };
  };

  const seen = { w: 0, h: 0 };
  /** Lays everything out again when the canvas size changed (call every frame). */
  const fit = () => {
    const w = stage.canvas.clientWidth;
    const h = stage.canvas.clientHeight;
    if (w < 1 || h < 1 || (Math.abs(w - seen.w) < 0.5 && Math.abs(h - seen.h) < 0.5)) return null;
    Object.assign(seen, { w, h });
    return apply(w, h);
  };

  return { fit, apply };
}
