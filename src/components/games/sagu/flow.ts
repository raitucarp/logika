import * as THREE from "three";
import { constant, find, floor, sortBy } from "lodash-es";
import { match } from "ts-pattern";
import { floatText } from "../engine";
import type { GameEvent, IsometricStage, Tweener } from "../engine";
import type { Stations } from "./stations";
import type { Scene } from "./scene";
import { activeRuns, hudItems, MAX_OPEN, type OrderRun, type SessionState } from "./state";
import { fill, titleOf } from "./text";
import { createView } from "./view";
import type { Labels, Specification } from "./types";
import type { ToastTone } from "../engine/types";
import { createFlowVerdicts } from "./flow-verdicts";

export interface FlowDependencies {
  readonly stage: IsometricStage;
  readonly tween: Tweener;
  readonly specification: Specification;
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
export function createFlow(dependencies: FlowDependencies) {
  const { stage, specification, labels, stations, scene, state, emit, tween, alive } = dependencies;
  const { palette } = stage;
  const hasPots = !!specification.pots?.length;
  const view = createView(scene, specification, stations, labels, state);
  const quiet = { until: 0 };
  const toast = (text: string, tone: ToastTone) => {
    quiet.until =
      Date.now() + match(tone).with("bad", constant(5000)).with("good", constant(3200)).otherwise(constant(2000));
    emit({ type: "toast", text, tone });
  };
  /** Hover notes wait while the last feedback is still worth reading. */
  const note = (text: string) => Date.now() >= quiet.until && emit({ type: "toast", text, tone: "info" });
  const changed = () => {
    emit({ type: "hud", items: hudItems(specification, state, labels) });
    view.synchronize();
  };
  const run = () => (state.chosen === null ? null : (state.runs[state.chosen] ?? null));
  const title = ({ index }: OrderRun) => titleOf(labels, stations, specification.orders[index], hasPots);
  const world = (local: THREE.Vector3) => scene.site.localToWorld(local.clone());
  const boardTop = () =>
    world(
      new THREE.Vector3(
        scene.plan.panelAt.x,
        (scene.plan.panel.height + 0.6) * scene.plan.textScale,
        scene.plan.panelAt.z
      )
    );

  /** Chooses the first open order when none (or a moving one) is chosen. */
  const autoChoose = () => {
    const current = run();
    if (current && current.status === "open") return;
    const isOpen = ({ status }: OrderRun) => status === "open";
    state.chosen = find(activeRuns(state), isOpen)?.index ?? null;
  };

  const arrive = (orderRun: OrderRun) => {
    const { index } = orderRun;
    Object.assign(orderRun, { status: "open", arrived: state.clock, left: specification.orders[index].due });
    toast(fill(labels.arrive, { n: index + 1, title: title(orderRun) }), "info");
    autoChoose();
    changed();
  };
  const { lose, penalize, complete } = createFlowVerdicts({
    state,
    changed,
    alive,
    emit,
    tween,
    labels,
    specification,
    stage,
    boardTop,
    palette,
    toast,
    world,
    autoChoose,
  });

  /** Back to the board after a failed try: the line is cleared (a laid line stays). */
  const reopen = (orderRun: OrderRun) => {
    const order = specification.orders[orderRun.index];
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
    const countDownOrder = (orderRun: OrderRun) => {
      orderRun.left -= deltaSeconds;
      if (orderRun.left > 0 || orderRun.isLate) return;
      Object.assign(orderRun, { isLate: true });
      state.late += 1;
      floatText(stage, boardTop(), labels.floatLate, palette.soga);
      toast(fill(labels.lateNote, { n: orderRun.index + 1 }), "info");
    };
    active.forEach(countDownOrder);
    const readArrivalTime = ({ index }: OrderRun) => specification.orders[index].at;
    const isQueued = ({ status }: OrderRun) => status === "queued";
    const next = find(sortBy(state.runs, readArrivalTime), isQueued);
    const isOpen = ({ status }: OrderRun) => status === "open";
    const isIdle = !find(active, isOpen);
    if (next && active.length < MAX_OPEN && (specification.orders[next.index].at <= state.clock || isIdle)) {
      arrive(next);
      return;
    }
    if (floor(state.clock) !== before) changed();
  };

  return {
    ...dependencies,
    view,
    hasPots,
    toast,
    note,
    changed,
    run,
    title,
    world,
    autoChoose,
    penalize,
    complete,
    reopen,
    lose,
    tick,
  };
}

export type Flow = ReturnType<typeof createFlow>;
