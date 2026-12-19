import { match } from "ts-pattern";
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
  const { inkedText, choicePair, choiceFlip, choiceBare, plaqueUndo, plaqueChecking, plaqueCheck } = labels;
  const { pads } = spec;
  const { palette, layer, site, plaques } = scene;
  const targets = new Map<string, THREE.Vector3>();
  /** Where crates that are about to leave should glide to. */
  const exits = new Map<string, THREE.Vector3>();
  const wahyuAt = { p: worldOf(spec.wahyu) };
  scene.wahyu.position.copy(wahyuAt.p);

  const crateText = ({ drift, at }: Crate) => (drift === 0 ? slipText(labels, at) : fill(inkedText, { s: slipText(labels, at) }));
  const onPad = ({ at }: Crate) => some(pads ?? [], (slip) => sameSlip(slip, at));

  const syncCrates = (state: SessionState) => {
    const { plan } = layer;
    if (!plan) return;
    const ids = map(state.board.crates, "id");
    state.board.crates.forEach((crate) => {
      const { id, origin, at, drift } = crate;
      const mesh = layer.crates.get(id) ?? makeCrate(id, origin, palette, plan.k, plan.crateLabelY);
      if (!layer.crates.has(id)) {
        mesh.group.position.copy(worldOf(at));
        layer.crates.set(id, mesh);
        site.add(mesh.group);
      }
      if (mesh.isGone()) mesh.stay();
      mesh.setText(crateText(crate), match(drift)
        .when(() => drift !== 0, () => "inked" as const)
        .when(() => onPad(crate), () => "filed" as const)
        .otherwise(() => "plain" as const));
      targets.set(id, worldOf(at));
    });
    layer.crates.forEach((mesh, id) => {
      const { isGone, leave } = mesh;
      if (includes(ids, id) || isGone()) return;
      leave();
      targets.set(id, exits.get(id) ?? targets.get(id) ?? mesh.group.position.clone());
    });
    exits.clear();
  };

  const plaqueItems = (state: SessionState): PlaqueItem[] => {
    if (state.shedPick !== null) {
      const n = (spec.shed ?? [])[state.shedPick] ?? 0;
      const items = map(["pair", "flip", "bare"] as const, (w, index) => ({ id: `shed:${w}`, text: fill([choicePair, choiceFlip, choiceBare][index], { n }) }));
      return [...items.slice(n % 3), ...items.slice(0, n % 3)];
    }
    return [
      { id: "undo", text: plaqueUndo },
      { id: "check", text: state.checking ? plaqueChecking : plaqueCheck, isLit: !!state.checking },
    ];
  };

  const sync = (state: SessionState) => {
    syncCrates(state);
    layer.pieces?.pads.forEach(({ setLook }, index) => {
      const slip = (pads ?? [])[index];
      const crate = state.board.crates.find(({ at }) => sameSlip(at, slip));
      setLook(match(state)
        .when(() => padDone(state.board, slip), () => "done" as const)
        .when(() => crate, () => "inked" as const)
        .otherwise(() => "open" as const), !!crate);
    });
    layer.pieces?.far.forEach(({ setFilled }, index) => setFilled(includes(state.board.filled, index)));
    layer.shed?.sync(state.board.shed, state.shedPick);
    plaques.show(plaqueItems(state));
    wahyuAt.p = worldOf(state.board.wahyu);
  };

  const tick = (deltaSeconds: number, elapsed: number) => {
    layer.crates.forEach((mesh, id) => {
      const isDone = mesh.tick(deltaSeconds, elapsed, targets.get(id) ?? mesh.group.position);
      if (!isDone) return;
      dropObject(mesh.group);
      layer.crates.delete(id);
    });
    const { wahyu } = scene;
    const before = wahyu.position.clone();
    wahyu.position.lerp(wahyuAt.p, 1 - Math.exp(-deltaSeconds * 14));
    const isMoving = before.distanceTo(wahyu.position) > 0.002;
    if (isMoving) wahyu.rotation.y = Math.atan2(wahyu.position.x - before.x, wahyu.position.z - before.z);
    wahyu.position.y = isMoving ? Math.abs(Math.sin(elapsed * 14)) * 0.06 : 0;
  };

  return { sync, tick, exits };
}

export type View = ReturnType<typeof createView>;
