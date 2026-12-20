import { compact, join } from "lodash-es";
import type { Flow } from "./flow";
import { canBeDone } from "./round";
import { passes, sameDictionary, signsOf, witnesses } from "./rules";
import { leftFails, missing, rightFails } from "./table-checks";
import type { Scene } from "./scene";
import type { SessionState } from "./state";
import { failText, fill, howPossible, okText, tripText, whyImpossible } from "./text";
import type { Trips } from "./trip";
import type { Labels } from "./types";

type AliveFunction = () => boolean;

/**
 * The two chests on Puang Sitti's desk. Uji sends the letter there and back
 * through the table and the reverse dictionary: every sign (left), every
 * spelling (right), or both must come home. Mustahil declares that no
 * reverse dictionary can do what the letter asks; it is right exactly when
 * the table has no left inverse (two signs share a spelling), no right
 * inverse (a spelling is never reached), or no other one to give.
 */
export function createVerdict(
  labels: Labels,
  state: SessionState,
  flow: Flow,
  scene: Scene,
  trips: Trips,
  alive: AliveFunction
) {
  const { desk } = scene;
  const { missingEntry, okCompare, failHopeless } = labels;
  const { toast, synchronize, information, idle, spill, finish } = flow;

  const test = async () => {
    if (!idle()) return;
    desk.uji.bump();
    const round = information();
    const { table } = round;
    const miss = missing(table, state.dictionary);
    if (miss.length > 0) {
      Object.assign(state, { selected: null, flash: { signs: [], cards: miss, tone: "bad" } });
      synchronize();
      return toast(fill(missingEntry, { spell: round.name(miss[0]) }), "info");
    }
    Object.assign(state, { isBusy: true, selected: null, flash: null });
    synchronize();
    await trips.play(round, state.dictionary);
    if (!alive() || state.isDone) return;
    state.isBusy = false;
    const { kind } = round.demand;
    if (passes(table, round.demand, state.dictionary, state.before)) {
      const same =
        round.specification.compare && sameDictionary(table, state.dictionary, state.passed) ? okCompare : null;
      const text = join(compact([okText(round, labels), tripText(round, labels, state.dictionary), same]), " ");
      return finish(text, { signs: table.signs, cards: table.spellings, tone: "good" });
    }
    const hopeless = canBeDone(round, state.before) ? null : fill(failHopeless, { why: whyImpossible(round, labels) });
    const flash = {
      signs: kind === "kanan" ? [] : leftFails(table, state.dictionary),
      cards: kind === "kiri" ? [] : rightFails(table, state.dictionary),
      tone: "bad" as const,
    };
    spill(join(compact([failText(round, labels, state.dictionary), hopeless]), " "), flash, "wasted");
  };

  const refuse = () => {
    if (!idle()) return;
    desk.mustahil.bump();
    const round = information();
    if (canBeDone(round, state.before)) return spill(howPossible(round, labels, state.before), null, "mistakes");
    const cards = round.demand.lain ? [] : witnesses(round.table, round.demand.kind);
    void finish(whyImpossible(round, labels), { signs: signsOf(round.table, cards), cards, tone: "bad" });
  };

  return { test, refuse };
}

export type Verdict = ReturnType<typeof createVerdict>;
