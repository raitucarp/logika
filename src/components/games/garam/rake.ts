import * as THREE from "three";
import { find, lowerFirst, map, range, upperFirst } from "lodash-es";
import { match } from "ts-pattern";
import { floatText } from "../engine";
import { ctxOf, goalOf } from "./context";
import type { Flow } from "./flow";
import { endless, laneSize, missedPan, samePan } from "./order";
import { routeOf } from "./path";
import { goalMet, headOf, judgeStep, type StepContext, type StepVerdict } from "./rules";
import { hintStep, solvable } from "./solver";
import { fill, laneButton, laneName, panList, panName } from "./text";
import type { Lanes, Pan, RakeRound } from "./types";

/**
 * Raking: a step to the next pan (it gets the next tally number), an undo,
 * a hint, choosing how the field is cut into lanes, and Mas Hasan's
 * endless row, which walks off the visible edge and never comes back.
 * Breaking a lane or Nurul's pencilled numbers on purpose is a mistake;
 * the same pan crossed while dragging is only skipped.
 */
export function createRake(flow: Flow) {
  const { spec, labels, scene, state, toast, changed, tween, stage, world, finishRound, headPoint, idle, penalize, alive } = flow;
  const offset = spec.offset ?? 0;
  const name = (pan: Pan) => panName(spec, labels, pan);
  const lane = ({ lanes }: StepContext, k: number) => laneName(labels, lanes, k);
  const rakeRound = (): RakeRound | null => {
    const round = flow.round();
    return round.kind === "rake" ? round : null;
  };

  const whyOf = (stepVerdict: StepVerdict, stepContext: StepContext, pan: Pan): string =>
    upperFirst(
      match(stepVerdict)
        .with({ kind: "raked" }, ({ number }) => fill(labels.raked, { pan: name(pan), k: number }))
        .with({ kind: "ghost" }, () => fill(labels.ghost, { pan: name(pan) }))
        .with({ kind: "jump" }, () => fill(labels.jump, { pan: name(pan) }))
        .with({ kind: "lane" }, (x) =>
          endless(stepContext.lanes)
            ? fill(labels.laneEndless, { lane: lane(stepContext, x.lane), pan: name(headOf(stepContext.path)) })
            : fill(labels.lane, { lane: lane(stepContext, x.lane), list: panList(spec, labels, x.left) })
        )
        .with({ kind: "order" }, (x) => fill(labels.order, { lane: lane(stepContext, x.lane), next: lane(stepContext, x.next) }))
        .with({ kind: "clue" }, ({ want, at, got }) => fill(labels.clue, { want, pan: name(at), k: got }))
        .with({ kind: "promised" }, ({ got, at }) => fill(labels.promised, { k: got, pan: name(at) }))
        .otherwise(() => "")
    );

  /** Floating tally numbers along lane 0 of an endless system, running on past the edge. */
  const showEndless = (lanes: Lanes, from: number) => {
    const { frame } = scene.plan;
    const at = (j: number) => (lanes === "cols" ? new THREE.Vector3(frame.x(0), 0.5, frame.z(j)) : new THREE.Vector3(frame.x(j), 0.5, frame.z(0)));
    const stop = (lanes === "cols" ? frame.rows : frame.cols) + 4;
    map(range(from, stop + 1), (index, position) =>
      tween.wait(position * 0.2).then(() => alive() && floatText(stage, world(at(index)), index < stop ? String(offset + index) : labels.floatTrap, scene.palette.soga))
    );
    return { seconds: (stop - from) * 0.2 + 1.2, far: at(stop).setY(0) };
  };

  const advance = (rakeRound: RakeRound, stepContext: StepContext, pan: Pan, finished: number | null) => {
    const { trap, goal, done } = rakeRound;
    const from = headOf(state.path);
    Object.assign(state, { path: [...state.path, pan], hint: null });
    scene.walker.walk(routeOf(scene.plan.frame, from, pan).points);
    changed();
    const next = ctxOf(spec, state, rakeRound);
    if (!trap && goalMet(state.path, goal, rakeRound.flags)) return finishRound(done);
    if (finished !== null) toast(upperFirst(fill(labels.laneDone, { lane: lane(stepContext, finished), n: laneSize(stepContext.lanes, finished, 0) })), "good");
    else if (!trap && !solvable(next, goalOf(rakeRound))) toast(labels.deadEnd, "info");
  };

  /** Mas Hasan's row (or column) walks off the visible edge: Pak Rasyid follows it and never comes back. */
  const walkOff = ({ done }: RakeRound, stepContext: StepContext) => {
    state.isBusy = true;
    const run = showEndless(stepContext.lanes, state.path.length);
    scene.walker.walk([headPoint(), run.far]);
    changed();
    void tween.wait(run.seconds).then(() => alive() && finishRound(done, "info"));
  };

  const step = (pan: Pan, isDeliberate: boolean) => {
    const currentRakeRound = rakeRound();
    if (!idle() || !currentRakeRound) return;
    if (!state.lanes) return isDeliberate ? toast(labels.needLanes, "info") : undefined;
    const context = ctxOf(spec, state, currentRakeRound);
    const stepVerdict = judgeStep(context, pan);
    match(stepVerdict)
      .with({ kind: "ok" }, ({ finished }) => advance(currentRakeRound, context, pan, finished))
      .with({ kind: "back" }, () => undo())
      .with({ kind: "trap" }, () => walkOff(currentRakeRound, context))
      .with({ kind: "raked" }, () => isDeliberate && !samePan(pan, headOf(state.path)) && toast(whyOf(stepVerdict, context, pan), "info"))
      .with({ kind: "ghost" }, { kind: "jump" }, () => isDeliberate && toast(whyOf(stepVerdict, context, pan), "info"))
      .otherwise(() => isDeliberate && (currentRakeRound.trap ? toast(whyOf(stepVerdict, context, pan), "info") : penalize(whyOf(stepVerdict, context, pan))));
  };

  function undo() {
    if (!idle() || !rakeRound()) return;
    if (state.path.length <= Math.max(1, state.base)) return toast(labels.undoFloor, "info");
    const last = headOf(state.path);
    const path = state.path.slice(0, -1);
    Object.assign(state, { path, undos: state.undos + 1, hint: null });
    scene.walker.walk(routeOf(scene.plan.frame, last, headOf(path)).points);
    toast(fill(labels.undone, { pan: name(last), k: offset + path.length }), "info");
    changed();
  }

  const hint = () => {
    const currentRakeRound = rakeRound();
    if (!idle() || !currentRakeRound) return;
    if (!state.lanes) {
      const good = find(currentRakeRound.choose ?? [], (lanes) => !endless(lanes)) ?? "diagonals";
      state.hints += 1;
      toast(fill(labels.hintChoose, { lanes: lowerFirst(laneButton(labels, good)) }), "info");
      return changed();
    }
    const pan = hintStep(ctxOf(spec, state, currentRakeRound), goalOf(currentRakeRound));
    if (!pan) return toast(labels.deadEnd, "info");
    Object.assign(state, { hint: pan, hints: state.hints + 1 });
    toast(`${fill(labels.hintStep, { pan: name(pan) })} ${currentRakeRound.hint}`, "info");
    changed();
  };

  const choose = (lanes: Lanes) => {
    const currentRakeRound = rakeRound();
    if (!idle() || !currentRakeRound || state.lanes) return;
    if (!endless(lanes)) {
      state.lanes = lanes;
      toast(fill(labels.chose, { lanes: laneButton(labels, lanes) }), "good");
      return changed();
    }
    showEndless(lanes, 0);
    penalize(fill(labels.chooseEndless, { lanes: lowerFirst(laneButton(labels, lanes)), lane: laneName(labels, lanes, 0), pan: name(missedPan(lanes)) }));
  };

  return { step, undo, hint, choose, whyOf };
}

export type Rake = ReturnType<typeof createRake>;
