import { filter, flatMap, map, max, uniq } from "lodash-es";
import { P, match } from "ts-pattern";
import type { IsometricStage } from "../engine";
import { shownFraction } from "./fraction";
import { applyView, isTall, viewFor } from "./frame";
import { floorPlan, rulerPlan, type Plan } from "./plan";
import { FLOOR, MIN_SIZE, SIZE, type Dimensions } from "./plan-sizes";
import { rulerNeed } from "./spacing";
import { atBottom, halve, nextClaim, parseClaim, type Claim } from "./rules";
import { idealWindows } from "./rounds";
import { measure } from "./sprites";
import { zoneOf, type SessionState } from "./state";
import { allPlaqueSets, claimSign, countSign } from "./text";
import type { Labels, Specification, Step, LayStep, ParityStep, SortStep, FillStep } from "./types";
import type { PlaqueItem } from "./plaques";

interface IsSetInZoneInput {
  step: number;
}

interface CreateWidthInput {
  items: PlaqueItem[];
}

/**
 * Picks the arrangement for the canvas and the zone of the current step:
 * the text scale grows until the smallest in-world text is at least 14 CSS
 * px (12 on phones). Call `fit()` every frame; it only acts when the canvas
 * size or the zone changes.
 */

const widest = (texts: string[], size: number) => {
  const measureText = (text: string) => measure(text, size);
  return max(map(uniq(texts), measureText)) ?? 0;
};

const otherwiseNoClaims = () => [];

/**
 * Claims the floor shows in the level: laid claims (with their descents when
 * `descents`) and paired claims with their halvings. Panels only wait beside
 * the floor before they are laid, so their room needs no descents.
 */
function floorClaims(specification: Specification, hasDescents: boolean): Claim[] {
  const down = (claim: Claim, left: number): Claim[] =>
    !hasDescents || atBottom(claim) || left <= 0 ? [claim] : [claim, ...down(nextClaim(claim), left - 1)];
  const halves = (claim: Claim, left: number): Claim[] =>
    claim.floorSide % 2 || claim.panelSide % 2 || left <= 0 ? [claim] : [claim, ...halves(halve(claim), left - 1)];
  const createFloorClaim = (step: Step) => {
    const whenLay = ({ claim }: LayStep) => down(parseClaim(claim), 30);
    const whenParity = ({ claims }: ParityStep) => {
      const halveClaim = (claim: string) => halves(parseClaim(claim), 10);
      return flatMap(claims, halveClaim);
    };
    return match(step).with({ kind: "lay" }, whenLay).with({ kind: "parity" }, whenParity).otherwise(otherwiseNoClaims);
  };
  return flatMap(specification.steps, createFloorClaim);
}

const measureItem = ({ text }: PlaqueItem) => measure(text, SIZE.plaque);
const createWidth = (set: CreateWidthInput) => map(set.items, measureItem);
const whenSortOrFill = ({ low, high, marks }: SortStep | FillStep) => [{ low, high, marks }];
const createWindow = (step: Step) =>
  match(step)
    .with({ kind: "least" }, idealWindows)
    .with({ kind: P.union("sort", "fill") }, whenSortOrFill)
    .otherwise(otherwiseNoClaims);

type Zone = "floor" | "ruler";

function dimensionsOf(specification: Specification, labels: Labels): Dimensions {
  const claims = floorClaims(specification, true);
  const sets = allPlaqueSets(labels, specification);
  const widths = (zone: Zone) => {
    const isSetInZone = ({ step }: IsSetInZoneInput) => zoneOf(specification, step) === zone;
    return map(filter(sets, isSetInZone), createWidth);
  };
  const windows = flatMap(specification.steps, createWindow);
  const markWidth = (id: string) => measure(shownFraction(id), SIZE.mark);
  const writeClaimSign = (claim: Claim) => claimSign(labels, claim);
  const countSignClaim = (claim: Claim) => countSign(labels, claim);
  const measurePanelRatio = ({ panelSide, floorSide }: Claim) => panelSide / floorSide;
  return {
    sign: widest([...map(claims, writeClaimSign), ...map(claims, countSignClaim)], SIZE.sign),
    panel: FLOOR * (max(map(floorClaims(specification, false), measurePanelRatio)) ?? 0.7),
    plaques: { floor: widths("floor"), ruler: widths("ruler") },
    ruler: (textScale: number) => rulerNeed(windows, markWidth, textScale),
    gold: measure(labels.root2, SIZE.mark),
  };
}

type MakeFunction = (textScale: number) => Plan;

/** Grows the text scale until the smallest text is `px` CSS px tall on this canvas. */
function settle(make: MakeFunction, width: number, height: number, pixels: number) {
  const step = (textScale: number, left: number): Plan => {
    const plan = make(textScale);
    const ppu = viewFor(plan.box, width, height).ppu;
    const need = (pixels * 1.5) / (MIN_SIZE * ppu);
    return left <= 0 || need <= textScale ? plan : step(Math.max(textScale, need * 1.04), left - 1);
  };
  return step(1, 8);
}

type PlaceFunction = (plan: Plan) => void;

export function createLayout(
  stage: IsometricStage,
  specification: Specification,
  labels: Labels,
  state: SessionState,
  place: PlaceFunction
) {
  const seen = { width: 0, height: 0, zone: "" };
  const dimensions = dimensionsOf(specification, labels);
  const fit = () => {
    const { clientWidth: width, clientHeight: height } = stage.canvas;
    if (
      width <= 0 ||
      height <= 0 ||
      (Math.abs(width - seen.width) < 1 && Math.abs(height - seen.height) < 1 && seen.zone === state.zone)
    )
      return false;
    Object.assign(seen, { width, height, zone: state.zone });
    const isCurrentlyTall = isTall(width, height);
    const pixels = isCurrentlyTall && width < 500 ? 12 : 14;
    const createZonePlan = (current: number) =>
      state.zone === "floor"
        ? floorPlan(dimensions, current, isCurrentlyTall)
        : rulerPlan(dimensions, current, isCurrentlyTall);
    const plan = settle(createZonePlan, width, height, pixels);
    place(plan);
    applyView(stage, viewFor(plan.box, width, height), width, height);
    return true;
  };
  return { fit };
}
