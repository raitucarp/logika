import * as THREE from "three";
import { every, find, floor, sortBy } from "lodash-es";
import { match } from "ts-pattern";
import { burst, floatText, shake } from "../engine";
import type { GameEvent, IsoStage, Tweener } from "../engine";
import type { Stations } from "./rules";
import { starsFor } from "./rules";
import type { Scene } from "./scene";
import { activeRuns, hudItems, MAX_OPEN, penaltyOf, type OrderRun, type SessionState } from "./state";
import { fill, titleOf } from "./text";
import { createView } from "./view";
import type { Labels, Spec } from "./types";

export interface FlowDeps {
  readonly stage: IsoStage;
  readonly tween: Tweener;
  readonly spec: Spec;
  readonly labels: Labels;
  readonly stations: Stations;
  readonly scene: Scene;
  readonly state: SessionState;
  readonly emit: (gameEvent: GameEvent) => void;
  readonly alive: () => boolean;
}

/**
 * The kitchen's clock and bookkeeping: orders arrive on the board (early
 * when nothing is left to do), their timers run and turn late, mistakes
 * use up the spare sago, finished orders are counted, and the level is won
 * when every order is done. The HUD is re-sent after every change.
 */
export function createFlow(deps: FlowDeps) {
  const { stage, spec, labels, stations, scene, state, emit, tween, alive } = deps;
  const { palette } = stage;
  const hasPots = !!spec.pots?.length;
  const view = createView(scene, spec, stations, labels, state);
  const quiet = { until: 0 };
  const toast = (text: string, tone: "good" | "bad" | "info") => {
    quiet.until = Date.now() + match(tone)
      .with("bad", () => 5000)
      .with("good", () => 3200)
      .otherwise(() => 2000);
    emit({ type: "toast", text, tone });
  };
  /** Hover notes wait while the last feedback is still worth reading. */
  const note = (text: string) => Date.now() >= quiet.until && emit({ type: "toast", text, tone: "info" });
  const changed = () => {
    emit({ type: "hud", items: hudItems(spec, state, labels) });
    view.sync();
  };
  const run = () => (state.chosen === null ? null : (state.runs[state.chosen] ?? null));
  const title = ({ index }: OrderRun) => titleOf(labels, stations, spec.orders[index], hasPots);
  const world = (local: THREE.Vector3) => scene.site.localToWorld(local.clone());
  const boardTop = () => world(new THREE.Vector3(scene.plan.panelAt.x, (scene.plan.panel.h + 0.6) * scene.plan.k, scene.plan.panelAt.z));

  /** Chooses the first open order when none (or a moving one) is chosen. */
  const autoChoose = () => {
    const current = run();
    if (current && current.status === "open") return;
    state.chosen = find(activeRuns(state), ({ status }) => status === "open")?.index ?? null;
  };

  const arrive = (orderRun: OrderRun) => {
    const { index } = orderRun;
    Object.assign(orderRun, { status: "open", arrived: state.clock, left: spec.orders[index].due });
    toast(fill(labels.arrive, { n: index + 1, title: title(orderRun) }), "info");
    autoChoose();
    changed();
  };

  const lose = (reason: string) => {
    if (state.isDone) return;
    state.isDone = true;
    changed();
    void tween.wait(1.2).then(() => alive() && emit({ type: "lose", reason }));
  };

  const win = () => {
    state.isDone = true;
    changed();
    const note = fill(labels.winNote, { late: state.late, wasted: state.wasted, wrong: state.wrong });
    void tween.wait(1.4).then(() => alive() && emit({ type: "win", stars: starsFor(penaltyOf(state), spec.stars), note }));
  };

  /** A mistake explained by the concept: it uses one spare batch; with none left the level is lost. */
  const penalize = (why: string, kind: "wasted" | "wrong") => {
    if (state.isDone) return;
    state[kind] += 1;
    shake(stage, 0.1, 0.3);
    floatText(stage, boardTop(), labels.floatWrong, palette.soga);
    toast(why, "bad");
    if (state.spare <= 0) return lose(fill(labels.loseSpare, { why }));
    state.spare -= 1;
    changed();
  };

  /** An order is done (served, rightly refused, or answered). */
  const complete = (orderRun: OrderRun, text: string, at: THREE.Vector3 | null, isGood = true) => {
    if (state.isDone) return;
    Object.assign(orderRun, { status: "done" });
    state.served += 1;
    if (isGood) {
      burst(stage, at ? world(at) : boardTop(), palette.gold, 26);
      floatText(stage, boardTop(), labels.floatDone, palette.sage);
      toast(text, "good");
    }
    autoChoose();
    changed();
    if (every(state.runs, ({ status }) => status === "done")) win();
  };

  /** Back to the board after a failed try: the line is cleared (a laid line stays). */
  const reopen = (orderRun: OrderRun) => {
    const order = spec.orders[orderRun.index];
    Object.assign(orderRun, { status: "open", route: order.kind === "make" && order.laid ? orderRun.route : [] });
    autoChoose();
    changed();
  };

  /** Advances the clock: arrivals, timers, lateness. */
  const tick = (deltaSeconds: number) => {
    if (state.isDone) return;
    const before = floor(state.clock);
    state.clock += deltaSeconds;
    const active = activeRuns(state);
    active.forEach((orderRun) => {
      orderRun.left -= deltaSeconds;
      if (orderRun.left > 0 || orderRun.isLate) return;
      Object.assign(orderRun, { isLate: true });
      state.late += 1;
      floatText(stage, boardTop(), labels.floatLate, palette.soga);
      toast(fill(labels.lateNote, { n: orderRun.index + 1 }), "info");
    });
    const next = find(sortBy(state.runs, ({ index }) => spec.orders[index].at), ({ status }) => status === "queued");
    const isIdle = !find(active, ({ status }) => status === "open");
    if (next && active.length < MAX_OPEN && (spec.orders[next.index].at <= state.clock || isIdle)) arrive(next);
    else if (floor(state.clock) !== before) changed();
  };

  return { ...deps, view, hasPots, toast, note, changed, run, title, world, autoChoose, penalize, complete, reopen, lose, tick };
}

export type Flow = ReturnType<typeof createFlow>;
