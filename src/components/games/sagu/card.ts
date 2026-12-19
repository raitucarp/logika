import { flatMap, map, orderBy, some, take } from "lodash-es";
import { match } from "ts-pattern";
import { routeOf, type Stations } from "./rules";
import { activeRuns, type OrderRun, type SessionState } from "./state";
import { chainText, clock, fill, fromOf, itemText, listOf, routeText, titleOf } from "./text";
import type { Labels, Order, Spec } from "./types";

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

export const tabText = (labels: Labels, run: OrderRun) =>
  match(run)
    .with({ status: "moving" }, () => fill(labels.tabMoving, { n: run.index + 1 }))
    .when(({ isLate }) => isLate, () => fill(labels.tabLate, { n: run.index + 1 }))
    .otherwise(() => fill(labels.tabText, { n: run.index + 1, t: clock(run.left) }));

/** The line row: what the line is (or how to start it). */
export function routeRow(labels: Labels, stations: Stations, order: Order, route: string[], hasPots: boolean) {
  return match(order)
    .with({ kind: "claim" }, ({ chain }) => fill(labels.rowLaid, { r: chainText(stations, chain) }))
    .with({ kind: "make", laid: true }, ({ chain }) => fill(hasPots ? labels.rowLaidPot : labels.rowLaid, { r: chainText(stations, chain) }))
    .otherwise(() => (route.length ? fill(labels.rowRoute, { r: routeText(stations, route) }) : labels.rowRouteEmpty));
}

export const buttonsOf = (labels: Labels, order: Order, hasPots: boolean): PanelContent["buttons"] => {
  const b = (id: ButtonId, text: string) => ({ id, text });
  return match(order)
    .with({ kind: "claim" }, () => [b("yes", labels.btnYes), b("no", labels.btnNo)])
    .with({ kind: "make", laid: true }, () => (hasPots ? [b("refuse", labels.btnRefuse)] : [b("send", labels.btnSend), b("refuse", labels.btnRefuse)]))
    .otherwise(() => [b("send", labels.btnSend), b("clear", labels.btnClear), b("refuse", labels.btnRefuse)]);
};

export const fromRow = (labels: Labels, order: Order) => fill(labels.rowFrom, { x: listOf(labels, map(fromOf(order), (v) => itemText(labels, v))) });

export function panelOf(spec: Spec, stations: Stations, labels: Labels, state: SessionState): PanelContent {
  const hasPots = !!spec.pots?.length;
  const tabs = map(activeRuns(state), (orderRun) => ({
    index: orderRun.index,
    text: tabText(labels, orderRun),
    tone: match(orderRun)
      .returnType<TabTone>()
      .when(() => orderRun.index === state.chosen, () => "chosen")
      .when(() => orderRun.status === "moving", () => "moving")
      .when(() => orderRun.isLate, () => "late")
      .otherwise(() => "open"),
  }));
  const run = state.chosen === null ? null : state.runs[state.chosen];
  const isAnyOpen = some(state.runs, ({ status }) => status === "open");
  if (!run) return { tabs, title: isAnyOpen ? labels.panelPick : labels.panelIdle, rows: ["", ""], buttons: [] };
  const order = spec.orders[run.index];
  const isMoving = run.status === "moving";
  return {
    tabs,
    title: titleOf(labels, stations, order, hasPots),
    rows: [fromRow(labels, order), isMoving ? labels.rowMoving : routeRow(labels, stations, order, run.route, hasPots)],
    buttons: isMoving ? [] : buttonsOf(labels, order, hasPots),
  };
}

/** Every text the board can show in this level (for planning its size). */
export function panelTexts(spec: Spec, stations: Stations, labels: Labels) {
  const { maxRoute, orders } = spec;
  const hasPots = !!spec.pots?.length;
  const most = maxRoute ?? 3;
  const longest = take(orderBy(spec.stations, ({ name }) => name.length, "desc"), most);
  const worstRoute = routeText(stations, map(longest, "id"));
  const tabs = flatMap(orders, (_, index) => {
    const run: OrderRun = { index, status: "open", left: 599, isLate: false, arrived: 0, route: [] };
    return [tabText(labels, run), tabText(labels, { ...run, isLate: true }), tabText(labels, { ...run, status: "moving" })];
  });
  const titles = [labels.panelIdle, labels.panelPick, ...map(orders, (order) => titleOf(labels, stations, order, hasPots))];
  const rows = [
    labels.rowMoving,
    labels.rowRouteEmpty,
    fill(labels.rowRoute, { r: worstRoute }),
    ...flatMap(orders, (order) => [fromRow(labels, order), routeRow(labels, stations, order, routeOf(order.kind === "line" ? [] : order.chain), hasPots)]),
  ];
  const buttons = map(orders, (order) => map(buttonsOf(labels, order, hasPots), "text"));
  return { tabs, titles, rows, buttons };
}
