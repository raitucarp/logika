import { filter, find, flatMap, map, max, maxBy, minBy, range, uniq } from "lodash-es";
import type { IsoStage } from "../engine";
import { applyView, isTall, viewFor } from "./frame";
import { KEYS, keyText } from "./keypad";
import { makePlan, MIN_SIZE, SIZE, type Dims, type Plan } from "./plan";
import { halves, oddOf, thirds, toSeat } from "./rules";
import { measure } from "./sprites";
import { boardText, callCount, callRule, fill, type BoardView } from "./text";
import type { Call, Labels, Spec } from "./types";

/**
 * Picks the arrangement for the canvas: wide canvases show ten seats with
 * the board beside the bank, tall ones the board and keypad below the jalur
 * and as many seats (eight down to three) as keep the pieces near their own
 * size. The text scale grows until the smallest in-world text reaches 14 CSS
 * px (12 on phones). Call `fit()` every frame; it only acts on a new size.
 */

const widest = (texts: string[], size: number) => max(map(uniq(texts), (text) => measure(text, size))) ?? 0;

/** The longest halving work a call can show on the board. */
function fullWork(spec: Spec, call: Call) {
  const x = call.at ?? 0;
  const s = toSeat(callCount(call), x);
  const chain = [...(callCount(call) === "kode" ? [x] : []), ...halves(s)];
  return callRule(spec, call) === "duatiga" ? [...chain, ...thirds(oddOf(s)).slice(1)] : chain;
}

/** Every board the level may show, at its own sizes. */
function deskWidth(spec: Spec, labels: Labels) {
  const { board, race } = spec;
  const base: BoardView = { phase: "naik", item: 0, call: 0, typed: "", work: [], time: 999, isTall: false };
  const views: BoardView[] = [
    ...flatMap(range(board?.rowers.length ?? 0), (item) => [{ ...base, item }, { ...base, item, typed: "99999" }]),
    ...flatMap(race?.calls ?? [], (otherCall, call) => [
      { ...base, phase: "pacu" as const, call },
      { ...base, phase: "pacu" as const, call, isTall: true },
      { ...base, phase: "pacu" as const, call, typed: otherCall.at === undefined ? "99999" : "0,000" },
      { ...base, phase: "pacu" as const, call, work: fullWork(spec, otherCall) },
    ]),
    { ...base, phase: "selesai" },
  ];
  const all = flatMap(views, (boardView) => {
    const t = boardText(labels, spec, boardView);
    return [measure(t.title, SIZE.title), measure(t.big, SIZE.big), measure(t.sub, SIZE.sub)];
  });
  return max(all) ?? 0;
}

function dimsOf(spec: Spec, labels: Labels): Dims {
  const { pairText, corner, pagePrev, pageNext, keyEmpty } = labels;
  const { table } = spec;
  const small = map(KEYS.filter(({ id }) => id !== "empty"), ({ id }) => keyText(labels, id));
  return {
    item: measure(fill(pairText, { n: "0", m: "00" }), SIZE.item),
    num: measure("000", SIZE.num),
    cell: measure("000", SIZE.cell),
    head: measure("0", SIZE.head),
    corner: measure(corner, SIZE.head),
    desk: deskWidth(spec, labels),
    arrow: widest([pagePrev, pageNext], SIZE.arrow),
    key: widest(small, SIZE.key),
    wideKey: measure(keyEmpty, SIZE.key),
    rows: table.rows,
    cols: table.cols,
  };
}

/** Grows the text scale until the smallest text is `px` CSS px tall on this canvas. */
function settle(dims: Dims, choice: { readonly isTall: boolean; readonly w: number }, width: number, height: number, px: number) {
  const step = (k: number, left: number): { plan: Plan; text: number } => {
    const plan = makePlan(dims, { ...choice, k });
    const ppu = viewFor(plan.box, width, height).ppu;
    const need = (px * 1.5) / (MIN_SIZE * ppu);
    return left <= 0 || need <= k ? { plan, text: (MIN_SIZE * k * ppu) / 1.5 } : step(Math.max(k, need * 1.04), left - 1);
  };
  return step(1, 8);
}

export function createLayout(stage: IsoStage, spec: Spec, labels: Labels, place: (plan: Plan) => void) {
  const seen = { w: 0, h: 0 };
  const dims = dimsOf(spec, labels);
  const fit = () => {
    const { clientWidth: w, clientHeight: h } = stage.canvas;
    if (w <= 0 || h <= 0 || (Math.abs(w - seen.w) < 1 && Math.abs(h - seen.h) < 1)) return;
    Object.assign(seen, { w, h });
    const isCurrentlyTall = isTall(w, h);
    const px = isCurrentlyTall && w < 500 ? 12 : 14;
    // The widest window whose text is large enough without blowing the text scale up (the boats would look tiny).
    const tries = map(isCurrentlyTall ? [8, 6, 5, 4, 3] : [10], (win) => settle(dims, { isTall: isCurrentlyTall, w: win }, w, h, px));
    const ok = filter(tries, ({ text }) => text >= px - 0.05);
    const plan = (find(ok, ({ plan }) => plan.k <= 1.35) ?? minBy(ok, ({ plan }) => plan.k) ?? maxBy(tries, "text") ?? tries[0]).plan;
    place(plan);
    applyView(stage, viewFor(plan.box, w, h), w, h);
  };
  return { fit };
}
