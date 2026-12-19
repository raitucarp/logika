import * as THREE from "three";
import { filter, map, some } from "lodash-es";
import { burst, floatText, shake } from "../engine";
import type { GameEvent, IsoStage, ToastTone, Tweener } from "../engine";
import type { Avatar } from "./avatar";
import { distinctTrays, exitOpen, setId, starsFor } from "./rules";
import { bagText, fill } from "./text";
import type { CandiLabels, CandiSpec, Coord, ItemKey } from "./types";
import type { World } from "./world";

export interface PlayState {
  pos: Coord;
  bag: ItemKey[];
  moves: number;
  mistakes: number;
  torches: number;
  isBusy: boolean;
  isDone: boolean;
  isExitOpen: boolean;
}

export interface Ctx {
  readonly stage: IsoStage;
  readonly world: World;
  readonly state: PlayState;
  readonly labels: CandiLabels;
  readonly spec: CandiSpec;
  readonly tween: Tweener;
  readonly avatar: Avatar;
  readonly emit: (event: GameEvent) => void;
}

export const above = ({ x, z }: Coord, y = 1.2) => new THREE.Vector3(x, y, z);

export const toast = ({ emit }: Ctx, text: string, tone: ToastTone) => {
  if (text) emit({ type: "toast", text, tone });
};

export function emitHud(context: Ctx) {
  const { state, labels, spec, world, emit } = context;
  const trays = filter(world.altars, { rule: "kuasa" });
  const items = [
    { label: labels.hudMoves, value: `${state.moves} / ${spec.par}`, tone: state.moves <= spec.par ? ("good" as const) : ("warn" as const) },
    { label: labels.hudTorches, value: `${state.torches} / ${spec.torches}`, tone: state.torches > 1 ? ("default" as const) : ("bad" as const) },
    { label: labels.hudBag, value: bagText(labels, state.bag) },
  ];
  const trayItem = { label: labels.hudTrays, value: `${distinctTrays(map(trays, "items"))} / ${trays.length}` };
  emit({ type: "hud", items: trays.length ? [...items, trayItem] : items });
}

/** Replace the bag and redraw the relics above the pilgrim. */
export function setBag(context: Ctx, bag: ItemKey[]) {
  const { state, avatar } = context;
  state.bag = bag;
  avatar.showBag(bag);
}

/** A concept mistake: costs a torch, shakes the hall, explains why. */
export function mistake(context: Ctx, text: string, at: Coord) {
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
export function refreshAltars(context: Ctx, shouldAnnounce = true) {
  const { world, state, labels, tween, stage } = context;
  const trays = filter(world.altars, { rule: "kuasa" });
  world.altars.forEach((altarState) => {
    const id = setId(altarState.items);
    const isAlert = altarState.rule === "kuasa" ? some(trays, (candidateAltarState) => candidateAltarState !== altarState && setId(candidateAltarState.items) === id) : altarState.items.length === 0;
    altarState.view.show(altarState.items, isAlert);
  });
  const isOpen = exitOpen(world.altars);
  if (isOpen === state.isExitOpen) return;
  state.isExitOpen = isOpen;
  world.exit?.setOpen(isOpen, tween);
  if (!isOpen || !shouldAnnounce) return;
  toast(context, trays.length ? fill(labels.traysDone, { n: trays.length }) : labels.exitOpen, "good");
  if (world.grid.exit) burst(stage, above(world.grid.exit, 0.8), stage.palette.gold, 30);
}

export function win(context: Ctx) {
  const { state, spec, labels, stage, emit } = context;
  state.isDone = true;
  burst(stage, above(state.pos, 1), stage.palette.gold, 40);
  emit({
    type: "win",
    stars: starsFor(state.moves, spec.par, state.mistakes),
    note: fill(labels.winNote, { moves: state.moves, par: spec.par, mistakes: state.mistakes }),
  });
}
