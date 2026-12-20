import { constant, includes } from "lodash-es";
import { match } from "ts-pattern";
import { burst, floatText } from "../engine";
import { type Kid } from "./rules-climb";
import type { Context } from "./state";
import { fill } from "./text";
import type { ClimbSpecification } from "./types";
import type { ClimbView } from "./climb-view";
import type { ClimbRound } from "./types";

/** Where the climb stands: the round, the step, and what is lit or cut off. */
export interface ClimbProgress {
  roundIndex: number;
  stepIndex: number;
  lit: number[];
  dead: number[];
  lanterns: number;
  route: string;
  isBusy: boolean;
}

export interface ClimbStepsContext {
  otherState: ClimbProgress;
  changed: Context["changed"];
  rounds: ClimbSpecification["rounds"];
  finish: Context["finish"];
  alive: Context["alive"];
  state: Context["state"];
  openRound: (roundIndex: number) => void;
  tween: Context["tween"];
  view: ClimbView | null;
  stage: Context["stage"];
  scene: Context["scene"];
  labels: Context["labels"];
  round: () => ClimbRound;
  penalize: Context["penalize"];
  lab: (address: string) => string;
  showStep: () => void;
  kids: () => Kid[];
  toast: Context["toast"];
}

export const createClimbSteps = ({
  otherState,
  changed,
  rounds,
  finish,
  alive,
  state,
  openRound,
  tween,
  view,
  stage,
  scene,
  labels,
  round,
  penalize,
  lab,
  showStep,
  kids,
  toast,
}: ClimbStepsContext) => {
  const roundDone = () => {
    otherState.isBusy = true;
    changed();
    if (otherState.roundIndex + 1 >= rounds.length) return finish();
    const openNextRound = () => {
      if (!alive() || state.isDone) return;
      otherState.isBusy = false;
      openRound(otherState.roundIndex + 1);
    };
    void tween.wait(1.6).then(openNextRound);
  };

  const deadEnd = async (index: number, { symbol, count }: Kid) => {
    otherState.isBusy = true;
    await view?.deadEnd(index);
    if (!alive()) return;
    Object.assign(otherState, { isBusy: false, dead: [...otherState.dead, index], lit: [...otherState.lit, index] });
    if (view)
      floatText(
        stage,
        scene.site.localToWorld(view.kidPoint(index).setY(view.kidPoint(index).y + 1)),
        labels.floatDead,
        stage.palette.soga
      );
    const why = match(round().kind)
      .with("konig", constant(labels.whyDeadEnd))
      .with("wide", constant(labels.whyWideDead))
      .otherwise(constant(labels.whyFiniteDead));
    penalize(fill(why, { s: lab(otherState.route + symbol), n: typeof count === "number" ? count : 0 }));
    showStep();
  };

  const climbKid = async (index: number) => {
    const kid = kids()[index];
    if (!kid || otherState.isBusy || state.isBusy) return;
    if (kid.count === "cut") return toast(labels.noteCut, "info");
    if (includes(otherState.dead, index))
      return toast(fill(labels.noteDead, { s: lab(otherState.route + kid.symbol) }), "info");
    if (kid.count !== "inf") return deadEnd(index, kid);
    otherState.isBusy = true;
    await view?.climbTo(index, lab(otherState.route + kid.symbol));
    if (!alive()) return;
    Object.assign(otherState, {
      isBusy: false,
      route: otherState.route + kid.symbol,
      stepIndex: otherState.stepIndex + 1,
      lit: [],
      dead: [],
    });
    if (view) burst(stage, scene.site.localToWorld(view.current()), stage.palette.gold, 10);
    if (otherState.stepIndex < round().steps.length) return showStep();
    toast(fill(labels.climbTop, { h: otherState.stepIndex, s: lab(otherState.route) }), "good");
    roundDone();
  };

  const reveal = (index: number) => {
    const kid = kids()[index];
    if (!kid || otherState.isBusy || !kid.isFog || includes(otherState.lit, index)) return;
    if (otherState.lanterns <= 0) return toast(labels.noLanterns, "info");
    Object.assign(otherState, { lanterns: otherState.lanterns - 1, lit: [...otherState.lit, index] });
    toast(
      kid.count === "inf"
        ? labels.revealInf
        : fill(labels.revealFinite, { n: typeof kid.count === "number" ? kid.count : 0 }),
      "info"
    );
    showStep();
  };

  const declare = () => {
    if (otherState.isBusy || state.isBusy) return;
    if (round().kind === "konig") return penalize(labels.whyDeclareKonig);
    toast(round().kind === "wide" ? labels.declareWide : labels.declareFinite, "good");
    roundDone();
  };

  return { climbKid, reveal, declare };
};
