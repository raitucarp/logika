import { useEffect, useRef, useState, type RefObject } from "react";
import { useFrame, type RootState } from "@react-three/fiber";
import { forEach, join, map } from "lodash-es";
import type { GameEvent } from "../engine/types";
import type { GameControls } from "../scene-game";
import { advance } from "./play/belt";
import { begin, pressBoat, pressCrate, pressKey, pressNothing, pressWarehouse } from "./play/controls";
import { createState } from "./play/harbour-state";
import type { Departure, HarbourCrate, HarbourRules, HarbourState, Mark, Transition } from "./play/harbour-types";
import type { Step } from "./play/outcome";

interface HarbourPlayOptions {
  readonly rules: HarbourRules;
  readonly isActive: boolean;
  readonly onEvent: (event: GameEvent) => void;
  readonly controlsRef: RefObject<GameControls | null>;
}

/** What the player can do with the pointer. */
export interface HarbourPresses {
  readonly crate: (id: number) => void;
  readonly warehouse: (index: number) => void;
  readonly boat: () => void;
  readonly nothing: () => void;
}

export interface HarbourPlay {
  /** The latest state, read each frame by whatever moves. */
  readonly latest: RefObject<HarbourState>;
  /** The state as of the last change of what is on the board (crates, signs, choices); it renders the scene. */
  readonly shown: HarbourState;
  readonly presses: HarbourPresses;
}

const crateKey = ({ id, bump }: HarbourCrate) => `${id}:${bump?.at ?? ""}`;
const departureKey = ({ crate }: Departure) => crate.id;
const markKey = ({ id }: Mark) => id;

/** Changes only when something appears, leaves or is chosen: frames that merely move things do not render. */
function shapeOf({ crates, departures, marks, hosts, selected, picked, isOver }: HarbourState) {
  const parts = [
    map(crates, crateKey),
    map(departures, departureKey),
    map(marks, markKey),
    hosts,
    selected,
    picked,
    isOver,
  ];
  return join(map(parts, String), "|");
}

/**
 * Plays one run of a level: frames move the harbour on while the board is active, pointer and keys go through the
 * pure controls, and every event they name goes to the page.
 */
export function useHarbourPlay({ rules, isActive, onEvent, controlsRef }: HarbourPlayOptions): HarbourPlay {
  const createFirstState = () => createState(rules);
  const [shown, setShown] = useState(createFirstState);
  const latest = useRef(shown);
  const hasBegun = useRef(false);
  const shownShape = useRef("");

  const apply = ({ state, events }: Transition) => {
    latest.current = state;
    forEach(events, onEvent);
    const shape = shapeOf(state);
    if (shape === shownShape.current) return;
    shownShape.current = shape;
    setShown(state);
  };
  const whilePlaying = (step: Step) => {
    if (isActive && !latest.current.isOver) apply(step(latest.current));
  };

  const beginOnce = () => {
    if (!isActive || hasBegun.current) return;
    hasBegun.current = true;
    apply(begin(rules, latest.current));
  };
  useEffect(beginOnce);

  const moveOn = (_frame: RootState, deltaSeconds: number) => {
    if (isActive) apply(advance(rules, latest.current, deltaSeconds));
  };
  useFrame(moveOn);

  const handleKey = (key: string) => {
    if (!isActive) return false;
    const transition = pressKey(rules, latest.current, key);
    if (transition) apply(transition);
    return transition !== null;
  };
  const offerControls = () => {
    controlsRef.current = { onKey: handleKey };
  };
  useEffect(offerControls);

  const crate = (id: number) => {
    const chooseCrate = (state: HarbourState) => pressCrate(rules, state, id);
    whilePlaying(chooseCrate);
  };
  const warehouse = (index: number) => {
    const chooseWarehouse = (state: HarbourState) => pressWarehouse(rules, state, index);
    whilePlaying(chooseWarehouse);
  };
  const toBoat = (state: HarbourState) => pressBoat(rules, state);
  const letGo = (state: HarbourState) => pressNothing(rules, state);
  const boat = () => whilePlaying(toBoat);
  const nothing = () => whilePlaying(letGo);
  return { latest, shown, presses: { crate, warehouse, boat, nothing } };
}
