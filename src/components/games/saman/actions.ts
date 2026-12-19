import { includes, without } from "lodash-es";
import { match } from "ts-pattern";
import type { Flow } from "./flow";
import { formationIn } from "./round";
import { isWitness, onMat } from "./rules";
import type { Scene } from "./scene";
import type { SessionState } from "./state";
import { fill, matNote, whoOn, witnessText } from "./text";
import type { Labels } from "./types";

/**
 * What a click on a dancer or a mat does in each kind of round: pick up a
 * dancer and lay their sash on a mat, swap two seated dancers, roll or
 * unroll an empty mat, point out a witness, or answer a mat's call on the
 * walk back. Every move counts toward the round's par.
 */
export function createActions(labels: Labels, state: SessionState, flow: Flow, scene: Scene) {
  const { swapped, rollBusy, unrolled, answerEmpty, answerShared, answerWrong, noteDancer, noMat, lockedNote, picked, markWrong, rolledTarget } = labels;
  const { toast, sync, info, floatAt, clap, mistake, idle } = flow;
  const f = () => formationIn(info(), state);
  const name = (id: string) => info().name(id);
  const moved = () => {
    Object.assign(state, { moves: state.moves + 1, flash: null, selected: null });
    sync();
  };

  const deselect = () => {
    state.selected = null;
    sync();
  };

  const seat = (dancer: string, mat: string) => {
    if (state.assign[dancer] === mat) return deselect();
    state.assign = { ...state.assign, [dancer]: mat };
    moved();
  };

  /** Swapping two seated dancers never changes how many land on each mat. */
  const swap = (a: string, b: string) => {
    state.assign = { ...state.assign, [a]: state.assign[b], [b]: state.assign[a] };
    moved();
    toast(fill(swapped, { a: name(a), b: name(b) }), "info");
  };

  /** Rolling an empty mat takes it out of the codomain; unrolling puts it back (empty). */
  const roll = (mat: string) => {
    const isRolled = includes(state.rolled, mat);
    if (!isRolled && onMat(f(), mat).length > 0) return toast(fill(rollBusy, { mat: name(mat), who: whoOn(info(), labels, f(), mat) }), "info");
    state.rolled = isRolled ? without(state.rolled, mat) : [...state.rolled, mat];
    moved();
    toast(fill(isRolled ? unrolled : labels.rolled, { mat: name(mat) }), "info");
  };

  /** Walk back: the called mat must name exactly one dancer. */
  const answer = (dancer: string) => {
    const form = f();
    const called = form.mats[state.answered];
    if (!called) return;
    const there = onMat(form, called);
    const vars = { who: name(dancer), mat: name(called), others: whoOn(info(), labels, form, called) };
    if (there.length === 1 && there[0] === dancer) {
      state.answered += 1;
      floatAt(name(dancer), scene.dancerPos(dancer));
      sync();
      if (state.answered >= form.mats.length) return clap(false);
      return toast(fill(labels.answered, vars), "good");
    }
    const why = match(there.length)
      .with(0, () => answerEmpty)
      .when((n) => n >= 2, () => answerShared)
      .otherwise(() => answerWrong);
    mistake(fill(why, vars), [called]);
  };

  const pickDancer = (dancer: string) => {
    if (!idle()) return;
    const round = info();
    const seatedAt = state.assign[dancer];
    match(round.spec.kind)
      .with("balik", () => answer(dancer))
      .with("saksi", () => toast(fill(noteDancer, { who: name(dancer), mat: seatedAt ? name(seatedAt) : noMat }), "info"))
      .with("atur", () => {
        if (round.isLocked) return toast(fill(lockedNote, { who: name(dancer) }), "info");
        if (state.selected === dancer) return deselect();
        const held = state.selected;
        if (held && state.assign[held] && seatedAt && state.assign[held] !== seatedAt) return swap(held, dancer);
        state.selected = dancer;
        sync();
        toast(fill(picked, { who: name(dancer) }), "info");
      })
      .exhaustive();
  };

  const pickMat = (mat: string) => {
    if (!idle()) return;
    const round = info();
    const form = f();
    const isRolled = includes(state.rolled, mat);
    match(round.spec.kind)
      .with("saksi", () => {
        if (includes(state.marks, mat)) {
          state.marks = without(state.marks, mat);
          return sync();
        }
        if (!isWitness(form, mat)) return mistake(fill(markWrong, { mat: name(mat), who: whoOn(round, labels, form, mat) }), [mat]);
        state.marks = [...state.marks, mat];
        sync();
        toast(witnessText(round, labels, form, mat), "good");
      })
      .with("balik", () => toast(matNote(round, labels, form, mat, isRolled), "info"))
      .with("atur", () => {
        const held = state.selected;
        if (held && isRolled) return toast(fill(rolledTarget, { mat: name(mat) }), "info");
        if (held) return seat(held, mat);
        if (round.moves.gulung) return roll(mat);
        toast(matNote(round, labels, form, mat, isRolled), "info");
      })
      .exhaustive();
  };

  return { pickDancer, pickMat, deselect };
}

export type Actions = ReturnType<typeof createActions>;
