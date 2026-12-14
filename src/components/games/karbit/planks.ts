import { includes, map, max } from "lodash-es";
import type { PlankLook } from "./board";
import type { Round } from "./rounds";
import type { SessionState, Target } from "./state";
import { fill } from "./text";
import type { Labels } from "./types";

/**
 * The planks in front of the firing sheet. In a volley: Mulai (Ulangi
 * after a volley with mistakes) and the tempo switch. In a judgement: one
 * plank per answer; a wrong answer stays greyed out.
 */

export interface PlankItem {
  text: string;
  look: PlankLook;
  target: Target;
}

const tempoText = (labels: Labels, slow: boolean) => fill(labels.tempoSign, { t: slow ? labels.tempoSlow : labels.tempoNormal });

/** Every text a round's planks may show, one list per plank (for measuring). */
export const plankTexts = (labels: Labels, round: Round): string[][] =>
  round.kind === "timbang"
    ? map(round.step.options, (o) => [o.text])
    : [
        [labels.startSign, labels.againSign],
        [tempoText(labels, false), tempoText(labels, true)],
      ];

/** Most planks any round shows. */
export const maxPlanksOf = (labels: Labels, rounds: Round[]) => max(map(rounds, (r) => plankTexts(labels, r).length)) ?? 2;

export function plankItems(labels: Labels, round: Round, state: SessionState): (PlankItem | null)[] {
  const hot = (t: Target) => !!state.hover && state.hover.button === t.button && state.hover.option === t.option;
  const look = (t: Target, struck = false): PlankLook => (struck ? "struck" : hot(t) ? "hot" : "plain");
  if (round.kind === "timbang") {
    if (state.phase !== "timbang") return [];
    return map(round.step.options, (o, i) => {
      const target: Target = { button: "option", option: i };
      return { text: o.text, look: look(target, includes(state.struck, i)), target };
    });
  }
  const start: Target = { button: "start" };
  const tempo: Target = { button: "tempo" };
  const startItem = { text: state.errors > 0 ? labels.againSign : labels.startSign, look: look(start), target: start };
  const tempoItem = { text: tempoText(labels, state.slow), look: look(tempo), target: tempo };
  return [state.phase === "siap" ? startItem : null, tempoItem];
}
