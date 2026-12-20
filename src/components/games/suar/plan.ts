import { chunk, filter, flatMap, map, max, maxBy, some, sum } from "lodash-es";
import { pixelsPerUnit } from "./frame";
import { APPROACH, PANEL, REFERENCE, screenOf, TAG_Y, TEXT, TEXT_MIN, zFor, type Shape } from "./layout";
import { boatTag, closeButton, dialOf, ruleMode, type PanelButton } from "./text";
import type { Labels, Specification, BoatSpecification } from "./types";
import type { Desk, Measure, Plan } from "./plan-types";

/** Heights of the desk's parts (desk units, measured up from the board's foot). */
export const deskRows = ({ notes, buttonRows, grid, replies }: Desk) => {
  const foot = PANEL.pad * 0.6;
  const bottom = foot + Math.max(notes ? notes * PANEL.row + PANEL.button : 0, buttonRows * PANEL.button);
  const headRows = grid?.isStagger ? 1.7 : 1;
  const headHeight = grid ? PANEL.row * headRows : 0;
  const gridTop = grid ? bottom + PANEL.row * (replies + 1) + headHeight : bottom;
  return { foot, bottom, headHeight, gridTop, statusY: bottom + PANEL.row / 2 };
};

/** Every set of buttons the desk can show tonight. */
const buttonSets = (specification: Specification, labels: Labels): PanelButton[][] => [
  [closeButton(labels)],
  dialOf(specification, labels, false),
  ...(some(specification.boats, "reverse") ? [dialOf(specification, labels, true)] : []),
];

export function arrangePlan(
  specification: Specification,
  labels: Labels,
  measure: Measure,
  shape: Shape,
  ui: number,
  buttonRows: number,
  isStagger: boolean
): Plan {
  const { lanes, signals, replies, rule, title, notes } = specification;
  const widest = (texts: string[], size: number) => {
    const measureText = (text: string) => measure(text, size);
    return max(map(texts, measureText)) ?? 0;
  };
  const rowWidth = (buttons: PanelButton[]) => {
    const measureButton = ({ text }: PanelButton) => measure(text, TEXT.button);
    return sum(map(buttons, measureButton)) + PANEL.gap * (buttons.length - 1);
  };
  const isTall = shape !== "wide";
  const approach = isTall ? APPROACH.tall : APPROACH.wide;
  const writeBoatTag = (boat: BoatSpecification) => boatTag(specification, labels, boat);
  const tagWidth = widest(map(specification.boats, writeBoatTag), TEXT.item) * ui;
  const deltaXLane = Math.max(1.3, tagWidth + 0.3);
  const half = ((lanes - 1) / 2) * deltaXLane + Math.max(tagWidth / 2, 0.7);

  const signatureWidth = widest(signals, TEXT.item) + 0.1;
  const grid = ruleMode(specification)
    ? null
    : (() => {
        const headWidth = widest(replies, TEXT.item) + 0.14;
        const columnWidth = Math.max(PANEL.cell + 0.16, isStagger ? signatureWidth / 2 + 0.06 : signatureWidth);
        return { headWidth, columnWidth, width: headWidth + signals.length * columnWidth, isStagger };
      })();
  const measureSetRows = (set: PanelButton[]) => map(chunk(set, Math.ceil(set.length / buttonRows)), rowWidth);
  const buttonWidth = max(flatMap(buttonSets(specification, labels), measureSetRows)) ?? 0;
  const lines = rule?.length ?? 0;
  const width =
    Math.max(
      widest([title], TEXT.title) + 0.3,
      widest([...(rule ?? []), ...(notes ?? [])], TEXT.line),
      grid?.width ?? 0,
      buttonWidth
    ) + 0.5;
  const desk: Desk = { width, height: 0, lines, notes: notes?.length ?? 0, grid, replies: replies.length, buttonRows };
  desk.height = deskRows(desk).gridTop + lines * PANEL.row + PANEL.pad;

  const top = screenOf(0, TAG_Y, 0).screenY + (TEXT.item * ui) / 2;
  const bottom = screenOf(0, -0.1, approach + 0.55).screenY;
  const reach = (desk.height + 0.4) * ui;
  const deskAt = isTall
    ? { x: 0, y: 0, z: zFor(reach, bottom - 0.3) }
    : { x: half + 0.6 + (width * ui) / 2, y: 0, z: zFor(reach / 2, (top + bottom) / 2) };
  const box = {
    screenX0: Math.min(-half, deskAt.x - (width * ui) / 2),
    screenX1: Math.max(half, deskAt.x + (width * ui) / 2),
    screenY0: Math.min(bottom, screenOf(0, 0, deskAt.z).screenY),
    screenY1: Math.max(top, screenOf(0, reach, deskAt.z).screenY),
  };
  const ref = REFERENCE[shape];
  const pixels = (2 / 3) * TEXT_MIN * ui * pixelsPerUnit(box, ref.width, ref.height);
  return { shape, ui, approach, laneSpacing: deltaXLane, half, desk, deskAt, box, letterPixels: pixels };
}

const SCALES = [0.7, 0.8, 0.9, 1, 1.1, 1.2, 1.35, 1.5, 1.65, 1.8, 2, 2.2, 2.4];
const known = new WeakMap<Specification, Partial<Record<Shape, Plan>>>();

/** The level's arrangement for a canvas shape (planned once per level and shape). */
export function bestPlan(specification: Specification, labels: Labels, shape: Shape, measure: Measure): Plan {
  const mine = known.get(specification) ?? {};
  const cached = mine[shape];
  if (cached) return cached;
  const arrangeAtScale = (scale: number) => {
    const arrangeWithRows = (rows: number) => {
      const arrangeWithStone = (isStone: boolean) =>
        arrangePlan(specification, labels, measure, shape, scale, rows, isStone);
      return map([false, true], arrangeWithStone);
    };
    return flatMap([1, 2], arrangeWithRows);
  };
  const tried = flatMap(SCALES, arrangeAtScale);
  const target = REFERENCE[shape].letterPixels;
  const isLetterPixelsAboveTarget = ({ letterPixels }: Plan) => letterPixels >= target;
  const plenty = filter(tried, isLetterPixelsAboveTarget);
  // Enough letters: keep the biggest pieces (the least text scale), straight rows first, then the larger letters.
  const penalty = ({ desk }: Plan) => (desk.buttonRows - 1) * 0.05 + (desk.grid?.isStagger ? 0.05 : 0);
  const scorePlan = (plan: Plan) => -plan.ui - penalty(plan) + plan.letterPixels * 0.001;
  const plan = plenty.length ? (maxBy(plenty, scorePlan) ?? plenty[0]) : (maxBy(tried, "letterPixels") ?? tried[0]);
  known.set(specification, { ...mine, [shape]: plan });
  return plan;
}
