import type { Flow } from "./flow";
import type { Scene } from "./scene";
import type { SessionState } from "./state";
import { cardNote, fill, signNote } from "./text";
import type { Labels } from "./types";

/**
 * Writing the reverse dictionary: pick a spelling and then a sign (or a
 * sign and then a spelling) to set the entry g(spelling) = sign. Picking a
 * piece alone reads it out: a sign tells its spelling under f, a spelling
 * tells which signs are spelled so and what its entry says. Every entry
 * written counts toward the letter's par.
 */
export function createActions(labels: Labels, state: SessionState, flow: Flow, scene: Scene) {
  const { toast, synchronize, information, idle, floatAt } = flow;

  const deselect = () => {
    state.selected = null;
    synchronize();
  };

  const write = (y: string, x: string) => {
    const round = information();
    if (state.dictionary[y] === x) return deselect();
    Object.assign(state, {
      dictionary: { ...state.dictionary, [y]: x },
      entries: state.entries + 1,
      selected: null,
      flash: null,
    });
    floatAt(fill(labels.floatEntry, { spell: round.name(y), sign: round.name(x) }), scene.cardPosition(y));
    synchronize();
  };

  const pickSign = (x: string) => {
    if (!idle()) return;
    const selected = state.selected;
    if (selected?.card) return write(selected.card, x);
    if (selected?.sign === x) return deselect();
    state.selected = { sign: x };
    synchronize();
    toast(signNote(information(), labels, x), "info");
  };

  const pickCard = (y: string) => {
    if (!idle()) return;
    const selected = state.selected;
    if (selected?.sign) return write(y, selected.sign);
    if (selected?.card === y) return deselect();
    state.selected = { card: y };
    synchronize();
    toast(cardNote(information(), labels, state.dictionary, y), "info");
  };

  return { pickSign, pickCard, deselect };
}

export type Actions = ReturnType<typeof createActions>;
