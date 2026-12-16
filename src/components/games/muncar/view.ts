import * as THREE from "three";
import { includes, map, some } from "lodash-es";
import { padDone, type Crate } from "./board";
import { makeCrate } from "./crate";
import { worldOf } from "./geo";
import type { PlaqueItem } from "./plaques";
import type { Scene } from "./scene";
import { dropObject } from "./sprites";
import { sameSlip } from "./slips";
import type { SessionState } from "./state";
import { fill, slipText } from "./text";
import type { Labels, Spec } from "./types";

/**
 * Keeps the hall in step with the session state: every crate's mesh, slip
 * label and look, the pads and far stalls, the shed, the plaques and
 * Wahyu. Crates glide to their tiles each frame; a crate that leaves glides
 * to its exit (a far stall, the boat at the quay, the tile where two slips
 * were added) and shrinks away.
 */
export function createView(spec: Spec, labels: Labels, scene: Scene) {
  const { palette, layer } = scene;
  const targets = new Map<string, THREE.Vector3>();
  /** Where crates that are about to leave should glide to. */
  const exits = new Map<string, THREE.Vector3>();
  const wahyuAt = { p: worldOf(spec.wahyu) };
  scene.wahyu.position.copy(wahyuAt.p);

  const crateText = (c: Crate) => (c.drift === 0 ? slipText(labels, c.at) : fill(labels.inkedText, { s: slipText(labels, c.at) }));
  const onPad = (c: Crate) => some(spec.pads ?? [], (p) => sameSlip(p, c.at));

  const syncCrates = (state: SessionState) => {
    const plan = layer.plan;
    if (!plan) return;
    const ids = map(state.board.crates, "id");
    state.board.crates.forEach((c) => {
      const mesh = layer.crates.get(c.id) ?? makeCrate(c.id, c.origin, palette, plan.k, plan.crateLabelY);
      if (!layer.crates.has(c.id)) {
        mesh.group.position.copy(worldOf(c.at));
        layer.crates.set(c.id, mesh);
        scene.site.add(mesh.group);
      }
      if (mesh.isGone()) mesh.stay();
      mesh.setText(crateText(c), c.drift !== 0 ? "inked" : onPad(c) ? "filed" : "plain");
      targets.set(c.id, worldOf(c.at));
    });
    layer.crates.forEach((mesh, id) => {
      if (includes(ids, id) || mesh.isGone()) return;
      mesh.leave();
      targets.set(id, exits.get(id) ?? targets.get(id) ?? mesh.group.position.clone());
    });
    exits.clear();
  };

  const plaqueItems = (state: SessionState): PlaqueItem[] => {
    if (state.shedPick !== null) {
      const n = (spec.shed ?? [])[state.shedPick] ?? 0;
      const items = map(["pair", "flip", "bare"] as const, (w, i) => ({ id: `shed:${w}`, text: fill([labels.choicePair, labels.choiceFlip, labels.choiceBare][i], { n }) }));
      return [...items.slice(n % 3), ...items.slice(0, n % 3)];
    }
    return [
      { id: "undo", text: labels.plaqueUndo },
      { id: "check", text: state.checking ? labels.plaqueChecking : labels.plaqueCheck, lit: !!state.checking },
    ];
  };

  const sync = (state: SessionState) => {
    syncCrates(state);
    layer.pieces?.pads.forEach((pad, i) => {
      const p = (spec.pads ?? [])[i];
      const crate = state.board.crates.find((c) => sameSlip(c.at, p));
      pad.setLook(padDone(state.board, p) ? "done" : crate ? "inked" : "open", !!crate);
    });
    layer.pieces?.far.forEach((stall, i) => stall.setFilled(includes(state.board.filled, i)));
    layer.shed?.sync(state.board.shed, state.shedPick);
    scene.plaques.show(plaqueItems(state));
    wahyuAt.p = worldOf(state.board.wahyu);
  };

  const tick = (dt: number, elapsed: number) => {
    layer.crates.forEach((mesh, id) => {
      const done = mesh.tick(dt, elapsed, targets.get(id) ?? mesh.group.position);
      if (!done) return;
      dropObject(mesh.group);
      layer.crates.delete(id);
    });
    const w = scene.wahyu;
    const before = w.position.clone();
    w.position.lerp(wahyuAt.p, 1 - Math.exp(-dt * 14));
    const moving = before.distanceTo(w.position) > 0.002;
    if (moving) w.rotation.y = Math.atan2(w.position.x - before.x, w.position.z - before.z);
    w.position.y = moving ? Math.abs(Math.sin(elapsed * 14)) * 0.06 : 0;
  };

  return { sync, tick, exits };
}

export type View = ReturnType<typeof createView>;
