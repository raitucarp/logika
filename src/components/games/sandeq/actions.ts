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
  const { layer } = scene;
  const { toast, idle, sync, finish, mistake } = flow;
  const { introReason, fillFirst, lookFound, lookHit, lookNotFound, lookMiss, hitDefault, notFound, accuseMiss, triedCard } = labels;
  const step = () => flow.step();
  const boat = () => boatOf(spec, step());
  const slotCount = () => SLOT_KEYS[step().law].length;
  const deskAt = () => layer.desk?.lawAt.clone() ?? new THREE.Vector3();
  const plaqueAt = (id: string) => layer.plaques?.plaques.find((plaque) => plaque.id === id)?.group.position.clone() ?? null;

  /** Placeholders for the teaching messages of a tested case. */
  const varsOf = (outcome: Outcome) => {
    const [l1, l2] = resultLines(labels, boat(), step().law, outcome, step());
    return { ...outcome.vals, l1: l1 ?? "", l2: l2 ?? "", verdict: verdictOf(labels, step().law, outcome) };
  };

  /** The filled case, or a hint naming the empty slots. */
  const filled = () => {
    const outcome = testSlots(boat(), step(), state.slots);
    if (outcome) return outcome;
    const empty = compact(map(SLOT_KEYS[step().law], (key, index) => (state.slots[index] === null ? labels.slots[key] ?? key : null)));
    toast(slotCount() === 0 ? introReason : fill(fillFirst, { slots: empty.join(", ") }), "info");
    return null;
  };

  const pickCargo = (index: number) => {
    if (!idle()) return;
    if (slotCount() === 0) return toast(introReason, "info");
    const at = view.nextSlot(state);
    state.slots = map(state.slots, (slot, slotIndex) => (slotIndex === at ? boat().cargo[index] ?? null : slot));
    Object.assign(state, { cursor: (at + 1) % slotCount(), result: null, flash: { cargo: index } });
    sync();
  };

  const clearSlot = (j: number) => {
    if (!idle()) return;
    state.slots = map(state.slots, (slot, index) => (index === j ? null : slot));
    Object.assign(state, { cursor: j, result: null, flash: { slot: j } });
    sync();
  };

  const clearAll = () => {
    if (!idle()) return;
    Object.assign(state, { slots: [null, null, null], cursor: 0, result: null, flash: null });
    sync();
  };

  /** Indah calculates the case without handing it in: one inspection used. */
  const look = () => {
    layer.plaques?.plaques.find(({ id }) => id === "look")?.press();
    const outcome = idle() ? filled() : null;
    if (!outcome) return;
    Object.assign(state, { looks: state.looks + 1, result: outcome });
    const vars = varsOf(outcome);
    const text = match(outcome)
      .with({ status: "unfair" }, ({ unfair }) => fill(labels.unfair[unfair ?? "premise"], vars))
      .with({ status: "hit" }, () => fill(isConstructive(step().law) ? lookFound : lookHit, vars))
      .otherwise(() => fill(isConstructive(step().law) ? lookNotFound : lookMiss, vars));
    toast(text, "info");
    sync();
  };

  /** Hand the case to Haruna as a witness. */
  const accuse = () => {
    layer.plaques?.plaques.find(({ id }) => id === "accuse")?.press();
    const outcome = idle() ? filled() : null;
    if (!outcome) return;
    state.result = outcome;
    const vars = varsOf(outcome);
    if (accepted(outcome)) return void finish(witnessStamp(step()), step().hitWhy ?? hitDefault, deskAt());
    const why = match(outcome)
      .with({ status: "unfair" }, ({ unfair }) => fill(labels.unfair[unfair ?? "premise"], vars))
      .otherwise(() => fill(isConstructive(step().law) ? notFound : accuseMiss, vars));
    mistake("witness", why, deskAt());
  };

  /** Present a reason plank. */
  const card = (index: number) => {
    const id = `card:${index}`;
    layer.plaques?.plaques.find((plaque) => plaque.id === id)?.press();
    const card = step().cards[index];
    if (!card || !idle()) return;
    if (includes(state.tried, index)) return toast(triedCard, "info");
    if (card.ok) return void finish(cardStamp(card), card.why, plaqueAt(id));
    state.tried = [...state.tried, index];
    mistake("reason", card.why, plaqueAt(id));
  };

  return { pickCargo, clearSlot, clearAll, look, accuse, card };
}

export type Actions = ReturnType<typeof createActions>;
