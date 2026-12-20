import { find, lowerFirst } from "lodash-es";
import { match } from "ts-pattern";
import { contextOf, goalOf } from "./context";
import type { Flow } from "./flow";
import { endless, missedPan, samePan } from "./order";
import { routeOf } from "./path";
import { headOf, judgeStep, type StepContext } from "./rules";
import { hintStep } from "./solver";
import { fill, laneButton, laneName, panName } from "./text";
import type { Lanes, Pan, RakeRound } from "./types";
import { createRakeSteps } from "./rake-steps";

interface WhenOkInput {
  finished: number | null;
}

/**
 * Raking: a step to the next pan (it gets the next tally number), an undo,
 * a hint, choosing how the field is cut into lanes, and Mas Hasan's
 * endless row, which walks off the visible edge and never comes back.
 * Breaking a lane or Nurul's pencilled numbers on purpose is a mistake;
 * the same pan crossed while dragging is only skipped.
 */
export function createRake(flow: Flow) {
  const {
    specification,
    labels,
    scene,
    state,
    toast,
    changed,
    tween,
    stage,
    world,
    finishRound,
    headPoint,
    idle,
    penalize,
    alive,
  } = flow;
  const offset = specification.offset ?? 0;
  const name = (pan: Pan) => panName(specification, labels, pan);
  const lane = ({ lanes }: StepContext, laneIndex: number) => laneName(labels, lanes, laneIndex);
  const rakeRound = (): RakeRound | null => {
    const round = flow.round();
    return round.kind === "rake" ? round : null;
  };
  const { whyOf, showEndless, advance, walkOff } = createRakeSteps({
    labels,
    name,
    lane,
    specification,
    scene,
    alive,
    stage,
    world,
    offset,
    tween,
    state,
    changed,
    finishRound,
    toast,
    headPoint,
  });

  const step = (pan: Pan, isDeliberate: boolean) => {
    const currentRakeRound = rakeRound();
    if (!idle() || !currentRakeRound) return;
    if (!state.lanes) return isDeliberate ? toast(labels.needLanes, "info") : undefined;
    const context = contextOf(specification, state, currentRakeRound);
    const stepVerdict = judgeStep(context, pan);
    const whenOk = ({ finished }: WhenOkInput) => advance(currentRakeRound, context, pan, finished);
    const whenBack = () => undo();
    const whenTrap = () => walkOff(currentRakeRound, context);
    const whenAlreadyRaked = () =>
      isDeliberate && !samePan(pan, headOf(state.path)) && toast(whyOf(stepVerdict, context, pan), "info");
    const whenGhostOrJump = () => isDeliberate && toast(whyOf(stepVerdict, context, pan), "info");
    const otherwiseExplainStep = () =>
      isDeliberate &&
      (currentRakeRound.trap
        ? toast(whyOf(stepVerdict, context, pan), "info")
        : penalize(whyOf(stepVerdict, context, pan)));
    match(stepVerdict)
      .with({ kind: "ok" }, whenOk)
      .with({ kind: "back" }, whenBack)
      .with({ kind: "trap" }, whenTrap)
      .with({ kind: "raked" }, whenAlreadyRaked)
      .with({ kind: "ghost" }, { kind: "jump" }, whenGhostOrJump)
      .otherwise(otherwiseExplainStep);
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
      const hasFiniteLanes = (lanes: Lanes) => !endless(lanes);
      const good = find(currentRakeRound.choose ?? [], hasFiniteLanes) ?? "diagonals";
      state.hints += 1;
      toast(fill(labels.hintChoose, { lanes: lowerFirst(laneButton(labels, good)) }), "info");
      return changed();
    }
    const pan = hintStep(contextOf(specification, state, currentRakeRound), goalOf(currentRakeRound));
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
    penalize(
      fill(labels.chooseEndless, {
        lanes: lowerFirst(laneButton(labels, lanes)),
        lane: laneName(labels, lanes, 0),
        pan: name(missedPan(lanes)),
      })
    );
  };

  return { step, undo, hint, choose, whyOf };
}

export type Rake = ReturnType<typeof createRake>;
