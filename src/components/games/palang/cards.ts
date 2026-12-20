import { constant, includes } from "lodash-es";
import { match } from "ts-pattern";
import type { Flow } from "./flow";
import { onOwn, seenAt, type Answer } from "./rules";
import type { Scene } from "./scene";
import type { Option, SessionState } from "./state";
import { abarFact, fill, ownFact, tagOf } from "./text";
import type { CobaStep, HitungStep, JebakStep, Labels, PilihStep, Specification, TebakStep, TudingStep } from "./types";
import type { Tone } from "./card-games";
import { createCardGames } from "./card-games";
import type {
  WhenCobaAndMustahilInput,
  WhenHitungAndCardInput,
  WhenHouseAnswerInput,
  WhenPilihAndPilihInput,
  WhenTebakAndClueInput,
  WhenTudingAndAnswerInput,
} from "./card-answers";
import { createClueCards } from "./clue-cards";

/**
 * What a plaque does: opens or rereads a clue, answers Mpok Romlah's claim,
 * declares "impossible" while trying, hands out or picks list cards while
 * counting and trapping, or answers a riddle.
 */
export function createCards(
  specification: Specification,
  labels: Labels,
  state: SessionState,
  flow: Flow,
  scene: Scene
) {
  const { where, cellAt, layer } = scene;
  const { tags } = specification;
  const { mistake, good, finish, toast, reveal, idle } = flow;
  const length = tags.length;
  const tagAt = (x: number) => tagOf(tags, x);
  const at = (plaqueIndex: number) => where({ plaque: plaqueIndex }) ?? cellAt(-1);
  const lit = (plaqueIndex: number, tone: Tone) => ({ cells: [], plaques: [plaqueIndex], tone });
  const wrong = (plaqueIndex: number, why: string) => {
    state.tried = [...state.tried, plaqueIndex];
    mistake(why, at(plaqueIndex), lit(plaqueIndex, "bad"));
  };
  const { hitung, jebak } = createCardGames({
    labels,
    tags,
    length,
    state,
    tagAt,
    mistake,
    at,
    lit,
    toast,
    good,
    wrong,
    finish,
  });
  const { clue, mustahil } = createClueCards({ toast, labels, tags, state, good, at, lit, tagAt, reveal, finish });

  const answer = (tudingStep: TudingStep, answer: Answer, plaqueIndex: number) => {
    const { far, x } = tudingStep;
    const tag = tagOf(tags, x, far);
    const isOn = x >= 0 && onOwn(state.truth, x);
    const variables = { h: tag, far: far ?? "", fact: ownFact(labels, tag, isOn), abar: abarFact(labels, tag, !isOn) };
    const right = (text: string) => {
      state.isUnmasked = true;
      finish(text, x >= 0 ? cellAt(-1, x) : at(plaqueIndex));
    };
    const whenFar = () => right(fill(labels.tudingFar, variables));
    const whenNone = () => wrong(plaqueIndex, fill(labels.tudingNone, variables));
    const whenHouseAnswer = ({ y }: WhenHouseAnswerInput) => {
      if (y === x) return right(fill(labels.tudingOk, variables));
      const seen = seenAt(state.known, state.diagonal, x, y);
      const cellVariables = {
        ...variables,
        h2: tagAt(y),
        member: fill(state.known[x]?.[y] ? labels.memberIn : labels.memberOut, { h: tag, h2: tagAt(y) }),
        abar2: abarFact(labels, tagAt(y), state.diagonal[y] === false),
      };
      if (seen === "differ") return right(fill(labels.tudingOk, variables));
      wrong(plaqueIndex, fill(seen === "agree" ? labels.tudingAgree : labels.tudingUnknown, cellVariables));
    };
    match(answer)
      .with({ kind: "far" }, whenFar)
      .with({ kind: "none" }, whenNone)
      .with({ kind: "at" }, whenHouseAnswer)
      .exhaustive();
  };

  const pilih = ({ answer, why }: PilihStep, index: number, plaqueIndex: number) =>
    index === answer
      ? finish(why[index] ?? "", at(plaqueIndex), lit(plaqueIndex, "good"))
      : wrong(plaqueIndex, fill(labels.pilihWrong, { why: why[index] ?? "" }));

  const choose = (plaqueIndex: number) => {
    const option: Option | undefined = state.options[plaqueIndex];
    if (!idle() || !option || includes(state.tried, plaqueIndex)) return;
    layer.board?.plaques.plaques[plaqueIndex]?.strike();
    const whenTebakAndClue = ([step, x]: readonly [TebakStep, WhenTebakAndClueInput]) =>
      clue(step, x.index, plaqueIndex);
    const whenTudingAndAnswer = ([step, x]: readonly [TudingStep, WhenTudingAndAnswerInput]) =>
      answer(step, x.answer, plaqueIndex);
    const whenCobaAndMustahil = ([step]: readonly [CobaStep, WhenCobaAndMustahilInput]) => mustahil(step, plaqueIndex);
    const whenHitungAndCard = ([step, x]: readonly [HitungStep, WhenHitungAndCardInput]) =>
      hitung(step, x.index, plaqueIndex);
    const whenJebakAndCard = ([step, x]: readonly [JebakStep, WhenHitungAndCardInput]) =>
      jebak(step, x.index, plaqueIndex);
    const whenPilihAndPilih = ([step, x]: readonly [PilihStep, WhenPilihAndPilihInput]) =>
      pilih(step, x.index, plaqueIndex);
    match([flow.step(), option] as const)
      .with([{ kind: "tebak" }, { kind: "clue" }], whenTebakAndClue)
      .with([{ kind: "tuding" }, { kind: "answer" }], whenTudingAndAnswer)
      .with([{ kind: "coba" }, { kind: "mustahil" }], whenCobaAndMustahil)
      .with([{ kind: "hitung" }, { kind: "card" }], whenHitungAndCard)
      .with([{ kind: "jebak" }, { kind: "card" }], whenJebakAndCard)
      .with([{ kind: "pilih" }, { kind: "pilih" }], whenPilihAndPilih)
      .otherwise(constant(undefined));
  };

  return { choose };
}

export type Cards = ReturnType<typeof createCards>;
