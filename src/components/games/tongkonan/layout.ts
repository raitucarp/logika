import { filter, flatMap, map, max, uniq } from "lodash-es";
import type { IsoStage } from "../engine";
import { shownFrac } from "./frac";
import { applyView, isTall, viewFor } from "./frame";
import { floorPlan, FLOOR, MIN_SIZE, rulerPlan, SIZE, type Dims, type Plan } from "./plan";
import { rulerNeed } from "./spacing";
import { atBottom, halve, nextClaim, parseClaim, type Claim } from "./rules";
import { idealWindows } from "./rounds";
import { measure } from "./sprites";
import { zoneOf, type SessionState } from "./state";
import { allPlaqueSets, claimSign, countSign } from "./text";
import type { Labels, Spec } from "./types";

/**
 * Picks the arrangement for the canvas and the zone of the current step:
 * the text scale grows until the smallest in-world text is at least 14 CSS
 * px (12 on phones). Call `fit()` every frame; it only acts when the canvas
 * size or the zone changes.
 */

const widest = (texts: string[], size: number) => max(map(uniq(texts), (t) => measure(t, size))) ?? 0;

/**
 * Claims the floor shows in the level: laid claims (with their descents when
 * `descents`) and paired claims with their halvings. Panels only wait beside
 * the floor before they are laid, so their room needs no descents.
 */
function floorClaims(spec: Spec, descents: boolean): Claim[] {
  const down = (c: Claim, left: number): Claim[] => (!descents || atBottom(c) || left <= 0 ? [c] : [c, ...down(nextClaim(c), left - 1)]);
  const halves = (c: Claim, left: number): Claim[] => (c.m % 2 || c.n % 2 || left <= 0 ? [c] : [c, ...halves(halve(c), left - 1)]);
  return flatMap(spec.steps, (s) => (s.kind === "lay" ? down(parseClaim(s.claim), 30) : s.kind === "parity" ? flatMap(s.claims, (c) => halves(parseClaim(c), 10)) : []));
}

function dimsOf(spec: Spec, labels: Labels): Dims {
  const claims = floorClaims(spec, true);
  const sets = allPlaqueSets(labels, spec);
  const widths = (zone: "floor" | "ruler") => map(filter(sets, (s) => zoneOf(spec, s.step) === zone), (s) => map(s.items, (it) => measure(it.text, SIZE.plaque)));
  const windows = flatMap(spec.steps, (s) => (s.kind === "least" ? idealWindows(s) : s.kind === "sort" || s.kind === "fill" ? [{ lo: s.lo, hi: s.hi, marks: s.marks }] : []));
  const markWidth = (id: string) => measure(shownFrac(id), SIZE.mark);
  return {
    sign: widest([...map(claims, (c) => claimSign(labels, c)), ...map(claims, (c) => countSign(labels, c))], SIZE.sign),
    panel: FLOOR * (max(map(floorClaims(spec, false), (c) => c.n / c.m)) ?? 0.7),
    plaques: { floor: widths("floor"), ruler: widths("ruler") },
    ruler: (k: number) => rulerNeed(windows, markWidth, k),
    gold: measure(labels.root2, SIZE.mark),
  };
}

/** Grows the text scale until the smallest text is `px` CSS px tall on this canvas. */
function settle(make: (k: number) => Plan, w: number, h: number, px: number) {
  const step = (k: number, left: number): Plan => {
    const plan = make(k);
    const ppu = viewFor(plan.box, w, h).ppu;
    const need = (px * 1.5) / (MIN_SIZE * ppu);
    return left <= 0 || need <= k ? plan : step(Math.max(k, need * 1.04), left - 1);
  };
  return step(1, 8);
}

export function createLayout(stage: IsoStage, spec: Spec, labels: Labels, state: SessionState, place: (plan: Plan) => void) {
  const seen = { w: 0, h: 0, zone: "" };
  const dims = dimsOf(spec, labels);
  const fit = () => {
    const { clientWidth: w, clientHeight: h } = stage.canvas;
    if (w <= 0 || h <= 0 || (Math.abs(w - seen.w) < 1 && Math.abs(h - seen.h) < 1 && seen.zone === state.zone)) return false;
    Object.assign(seen, { w, h, zone: state.zone });
    const tall = isTall(w, h);
    const px = tall && w < 500 ? 12 : 14;
    const plan = settle((k) => (state.zone === "floor" ? floorPlan(dims, k, tall) : rulerPlan(dims, k, tall)), w, h, px);
    place(plan);
    applyView(stage, viewFor(plan.box, w, h), w, h);
    return true;
  };
  return { fit };
}
