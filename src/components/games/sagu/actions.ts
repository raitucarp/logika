import { includes } from "lodash-es";
import { match } from "ts-pattern";
import type { Flow } from "./flow";
import { routeOf } from "./rules";
import type { OrderRun } from "./state";
import { fill, itemText, routeText, traceText } from "./text";
import type { Order } from "./types";
import { createJudge } from "./judge";
import type { Travel } from "./travel";

/**
 * What the player does: choose an order, add stations to its line (in
 * visiting order), clear it, send it, refuse it, pick the pot a laid line
 * ends in, or answer Nelson's question about a laid line.
 */
export function createActions(flow: Flow, travel: Travel) {
  const { spec, labels, stations, state, toast, changed, title, autoChoose, hasPots, alive } = flow;
  const judge = createJudge(flow);
  const orderOf = ({ index }: OrderRun): Order => spec.orders[index];
  /** The chosen order if it waits on the board. */
  const open = () => {
    const orderRun = flow.run();
    return orderRun && orderRun.status === "open" && !state.isDone ? orderRun : null;
  };
  const isLaid = (order: Order) => order.kind === "claim" || (order.kind === "make" && !!order.laid);

  const choose = (index: number) => {
    const run = state.runs[index];
    if (!run || state.isDone || (run.status !== "open" && run.status !== "moving")) return;
    if (run.status === "moving") return toast(labels.busyOrder, "info");
    state.chosen = index;
    toast(fill(labels.chose, { n: index + 1, title: title(run) }), "info");
    changed();
  };

  const addStation = (id: string) => {
    const orderRun = open();
    scene().stations[id]?.bump();
    if (!orderRun) return toast(flow.run()?.status === "moving" ? labels.busyOrder : labels.needOrder, "info");
    const order = orderOf(orderRun);
    if (isLaid(order)) return toast(match(order)
      .when(() => order.kind === "claim", () => labels.lockedClaim)
      .when(() => hasPots, () => labels.locked)
      .otherwise(() => labels.lockedLaid), "info");
    const most = spec.maxRoute ?? 3;
    if (orderRun.route.length >= most) return toast(fill(labels.full, { n: most }), "info");
    orderRun.route = [...orderRun.route, id];
    const rt = routeText(stations, orderRun.route);
    const name = stations[id]?.name ?? id;
    toast(
      spec.trace && order.kind === "make" ? fill(labels.addedTrace, { r: rt, trace: traceText(labels, stations, orderRun.route, order.from) }) : fill(labels.added, { name, r: rt }),
      "info"
    );
    changed();
  };

  const clear = () => {
    const orderRun = open();
    if (!orderRun || isLaid(orderOf(orderRun))) return;
    orderRun.route = [];
    toast(fill(labels.cleared, { n: orderRun.index + 1 }), "info");
    changed();
  };

  /** Sends the chosen order's batches along its line (and judges what arrives). */
  const send = async (pick: string | null = null) => {
    const orderRun = open();
    if (!orderRun) return;
    const order = orderOf(orderRun);
    const route = isLaid(order) && order.kind !== "line" ? routeOf(order.chain) : orderRun.route;
    if (!route.length) return toast(labels.emptyRoute, "info");
    if (order.kind === "make" && order.laid && hasPots && pick === null) return toast(labels.locked, "info");
    orderRun.status = "moving";
    if (order.kind !== "make") state.pots = Object.fromEntries((spec.pots ?? []).map((pot) => [pot, []]));
    toast(fill(labels.sent, { n: orderRun.index + 1, r: routeText(stations, route) }), "info");
    autoChoose();
    changed();
    state.moving += 1;
    const potOf = (v: string) => (hasPots && includes(spec.pots ?? [], v) ? v : null);
    const outs = await travel.carryAll(order.kind === "make" ? [order.from] : order.from, route, potOf);
    state.moving -= 1;
    if (!alive() || state.isDone) return;
    judge.outcome(orderRun, route, outs, pick);
  };

  const refuse = () => {
    const orderRun = open();
    if (orderRun) judge.refuse(orderRun);
  };

  /** Nelson's question: will the laid line keep the need? The line then runs to show the truth. */
  const answer = (isYes: boolean) => {
    const orderRun = open();
    if (!orderRun || orderOf(orderRun).kind !== "claim") return;
    judge.claim(orderRun, isYes);
    void send();
  };

  const pot = (p: string) => {
    const orderRun = open();
    scene().pots[p]?.bump();
    const order = orderRun ? orderOf(orderRun) : null;
    if (!orderRun || !order || order.kind !== "make" || !order.laid) return toast(fill(labels.notePot, { p, list: potList(p) }) + " " + labels.potNoOrder, "info");
    void send(p);
  };

  const potList = (p: string) => (state.pots[p]?.length ? state.pots[p].map((x) => itemText(labels, x)).join(labels.listJoin) : labels.none);
  const scene = () => flow.scene;

  const button = (id: string) =>
    match(id)
      .with("send", () => void send())
      .with("clear", clear)
      .with("refuse", refuse)
      .with("yes", () => answer(true))
      .with("no", () => answer(false))
      .otherwise(() => undefined);

  return { choose, addStation, clear, send, refuse, answer, pot, potList, button };
}

export type Actions = ReturnType<typeof createActions>;
