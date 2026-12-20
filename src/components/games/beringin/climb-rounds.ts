import { constant, includes, map } from "lodash-es";
import { match } from "ts-pattern";
import { climbChip } from "./climb-text";
import type { KidState } from "./climb-kids";
import { type Kid } from "./rules-climb";
import { type Context } from "./state";
import { type ClimbProgress } from "./climb-steps";
import type { ClimbRound } from "./types";
import type { ClimbView } from "./climb-view";

const whenCut = () => "cut" as const;

const whenDead = () => "dead" as const;

const whenFog = () => "fog" as const;

const otherwiseOpenKid = () => "open" as const;

export interface ClimbRoundsContext {
  otherState: ClimbProgress;
  kids: () => Kid[];
  lab: (address: string) => string;
  labels: Context["labels"];
  view: ClimbView | null;
  round: () => ClimbRound;
  changed: Context["changed"];
  toast: Context["toast"];
}

export const createClimbRounds = ({
  otherState,
  kids,
  lab,
  labels,
  view,
  round,
  changed,
  toast,
}: ClimbRoundsContext) => {
  const stateOf = ({ count, isFog }: Kid, index: number): KidState =>
    match({
      isCut: count === "cut",
      isDead: includes(otherState.dead, index),
      isFog: isFog && !includes(otherState.lit, index),
    })
      .with({ isCut: true }, whenCut)
      .with({ isDead: true }, whenDead)
      .with({ isFog: true }, whenFog)
      .otherwise(otherwiseOpenKid);

  const showStep = () => {
    const indices = kids();
    const describeClimbKid = (kid: Kid, index: number) => ({
      label: lab(otherState.route + kid.symbol),
      chip: climbChip(labels, kid, stateOf(kid, index)),
      state: stateOf(kid, index),
    });
    view?.showKids(map(indices, describeClimbKid), round().kind === "wide");
    changed();
  };

  const openRound = (roundIndex: number) => {
    Object.assign(otherState, { roundIndex, stepIndex: 0, lit: [], dead: [], route: "" });
    view?.reset(lab(""));
    showStep();
    toast(
      match(round().kind)
        .with("konig", constant(labels.introKonig))
        .with("wide", constant(labels.introWide))
        .otherwise(constant(labels.introFinite)),
      "info"
    );
  };

  return { showStep, openRound };
};
