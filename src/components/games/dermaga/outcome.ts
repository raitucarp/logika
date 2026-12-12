import * as THREE from "three";
import { find } from "lodash-es";
import { floatText, shake } from "../engine";
import type { HudItem } from "../engine";
import { fill, formatTime, rosterText, starsFor, twinsLeft } from "./rules";
import type { Crate, World } from "./types";

export function emitHud(w: World) {
  const { state, labels, spec } = w;
  const selected = find(w.crates, (c) => c.id === state.selected);
  const twins = twinsLeft(w.depots);
  const twinItems: HudItem[] = spec.merge
    ? [{ label: labels.hudTwins, value: String(twins), tone: twins > 0 ? "warn" : "good" }]
    : [];
  w.emit({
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
export function takeCrate(w: World, crate: Crate) {
  w.crates = w.crates.filter((c) => c !== crate);
  crate.busy = true;
  if (w.state.selected === crate.id) w.state.selected = null;
}

/** A concept mistake: costs a life, shakes the harbour and explains why. */
export function mistake(w: World, text: string, at?: THREE.Vector3) {
  const { state } = w;
  if (state.over) return;
  state.mistakes += 1;
  state.lives -= 1;
  shake(w.stage, 0.14, 0.32);
  if (at) floatText(w.stage, at, "✗", w.stage.palette.soga);
  w.emit({ type: "toast", text, tone: "bad" });
  emitHud(w);
  if (state.lives <= 0) {
    state.over = true;
    w.emit({ type: "lose", reason: w.labels.loseLives });
  }
}

export const toast = (w: World, text: string, tone: "good" | "bad" | "info") => w.emit({ type: "toast", text, tone });

/** Win once every crate is handled and no two warehouses still hold the same set. */
export function checkEnd(w: World) {
  const { state, spec } = w;
  if (state.over || state.resolved < spec.crates.length || twinsLeft(w.depots) > 0) return;
  state.over = true;
  const stars = starsFor(state.mistakes, state.time, spec.par);
  const note = fill(w.labels.winNote, { m: state.mistakes, t: formatTime(state.time) });
  w.tw.wait(0.9).then(() => w.emit({ type: "win", stars, note }));
}
