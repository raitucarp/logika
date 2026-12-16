import { includes, isEqual } from "lodash-es";
import { match } from "ts-pattern";
import type { Tweener } from "../engine";
import { explain } from "./explain";
import type { Flow } from "./flow";
import { blocker, inWindow, isRipe, isRock, keyOf, lineOf, railed } from "./rules";
import type { Scene } from "./scene";
import type { SessionState } from "./state";
import { fill, pairText } from "./text";
import type { Labels, Pair, Spec } from "./types";

/** What stands at a lattice point of the window, as far as the trolley is concerned. */
export type Status = "outside" | "factory" | "ravine" | "rock" | "young" | "picked" | "blocked" | "open";

export function statusOf(spec: Spec, state: SessionState, p: Pair): Status {
  if (!inWindow(spec, p)) return "outside";
  if (p[0] === 0 && p[1] === 0) return "factory";
  if (p[1] === 0) return "ravine";
  if (isRock(spec, p)) return "rock";
  if (includes(state.picked, keyOf(p))) return "picked";
  if (!isRipe(spec, p)) return "young";
  return blocker(spec, p) ? "blocked" : "open";
}

/**
 * The two actions of the game: aim at a lattice point (the sight line shows
 * every bush of the same strength) and send the trolley there. Sending lays
 * the rail of that line if it is not there yet (one new rail), runs the
 * trolley out, and Nek Saniah checks the bush by products before picking.
 */
export function createPlay(spec: Spec, labels: Labels, state: SessionState, flow: Flow, scene: Scene, tween: Tweener) {
  const aimAt = (p: Pair | null, by: SessionState["aimBy"]) => {
    if (isEqual(p, state.aim) && by === state.aimBy) return;
    Object.assign(state, { aim: p, aimBy: by });
    flow.redraw();
  };

  const info = (p: Pair, status: Exclude<Status, "open">) => {
    const vars = { p: pairText(labels, p), rock: pairText(labels, blocker(spec, p) ?? p) };
    const text = match(status)
      .with("outside", () => "")
      .with("factory", () => labels.factory)
      .with("ravine", () => labels.ravine)
      .with("rock", () => labels.rock)
      .with("young", () => labels.young)
      .with("picked", () => labels.picked)
      .with("blocked", () => labels.blocked)
      .exhaustive();
    if (text) flow.toast(fill(text, vars), "info");
  };

  /** After a first tap: say how to send, or why this point cannot be sent to. */
  const tell = (p: Pair) => {
    const status = statusOf(spec, state, p);
    if (status === "open") flow.toast(fill(labels.tapAgain, { p: pairText(labels, p) }), "info");
    else info(p, status);
  };

  const send = async (p: Pair) => {
    if (state.done) return;
    if (state.busy) return flow.toast(labels.busy, "info");
    const status = statusOf(spec, state, p);
    if (status !== "open") return info(p, status);
    const fresh = !railed(state.rails, p);
    const order = flow.order();
    Object.assign(state, {
      busy: true,
      aims: state.aims + (fresh ? 1 : 0),
      rails: fresh ? [...state.rails, keyOf(lineOf(p))] : state.rails,
    });
    flow.sync();
    await tween.wait(fresh ? 0.45 : 0.1);
    await scene.trolley.go(tween, p);
    if (state.done) return;
    const check = explain(labels, order, p);
    if (check.ok) flow.serve(p, fresh, check.text);
    else flow.wrong(p, check.text);
    await scene.trolley.back(tween, check.ok);
    if (state.done) return;
    if (check.ok) return flow.next();
    state.busy = false;
    flow.sync();
  };

  return { aimAt, send, tell };
}

export type Play = ReturnType<typeof createPlay>;
