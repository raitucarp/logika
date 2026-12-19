import { clamp, flatMap, map, maxBy, memoize, min, range, times } from "lodash-es";
import { match } from "ts-pattern";
import type { IsoStage } from "../engine";
import { largest, plansOf, rectOf, spotsOf, type Plan, type Size } from "./arrangement";
import { frameView, isTall } from "./frame";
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

const SMALLEST = min(Object.values(TEXT)) ?? 0.26;

/** Font size (CSS px) wanted for the smallest sign on a canvas. */
export const targetPx = (width: number, height: number) => (isTall(width, height) ? Math.max(12.3, 8 + width / 110) : clamp(width / 75, 11, 18));

/** A glyph is 2/3 of a sign's height. */
const fontPx = (ui: number, ppu: number) => (SMALLEST * ui * ppu * 2) / 3;

export function createFit(stage: IsoStage, spec: Spec, scene: Scene, view: View, state: SessionState) {
  const { sheetCount, sync } = view;
  const { setUi, seaBox } = scene;
  const { harbours, chart, write } = spec;
  const { setView, canvas } = stage;
  const ids = map(harbours, "id");
  /** Every look of the boards: each task, the write page with all of V, the voyage with every order settled. */
  const looks: SessionState[] = [
    ...(chart ? [{ ...state, phase: "chart" as const }] : []),
    ...(write ? [{ ...state, phase: "write" as const, vDraft: ids }] : []),
    { ...state, phase: "voyage" },
    { ...state, phase: "voyage", voyage: { ...state.voyage, done: range(spec.orders.length) } },
  ];
  /** Largest ledger and order board (any sheet) of a board mode, at text scale 1 (they grow in proportion with the text). */
  const sizesOf = memoize(
    (mode: BoardMode): [Size, Size] => {
      Object.assign(scene.mode, mode);
      const sizes = flatMap(looks, (look) =>
        times(sheetCount(look), (sheet) => {
          sync({ ...look, tab: { phase: look.phase, sheet } });
          return [scene.ledger.size(), scene.orders.size()];
        })
      );
      sync(state);
      return [largest(map(sizes, 0), 1 / current.ui), largest(map(sizes, 1), 1 / current.ui)];
    },
    ({ isTall, perRow, pageRows }) => `${isTall}|${perRow}|${pageRows}`
  );
  const current = { ui: 1 };

  const boxAt = (ui: number, { mode, how }: Plan) => {
    current.ui = ui;
    Object.assign(scene.mode, mode);
    setUi(ui);
    const sea = seaBox();
    const [ledger, orders] = map(sizesOf(mode), (size) => largest([size], ui));
    const spots = spotsOf(sea, ledger, orders, 0.3 * ui, how);
    return { spots, box: unionBox([sea, rectOf(spots[0], ledger), rectOf(spots[1], orders)]) };
  };

  type Try = ReturnType<typeof boxAt> & { readonly ui: number; readonly px: number; readonly cam: ReturnType<typeof frameView> };

  /** Text scale that brings the smallest sign to the wanted size (the boards grow with it, hence a few rounds). */
  const solve = (width: number, height: number, plan: Plan): Try => {
    const want = targetPx(width, height);
    const floor = isTall(width, height) ? 0.6 : 1;
    const round = (ui: number, previous: Try | null, left: number): Try => {
      const at = boxAt(ui, plan);
      const camera = frameView(at.box, width, height);
      const now = { ...at, ui, cam: camera, px: fontPx(ui, camera.ppu) };
      if (left === 0 || Math.abs(now.px - want) < 0.01 * want || (ui <= floor && now.px >= want)) return now;
      const lift = previous && Math.abs(Math.log(ui / previous.ui)) > 1e-4 ? Math.log(now.px / previous.px) / Math.log(ui / previous.ui) : 1;
      return round(clamp(ui * (want / now.px) ** (1 / clamp(lift, 0.15, 1)), floor, 4), now, left - 1);
    };
    return round(1, null, 6);
  };

  const apply = (width: number, height: number) => {
    const want = targetPx(width, height);
    const tries = map(plansOf(width, height), (plan) => ({ plan, best: solve(width, height, plan) }));
    // Among plans that reach the text size the largest sea wins (paging the ledger costs a little); else the largest text.
    const score = ({ plan, best }: (typeof tries)[number]) =>
      best.px >= 0.985 * want ? 1e6 + best.cam.ppu * match(plan)
        .when(() => plan.mode.pageRows === Infinity, () => 1)
        .when(() => plan.mode.pageRows === 3, () => 0.85)
        .otherwise(() => 0.75) : best.px;
    const pick = maxBy(tries, score) ?? tries[0];
    Object.assign(scene.mode, pick.plan.mode);
    const done = boxAt(pick.best.ui, pick.plan);
    sync(state);
    scene.ledger.place(done.spots[0].sx, done.spots[0].sy);
    scene.orders.place(done.spots[1].sx, done.spots[1].sy);
    setView(pick.best.cam.center, pick.best.cam.half);
    return { ...pick, box: done.box };
  };

  const seen = { w: 0, h: 0 };
  /** Lays everything out again when the canvas size changed (call every frame). */
  const fit = () => {
    const width = canvas.clientWidth;
    const height = canvas.clientHeight;
    if (width < 1 || height < 1 || (Math.abs(width - seen.w) < 0.5 && Math.abs(height - seen.h) < 0.5)) return null;
    Object.assign(seen, { w: width, h: height });
    return apply(width, height);
  };

  return { fit, apply };
}
