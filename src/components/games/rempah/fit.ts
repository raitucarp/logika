import { clamp, constant, flatMap, map, maxBy, memoize, min, range, times } from "lodash-es";
import { match } from "ts-pattern";
import type { IsometricStage } from "../engine";
import { largest, plansOf, rectangleOf, spotsOf, type Plan, type Size } from "./arrangement";
import { frameView, isTall } from "./frame";
import { TEXT } from "./layout";
import { unionBox } from "./sign-boxes";
import type { Scene } from "./scene";
import type { BoardMode } from "./board-mode";
import type { SessionState } from "./state";
import type { View } from "./view";
import type { Specification } from "./types";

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
export const targetPixels = (width: number, height: number) =>
  isTall(width, height) ? Math.max(12.3, 8 + width / 110) : clamp(width / 75, 11, 18);

/** A glyph is 2/3 of a sign's height. */
const fontPixels = (ui: number, ppu: number) => (SMALLEST * ui * ppu * 2) / 3;

export function createFit(
  stage: IsometricStage,
  specification: Specification,
  scene: Scene,
  view: View,
  state: SessionState
) {
  const { sheetCount, synchronize } = view;
  const { setUi, seaBox } = scene;
  const { harbours, chart, write } = specification;
  const { setView, canvas } = stage;
  const ids = map(harbours, "id");
  /** Every look of the boards: each task, the write page with all of V, the voyage with every order settled. */
  const looks: SessionState[] = [
    ...(chart ? [{ ...state, phase: "chart" as const }] : []),
    ...(write ? [{ ...state, phase: "write" as const, vertexDraft: ids }] : []),
    { ...state, phase: "voyage" },
    { ...state, phase: "voyage", voyage: { ...state.voyage, done: range(specification.orders.length) } },
  ];
  const measureLargestBoards = (mode: BoardMode): [Size, Size] => {
    Object.assign(scene.mode, mode);
    const createSize = (look: SessionState) => {
      const measureSheet = (sheet: number) => {
        synchronize({ ...look, tab: { phase: look.phase, sheet } });
        return [scene.ledger.size(), scene.orders.size()];
      };
      return times(sheetCount(look), measureSheet);
    };
    const sizes = flatMap(looks, createSize);
    synchronize(state);
    return [largest(map(sizes, 0), 1 / current.ui), largest(map(sizes, 1), 1 / current.ui)];
  };
  const writeModeKey = ({ isTall, perRow, pageRows }: BoardMode) => `${isTall}|${perRow}|${pageRows}`;
  /** Largest ledger and order board (any sheet) of a board mode, at text scale 1 (they grow in proportion with the text). */
  const sizesOf = memoize(measureLargestBoards, writeModeKey);
  const current = { ui: 1 };

  const boxAt = (ui: number, { mode, how }: Plan) => {
    current.ui = ui;
    Object.assign(scene.mode, mode);
    setUi(ui);
    const sea = seaBox();
    const measureLargestSize = (size: Size) => largest([size], ui);
    const [ledger, orders] = map(sizesOf(mode), measureLargestSize);
    const spots = spotsOf(sea, ledger, orders, 0.3 * ui, how);
    return { spots, box: unionBox([sea, rectangleOf(spots[0], ledger), rectangleOf(spots[1], orders)]) };
  };

  type Try = ReturnType<typeof boxAt> & {
    readonly ui: number;
    readonly pixels: number;
    readonly camera: ReturnType<typeof frameView>;
  };

  /** Text scale that brings the smallest sign to the wanted size (the boards grow with it, hence a few rounds). */
  const solve = (width: number, height: number, plan: Plan): Try => {
    const want = targetPixels(width, height);
    const floor = isTall(width, height) ? 0.6 : 1;
    const round = (ui: number, previous: Try | null, left: number): Try => {
      const at = boxAt(ui, plan);
      const camera = frameView(at.box, width, height);
      const now = { ...at, ui, camera, pixels: fontPixels(ui, camera.ppu) };
      if (left === 0 || Math.abs(now.pixels - want) < 0.01 * want || (ui <= floor && now.pixels >= want)) return now;
      const lift =
        previous && Math.abs(Math.log(ui / previous.ui)) > 1e-4
          ? Math.log(now.pixels / previous.pixels) / Math.log(ui / previous.ui)
          : 1;
      return round(clamp(ui * (want / now.pixels) ** (1 / clamp(lift, 0.15, 1)), floor, 4), now, left - 1);
    };
    return round(1, null, 6);
  };

  const apply = (width: number, height: number) => {
    const want = targetPixels(width, height);
    const createTry = (plan: Plan) => ({ plan, best: solve(width, height, plan) });
    const tries = map(plansOf(width, height), createTry);
    // Among plans that reach the text size the largest sea wins (paging the ledger costs a little); else the largest text.
    const score = ({ plan, best }: (typeof tries)[number]) =>
      best.pixels >= 0.985 * want
        ? 1e6 +
          best.camera.ppu *
            match(plan)
              .when(constant(plan.mode.pageRows === Infinity), constant(1))
              .when(constant(plan.mode.pageRows === 3), constant(0.85))
              .otherwise(constant(0.75))
        : best.pixels;
    const pick = maxBy(tries, score) ?? tries[0];
    Object.assign(scene.mode, pick.plan.mode);
    const done = boxAt(pick.best.ui, pick.plan);
    synchronize(state);
    scene.ledger.place(done.spots[0].screenX, done.spots[0].screenY);
    scene.orders.place(done.spots[1].screenX, done.spots[1].screenY);
    setView(pick.best.camera.center, pick.best.camera.half);
    return { ...pick, box: done.box };
  };

  const seen = { width: 0, height: 0 };
  /** Lays everything out again when the canvas size changed (call every frame). */
  const fit = () => {
    const width = canvas.clientWidth;
    const height = canvas.clientHeight;
    if (width < 1 || height < 1 || (Math.abs(width - seen.width) < 0.5 && Math.abs(height - seen.height) < 0.5))
      return null;
    Object.assign(seen, { width, height });
    return apply(width, height);
  };

  return { fit, apply };
}
