import { constant, includes } from "lodash-es";
import { match } from "ts-pattern";
import type { Flow } from "./flow";
import { routeOf } from "./stations";
import type { OrderRun } from "./state";
import { fill, itemText, routeText, traceText } from "./text";
import type { Order } from "./types";
import { createJudge } from "./judge";
import type { Travel } from "./travel";

const createEmptyPot = (pot: string): [string, never[]] => [pot, []];

/**
 * What the player does: choose an order, add stations to its line (in
 * visiting order), clear it, send it, refuse it, pick the pot a laid line
 * ends in, or answer Nelson's question about a laid line.
 */
export function createActions(flow: Flow, travel: Travel) {
  const { specification, labels, stations, state, toast, changed, title, autoChoose, hasPots, alive } = flow;
  const judge = createJudge(flow);
  const orderOf = ({ index }: OrderRun): Order => specification.orders[index];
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
    if (isLaid(order))
      return toast(
        match(order)
          .when(constant(order.kind === "claim"), constant(labels.lockedClaim))
          .when(constant(hasPots), constant(labels.locked))
          .otherwise(constant(labels.lockedLaid)),
        "info"
      );
    const most = specification.maxRoute ?? 3;
    if (orderRun.route.length >= most) return toast(fill(labels.full, { n: most }), "info");
    orderRun.route = [...orderRun.route, id];
    const routeLabel = routeText(stations, orderRun.route);
    const name = stations[id]?.name ?? id;
    toast(
      specification.trace && order.kind === "make"
        ? fill(labels.addedTrace, { r: routeLabel, trace: traceText(labels, stations, orderRun.route, order.from) })
        : fill(labels.added, { name, r: routeLabel }),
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
    if (order.kind !== "make") state.pots = Object.fromEntries((specification.pots ?? []).map(createEmptyPot));
    toast(fill(labels.sent, { n: orderRun.index + 1, r: routeText(stations, route) }), "info");
    autoChoose();
    changed();
    state.moving += 1;
    const potOf = (output: string) => (hasPots && includes(specification.pots ?? [], output) ? output : null);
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

  const pot = (potName: string) => {
    const orderRun = open();
    scene().pots[potName]?.bump();
    const order = orderRun ? orderOf(orderRun) : null;
    if (!orderRun || !order || order.kind !== "make" || !order.laid)
      return toast(fill(labels.notePot, { p: potName, list: potList(potName) }) + " " + labels.potNoOrder, "info");
    void send(potName);
  };

  const potList = (potName: string) => {
    const writeItemText = (x: string) => itemText(labels, x);
    return state.pots[potName]?.length ? state.pots[potName].map(writeItemText).join(labels.listJoin) : labels.none;
  };
  const scene = () => flow.scene;

  const button = (id: string) => {
    const whenSend = () => void send();
    const whenYes = () => answer(true);
    const whenNo = () => answer(false);
    return match(id)
      .with("send", whenSend)
      .with("clear", clear)
      .with("refuse", refuse)
      .with("yes", whenYes)
      .with("no", whenNo)
      .otherwise(constant(undefined));
  };

  return { choose, addStation, clear, send, refuse, answer, pot, potList, button };
}

export type Actions = ReturnType<typeof createActions>;
