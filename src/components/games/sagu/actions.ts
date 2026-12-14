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
export function createActions(f: Flow, travel: Travel) {
  const { spec, labels, stations, state, toast, changed } = f;
  const judge = createJudge(f);
  const orderOf = (r: OrderRun): Order => spec.orders[r.index];
  /** The chosen order if it waits on the board. */
  const open = () => {
    const r = f.run();
    return r && r.status === "open" && !state.done ? r : null;
  };
  const isLaid = (o: Order) => o.kind === "claim" || (o.kind === "make" && !!o.laid);

  const choose = (index: number) => {
    const r = state.runs[index];
    if (!r || state.done || (r.status !== "open" && r.status !== "moving")) return;
    if (r.status === "moving") return toast(labels.busyOrder, "info");
    state.chosen = index;
    toast(fill(labels.chose, { n: index + 1, title: f.title(r) }), "info");
    changed();
  };

  const addStation = (id: string) => {
    const r = open();
    scene().stations[id]?.bump();
    if (!r) return toast(f.run()?.status === "moving" ? labels.busyOrder : labels.needOrder, "info");
    const o = orderOf(r);
    if (isLaid(o)) return toast(o.kind === "claim" ? labels.lockedClaim : f.pots ? labels.locked : labels.lockedLaid, "info");
    const most = spec.maxRoute ?? 3;
    if (r.route.length >= most) return toast(fill(labels.full, { n: most }), "info");
    r.route = [...r.route, id];
    const rt = routeText(stations, r.route);
    const name = stations[id]?.name ?? id;
    toast(
      spec.trace && o.kind === "make" ? fill(labels.addedTrace, { r: rt, trace: traceText(labels, stations, r.route, o.from) }) : fill(labels.added, { name, r: rt }),
      "info"
    );
    changed();
  };

  const clear = () => {
    const r = open();
    if (!r || isLaid(orderOf(r))) return;
    r.route = [];
    toast(fill(labels.cleared, { n: r.index + 1 }), "info");
    changed();
  };

  /** Sends the chosen order's batches along its line (and judges what arrives). */
  const send = async (pick: string | null = null) => {
    const r = open();
    if (!r) return;
    const o = orderOf(r);
    const route = isLaid(o) && o.kind !== "line" ? routeOf(o.chain) : r.route;
    if (!route.length) return toast(labels.emptyRoute, "info");
    if (o.kind === "make" && o.laid && f.pots && pick === null) return toast(labels.locked, "info");
    r.status = "moving";
    if (o.kind !== "make") state.pots = Object.fromEntries((spec.pots ?? []).map((p) => [p, []]));
    toast(fill(labels.sent, { n: r.index + 1, r: routeText(stations, route) }), "info");
    f.autoChoose();
    changed();
    state.moving += 1;
    const potOf = (v: string) => (f.pots && includes(spec.pots ?? [], v) ? v : null);
    const outs = await travel.carryAll(o.kind === "make" ? [o.from] : o.from, route, potOf);
    state.moving -= 1;
    if (!f.alive() || state.done) return;
    judge.outcome(r, route, outs, pick);
  };

  const refuse = () => {
    const r = open();
    if (r) judge.refuse(r);
  };

  /** Nelson's question: will the laid line keep the need? The line then runs to show the truth. */
  const answer = (yes: boolean) => {
    const r = open();
    if (!r || orderOf(r).kind !== "claim") return;
    judge.claim(r, yes);
    void send();
  };

  const pot = (p: string) => {
    const r = open();
    scene().pots[p]?.bump();
    const o = r ? orderOf(r) : null;
    if (!r || !o || o.kind !== "make" || !o.laid) return toast(fill(labels.notePot, { p, list: potList(p) }) + " " + labels.potNoOrder, "info");
    void send(p);
  };

  const potList = (p: string) => (state.pots[p]?.length ? state.pots[p].map((x) => itemText(labels, x)).join(labels.listJoin) : labels.none);
  const scene = () => f.scene;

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
