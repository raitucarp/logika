import * as THREE from "three";
import type { Tweener } from "../engine";
import { compare, parseFraction, shownFraction } from "./fraction";
import { isMember, smallerBound } from "./gap";
import type { Peg } from "./mark";
import { answer, huntOver } from "./rounds";
import type { Flow } from "./flow";
import type { SessionState } from "./state";
import { fill } from "./text";
import type { Labels, LeastStep } from "./types";

export type AtFunction = (id: string) => THREE.Vector3 | null;

export interface HuntReplyContext {
  state: SessionState;
  finish: Flow["finish"];
  huntLeast: Labels["huntLeast"];
  at: AtFunction;
  toast: Flow["toast"];
  huntBeaten: Labels["huntBeaten"];
  synchronize: Flow["synchronize"];
  wait: Tweener["wait"];
  to: Tweener["to"];
  huntForever: Labels["huntForever"];
  plant: (id: string, peg: Peg) => Record<string, Peg>;
  mistake: Flow["mistake"];
  flagMember: Labels["flagMember"];
  reason: (id: string) => string;
  waste: Flow["waste"];
  flagBigger: Labels["flagBigger"];
  flagNotLeast: Labels["flagNotLeast"];
  good: Flow["good"];
  floatFlag: Labels["floatFlag"];
}

export const createHuntReply = ({
  state,
  finish,
  huntLeast,
  at,
  toast,
  huntBeaten,
  synchronize,
  wait,
  to,
  huntForever,
  plant,
  mistake,
  flagMember,
  reason,
  waste,
  flagBigger,
  flagNotLeast,
  good,
  floatFlag,
}: HuntReplyContext) => {
  /** Ne' Lai answers a flag; the ruler zooms to the new marks. */
  const reply = async (step: LeastStep, id: string) => {
    const currentAnswer = answer(state.gap, id, state.seen);
    if (!currentAnswer) return finish(fill(huntLeast, { x: shownFraction(id) }), at(id), 3);
    const isOver = huntOver(step, state.rounds, true);
    state.isBusy = true;
    if (!isOver) toast(huntBeaten, "info");
    synchronize();
    await wait(0.6);
    Object.assign(state, { marks: currentAnswer.window.marks, seen: currentAnswer.seen });
    await to(state, { low: currentAnswer.window.low, high: currentAnswer.window.high }, 1.1);
    state.isBusy = false;
    synchronize();
    if (isOver) void finish(fill(huntForever, { x: shownFraction(currentAnswer.better) }), at(currentAnswer.better), 3);
  };

  const flag = (step: LeastStep, id: string) => {
    if (state.flag === id) return;
    if (isMember(state.gap, id)) {
      plant(id, "below");
      return mistake(fill(flagMember, { why: reason(id) }), at(id), { ids: [id], tone: "bad" });
    }
    if (state.flag && compare(parseFraction(id), parseFraction(state.flag)) > 0)
      return waste(fill(flagBigger, { x: shownFraction(id), f: shownFraction(state.flag) }));
    const smaller = smallerBound(state.gap, id, state.marks);
    if (smaller) {
      plant(smaller, "above");
      state.flash = { ids: [smaller], tone: "good" };
      return waste(fill(flagNotLeast, { x: shownFraction(id), y: shownFraction(smaller), why: reason(smaller) }));
    }
    plant(id, "above");
    Object.assign(state, { flag: id, rounds: state.rounds + 1, flash: { ids: [id], tone: "good" } });
    good(at(id), floatFlag);
    void reply(step, id);
  };

  return { flag };
};
