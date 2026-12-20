import { constant, flatMap, map, orderBy, some, take } from "lodash-es";
import { match } from "ts-pattern";
import { routeOf, type Stations } from "./stations";
import { activeRuns, type OrderRun, type SessionState } from "./state";
import { chainText, clock, fill, fromOf, itemText, listOf, routeText, titleOf } from "./text";
import type { Labels, Order, Specification, ClaimOrder, StationSpecification } from "./types";

interface WhenLaidMakeRowInput {
  chain: string[];
}

/**
 * The order board's content: a tab per order on the board (number and time
 * left), the chosen order's title, its batches, its line so far, and the
 * buttons that order allows.
 */

export type TabTone = "chosen" | "open" | "moving" | "late";
export type ButtonId = "send" | "clear" | "refuse" | "yes" | "no";

export interface PanelContent {
  readonly tabs: { readonly index: number; readonly text: string; readonly tone: TabTone }[];
  readonly title: string;
  readonly rows: [string, string];
  readonly buttons: { readonly id: ButtonId; readonly text: string }[];
}

export const tabText = (labels: Labels, run: OrderRun) => {
  const whenMoving = () => fill(labels.tabMoving, { n: run.index + 1 });
  const checkLate = ({ isLate }: OrderRun) => isLate;
  const whenLate = () => fill(labels.tabLate, { n: run.index + 1 });
  const otherwiseTabClock = () => fill(labels.tabText, { n: run.index + 1, t: clock(run.left) });
  return match(run).with({ status: "moving" }, whenMoving).when(checkLate, whenLate).otherwise(otherwiseTabClock);
};

/** The line row: what the line is (or how to start it). */
export function routeRow(labels: Labels, stations: Stations, order: Order, route: string[], hasPots: boolean) {
  const whenClaimRow = ({ chain }: ClaimOrder) => fill(labels.rowLaid, { r: chainText(stations, chain) });
  const whenLaidMakeRow = ({ chain }: WhenLaidMakeRowInput) =>
    fill(hasPots ? labels.rowLaidPot : labels.rowLaid, { r: chainText(stations, chain) });
  const otherwiseRouteDraft = () =>
    route.length ? fill(labels.rowRoute, { r: routeText(stations, route) }) : labels.rowRouteEmpty;
  return match(order)
    .with({ kind: "claim" }, whenClaimRow)
    .with({ kind: "make", laid: true }, whenLaidMakeRow)
    .otherwise(otherwiseRouteDraft);
}

export const buttonsOf = (labels: Labels, order: Order, hasPots: boolean): PanelContent["buttons"] => {
  const makeButton = (id: ButtonId, text: string) => ({ id, text });
  const whenClaimButtons = () => [makeButton("yes", labels.btnYes), makeButton("no", labels.btnNo)];
  const whenLaidMakeButtons = () =>
    hasPots
      ? [makeButton("refuse", labels.btnRefuse)]
      : [makeButton("send", labels.btnSend), makeButton("refuse", labels.btnRefuse)];
  const otherwiseLineButtons = () => [
    makeButton("send", labels.btnSend),
    makeButton("clear", labels.btnClear),
    makeButton("refuse", labels.btnRefuse),
  ];
  return match(order)
    .with({ kind: "claim" }, whenClaimButtons)
    .with({ kind: "make", laid: true }, whenLaidMakeButtons)
    .otherwise(otherwiseLineButtons);
};

export const fromRow = (labels: Labels, order: Order) => {
  const writeItemText = (itemId: string) => itemText(labels, itemId);
  return fill(labels.rowFrom, { x: listOf(labels, map(fromOf(order), writeItemText)) });
};

export function panelOf(
  specification: Specification,
  stations: Stations,
  labels: Labels,
  state: SessionState
): PanelContent {
  const hasPots = !!specification.pots?.length;
  const createRunTab = (orderRun: OrderRun) => ({
    index: orderRun.index,
    text: tabText(labels, orderRun),
    tone: match(orderRun)
      .returnType<TabTone>()
      .when(constant(orderRun.index === state.chosen), constant("chosen"))
      .when(constant(orderRun.status === "moving"), constant("moving"))
      .when(constant(orderRun.isLate), constant("late"))
      .otherwise(constant("open")),
  });
  const tabs = map(activeRuns(state), createRunTab);
  const run = state.chosen === null ? null : state.runs[state.chosen];
  const isOpen = ({ status }: OrderRun) => status === "open";
  const isAnyOpen = some(state.runs, isOpen);
  if (!run) return { tabs, title: isAnyOpen ? labels.panelPick : labels.panelIdle, rows: ["", ""], buttons: [] };
  const order = specification.orders[run.index];
  const isMoving = run.status === "moving";
  return {
    tabs,
    title: titleOf(labels, stations, order, hasPots),
    rows: [fromRow(labels, order), isMoving ? labels.rowMoving : routeRow(labels, stations, order, run.route, hasPots)],
    buttons: isMoving ? [] : buttonsOf(labels, order, hasPots),
  };
}

const readLength = ({ name }: StationSpecification) => name.length;

/** Every text the board can show in this level (for planning its size). */
export function panelTexts(specification: Specification, stations: Stations, labels: Labels) {
  const { maxRoute, orders } = specification;
  const hasPots = !!specification.pots?.length;
  const most = maxRoute ?? 3;
  const longest = take(orderBy(specification.stations, readLength, "desc"), most);
  const worstRoute = routeText(stations, map(longest, "id"));
  const listTabTexts = (_: Order, index: number) => {
    const run: OrderRun = { index, status: "open", left: 599, isLate: false, arrived: 0, route: [] };
    return [
      tabText(labels, run),
      tabText(labels, { ...run, isLate: true }),
      tabText(labels, { ...run, status: "moving" }),
    ];
  };
  const tabs = flatMap(orders, listTabTexts);
  const readTitle = (order: Order) => titleOf(labels, stations, order, hasPots);
  const titles = [labels.panelIdle, labels.panelPick, ...map(orders, readTitle)];
  const listOrderRowTexts = (order: Order) => [
    fromRow(labels, order),
    routeRow(labels, stations, order, routeOf(order.kind === "line" ? [] : order.chain), hasPots),
  ];
  const rows = [
    labels.rowMoving,
    labels.rowRouteEmpty,
    fill(labels.rowRoute, { r: worstRoute }),
    ...flatMap(orders, listOrderRowTexts),
  ];
  const createButton = (order: Order) => map(buttonsOf(labels, order, hasPots), "text");
  const buttons = map(orders, createButton);
  return { tabs, titles, rows, buttons };
}
