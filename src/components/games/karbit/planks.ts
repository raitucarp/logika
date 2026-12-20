import { constant, includes, map, max } from "lodash-es";
import { match } from "ts-pattern";
import type { PlankLook } from "./board";
import type { Round } from "./rounds";
import type { SessionState, Target } from "./state";
import { fill } from "./text";
import type { Labels, Option } from "./types";

/**
 * The planks in front of the firing sheet. In a volley: Mulai (Ulangi
 * after a volley with mistakes) and the tempo switch. In a judgement: one
 * plank per answer; a wrong answer stays greyed out.
 */

export interface PlankItem {
  readonly text: string;
  readonly look: PlankLook;
  readonly target: Target;
}

const tempoText = ({ tempoSign, tempoSlow, tempoNormal }: Labels, isSlow: boolean) =>
  fill(tempoSign, { t: isSlow ? tempoSlow : tempoNormal });

const listOptionText = ({ text }: Option) => [text];

/** Every text a round's planks may show, one list per plank (for measuring). */
export const plankTexts = (labels: Labels, round: Round): string[][] =>
  round.kind === "timbang"
    ? map(round.step.options, listOptionText)
    : [
        [labels.startSign, labels.againSign],
        [tempoText(labels, false), tempoText(labels, true)],
      ];

/** Most planks any round shows. */
export const maxPlanksOf = (labels: Labels, rounds: Round[]) => {
  const readRoundLength = (round: Round) => plankTexts(labels, round).length;
  return max(map(rounds, readRoundLength)) ?? 2;
};

export function plankItems(labels: Labels, round: Round, state: SessionState): (PlankItem | null)[] {
  const { againSign, startSign } = labels;
  const hot = ({ button, option }: Target) =>
    !!state.hover && state.hover.button === button && state.hover.option === option;
  const look = (target: Target, isStruck = false) => {
    const isHotPlank = () => hot(target);
    return match(isStruck)
      .returnType<PlankLook>()
      .when(constant(isStruck), constant("struck"))
      .when(isHotPlank, constant("hot"))
      .otherwise(constant("plain"));
  };
  if (round.kind === "timbang") {
    if (state.phase !== "timbang") return [];
    const createOptionPlank = (option: Option, index: number) => {
      const target: Target = { button: "option", option: index };
      return { text: option.text, look: look(target, includes(state.struck, index)), target };
    };
    return map(round.step.options, createOptionPlank);
  }
  const start: Target = { button: "start" };
  const tempo: Target = { button: "tempo" };
  const startItem = { text: state.errors > 0 ? againSign : startSign, look: look(start), target: start };
  const tempoItem = { text: tempoText(labels, state.isSlow), look: look(tempo), target: tempo };
  return [state.phase === "siap" ? startItem : null, tempoItem];
}
