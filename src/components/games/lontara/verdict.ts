import { compact, join } from "lodash-es";
import type { Flow } from "./flow";
import { canBeDone } from "./round";
import { leftFails, missing, passes, rightFails, sameDict, signsOf, witnesses } from "./rules";
import type { Scene } from "./scene";
import type { SessionState } from "./state";
import { failText, fill, howPossible, okText, tripText, whyImpossible } from "./text";
import type { Trips } from "./trip";
import type { Labels } from "./types";

/**
 * The two chests on Puang Sitti's desk. Uji sends the letter there and back
 * through the table and the reverse dictionary: every sign (left), every
 * spelling (right), or both must come home. Mustahil declares that no
 * reverse dictionary can do what the letter asks; it is right exactly when
 * the table has no left inverse (two signs share a spelling), no right
 * inverse (a spelling is never reached), or no other one to give.
 */
export function createVerdict(labels: Labels, state: SessionState, flow: Flow, scene: Scene, trips: Trips, alive: () => boolean) {
  const { toast, sync, info, idle, spill, finish } = flow;

  const test = async () => {
    if (!idle()) return;
    scene.desk.uji.bump();
    const r = info();
    const t = r.table;
    const miss = missing(t, state.dict);
    if (miss.length > 0) {
      Object.assign(state, { selected: null, flash: { signs: [], cards: miss, tone: "bad" } });
      sync();
      return toast(fill(labels.missingEntry, { spell: r.name(miss[0]) }), "info");
    }
    Object.assign(state, { busy: true, selected: null, flash: null });
    sync();
    await trips.play(r, state.dict);
    if (!alive() || state.done) return;
    state.busy = false;
    const kind = r.demand.kind;
    if (passes(t, r.demand, state.dict, state.before)) {
      const same = r.spec.compare && sameDict(t, state.dict, state.passed) ? labels.okCompare : null;
      const text = join(compact([okText(r, labels), tripText(r, labels, state.dict), same]), " ");
      return finish(text, { signs: t.signs, cards: t.spellings, tone: "good" });
    }
    const hopeless = canBeDone(r, state.before) ? null : fill(labels.failHopeless, { why: whyImpossible(r, labels) });
    const flash = {
      signs: kind === "kanan" ? [] : leftFails(t, state.dict),
      cards: kind === "kiri" ? [] : rightFails(t, state.dict),
      tone: "bad" as const,
    };
    spill(join(compact([failText(r, labels, state.dict), hopeless]), " "), flash, "wasted");
  };

  const refuse = () => {
    if (!idle()) return;
    scene.desk.mustahil.bump();
    const r = info();
    if (canBeDone(r, state.before)) return spill(howPossible(r, labels, state.before), null, "mistakes");
    const cards = r.demand.lain ? [] : witnesses(r.table, r.demand.kind);
    void finish(whyImpossible(r, labels), { signs: signsOf(r.table, cards), cards, tone: "bad" });
  };

  return { test, refuse };
}

export type Verdict = ReturnType<typeof createVerdict>;
