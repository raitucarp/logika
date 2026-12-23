import { filter, map, reduce, times } from "lodash-es";
import game from "@/data/games/ekstensionalitas.json";
import type { GameEvent } from "@/components/games/engine/types";
import type { Labels, Specification } from "@/components/games/dermaga/types";
import { advance } from "@/components/games/harbour/play/belt";
import { createRules, createState } from "@/components/games/harbour/play/harbour-state";
import { isHarbourLabels } from "@/components/games/harbour/play/harbour-guards";
import type { HarbourRules, HarbourState, Transition } from "@/components/games/harbour/play/harbour-types";

const readLabels = (): Labels => {
  if (!isHarbourLabels(game.labels)) throw new Error("ekstensionalitas.json lacks harbour labels");
  return game.labels;
};

export const LABELS = readLabels();

/** A calm level with two roster warehouses: {pala, cengkih} and {lada}. */
export const CALM: Specification = {
  depots: [{ items: ["pala", "cengkih"] }, { items: ["lada"] }],
  crates: [["cengkih", "pala"], ["lada", "lada"], ["kunyit"]],
  lives: 2,
  targetSeconds: 60,
  belt: 0,
  every: 0,
};

/** A moving belt: one tile a second, a crate every 3 s. */
export const MOVING: Specification = { ...CALM, belt: 1, every: 3, lives: 3 };

/** A join level: two signs for {pala, cengkih} and one for {lada}. */
export const TWINS: Specification = {
  ...CALM,
  depots: [{ items: ["pala", "cengkih"] }, { items: ["lada"] }, { items: ["cengkih", "pala", "pala"] }],
  crates: [["pala", "cengkih"]],
  merge: true,
};

export const rulesOf = (specification: Specification): HarbourRules => createRules(specification, LABELS);

/** Frames of 1/50 s, the longest the harbour ever moves on in one frame. */
const FRAME = 0.02;

export interface Played {
  readonly state: HarbourState;
  readonly events: readonly GameEvent[];
}

/** Runs `seconds` of frames, gathering what the page hears. */
export function run(rules: HarbourRules, state: HarbourState, seconds: number): Played {
  const stepFrame = (played: Played): Played => {
    const next: Transition = advance(rules, played.state, FRAME);
    return { state: next.state, events: [...played.events, ...next.events] };
  };
  return reduce(times(Math.round(seconds / FRAME)), stepFrame, { state, events: [] });
}

/** A fresh level run until its first crates have settled on the belt. */
export const started = (rules: HarbourRules, seconds = 1.2) => run(rules, createState(rules), seconds).state;

export const eventsOfType = <Kind extends GameEvent["type"]>(events: readonly GameEvent[], kind: Kind) => {
  const isKind = (event: GameEvent): event is Extract<GameEvent, { type: Kind }> => event.type === kind;
  return filter(events, isKind);
};

export const toastTexts = (events: readonly GameEvent[]) => map(eventsOfType(events, "toast"), "text");
