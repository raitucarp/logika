import { compact, find, flatMap, map, max, maxBy, range, uniq } from "lodash-es";
import type { IsoStage } from "../engine";
import { applyView, isTall, viewFor } from "./frame";
import { makePlan, MIN_SIZE, SIZE, type Dims, type Plan } from "./plan";
import { answerSteps, itemAt } from "./rules";
import { measure } from "./sprites";
import { deskText, fill, itemText } from "./text";
import type { Labels, Spec } from "./types";

/**
 * Picks the arrangement for the canvas: wide canvases show ten drawers with
 * the board beside the tray, tall ones five (or four) drawers with the board
 * below.
 * The text scale grows until the smallest in-world text reaches 14 CSS px
 * (12 on phones). Call `fit()` every frame; it only acts when the canvas
 * size changes.
 */

const widest = (texts: string[], size: number) => max(map(uniq(texts), (t) => measure(t, size))) ?? 0;

/** Every item text that may stand on a drawer front in this level. */
function itemTexts(spec: Spec, labels: Labels, cells: string[]) {
  const ids = flatMap(spec.steps, (s) =>
    compact([
      ...(s.kind === "tata" ? s.items : []),
      s.kind === "pesan" ? s.ask : undefined,
      s.kind === "pesan" && s.code !== undefined ? itemAt(spec.scheme, s.code) : undefined,
    ])
  );
  const wide = spec.rack === "zigzag" ? [fill(labels.pairText, { n: "00", m: "00" })] : [];
  return [...map([...ids, ...cells], (id) => itemText(labels, id)), ...wide];
}

/** Every line the order board may show, at its own size. */
function deskWidth(spec: Spec, labels: Labels) {
  const all = flatMap(spec.steps, (step) =>
    flatMap(range(step.kind === "tata" ? step.items.length : 1), (item) =>
      flatMap([0, 1], (chain) => {
        const code = step.kind === "pesan" ? step.code : undefined;
        if (chain === 1 && (code === undefined || answerSteps(spec.scheme, code, []).length < 2)) return [];
        const t = deskText(labels, spec, step, { item, chain, sent: 99 });
        return [measure(t.title, SIZE.title), measure(t.big, SIZE.big), measure(t.sub, SIZE.sub)];
      })
    )
  );
  return max(all) ?? 0;
}

function dimsOf(spec: Spec, labels: Labels, rows: string[][]): Dims {
  const cells = flatMap(rows);
  const binary = spec.tray?.kind === "biner";
  return {
    item: widest(itemTexts(spec, labels, cells), SIZE.item),
    num: measure("000", SIZE.num),
    cell: Math.max(measure("000", SIZE.cell), binary ? widest(map(cells, (id) => itemText(labels, id)), SIZE.cell) : 0),
    head: widest(map(range(rows.length), String), SIZE.head),
    corner: spec.tray ? measure(labels.corner[spec.tray.kind], SIZE.head) : 0,
    desk: deskWidth(spec, labels),
    arrow: widest([labels.pagePrev, labels.pageNext], SIZE.arrow),
    button: measure(labels.amanSign, SIZE.button),
    rows: map(rows, "length"),
    colHeads: !!spec.tray && !binary,
  };
}

/** Grows the text scale until the smallest text is `px` CSS px tall on this canvas. */
function settle(dims: Dims, choice: { tall: boolean; w: number }, w: number, h: number, px: number) {
  const step = (k: number, left: number): { plan: Plan; text: number } => {
    const plan = makePlan(dims, { ...choice, k });
    const ppu = viewFor(plan.box, w, h).ppu;
    const need = (px * 1.5) / (MIN_SIZE * ppu);
    return left <= 0 || need <= k ? { plan, text: (MIN_SIZE * k * ppu) / 1.5 } : step(Math.max(k, need * 1.04), left - 1);
  };
  return step(1, 8);
}

export function createLayout(stage: IsoStage, spec: Spec, labels: Labels, rows: string[][], place: (plan: Plan) => void) {
  const seen = { w: 0, h: 0 };
  const dims = dimsOf(spec, labels, rows);
  const fit = () => {
    const { clientWidth: w, clientHeight: h } = stage.canvas;
    if (w <= 0 || h <= 0 || (Math.abs(w - seen.w) < 1 && Math.abs(h - seen.h) < 1)) return;
    Object.assign(seen, { w, h });
    const tall = isTall(w, h);
    const px = tall && w < 500 ? 12 : 14;
    // Tall canvases show five drawers, or four when five would make the text too small.
    const tries = map(tall ? [5, 4] : [10], (win) => settle(dims, { tall, w: win }, w, h, px));
    const plan = (find(tries, (t) => t.text >= px - 0.05) ?? maxBy(tries, "text") ?? tries[0]).plan;
    place(plan);
    applyView(stage, viewFor(plan.box, w, h), w, h);
  };
  return { fit };
}
