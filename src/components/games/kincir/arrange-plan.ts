import { filter, flatMap, map, max, some, sum } from "lodash-es";
import { pixelsPerUnit } from "./frame";
import { MILL_TALL, MILL_WIDE, PANEL, REFERENCE, screenOf, TEXT, TEXT_MIN, zFor, type Shape } from "./layout";
import { panelOf, sackTexts } from "./text";
import type { BuildRound, Labels, Specification, Round } from "./types";
import type { PanelButton, PanelContent } from "./text";
import type { Measure, Plan } from "./plan-types";
import {
  BASKET_LABEL_DELTA_Z,
  basketLabelY,
  countPanelButtons,
  countPanelLines,
  HOUSE_DELTA_Z,
  isBuild,
  isCompare,
  isNotBuild,
  listButtonTexts,
  readRoundLength,
  sackLabelY,
} from "./plan-spacing";

export function arrangePlan(
  specification: Specification,
  labels: Labels,
  measure: Measure,
  shape: Shape,
  ui: number,
  isStagger: boolean,
  isInRow: boolean
): Plan {
  const widest = (texts: string[], size: number) => {
    const measureText = (text: string) => measure(text, size);
    return max(map(texts, measureText)) ?? 0;
  };
  const { rounds } = specification;
  const builds = filter(rounds, isBuild);
  const step = TEXT.item * ui * 1.12;
  const gap = 0.18;
  const spacing = (width: number, least: number) => Math.max(least, isStagger ? (width + gap) / 2 + 0.06 : width + gap);
  const listSackTexts = (round: Round) => sackTexts(round, labels);
  const sackWidth = widest(flatMap(rounds, listSackTexts), TEXT.item) * ui;
  const readBaskets = ({ baskets }: BuildRound) => baskets;
  const basketWidth = widest(flatMap(builds, readBaskets), TEXT.item) * ui;
  const numbers = max(map(rounds, readRoundLength)) ?? 1;
  const readBuildLength = ({ baskets }: BuildRound) => baskets.length;
  const basketCount = max(map(builds, readBuildLength)) ?? 0;
  const deltaXSack = spacing(sackWidth, 1.1);
  const deltaXBasket = spacing(basketWidth, 1.0);
  const houseDeltaX = some(rounds, isCompare) ? 1.25 : 0;
  const houses = some(rounds, isNotBuild) ? houseDeltaX + 0.85 : 0;
  const half = Math.max(
    ((numbers - 1) / 2) * deltaXSack + Math.max(sackWidth / 2, 0.45),
    basketCount ? ((basketCount - 1) / 2) * deltaXBasket + Math.max(basketWidth / 2, 0.5) : 0,
    houses
  );
  const isTall = shape !== "wide";
  const mill = isTall ? MILL_TALL : MILL_WIDE;
  const { rowZ } = mill;
  const top = screenOf(0, sackLabelY(mill, ui, isStagger ? 1 : 0), -rowZ).screenY + (TEXT.item * ui) / 2;
  const basketBottom = basketCount
    ? screenOf(0, basketLabelY(ui, isStagger ? 1 : 0, isTall), rowZ + BASKET_LABEL_DELTA_Z).screenY -
      (TEXT.item * ui) / 2
    : 9;
  const bottom = Math.min(
    basketBottom,
    basketCount ? screenOf(0, 0, rowZ + 0.45).screenY : 9,
    houses ? screenOf(0, 0, rowZ + HOUSE_DELTA_Z + 0.6).screenY : 9
  );
  const createContent = (round: Round) => panelOf(round, labels);

  const contents = map(rounds, createContent);
  const measureButtonRowWidth = (panelContent: PanelContent) => {
    const measureButton = ({ text }: PanelButton) => measure(text, TEXT.button);
    return sum(map(panelContent.buttons, measureButton)) + 0.16 * (panelContent.buttons.length - 1);
  };
  const rowWidth = max(map(contents, measureButtonRowWidth)) ?? 0;
  const stackWidth = widest(flatMap(contents, listButtonTexts), TEXT.button);
  const lines = max(map(contents, countPanelLines)) ?? 0;
  const buttonRows = isInRow ? 1 : (max(map(contents, countPanelButtons)) ?? 1);
  const panelWidth =
    Math.max(
      widest(map(contents, "title"), TEXT.title) + 0.3,
      widest(flatMap(contents, "lines"), TEXT.line),
      isInRow ? rowWidth : stackWidth
    ) + 0.5;
  const height = PANEL.pad + lines * PANEL.row + buttonRows * PANEL.button + PANEL.pad * 0.6;
  const reach = (height + 0.36) * ui;
  const panelAt = isTall
    ? { x: 0, y: 0, z: zFor(reach, bottom - 0.3) }
    : { x: half + 0.55 + (panelWidth * ui) / 2, y: 0, z: zFor(reach / 2, (top + bottom) / 2) };
  const panelTop = screenOf(0, reach, panelAt.z).screenY;
  const panelBottom = screenOf(0, 0, panelAt.z).screenY;
  const box = {
    screenX0: Math.min(-half, panelAt.x - (panelWidth * ui) / 2),
    screenX1: Math.max(half, panelAt.x + (panelWidth * ui) / 2),
    screenY0: Math.min(bottom, panelBottom),
    screenY1: Math.max(top, panelTop),
  };
  const deck = {
    x0: box.screenX0 - 0.7,
    x1: box.screenX1 + 0.7,
    z0: -rowZ - 1.0,
    z1: Math.max(rowZ + 1.1, panelAt.z + 0.7),
  };
  const ref = REFERENCE[shape];
  const pixels = (2 / 3) * TEXT_MIN * ui * pixelsPerUnit(box, ref.width, ref.height);
  return {
    shape,
    mill,
    isOnBasket: isTall,
    ui,
    isStagger,
    sackSpacing: deltaXSack,
    basketSpacing: deltaXBasket,
    houseSpacing: houseDeltaX,
    step,
    panel: { width: panelWidth, height, lines, isInRow },
    panelAt,
    half,
    deck,
    box,
    letterPixels: pixels,
  };
}
