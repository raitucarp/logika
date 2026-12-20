import type * as THREE from "three";
import { match } from "ts-pattern";
import type { Flow } from "./flow";
import type { KeyId } from "./panel-plan-rows";
import { answerOf, probeAt, type Probe } from "./sets";
import type { SessionState } from "./state";
import { fill, probeText } from "./text";
import type { AturanStep, Labels } from "./types";
import type { Card } from "./types";

interface IsGagalAndGagalInput {
  want: number | "gagal";
  said: number | "gagal";
}

interface ShouldFailInput {
  want: number | "gagal";
}

interface HasClaimedFailureInput {
  said: number | "gagal";
}

type RowSet = AturanStep["rows"][number]["set"];
type ReadRowSets = (aturanStep: AturanStep) => [RowSet, RowSet];

export interface ClaimVerdictContext {
  state: SessionState;
  astep: () => AturanStep;
  card: () => Card | null;
  sets: ReadRowSets;
  labels: Labels;
  words: (aturanStep: AturanStep) => [string, string, ...string[]];
  panelAt: (id: KeyId) => THREE.Vector3 | null;
  toast: Flow["toast"];
  checkCaught: Labels["checkCaught"];
  synchronize: Flow["synchronize"];
  mistake: Flow["mistake"];
  checkMissed: Labels["checkMissed"];
  checkFalseFail: Labels["checkFalseFail"];
  finish: Flow["finish"];
  ruleDone: Labels["ruleDone"];
  good: Flow["good"];
  floatOk: Labels["floatOk"];
  checkOk: Labels["checkOk"];
  ask: (index: number) => void;
  later: Flow["later"];
  checkWrong: Labels["checkWrong"];
}

export const createClaimVerdict = ({
  state,
  astep,
  card,
  sets,
  labels,
  words,
  panelAt,
  toast,
  checkCaught,
  synchronize,
  mistake,
  checkMissed,
  checkFalseFail,
  finish,
  ruleDone,
  good,
  floatOk,
  checkOk,
  ask,
  later,
  checkWrong,
}: ClaimVerdictContext) => {
  /** The rule broke at a check: cross it out and choose again. */
  const drop = () => {
    Object.assign(state, {
      crossed: [...state.crossed, state.card ?? -1],
      card: null,
      checking: null,
      broken: state.broken + 1,
      buffer: "",
    });
  };

  const verdict = (said: number | "gagal") => {
    const aturanStep = astep();
    const currentCard = card();
    const { checking } = state;
    if (!currentCard || checking === null) return;
    const check = aturanStep.checks[checking];
    const probe = probeAt(currentCard.rule, sets(aturanStep), check.side, check.position) as Probe;
    const want = answerOf(probe);
    const detail = probeText(labels, words(aturanStep), check.side, check.position, probe);
    state.far = { side: check.side, position: check.position, probe };
    const at = panelAt(said === "gagal" ? "b" : "a");
    const isGagalAndGagal = ({ want: wanted, said: x }: IsGagalAndGagalInput) => wanted === "gagal" && x === "gagal";
    const whenGagalAndGagal = () => {
      drop();
      toast(fill(checkCaught, { detail }), "good");
      synchronize();
    };
    const shouldFail = ({ want: wanted }: ShouldFailInput) => wanted === "gagal";
    const whenFailureMissed = () => {
      drop();
      mistake(fill(checkMissed, { detail }), null, at);
    };
    const hasClaimedFailure = ({ said: x }: HasClaimedFailureInput) => x === "gagal";
    const whenFailureFalselyClaimed = () => {
      state.far = { side: check.side, position: check.position, probe: null };
      mistake(fill(checkFalseFail, { detail }), null, at);
    };
    const isCorrectAnswer = ({ want: wanted, said: x }: IsGagalAndGagalInput) => wanted === x;
    const whenAnsweredCorrectly = () => {
      if (checking + 1 >= aturanStep.checks.length) return void finish(currentCard.why ?? ruleDone, null, at);
      good(at, floatOk, null);
      toast(fill(checkOk, { detail }), "good");
      const askNextCheck = () => ask(checking + 1);
      void later(1.6, askNextCheck);
    };
    const otherwiseWrongAnswer = () => {
      state.far = { side: check.side, position: check.position, probe: null };
      state.buffer = "";
      mistake(fill(checkWrong, { detail }), null, at);
    };
    match({ want, said })
      .when(isGagalAndGagal, whenGagalAndGagal)
      .when(shouldFail, whenFailureMissed)
      .when(hasClaimedFailure, whenFailureFalselyClaimed)
      .when(isCorrectAnswer, whenAnsweredCorrectly)
      .otherwise(otherwiseWrongAnswer);
  };

  return { verdict };
};
