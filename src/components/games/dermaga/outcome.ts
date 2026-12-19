import * as THREE from "three";
import { find } from "lodash-es";
import { floatText, shake } from "../engine";
import type { HudItem } from "../engine";
import { fill, formatTime, rosterText, starsFor, twinsLeft } from "./rules";
import type { Crate, World } from "./types";

export function emitHud(world: World) {
  const { state, labels, spec, depots, emit } = world;
  const selected = find(world.crates, ({ id }) => id === state.selected);
  const twins = twinsLeft(depots);
  const twinItems: HudItem[] = spec.merge
    ? [{ label: labels.hudTwins, value: String(twins), tone: twins > 0 ? "warn" : "good" }]
    : [];
  emit({
    type: "hud",
    items: [
      { label: labels.hudCrates, value: `${state.resolved}/${spec.crates.length}` },
      { label: labels.hudLives, value: String(Math.max(0, state.lives)), tone: state.lives <= 1 ? "bad" : "default" },
      { label: labels.hudTime, value: formatTime(state.time), tone: state.time > spec.par ? "warn" : "default" },
      ...twinItems,
      { label: labels.hudCrate, value: selected ? rosterText(selected.items, labels, labels.emptyCrate) : labels.none },
    ],
  });
}

/** Take a crate off the belt (it is about to fly somewhere). */
export function takeCrate(world: World, crate: Crate) {
  const { state } = world;
  world.crates = world.crates.filter((candidateCrate) => candidateCrate !== crate);
  crate.isBusy = true;
  if (state.selected === crate.id) state.selected = null;
}

/** A concept mistake: costs a life, shakes the harbour and explains why. */
export function mistake(world: World, text: string, at?: THREE.Vector3) {
  const { state, stage, emit, labels } = world;
  if (state.isOver) return;
  state.mistakes += 1;
  state.lives -= 1;
  shake(stage, 0.14, 0.32);
  if (at) floatText(stage, at, "✗", stage.palette.soga);
  emit({ type: "toast", text, tone: "bad" });
  emitHud(world);
  if (state.lives <= 0) {
    state.isOver = true;
    emit({ type: "lose", reason: labels.loseLives });
  }
}

export const toast = ({ emit }: World, text: string, tone: "good" | "bad" | "info") => emit({ type: "toast", text, tone });

/** Win once every crate is handled and no two warehouses still hold the same set. */
export function checkEnd(world: World) {
  const { state, spec, depots, labels, tw, emit } = world;
  if (state.isOver || state.resolved < spec.crates.length || twinsLeft(depots) > 0) return;
  state.isOver = true;
  const stars = starsFor(state.mistakes, state.time, spec.par);
  const note = fill(labels.winNote, { m: state.mistakes, t: formatTime(state.time) });
  tw.wait(0.9).then(() => emit({ type: "win", stars, note }));
}
