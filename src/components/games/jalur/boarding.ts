import { includes } from "lodash-es";
import { match } from "ts-pattern";
import type { Flow } from "./flow";
import { judgeSeat, pairId, parse, rowerAt, seatOf } from "./rules";
import type { Scene } from "./scene";
import { clanOf, occupant } from "./state";
import { type SessionState } from "./session-types";
import { patternText } from "./text";
import { fill, pairText, whySeat } from "./seat-text";
import type { Labels, Specification } from "./types";
import type { StepDirection } from "../engine/types";

/** Shows a seat in the window: the page that holds it. */
export function pageTo(state: SessionState, scene: Scene, seat: number) {
  const width = scene.layer.plan?.visibleSeats ?? 10;
  state.offset = Math.floor((seat - 1) / width) * width;
}

/** Turns the jalur's page (the window of seats) one page back or on. */
export function turnPage(state: SessionState, scene: Scene, direction: StepDirection) {
  state.offset = Math.max(0, state.offset + direction * (scene.layer.plan?.visibleSeats ?? 10));
}

/** The window slot of a seat (null: on another page). */
export function slotOf(state: SessionState, scene: Scene, seat: number) {
  const index = seat - 1 - state.offset;
  return index >= 0 && index < (scene.layer.plan?.visibleSeats ?? 10) ? index : null;
}

/**
 * Boarding: the rower on the board takes the seat the player picks (by
 * click or typed number). The skip rule, the formula, or the two-three rule
 * says which seat is right; a filled seat, a seat to skip or somebody
 * else's seat is a mistake explained by the rule. When the last rower of a
 * clan sits, the clan keeps boarding the same way for ever.
 */
export function createBoarding(
  specification: Specification,
  labels: Labels,
  state: SessionState,
  flow: Flow,
  scene: Scene
) {
  const { good, startRace, toast, idle, mistake } = flow;
  const {
    fillLompat,
    fillTwoThree,
    floatSeat,
    okSeat,
    boardDone,
    clanFull,
    wrongTaken,
    wrongSkip,
    wrongOwned,
    wrongNone,
  } = labels;
  const { board, rule } = specification;
  const rowers = board?.rowers ?? [];
  const isFormula = !!board?.formula;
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
    const why = whySeat(labels, rule, isFormula, id);
    if (state.item >= rowers.length) {
      const fillText = rule === "lompat" ? fillLompat : fillTwoThree;
      good(where(seat), fill(floatSeat, { s: seat }), flash);
      return void startRace(`${fill(okSeat, { why })} ${boardDone} ${fillText}`);
    }
    const clan = clanOf(id);
    const next = rowers[state.item];
    const isClanDone =
      rule === "lompat" && !isFormula && clanOf(next ?? "") !== clan && !includes(state.fullClans, clan);
    if (isClanDone) state.fullClans = [...state.fullClans, clan];
    const more = isClanDone ? ` ${fill(clanFull, { n: clan, pattern: patternText(labels, clan) })}` : "";
    good(where(seat), fill(floatSeat, { s: seat }), flash);
    toast(`${fill(okSeat, { why })}${more}`, "good");
  };

  /** The player puts the waiting rower in seat `seat`. */
  const seatAt = (seat: number) => {
    const id = rowers[state.item];
    if (!idle() || state.phase !== "naik" || id === undefined || !(seat >= 1)) return;
    const [clanNumber, rowerNumber] = parse(id);
    const other = occupant(specification, state, seat);
    const why = whySeat(labels, rule, isFormula, id);
    const want = seatOf(rule, clanNumber, rowerNumber);
    const bad = (text: string) => {
      state.typed = "";
      mistake(text, { seats: [seat], cells: [id], tone: "bad" }, where(seat));
    };
    const whenOk = () => seatRower(id, want);
    const whenTaken = () => bad(fill(wrongTaken, { s: seat, other: pairText(labels, other ?? id), why }));
    const whenSkip = () => bad(fill(wrongSkip, { s: seat, n: clanNumber, why }));
    const whenOwned = () => {
      const owner = rowerAt(rule, seat);
      bad(fill(wrongOwned, { s: seat, owner: pairText(labels, owner ? pairId(...owner) : id), why }));
    };
    const whenNone = () => bad(fill(wrongNone, { s: seat, why }));
    match(judgeSeat(rule, isFormula, id, seat, other !== null))
      .with("ok", whenOk)
      .with("taken", whenTaken)
      .with("skip", whenSkip)
      .with("owned", whenOwned)
      .with("none", whenNone)
      .exhaustive();
  };

  /** The seat the hint ring marks for the waiting rower (null: no hint). */
  const hintSeat = () => {
    const id = rowers[state.item];
    if (state.phase !== "naik" || id === undefined || state.item >= (board?.hint ?? 0)) return null;
    return seatOf(rule, ...parse(id));
  };

  return { seatAt, hintSeat };
}

export type Boarding = ReturnType<typeof createBoarding>;
