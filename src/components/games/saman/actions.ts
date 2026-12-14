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
  const { toast, sync, info } = flow;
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
    toast(fill(labels.swapped, { a: name(a), b: name(b) }), "info");
  };

  /** Rolling an empty mat takes it out of the codomain; unrolling puts it back (empty). */
  const roll = (mat: string) => {
    const rolled = includes(state.rolled, mat);
    if (!rolled && onMat(f(), mat).length > 0) return toast(fill(labels.rollBusy, { mat: name(mat), who: whoOn(info(), labels, f(), mat) }), "info");
    state.rolled = rolled ? without(state.rolled, mat) : [...state.rolled, mat];
    moved();
    toast(fill(rolled ? labels.unrolled : labels.rolled, { mat: name(mat) }), "info");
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
      flow.floatAt(name(dancer), scene.dancerPos(dancer));
      sync();
      if (state.answered >= form.mats.length) return flow.clap(false);
      return toast(fill(labels.answered, vars), "good");
    }
    const why = match(there.length)
      .with(0, () => labels.answerEmpty)
      .when((n) => n >= 2, () => labels.answerShared)
      .otherwise(() => labels.answerWrong);
    flow.mistake(fill(why, vars), [called]);
  };

  const pickDancer = (dancer: string) => {
    if (!flow.idle()) return;
    const r = info();
    const seatedAt = state.assign[dancer];
    match(r.spec.kind)
      .with("balik", () => answer(dancer))
      .with("saksi", () => toast(fill(labels.noteDancer, { who: name(dancer), mat: seatedAt ? name(seatedAt) : labels.noMat }), "info"))
      .with("atur", () => {
        if (r.locked) return toast(fill(labels.lockedNote, { who: name(dancer) }), "info");
        if (state.selected === dancer) return deselect();
        const held = state.selected;
        if (held && state.assign[held] && seatedAt && state.assign[held] !== seatedAt) return swap(held, dancer);
        state.selected = dancer;
        sync();
        toast(fill(labels.picked, { who: name(dancer) }), "info");
      })
      .exhaustive();
  };

  const pickMat = (mat: string) => {
    if (!flow.idle()) return;
    const r = info();
    const form = f();
    const rolled = includes(state.rolled, mat);
    match(r.spec.kind)
      .with("saksi", () => {
        if (includes(state.marks, mat)) {
          state.marks = without(state.marks, mat);
          return sync();
        }
        if (!isWitness(form, mat)) return flow.mistake(fill(labels.markWrong, { mat: name(mat), who: whoOn(r, labels, form, mat) }), [mat]);
        state.marks = [...state.marks, mat];
        sync();
        toast(witnessText(r, labels, form, mat), "good");
      })
      .with("balik", () => toast(matNote(r, labels, form, mat, rolled), "info"))
      .with("atur", () => {
        const held = state.selected;
        if (held && rolled) return toast(fill(labels.rolledTarget, { mat: name(mat) }), "info");
        if (held) return seat(held, mat);
        if (r.moves.gulung) return roll(mat);
        toast(matNote(r, labels, form, mat, rolled), "info");
      })
      .exhaustive();
  };

  return { pickDancer, pickMat, deselect };
}

export type Actions = ReturnType<typeof createActions>;
