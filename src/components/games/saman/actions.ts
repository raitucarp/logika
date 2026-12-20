import { includes, without } from "lodash-es";
import { match } from "ts-pattern";
import type { Flow } from "./flow";
import { formationIn } from "./round";
import { isWitness } from "./rules";
import { dancersOnRug } from "./formation";
import type { Scene } from "./scene";
import type { SessionState } from "./state";
import { fill, materialNote, whoOn, witnessText } from "./text";
import type { Labels } from "./types";
import { createRugAnswer } from "./rug-answer";

/**
 * What a click on a dancer or a mat does in each kind of round: pick up a
 * dancer and lay their sash on a mat, swap two seated dancers, roll or
 * unroll an empty mat, point out a witness, or answer a mat's call on the
 * walk back. Every move counts toward the round's par.
 */
export function createActions(labels: Labels, state: SessionState, flow: Flow, scene: Scene) {
  const {
    swapped,
    rollBusy,
    unrolled,
    answerEmpty,
    answerShared,
    answerWrong,
    noteDancer,
    noRug,
    lockedNote,
    picked,
    markWrong,
    rolledTarget,
  } = labels;
  const { toast, synchronize, information, floatAt, clap, mistake, idle } = flow;
  const currentFormation = () => formationIn(information(), state);
  const name = (id: string) => information().name(id);
  const moved = () => {
    Object.assign(state, { moves: state.moves + 1, flash: null, selected: null });
    synchronize();
  };

  const deselect = () => {
    state.selected = null;
    synchronize();
  };

  const seat = (dancer: string, rug: string) => {
    if (state.assign[dancer] === rug) return deselect();
    state.assign = { ...state.assign, [dancer]: rug };
    moved();
  };

  /** Swapping two seated dancers never changes how many land on each mat. */
  const swap = (first: string, second: string) => {
    state.assign = { ...state.assign, [first]: state.assign[second], [second]: state.assign[first] };
    moved();
    toast(fill(swapped, { a: name(first), b: name(second) }), "info");
  };

  /** Rolling an empty mat takes it out of the codomain; unrolling puts it back (empty). */
  const roll = (rug: string) => {
    const isRolled = includes(state.rolled, rug);
    if (!isRolled && dancersOnRug(currentFormation(), rug).length > 0)
      return toast(
        fill(rollBusy, { mat: name(rug), who: whoOn(information(), labels, currentFormation(), rug) }),
        "info"
      );
    state.rolled = isRolled ? without(state.rolled, rug) : [...state.rolled, rug];
    moved();
    toast(fill(isRolled ? unrolled : labels.rolled, { mat: name(rug) }), "info");
  };
  const { answer } = createRugAnswer({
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
  });

  const pickDancer = (dancer: string) => {
    if (!idle()) return;
    const round = information();
    const seatedAt = state.assign[dancer];
    const whenBalikDancer = () => answer(dancer);
    const whenSaksiDancer = () =>
      toast(fill(noteDancer, { who: name(dancer), mat: seatedAt ? name(seatedAt) : noRug }), "info");
    const whenAturDancer = () => {
      if (round.isLocked) return toast(fill(lockedNote, { who: name(dancer) }), "info");
      if (state.selected === dancer) return deselect();
      const held = state.selected;
      if (held && state.assign[held] && seatedAt && state.assign[held] !== seatedAt) return swap(held, dancer);
      state.selected = dancer;
      synchronize();
      toast(fill(picked, { who: name(dancer) }), "info");
    };
    match(round.specification.kind)
      .with("balik", whenBalikDancer)
      .with("saksi", whenSaksiDancer)
      .with("atur", whenAturDancer)
      .exhaustive();
  };

  const pickRug = (rug: string) => {
    if (!idle()) return;
    const round = information();
    const form = currentFormation();
    const isRolled = includes(state.rolled, rug);
    const whenSaksiRug = () => {
      if (includes(state.marks, rug)) {
        state.marks = without(state.marks, rug);
        return synchronize();
      }
      if (!isWitness(form, rug))
        return mistake(fill(markWrong, { mat: name(rug), who: whoOn(round, labels, form, rug) }), [rug]);
      state.marks = [...state.marks, rug];
      synchronize();
      toast(witnessText(round, labels, form, rug), "good");
    };
    const whenBalikRug = () => toast(materialNote(round, labels, form, rug, isRolled), "info");
    const whenAturRug = () => {
      const held = state.selected;
      if (held && isRolled) return toast(fill(rolledTarget, { mat: name(rug) }), "info");
      if (held) return seat(held, rug);
      if (round.moves.gulung) return roll(rug);
      toast(materialNote(round, labels, form, rug, isRolled), "info");
    };
    match(round.specification.kind)
      .with("saksi", whenSaksiRug)
      .with("balik", whenBalikRug)
      .with("atur", whenAturRug)
      .exhaustive();
  };

  return { pickDancer, pickMaterial: pickRug, deselect };
}

export type Actions = ReturnType<typeof createActions>;
