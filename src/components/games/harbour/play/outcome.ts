import type { GameEvent, HudItem, ToastTone } from "../../engine/types";
import { fill, formatTime, starsFor, twinsLeft } from "../../dermaga/rules";
import { depotsOf } from "./harbour-state";
import { TIMING } from "./harbour-types";
import type { Destination, HarbourRules, HarbourState, MarkKind, Transition } from "./harbour-types";

/** A step that changes nothing yet and says nothing yet. */
export const settle = (state: HarbourState): Transition => ({ state, events: [] });

/** The same step with more said after what it already says. */
export const announce = ({ state, events }: Transition, ...more: readonly GameEvent[]): Transition => ({
  state,
  events: [...events, ...more],
});

/** The same step with some of the state replaced. */
export const change = ({ state, events }: Transition, changes: Partial<HarbourState>): Transition => ({
  state: { ...state, ...changes },
  events,
});

export type Step = (state: HarbourState) => Transition;

/** Runs the next step on the state this one ends in, keeping what both say in order. */
export const andThen = ({ state, events }: Transition, next: Step): Transition => {
  const { state: nextState, events: nextEvents } = next(state);
  return { state: nextState, events: [...events, ...nextEvents] };
};

export const toast = (text: string, tone: ToastTone): GameEvent => ({ type: "toast", text, tone });

/** The chips over the board: crates handled, lives, time and twins left (join levels). The chosen crate shows in the
 * warehouse board, in the same coloured notation as the tags. */
export function hudItems(rules: HarbourRules, state: HarbourState): HudItem[] {
  const { labels, specification } = rules;
  const { lives, resolved, time } = state;
  const twins = twinsLeft(depotsOf(rules, state));
  const twinItems: HudItem[] = specification.merge
    ? [{ label: labels.hudTwins, value: String(twins), tone: twins > 0 ? "warn" : "good", icon: "twins" }]
    : [];
  return [
    { label: labels.hudCrates, value: `${resolved}/${specification.crates.length}`, icon: "crate" },
    {
      label: labels.hudLives,
      value: String(Math.max(0, lives)),
      tone: lives <= 1 ? "bad" : "default",
      icon: "lives",
      total: specification.lives,
    },
    {
      label: labels.hudTime,
      value: formatTime(time),
      tone: time > specification.targetSeconds ? "warn" : "default",
      icon: "time",
    },
    ...twinItems,
  ];
}

/** The same step, followed by fresh HUD chips. */
export const withHud = (rules: HarbourRules, transition: Transition): Transition =>
  announce(transition, { type: "hud", items: hudItems(rules, transition.state) });

/** Leaves a mark at a place of the harbour for the scene to draw. */
export const mark = (transition: Transition, kind: MarkKind, place: Destination): Transition => {
  const { marks, nextMarkId, now } = transition.state;
  const added = { id: nextMarkId, kind, place, at: now };
  return change(transition, { marks: [...marks, added], nextMarkId: nextMarkId + 1 });
};

/** A wrong idea costs a life, shakes the harbour and explains why; the last life ends the level. */
export function mistake(rules: HarbourRules, transition: Transition, text: string, place: Destination): Transition {
  const { state } = transition;
  if (state.isOver) return transition;
  const lives = state.lives - 1;
  const counted = change(transition, { lives, mistakes: state.mistakes + 1, shakenAt: state.now });
  const told = withHud(rules, announce(mark(counted, "miss", place), toast(text, "bad")));
  if (lives > 0) return told;
  return announce(change(told, { isOver: true }), { type: "lose", reason: rules.labels.loseLives });
}

/** Ends the level as won once every crate is handled and no two warehouses still hold the same set. */
export function checkEnd(rules: HarbourRules, transition: Transition): Transition {
  const { state } = transition;
  const { specification, labels } = rules;
  const isUnfinished = state.resolved < specification.crates.length || twinsLeft(depotsOf(rules, state)) > 0;
  if (state.isOver || isUnfinished) return transition;
  const stars = starsFor(state.mistakes, state.time, specification.targetSeconds);
  const note = fill(labels.winNote, { m: state.mistakes, t: formatTime(state.time) });
  return change(transition, { isOver: true, pendingWin: { stars, note, at: state.now + TIMING.winDelay } });
}
