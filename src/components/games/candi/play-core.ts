import * as THREE from "three";
import { filter, map, some } from "lodash-es";
import { burst, floatText, shake } from "../engine";
import type { GameEvent, IsometricStage, ToastTone, Tweener } from "../engine";
import type { Avatar } from "./avatar";
import { distinctTrays, exitOpen, setId, starsFor } from "./exit-rules";
import { bagText, fill } from "./text";
import type { CandiLabels, CandiSpecification, Coordinate, ItemKey } from "./types";
import type { World, AltarState } from "./world";

export interface PlayState {
  position: Coordinate;
  bag: ItemKey[];
  moves: number;
  mistakes: number;
  torches: number;
  isBusy: boolean;
  isDone: boolean;
  isExitOpen: boolean;
}

export interface Context {
  readonly stage: IsometricStage;
  readonly world: World;
  readonly state: PlayState;
  readonly labels: CandiLabels;
  readonly specification: CandiSpecification;
  readonly tween: Tweener;
  readonly avatar: Avatar;
  readonly emit: (event: GameEvent) => void;
}

export const above = ({ x, z }: Coordinate, y = 1.2) => new THREE.Vector3(x, y, z);

export const toast = ({ emit }: Context, text: string, tone: ToastTone) => {
  if (text) emit({ type: "toast", text, tone });
};

export function emitHud(context: Context) {
  const { state, labels, specification, world, emit } = context;
  const trays = filter(world.altars, { rule: "kuasa" });
  const items = [
    {
      label: labels.hudMoves,
      value: `${state.moves} / ${specification.targetMoves}`,
      tone: state.moves <= specification.targetMoves ? ("good" as const) : ("warn" as const),
    },
    {
      label: labels.hudTorches,
      value: `${state.torches} / ${specification.torches}`,
      tone: state.torches > 1 ? ("default" as const) : ("bad" as const),
    },
    { label: labels.hudBag, value: bagText(labels, state.bag) },
  ];
  const trayItem = { label: labels.hudTrays, value: `${distinctTrays(map(trays, "items"))} / ${trays.length}` };
  emit({ type: "hud", items: trays.length ? [...items, trayItem] : items });
}

/** Replace the bag and redraw the relics above the pilgrim. */
export function setBag(context: Context, bag: ItemKey[]) {
  const { state, avatar } = context;
  state.bag = bag;
  avatar.showBag(bag);
}

/** A concept mistake: costs a torch, shakes the hall, explains why. */
export function mistake(context: Context, text: string, at: Coordinate) {
  const { state, stage, labels, emit } = context;
  state.mistakes += 1;
  state.torches -= 1;
  shake(stage, 0.1, 0.3);
  floatText(stage, above(at, 1.4), "✗", stage.palette.soga);
  toast(context, text, "bad");
  if (state.torches > 0) return;
  state.isDone = true;
  emit({ type: "lose", reason: `${labels.loseTorches} ${text}` });
}

/** Re-evaluate altars and the exit after anything on an altar changes. */
export function refreshAltars(context: Context, shouldAnnounce = true) {
  const { world, state, labels, tween, stage } = context;
  const trays = filter(world.altars, { rule: "kuasa" });
  const refreshAltar = (altarState: AltarState) => {
    const id = setId(altarState.items);
    const isDuplicateTray = (candidateAltarState: AltarState) =>
      candidateAltarState !== altarState && setId(candidateAltarState.items) === id;
    const isAlert = altarState.rule === "kuasa" ? some(trays, isDuplicateTray) : altarState.items.length === 0;
    altarState.view.show(altarState.items, isAlert);
  };
  world.altars.forEach(refreshAltar);
  const isOpen = exitOpen(world.altars);
  if (isOpen === state.isExitOpen) return;
  state.isExitOpen = isOpen;
  world.exit?.setOpen(isOpen, tween);
  if (!isOpen || !shouldAnnounce) return;
  toast(context, trays.length ? fill(labels.traysDone, { n: trays.length }) : labels.exitOpen, "good");
  if (world.grid.exit) burst(stage, above(world.grid.exit, 0.8), stage.palette.gold, 30);
}

export function win(context: Context) {
  const { state, specification, labels, stage, emit } = context;
  state.isDone = true;
  burst(stage, above(state.position, 1), stage.palette.gold, 40);
  emit({
    type: "win",
    stars: starsFor(state.moves, specification.targetMoves, state.mistakes),
    note: fill(labels.winNote, { moves: state.moves, par: specification.targetMoves, mistakes: state.mistakes }),
  });
}
