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
  const { toast, sync, info, idle, floatAt } = flow;

  const deselect = () => {
    state.selected = null;
    sync();
  };

  const write = (y: string, x: string) => {
    const round = info();
    if (state.dict[y] === x) return deselect();
    Object.assign(state, { dict: { ...state.dict, [y]: x }, entries: state.entries + 1, selected: null, flash: null });
    floatAt(fill(labels.floatEntry, { spell: round.name(y), sign: round.name(x) }), scene.cardPos(y));
    sync();
  };

  const pickSign = (x: string) => {
    if (!idle()) return;
    const sel = state.selected;
    if (sel?.card) return write(sel.card, x);
    if (sel?.sign === x) return deselect();
    state.selected = { sign: x };
    sync();
    toast(signNote(info(), labels, x), "info");
  };

  const pickCard = (y: string) => {
    if (!idle()) return;
    const sel = state.selected;
    if (sel?.sign) return write(y, sel.sign);
    if (sel?.card === y) return deselect();
    state.selected = { card: y };
    sync();
    toast(cardNote(info(), labels, state.dict, y), "info");
  };

  return { pickSign, pickCard, deselect };
}

export type Actions = ReturnType<typeof createActions>;
