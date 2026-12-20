import * as THREE from "three";
import { compact, includes, map } from "lodash-es";
import { match } from "ts-pattern";
import { isConstructive, SLOT_KEYS, type Outcome } from "./law-keys";
import { accepted, cardStamp, testSlots, witnessStamp } from "./rules";
import type { Flow } from "./flow";
import type { Scene } from "./scene";
import type { SessionState } from "./state";
import { boatOf, fill, resultLines, verdictOf } from "./text";
import type { Labels, Specification } from "./types";
import type { View } from "./view";
import type { Unfair } from "./law-keys";
import { createCargoSlots } from "./cargo-slots";

interface Plaque {
  id: string;
}

interface WhenUnfairInput {
  unfair?: Unfair;
}

const isLook = ({ id }: Plaque) => id === "look";
const isAccuse = ({ id }: Plaque) => id === "accuse";

/**
 * What the player does: put a crate in the next slot, empty a slot, ask
 * Indah to calculate (an inspection, free up to a point), hand a witness to
 * Haruna, or present a reason plank. Every verdict comes from the exact rules.
 */
export function createActions(
  specification: Specification,
  labels: Labels,
  state: SessionState,
  flow: Flow,
  scene: Scene,
  view: View
) {
  const { layer } = scene;
  const { toast, idle, synchronize, finish, mistake } = flow;
  const {
    introReason,
    fillFirst,
    lookFound,
    lookHit,
    lookNotFound,
    lookMiss,
    hitDefault,
    notFound,
    accuseMiss,
    triedCard,
  } = labels;
  const step = () => flow.step();
  const boat = () => boatOf(specification, step());
  const slotCount = () => SLOT_KEYS[step().law].length;
  const deskAt = () => layer.desk?.lawAt.clone() ?? new THREE.Vector3();
  const plaqueAt = (id: string) => {
    const isWantedPlaque = (plaque: Plaque) => plaque.id === id;
    return layer.plaques?.plaques.find(isWantedPlaque)?.group.position.clone() ?? null;
  };

  /** Placeholders for the teaching messages of a tested case. */
  const variablesOf = (outcome: Outcome) => {
    const [firstLine, secondLine] = resultLines(labels, boat(), step().law, outcome, step());
    return {
      ...outcome.shownValues,
      l1: firstLine ?? "",
      l2: secondLine ?? "",
      verdict: verdictOf(labels, step().law, outcome),
    };
  };

  /** The filled case, or a hint naming the empty slots. */
  const filled = () => {
    const outcome = testSlots(boat(), step(), state.slots);
    if (outcome) return outcome;
    const nameEmptySlot = (key: string, index: number) =>
      state.slots[index] === null ? (labels.slots[key] ?? key) : null;
    const empty = compact(map(SLOT_KEYS[step().law], nameEmptySlot));
    toast(slotCount() === 0 ? introReason : fill(fillFirst, { slots: empty.join(", ") }), "info");
    return null;
  };
  const { pickCargo, clearSlot, clearAll } = createCargoSlots({
    idle,
    slotCount,
    toast,
    introReason,
    view,
    state,
    boat,
    synchronize,
  });

  /** Indah calculates the case without handing it in: one inspection used. */
  const look = () => {
    layer.plaques?.plaques.find(isLook)?.press();
    const outcome = idle() ? filled() : null;
    if (!outcome) return;
    Object.assign(state, { looks: state.looks + 1, result: outcome });
    const variables = variablesOf(outcome);
    const whenUnfair = ({ unfair }: WhenUnfairInput) => fill(labels.unfair[unfair ?? "premise"], variables);
    const whenHit = () => fill(isConstructive(step().law) ? lookFound : lookHit, variables);
    const otherwiseText = () => fill(isConstructive(step().law) ? lookNotFound : lookMiss, variables);
    const text = match(outcome)
      .with({ status: "unfair" }, whenUnfair)
      .with({ status: "hit" }, whenHit)
      .otherwise(otherwiseText);
    toast(text, "info");
    synchronize();
  };

  /** Hand the case to Haruna as a witness. */
  const accuse = () => {
    layer.plaques?.plaques.find(isAccuse)?.press();
    const outcome = idle() ? filled() : null;
    if (!outcome) return;
    state.result = outcome;
    const variables = variablesOf(outcome);
    if (accepted(outcome)) return void finish(witnessStamp(step()), step().hitWhy ?? hitDefault, deskAt());
    const whenUnfair = ({ unfair }: WhenUnfairInput) => fill(labels.unfair[unfair ?? "premise"], variables);
    const otherwiseWhy = () => fill(isConstructive(step().law) ? notFound : accuseMiss, variables);
    const why = match(outcome).with({ status: "unfair" }, whenUnfair).otherwise(otherwiseWhy);
    mistake("witness", why, deskAt());
  };

  /** Present a reason plank. */
  const card = (index: number) => {
    const id = `card:${index}`;
    const isWantedPlaque = (plaque: Plaque) => plaque.id === id;
    layer.plaques?.plaques.find(isWantedPlaque)?.press();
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
