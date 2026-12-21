import * as THREE from "three";
import { constant, map, range, upperFirst } from "lodash-es";
import { match } from "ts-pattern";
import { floatText } from "../engine";
import { contextOf, goalOf } from "./context";
import type { Flow } from "./flow";
import { endless, laneSize } from "./order";
import { routeOf } from "./path";
import { goalMet, headOf, type StepContext, type StepVerdict } from "./rules";
import { solvable } from "./solver";
import { fill, panList } from "./text";
import type { Lanes, Pan, RakeRound } from "./types";
import type {
  WhenClueInput,
  WhenLaneInput,
  WhenOrderInput,
  WhenPromisedInput,
  WhenRakedInput,
} from "./rake-steps-types";

export interface RakeStepsContext {
  labels: Flow["labels"];
  name: (pan: Pan) => string;
  lane: (stepContext: StepContext, laneIndex: number) => string;
  specification: Flow["specification"];
  scene: Flow["scene"];
  alive: Flow["alive"];
  stage: Flow["stage"];
  world: Flow["world"];
  offset: number;
  tween: Flow["tween"];
  state: Flow["state"];
  changed: Flow["changed"];
  finishRound: Flow["finishRound"];
  toast: Flow["toast"];
  headPoint: Flow["headPoint"];
}

export const createRakeSteps = ({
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
}: RakeStepsContext) => {
  const whyOf = (stepVerdict: StepVerdict, stepContext: StepContext, pan: Pan): string => {
    const whenRaked = ({ number }: WhenRakedInput) => fill(labels.raked, { pan: name(pan), k: number });
    const whenGhost = () => fill(labels.ghost, { pan: name(pan) });
    const whenJump = () => fill(labels.jump, { pan: name(pan) });
    const whenLane = (x: WhenLaneInput) =>
      endless(stepContext.lanes)
        ? fill(labels.laneEndless, { lane: lane(stepContext, x.lane), pan: name(headOf(stepContext.path)) })
        : fill(labels.lane, { lane: lane(stepContext, x.lane), list: panList(specification, labels, x.left) });
    const whenOrder = (x: WhenOrderInput) =>
      fill(labels.order, { lane: lane(stepContext, x.lane), next: lane(stepContext, x.next) });
    const whenClue = ({ want, at, got }: WhenClueInput) => fill(labels.clue, { want, pan: name(at), k: got });
    const whenPromised = ({ got, at }: WhenPromisedInput) => fill(labels.promised, { k: got, pan: name(at) });
    return upperFirst(
      match(stepVerdict)
        .with({ kind: "raked" }, whenRaked)
        .with({ kind: "ghost" }, whenGhost)
        .with({ kind: "jump" }, whenJump)
        .with({ kind: "lane" }, whenLane)
        .with({ kind: "order" }, whenOrder)
        .with({ kind: "clue" }, whenClue)
        .with({ kind: "promised" }, whenPromised)
        .otherwise(constant(""))
    );
  };

  /** Floating tally numbers along lane 0 of an endless system, running on past the edge. */
  const showEndless = (lanes: Lanes, from: number) => {
    const { frame } = scene.plan;
    const at = (index: number) =>
      lanes === "cols"
        ? new THREE.Vector3(frame.x(0), 0.5, frame.z(index))
        : new THREE.Vector3(frame.x(index), 0.5, frame.z(0));
    const stop = (lanes === "cols" ? frame.rows : frame.columns) + 4;
    const scheduleTallyNumber = (index: number, position: number) => {
      const floatTallyNumber = () =>
        alive() &&
        floatText(
          stage,
          world(at(index)),
          index < stop ? String(offset + index) : labels.floatTrap,
          scene.palette.soga
        );
      return tween.wait(position * 0.2).then(floatTallyNumber);
    };
    map(range(from, stop + 1), scheduleTallyNumber);
    return { seconds: (stop - from) * 0.2 + 1.2, far: at(stop).setY(0) };
  };

  const advance = (rakeRound: RakeRound, stepContext: StepContext, pan: Pan, finished: number | null) => {
    const { trap, goal, done } = rakeRound;
    const from = headOf(state.path);
    Object.assign(state, { path: [...state.path, pan], hint: null });
    scene.walker.walk(routeOf(scene.plan.frame, from, pan).points);
    changed();
    const next = contextOf(specification, state, rakeRound);
    if (!trap && goalMet(state.path, goal, rakeRound.flags)) return finishRound(done);
    if (finished !== null) {
      toast(
        upperFirst(
          fill(labels.laneDone, { lane: lane(stepContext, finished), n: laneSize(stepContext.lanes, finished, 0) })
        ),
        "good"
      );
      return;
    }
    if (!trap && !solvable(next, goalOf(rakeRound))) toast(labels.deadEnd, "info");
  };

  /** Mas Hasan's row (or column) walks off the visible edge: Pak Rasyid follows it and never comes back. */
  const walkOff = ({ done }: RakeRound, stepContext: StepContext) => {
    state.isBusy = true;
    const run = showEndless(stepContext.lanes, state.path.length);
    scene.walker.walk([headPoint(), run.far]);
    changed();
    const finishWalk = () => alive() && finishRound(done, "info");
    void tween.wait(run.seconds).then(finishWalk);
  };

  return { whyOf, showEndless, advance, walkOff };
};
