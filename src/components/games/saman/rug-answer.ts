import { constant } from "lodash-es";
import { match } from "ts-pattern";
import type { Flow } from "./flow";
import { dancersOnRug } from "./formation";
import type { Scene } from "./scene";
import type { SessionState } from "./state";
import { fill, whoOn } from "./text";
import type { Labels } from "./types";
import type { Formation } from "./formation";

const isDancerCountAboveTwo = (dancerCount: number) => dancerCount >= 2;

export interface RugAnswerContext {
  currentFormation: () => Formation;
  state: SessionState;
  name: (id: string) => string;
  information: Flow["information"];
  labels: Labels;
  floatAt: Flow["floatAt"];
  scene: Scene;
  synchronize: Flow["synchronize"];
  clap: Flow["clap"];
  toast: Flow["toast"];
  answerEmpty: Labels["answerEmpty"];
  answerShared: Labels["answerShared"];
  answerWrong: Labels["answerWrong"];
  mistake: Flow["mistake"];
}

export const createRugAnswer = ({
  currentFormation,
  state,
  name,
  information,
  labels,
  floatAt,
  scene,
  synchronize,
  clap,
  toast,
  answerEmpty,
  answerShared,
  answerWrong,
  mistake,
}: RugAnswerContext) => {
  /** Walk back: the called mat must name exactly one dancer. */
  const answer = (dancer: string) => {
    const form = currentFormation();
    const called = form.rugs[state.answered];
    if (!called) return;
    const there = dancersOnRug(form, called);
    const variables = { who: name(dancer), mat: name(called), others: whoOn(information(), labels, form, called) };
    if (there.length === 1 && there[0] === dancer) {
      state.answered += 1;
      floatAt(name(dancer), scene.dancerPosition(dancer));
      synchronize();
      if (state.answered >= form.rugs.length) return clap(false);
      return toast(fill(labels.answered, variables), "good");
    }
    const why = match(there.length)
      .with(0, constant(answerEmpty))
      .when(isDancerCountAboveTwo, constant(answerShared))
      .otherwise(constant(answerWrong));
    mistake(fill(why, variables), [called]);
  };

  return { answer };
};
