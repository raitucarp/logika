import * as THREE from "three";
import { compact, includes, map } from "lodash-es";
import { match } from "ts-pattern";
import { isConstructive, SLOT_KEYS, type Outcome } from "./laws";
import { accepted, cardStamp, testSlots, witnessStamp } from "./rules";
import type { Flow } from "./flow";
import type { Scene } from "./scene";
import type { SessionState } from "./state";
import { boatOf, fill, resultLines, verdictOf } from "./text";
import type { Labels, Spec } from "./types";
import type { View } from "./view";

/**
 * What the player does: put a crate in the next slot, empty a slot, ask
 * Indah to calculate (an inspection, free up to a point), hand a witness to
 * Haruna, or present a reason plank. Every verdict comes from the exact rules.
 */
export function createActions(spec: Spec, labels: Labels, state: SessionState, flow: Flow, scene: Scene, view: View) {
  const step = () => flow.step();
  const boat = () => boatOf(spec, step());
  const slotCount = () => SLOT_KEYS[step().law].length;
  const deskAt = () => scene.layer.desk?.lawAt.clone() ?? new THREE.Vector3();
  const plaqueAt = (id: string) => scene.layer.plaques?.plaques.find((p) => p.id === id)?.group.position.clone() ?? null;

  /** Placeholders for the teaching messages of a tested case. */
  const varsOf = (o: Outcome) => {
    const [l1, l2] = resultLines(labels, boat(), step().law, o, step());
    return { ...o.vals, l1: l1 ?? "", l2: l2 ?? "", verdict: verdictOf(labels, step().law, o) };
  };

  /** The filled case, or a hint naming the empty slots. */
  const filled = () => {
    const o = testSlots(boat(), step(), state.slots);
    if (o) return o;
    const empty = compact(map(SLOT_KEYS[step().law], (key, i) => (state.slots[i] === null ? labels.slots[key] ?? key : null)));
    flow.toast(slotCount() === 0 ? labels.introReason : fill(labels.fillFirst, { slots: empty.join(", ") }), "info");
    return null;
  };

  const pickCargo = (i: number) => {
    if (!flow.idle()) return;
    if (slotCount() === 0) return flow.toast(labels.introReason, "info");
    const at = view.nextSlot(state);
    state.slots = map(state.slots, (s, j) => (j === at ? boat().cargo[i] ?? null : s));
    Object.assign(state, { cursor: (at + 1) % slotCount(), result: null, flash: { cargo: i } });
    flow.sync();
  };

  const clearSlot = (j: number) => {
    if (!flow.idle()) return;
    state.slots = map(state.slots, (s, k) => (k === j ? null : s));
    Object.assign(state, { cursor: j, result: null, flash: { slot: j } });
    flow.sync();
  };

  const clearAll = () => {
    if (!flow.idle()) return;
    Object.assign(state, { slots: [null, null, null], cursor: 0, result: null, flash: null });
    flow.sync();
  };

  /** Indah calculates the case without handing it in: one inspection used. */
  const look = () => {
    scene.layer.plaques?.plaques.find((p) => p.id === "look")?.press();
    const o = flow.idle() ? filled() : null;
    if (!o) return;
    Object.assign(state, { looks: state.looks + 1, result: o });
    const v = varsOf(o);
    const text = match(o)
      .with({ status: "unfair" }, (x) => fill(labels.unfair[x.unfair ?? "premise"], v))
      .with({ status: "hit" }, () => fill(isConstructive(step().law) ? labels.lookFound : labels.lookHit, v))
      .otherwise(() => fill(isConstructive(step().law) ? labels.lookNotFound : labels.lookMiss, v));
    flow.toast(text, "info");
    flow.sync();
  };

  /** Hand the case to Haruna as a witness. */
  const accuse = () => {
    scene.layer.plaques?.plaques.find((p) => p.id === "accuse")?.press();
    const o = flow.idle() ? filled() : null;
    if (!o) return;
    state.result = o;
    const v = varsOf(o);
    if (accepted(o)) return void flow.finish(witnessStamp(step()), step().hitWhy ?? labels.hitDefault, deskAt());
    const why = match(o)
      .with({ status: "unfair" }, (x) => fill(labels.unfair[x.unfair ?? "premise"], v))
      .otherwise(() => fill(isConstructive(step().law) ? labels.notFound : labels.accuseMiss, v));
    flow.mistake("witness", why, deskAt());
  };

  /** Present a reason plank. */
  const card = (i: number) => {
    const id = `card:${i}`;
    scene.layer.plaques?.plaques.find((p) => p.id === id)?.press();
    const c = step().cards[i];
    if (!c || !flow.idle()) return;
    if (includes(state.tried, i)) return flow.toast(labels.triedCard, "info");
    if (c.ok) return void flow.finish(cardStamp(c), c.why, plaqueAt(id));
    state.tried = [...state.tried, i];
    flow.mistake("reason", c.why, plaqueAt(id));
  };

  return { pickCargo, clearSlot, clearAll, look, accuse, card };
}

export type Actions = ReturnType<typeof createActions>;
