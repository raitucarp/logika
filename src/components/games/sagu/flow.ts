import * as THREE from "three";
import { every, find, floor, sortBy } from "lodash-es";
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
  stage: IsoStage;
  tween: Tweener;
  spec: Spec;
  labels: Labels;
  stations: Stations;
  scene: Scene;
  state: SessionState;
  emit: (e: GameEvent) => void;
  alive: () => boolean;
}

/**
 * The kitchen's clock and bookkeeping: orders arrive on the board (early
 * when nothing is left to do), their timers run and turn late, mistakes
 * use up the spare sago, finished orders are counted, and the level is won
 * when every order is done. The HUD is re-sent after every change.
 */
export function createFlow(d: FlowDeps) {
  const { stage, spec, labels, stations, scene, state, emit } = d;
  const { palette } = stage;
  const pots = !!spec.pots?.length;
  const view = createView(scene, spec, stations, labels, state);
  const quiet = { until: 0 };
  const toast = (text: string, tone: "good" | "bad" | "info") => {
    quiet.until = Date.now() + (tone === "bad" ? 5000 : tone === "good" ? 3200 : 2000);
    emit({ type: "toast", text, tone });
  };
  /** Hover notes wait while the last feedback is still worth reading. */
  const note = (text: string) => Date.now() >= quiet.until && emit({ type: "toast", text, tone: "info" });
  const changed = () => {
    emit({ type: "hud", items: hudItems(spec, state, labels) });
    view.sync();
  };
  const run = () => (state.chosen === null ? null : (state.runs[state.chosen] ?? null));
  const title = (r: OrderRun) => titleOf(labels, stations, spec.orders[r.index], pots);
  const world = (local: THREE.Vector3) => scene.site.localToWorld(local.clone());
  const boardTop = () => world(new THREE.Vector3(scene.plan.panelAt.x, (scene.plan.panel.h + 0.6) * scene.plan.k, scene.plan.panelAt.z));

  /** Chooses the first open order when none (or a moving one) is chosen. */
  const autoChoose = () => {
    const cur = run();
    if (cur && cur.status === "open") return;
    state.chosen = find(activeRuns(state), (r) => r.status === "open")?.index ?? null;
  };

  const arrive = (r: OrderRun) => {
    Object.assign(r, { status: "open", arrived: state.clock, left: spec.orders[r.index].due });
    toast(fill(labels.arrive, { n: r.index + 1, title: title(r) }), "info");
    autoChoose();
    changed();
  };

  const lose = (reason: string) => {
    if (state.done) return;
    state.done = true;
    changed();
    void d.tween.wait(1.2).then(() => d.alive() && emit({ type: "lose", reason }));
  };

  const win = () => {
    state.done = true;
    changed();
    const note = fill(labels.winNote, { late: state.late, wasted: state.wasted, wrong: state.wrong });
    void d.tween.wait(1.4).then(() => d.alive() && emit({ type: "win", stars: starsFor(penaltyOf(state), spec.stars), note }));
  };

  /** A mistake explained by the concept: it uses one spare batch; with none left the level is lost. */
  const penalize = (why: string, kind: "wasted" | "wrong") => {
    if (state.done) return;
    state[kind] += 1;
    shake(stage, 0.1, 0.3);
    floatText(stage, boardTop(), labels.floatWrong, palette.soga);
    toast(why, "bad");
    if (state.spare <= 0) return lose(fill(labels.loseSpare, { why }));
    state.spare -= 1;
    changed();
  };

  /** An order is done (served, rightly refused, or answered). */
  const complete = (r: OrderRun, text: string, at: THREE.Vector3 | null, good = true) => {
    if (state.done) return;
    Object.assign(r, { status: "done" });
    state.served += 1;
    if (good) {
      burst(stage, at ? world(at) : boardTop(), palette.gold, 26);
      floatText(stage, boardTop(), labels.floatDone, palette.sage);
      toast(text, "good");
    }
    autoChoose();
    changed();
    if (every(state.runs, (x) => x.status === "done")) win();
  };

  /** Back to the board after a failed try: the line is cleared (a laid line stays). */
  const reopen = (r: OrderRun) => {
    const o = spec.orders[r.index];
    Object.assign(r, { status: "open", route: o.kind === "make" && o.laid ? r.route : [] });
    autoChoose();
    changed();
  };

  /** Advances the clock: arrivals, timers, lateness. */
  const tick = (dt: number) => {
    if (state.done) return;
    const before = floor(state.clock);
    state.clock += dt;
    const active = activeRuns(state);
    active.forEach((r) => {
      r.left -= dt;
      if (r.left > 0 || r.late) return;
      Object.assign(r, { late: true });
      state.late += 1;
      floatText(stage, boardTop(), labels.floatLate, palette.soga);
      toast(fill(labels.lateNote, { n: r.index + 1 }), "info");
    });
    const next = find(sortBy(state.runs, (r) => spec.orders[r.index].at), (r) => r.status === "queued");
    const idle = !find(active, (r) => r.status === "open");
    if (next && active.length < MAX_OPEN && (spec.orders[next.index].at <= state.clock || idle)) arrive(next);
    else if (floor(state.clock) !== before) changed();
  };

  return { ...d, view, pots, toast, note, changed, run, title, world, autoChoose, penalize, complete, reopen, lose, tick };
}

export type Flow = ReturnType<typeof createFlow>;
