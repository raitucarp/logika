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
  tabs: { index: number; text: string; tone: TabTone }[];
  title: string;
  rows: [string, string];
  buttons: { id: ButtonId; text: string }[];
}

export const tabText = (labels: Labels, run: OrderRun) =>
  match(run)
    .with({ status: "moving" }, () => fill(labels.tabMoving, { n: run.index + 1 }))
    .when((r) => r.late, () => fill(labels.tabLate, { n: run.index + 1 }))
    .otherwise(() => fill(labels.tabText, { n: run.index + 1, t: clock(run.left) }));

/** The line row: what the line is (or how to start it). */
export function routeRow(labels: Labels, stations: Stations, o: Order, route: string[], pots: boolean) {
  return match(o)
    .with({ kind: "claim" }, (c) => fill(labels.rowLaid, { r: chainText(stations, c.chain) }))
    .with({ kind: "make", laid: true }, (m) => fill(pots ? labels.rowLaidPot : labels.rowLaid, { r: chainText(stations, m.chain) }))
    .otherwise(() => (route.length ? fill(labels.rowRoute, { r: routeText(stations, route) }) : labels.rowRouteEmpty));
}

export const buttonsOf = (labels: Labels, o: Order, pots: boolean): PanelContent["buttons"] => {
  const b = (id: ButtonId, text: string) => ({ id, text });
  return match(o)
    .with({ kind: "claim" }, () => [b("yes", labels.btnYes), b("no", labels.btnNo)])
    .with({ kind: "make", laid: true }, () => (pots ? [b("refuse", labels.btnRefuse)] : [b("send", labels.btnSend), b("refuse", labels.btnRefuse)]))
    .otherwise(() => [b("send", labels.btnSend), b("clear", labels.btnClear), b("refuse", labels.btnRefuse)]);
};

export const fromRow = (labels: Labels, o: Order) => fill(labels.rowFrom, { x: listOf(labels, map(fromOf(o), (v) => itemText(labels, v))) });

export function panelOf(spec: Spec, stations: Stations, labels: Labels, state: SessionState): PanelContent {
  const pots = !!spec.pots?.length;
  const tabs = map(activeRuns(state), (r) => ({
    index: r.index,
    text: tabText(labels, r),
    tone: (r.index === state.chosen ? "chosen" : r.status === "moving" ? "moving" : r.late ? "late" : "open") as TabTone,
  }));
  const run = state.chosen === null ? null : state.runs[state.chosen];
  const anyOpen = some(state.runs, (r) => r.status === "open");
  if (!run) return { tabs, title: anyOpen ? labels.panelPick : labels.panelIdle, rows: ["", ""], buttons: [] };
  const o = spec.orders[run.index];
  const moving = run.status === "moving";
  return {
    tabs,
    title: titleOf(labels, stations, o, pots),
    rows: [fromRow(labels, o), moving ? labels.rowMoving : routeRow(labels, stations, o, run.route, pots)],
    buttons: moving ? [] : buttonsOf(labels, o, pots),
  };
}

/** Every text the board can show in this level (for planning its size). */
export function panelTexts(spec: Spec, stations: Stations, labels: Labels) {
  const pots = !!spec.pots?.length;
  const most = spec.maxRoute ?? 3;
  const longest = take(orderBy(spec.stations, (s) => s.name.length, "desc"), most);
  const worstRoute = routeText(stations, map(longest, "id"));
  const tabs = flatMap(spec.orders, (_, i) => {
    const run: OrderRun = { index: i, status: "open", left: 599, late: false, arrived: 0, route: [] };
    return [tabText(labels, run), tabText(labels, { ...run, late: true }), tabText(labels, { ...run, status: "moving" })];
  });
  const titles = [labels.panelIdle, labels.panelPick, ...map(spec.orders, (o) => titleOf(labels, stations, o, pots))];
  const rows = [
    labels.rowMoving,
    labels.rowRouteEmpty,
    fill(labels.rowRoute, { r: worstRoute }),
    ...flatMap(spec.orders, (o) => [fromRow(labels, o), routeRow(labels, stations, o, routeOf(o.kind === "line" ? [] : o.chain), pots)]),
  ];
  const buttons = map(spec.orders, (o) => map(buttonsOf(labels, o, pots), "text"));
  return { tabs, titles, rows, buttons };
}
