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

export function statusOf(spec: Spec, state: SessionState, pair: Pair): Status {
  if (!inWindow(spec, pair)) return "outside";
  if (pair[0] === 0 && pair[1] === 0) return "factory";
  if (pair[1] === 0) return "ravine";
  if (isRock(spec, pair)) return "rock";
  if (includes(state.picked, keyOf(pair))) return "picked";
  if (!isRipe(spec, pair)) return "young";
  return blocker(spec, pair) ? "blocked" : "open";
}

/**
 * The two actions of the game: aim at a lattice point (the sight line shows
 * every bush of the same strength) and send the trolley there. Sending lays
 * the rail of that line if it is not there yet (one new rail), runs the
 * trolley out, and Nek Saniah checks the bush by products before picking.
 */
export function createPlay(spec: Spec, labels: Labels, state: SessionState, flow: Flow, scene: Scene, tween: Tweener) {
  const { trolley } = scene;
  const { redraw, toast, sync, serve, wrong, next } = flow;
  const { factory, ravine, rock, young, blocked, tapAgain, busy } = labels;
  const aimAt = (pair: Pair | null, by: SessionState["aimBy"]) => {
    if (isEqual(pair, state.aim) && by === state.aimBy) return;
    Object.assign(state, { aim: pair, aimBy: by });
    redraw();
  };

  const info = (pair: Pair, status: Exclude<Status, "open">) => {
    const vars = { p: pairText(labels, pair), rock: pairText(labels, blocker(spec, pair) ?? pair) };
    const text = match(status)
      .with("outside", () => "")
      .with("factory", () => factory)
      .with("ravine", () => ravine)
      .with("rock", () => rock)
      .with("young", () => young)
      .with("picked", () => labels.picked)
      .with("blocked", () => blocked)
      .exhaustive();
    if (text) toast(fill(text, vars), "info");
  };

  /** After a first tap: say how to send, or why this point cannot be sent to. */
  const tell = (pair: Pair) => {
    const status = statusOf(spec, state, pair);
    if (status === "open") toast(fill(tapAgain, { p: pairText(labels, pair) }), "info");
    else info(pair, status);
  };

  const send = async (pair: Pair) => {
    if (state.isDone) return;
    if (state.isBusy) return toast(busy, "info");
    const status = statusOf(spec, state, pair);
    if (status !== "open") return info(pair, status);
    const isFresh = !railed(state.rails, pair);
    const order = flow.order();
    Object.assign(state, {
      isBusy: true,
      aims: state.aims + (isFresh ? 1 : 0),
      rails: isFresh ? [...state.rails, keyOf(lineOf(pair))] : state.rails,
    });
    sync();
    await tween.wait(isFresh ? 0.45 : 0.1);
    await trolley.go(tween, pair);
    if (state.isDone) return;
    const check = explain(labels, order, pair);
    if (check.isOk) serve(pair, isFresh, check.text);
    else wrong(pair, check.text);
    await trolley.back(tween, check.isOk);
    if (state.isDone) return;
    if (check.isOk) return next();
    state.isBusy = false;
    sync();
  };

  return { aimAt, send, tell };
}

export type Play = ReturnType<typeof createPlay>;
