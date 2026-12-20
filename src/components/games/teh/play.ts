import { constant, includes, isEqual } from "lodash-es";
import { match } from "ts-pattern";
import type { Tweener } from "../engine";
import { explain } from "./explain";
import type { Flow } from "./flow";
import { blocker, inWindow, isRipe, isRock, keyOf, lineOf, railed } from "./rules";
import type { Scene } from "./scene";
import type { SessionState } from "./state";
import { fill, pairText } from "./text";
import type { Labels, Pair, Specification } from "./types";

/** What stands at a lattice point of the window, as far as the trolley is concerned. */
export type Status = "outside" | "factory" | "ravine" | "rock" | "young" | "picked" | "blocked" | "open";

export function statusOf(specification: Specification, state: SessionState, pair: Pair): Status {
  if (!inWindow(specification, pair)) return "outside";
  if (pair[0] === 0 && pair[1] === 0) return "factory";
  if (pair[1] === 0) return "ravine";
  if (isRock(specification, pair)) return "rock";
  if (includes(state.picked, keyOf(pair))) return "picked";
  if (!isRipe(specification, pair)) return "young";
  return blocker(specification, pair) ? "blocked" : "open";
}

/**
 * The two actions of the game: aim at a lattice point (the sight line shows
 * every bush of the same strength) and send the trolley there. Sending lays
 * the rail of that line if it is not there yet (one new rail), runs the
 * trolley out, and Nek Saniah checks the bush by products before picking.
 */
export function createPlay(
  specification: Specification,
  labels: Labels,
  state: SessionState,
  flow: Flow,
  scene: Scene,
  tween: Tweener
) {
  const { trolley } = scene;
  const { redraw, toast, synchronize, serve, wrong, next } = flow;
  const { factory, ravine, rock, young, blocked, tapAgain, busy } = labels;
  const aimAt = (pair: Pair | null, by: SessionState["aimBy"]) => {
    if (isEqual(pair, state.aim) && by === state.aimBy) return;
    Object.assign(state, { aim: pair, aimBy: by });
    redraw();
  };

  const information = (pair: Pair, status: Exclude<Status, "open">) => {
    const variables = { p: pairText(labels, pair), rock: pairText(labels, blocker(specification, pair) ?? pair) };
    const text = match(status)
      .with("outside", constant(""))
      .with("factory", constant(factory))
      .with("ravine", constant(ravine))
      .with("rock", constant(rock))
      .with("young", constant(young))
      .with("picked", constant(labels.picked))
      .with("blocked", constant(blocked))
      .exhaustive();
    if (text) toast(fill(text, variables), "info");
  };

  /** After a first tap: say how to send, or why this point cannot be sent to. */
  const tell = (pair: Pair) => {
    const status = statusOf(specification, state, pair);
    if (status === "open") toast(fill(tapAgain, { p: pairText(labels, pair) }), "info");
    else information(pair, status);
  };

  const send = async (pair: Pair) => {
    if (state.isDone) return;
    if (state.isBusy) return toast(busy, "info");
    const status = statusOf(specification, state, pair);
    if (status !== "open") return information(pair, status);
    const isFresh = !railed(state.rails, pair);
    const order = flow.order();
    Object.assign(state, {
      isBusy: true,
      aims: state.aims + (isFresh ? 1 : 0),
      rails: isFresh ? [...state.rails, keyOf(lineOf(pair))] : state.rails,
    });
    synchronize();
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
    synchronize();
  };

  return { aimAt, send, tell };
}

export type Play = ReturnType<typeof createPlay>;
