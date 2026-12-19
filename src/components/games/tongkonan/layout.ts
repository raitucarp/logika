import { filter, flatMap, map, max, uniq } from "lodash-es";
import { P, match } from "ts-pattern";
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

const widest = (texts: string[], size: number) => max(map(uniq(texts), (text) => measure(text, size))) ?? 0;

/**
 * Claims the floor shows in the level: laid claims (with their descents when
 * `descents`) and paired claims with their halvings. Panels only wait beside
 * the floor before they are laid, so their room needs no descents.
 */
function floorClaims(spec: Spec, hasDescents: boolean): Claim[] {
  const down = (claim: Claim, left: number): Claim[] => (!hasDescents || atBottom(claim) || left <= 0 ? [claim] : [claim, ...down(nextClaim(claim), left - 1)]);
  const halves = (claim: Claim, left: number): Claim[] => (claim.m % 2 || claim.n % 2 || left <= 0 ? [claim] : [claim, ...halves(halve(claim), left - 1)]);
  return flatMap(spec.steps, (step) =>
    match(step)
      .with({ kind: "lay" }, ({ claim }) => down(parseClaim(claim), 30))
      .with({ kind: "parity" }, ({ claims }) => flatMap(claims, (claim) => halves(parseClaim(claim), 10)))
      .otherwise(() => [])
  );
}

function dimsOf(spec: Spec, labels: Labels): Dims {
  const claims = floorClaims(spec, true);
  const sets = allPlaqueSets(labels, spec);
  const widths = (zone: "floor" | "ruler") => map(filter(sets, ({ step }) => zoneOf(spec, step) === zone), (set) => map(set.items, ({ text }) => measure(text, SIZE.plaque)));
  const windows = flatMap(spec.steps, (step) =>
    match(step)
      .with({ kind: "least" }, idealWindows)
      .with({ kind: P.union("sort", "fill") }, ({ lo, hi, marks }) => [{ lo, hi, marks }])
      .otherwise(() => [])
  );
  const markWidth = (id: string) => measure(shownFrac(id), SIZE.mark);
  return {
    sign: widest([...map(claims, (claim) => claimSign(labels, claim)), ...map(claims, (claim) => countSign(labels, claim))], SIZE.sign),
    panel: FLOOR * (max(map(floorClaims(spec, false), ({ n, m }) => n / m)) ?? 0.7),
    plaques: { floor: widths("floor"), ruler: widths("ruler") },
    ruler: (k: number) => rulerNeed(windows, markWidth, k),
    gold: measure(labels.root2, SIZE.mark),
  };
}

/** Grows the text scale until the smallest text is `px` CSS px tall on this canvas. */
function settle(make: (k: number) => Plan, width: number, height: number, px: number) {
  const step = (k: number, left: number): Plan => {
    const plan = make(k);
    const ppu = viewFor(plan.box, width, height).ppu;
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
    const isCurrentlyTall = isTall(w, h);
    const px = isCurrentlyTall && w < 500 ? 12 : 14;
    const plan = settle((k) => (state.zone === "floor" ? floorPlan(dims, k, isCurrentlyTall) : rulerPlan(dims, k, isCurrentlyTall)), w, h, px);
    place(plan);
    applyView(stage, viewFor(plan.box, w, h), w, h);
    return true;
  };
  return { fit };
}
