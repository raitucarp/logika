import { includes } from "lodash-es";
import { match } from "ts-pattern";
import type { Flow } from "./flow";
import { judgeSeat, pairId, parse, rowerAt, seatOf } from "./rules";
import type { Scene } from "./scene";
import { clanOf, occupant, type SessionState } from "./state";
import { fill, pairText, patternText, whySeat } from "./text";
import type { Labels, Spec } from "./types";

/** Shows a seat in the window: the page that holds it. */
export function pageTo(state: SessionState, scene: Scene, seat: number) {
  const w = scene.layer.plan?.W ?? 10;
  state.offset = Math.floor((seat - 1) / w) * w;
}

/** Turns the jalur's page (the window of seats) one page back or on. */
export function turnPage(state: SessionState, scene: Scene, dir: -1 | 1) {
  state.offset = Math.max(0, state.offset + dir * (scene.layer.plan?.W ?? 10));
}

/** The window slot of a seat (null: on another page). */
export function slotOf(state: SessionState, scene: Scene, seat: number) {
  const i = seat - 1 - state.offset;
  return i >= 0 && i < (scene.layer.plan?.W ?? 10) ? i : null;
}

/**
 * Boarding: the rower on the board takes the seat the player picks (by
 * click or typed number). The skip rule, the formula, or the two-three rule
 * says which seat is right; a filled seat, a seat to skip or somebody
 * else's seat is a mistake explained by the rule. When the last rower of a
 * clan sits, the clan keeps boarding the same way for ever.
 */
export function createBoarding(spec: Spec, labels: Labels, state: SessionState, flow: Flow, scene: Scene) {
  const rowers = spec.board?.rowers ?? [];
  const formula = !!spec.board?.formula;
  const where = (seat: number) => {
    const slot = slotOf(state, scene, seat);
    return slot === null ? scene.where({ key: "ok" }) : scene.where({ slot });
  };

  const seatRower = (id: string, seat: number) => {
    state.explicit = { ...state.explicit, [seat]: id };
    state.cellSeat = { ...state.cellSeat, [id]: seat };
    state.known = [...state.known, seat];
    state.item += 1;
    state.typed = "";
    pageTo(state, scene, seat);
    const slot = slotOf(state, scene, seat);
    if (slot !== null) scene.layer.canoe?.seats[slot]?.hop();
    const flash = { seats: [seat], cells: [id], tone: "good" as const };
    const why = whySeat(labels, spec.rule, formula, id);
    if (state.item >= rowers.length) {
      const fillText = spec.rule === "lompat" ? labels.fillLompat : labels.fillTwoThree;
      flow.good(where(seat), fill(labels.floatSeat, { s: seat }), flash);
      return void flow.startRace(`${fill(labels.okSeat, { why })} ${labels.boardDone} ${fillText}`);
    }
    const n = clanOf(id);
    const next = rowers[state.item];
    const clanDone = spec.rule === "lompat" && !formula && clanOf(next ?? "") !== n && !includes(state.fullClans, n);
    if (clanDone) state.fullClans = [...state.fullClans, n];
    const more = clanDone ? ` ${fill(labels.clanFull, { n, pattern: patternText(labels, n) })}` : "";
    flow.good(where(seat), fill(labels.floatSeat, { s: seat }), flash);
    flow.toast(`${fill(labels.okSeat, { why })}${more}`, "good");
  };

  /** The player puts the waiting rower in seat `seat`. */
  const seatAt = (seat: number) => {
    const id = rowers[state.item];
    if (!flow.idle() || state.phase !== "naik" || id === undefined || !(seat >= 1)) return;
    const [n, m] = parse(id);
    const other = occupant(spec, state, seat);
    const why = whySeat(labels, spec.rule, formula, id);
    const want = seatOf(spec.rule, n, m);
    const bad = (text: string) => {
      state.typed = "";
      flow.mistake(text, { seats: [seat], cells: [id], tone: "bad" }, where(seat));
    };
    match(judgeSeat(spec.rule, formula, id, seat, other !== null))
      .with("ok", () => seatRower(id, want))
      .with("taken", () => bad(fill(labels.wrongTaken, { s: seat, other: pairText(labels, other ?? id), why })))
      .with("skip", () => bad(fill(labels.wrongSkip, { s: seat, n, why })))
      .with("owned", () => {
        const owner = rowerAt(spec.rule, seat);
        bad(fill(labels.wrongOwned, { s: seat, owner: pairText(labels, owner ? pairId(...owner) : id), why }));
      })
      .with("none", () => bad(fill(labels.wrongNone, { s: seat, why })))
      .exhaustive();
  };

  /** The seat the hint ring marks for the waiting rower (null: no hint). */
  const hintSeat = () => {
    const id = rowers[state.item];
    if (state.phase !== "naik" || id === undefined || state.item >= (spec.board?.hint ?? 0)) return null;
    return seatOf(spec.rule, ...parse(id));
  };

  return { seatAt, hintSeat };
}

export type Boarding = ReturnType<typeof createBoarding>;
