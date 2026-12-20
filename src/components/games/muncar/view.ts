import { match } from "ts-pattern";
import * as THREE from "three";
import { constant, includes, map, some } from "lodash-es";
import { padDone, type Crate } from "./board";
import { makeCrate } from "./crate";
import { worldOf } from "./geometry";
import type { PlaqueItem } from "./plaques";
import type { Scene } from "./scene";
import { dropObject } from "./sprites";
import { sameSlip } from "./slips";
import type { SessionState } from "./state";
import { fill, slipText } from "./text";
import type { Labels, Specification, Slip } from "./types";
import type { CrateMesh } from "./crate";
import type { Choice, Index, SetFilledInput, SynchronizePadInput } from "./view-types";

const whenNotZero = () => "inked" as const;
const whenCrateOnPad = () => "filed" as const;
const otherwisePlainCrate = () => "plain" as const;
const whenPadDone = () => "done" as const;
const otherwiseOpenPad = () => "open" as const;

/**
 * Keeps the hall in step with the session state: every crate's mesh, slip
 * label and look, the pads and far stalls, the shed, the plaques and
 * Wahyu. Crates glide to their tiles each frame; a crate that leaves glides
 * to its exit (a far stall, the boat at the quay, the tile where two slips
 * were added) and shrinks away.
 */
export function createView(specification: Specification, labels: Labels, scene: Scene) {
  const { inkedText, choicePair, choiceFlip, choiceBare, plaqueUndo, plaqueChecking, plaqueCheck } = labels;
  const { pads } = specification;
  const { palette, layer, site, plaques } = scene;
  const targets = new Map<string, THREE.Vector3>();
  /** Where crates that are about to leave should glide to. */
  const exits = new Map<string, THREE.Vector3>();
  const wahyuAt = { position: worldOf(specification.wahyu) };
  scene.wahyu.position.copy(wahyuAt.position);

  const crateText = ({ drift, at }: Crate) =>
    drift === 0 ? slipText(labels, at) : fill(inkedText, { s: slipText(labels, at) });
  const onPad = ({ at }: Crate) => {
    const isPadUnderCrate = (slip: Slip) => sameSlip(slip, at);
    return some(pads ?? [], isPadUnderCrate);
  };

  const synchronizeCrates = (state: SessionState) => {
    const { plan } = layer;
    if (!plan) return;
    const ids = map(state.board.crates, "id");
    const synchronizeCrate = (crate: Crate) => {
      const { id, origin, at, drift } = crate;
      const mesh = layer.crates.get(id) ?? makeCrate(id, origin, palette, plan.textScale, plan.crateLabelY);
      if (!layer.crates.has(id)) {
        mesh.group.position.copy(worldOf(at));
        layer.crates.set(id, mesh);
        site.add(mesh.group);
      }
      if (mesh.isGone()) mesh.stay();
      const isCrateOnPad = () => onPad(crate);
      mesh.setText(
        crateText(crate),
        match(drift)
          .when(constant(drift !== 0), whenNotZero)
          .when(isCrateOnPad, whenCrateOnPad)
          .otherwise(otherwisePlainCrate)
      );
      targets.set(id, worldOf(at));
    };
    state.board.crates.forEach(synchronizeCrate);
    const dismissMissingCrate = (mesh: CrateMesh, id: string) => {
      const { isGone, leave } = mesh;
      if (includes(ids, id) || isGone()) return;
      leave();
      targets.set(id, exits.get(id) ?? targets.get(id) ?? mesh.group.position.clone());
    };
    layer.crates.forEach(dismissMissingCrate);
    exits.clear();
  };

  const plaqueItems = (state: SessionState): PlaqueItem[] => {
    if (state.shedPick !== null) {
      const shedNumber = (specification.shed ?? [])[state.shedPick] ?? 0;
      const createItem = (choice: Choice, index: Index) => ({
        id: `shed:${choice}`,
        text: fill([choicePair, choiceFlip, choiceBare][index], { n: shedNumber }),
      });
      const items = map(["pair", "flip", "bare"] as const, createItem);
      return [...items.slice(shedNumber % 3), ...items.slice(0, shedNumber % 3)];
    }
    return [
      { id: "undo", text: plaqueUndo },
      { id: "check", text: state.checking ? plaqueChecking : plaqueCheck, isLit: !!state.checking },
    ];
  };

  const synchronize = (state: SessionState) => {
    synchronizeCrates(state);
    const synchronizePad = ({ setLook }: SynchronizePadInput, index: number) => {
      const slip = (pads ?? [])[index];
      const isCrateOnSlip = ({ at }: Crate) => sameSlip(at, slip);
      const crate = state.board.crates.find(isCrateOnSlip);
      const isPadDone = () => padDone(state.board, slip);
      setLook(
        match(state).when(isPadDone, whenPadDone).when(constant(crate), whenNotZero).otherwise(otherwiseOpenPad),
        !!crate
      );
    };
    layer.pieces?.pads.forEach(synchronizePad);
    const setFilledForSynchronize = ({ setFilled }: SetFilledInput, index: number) =>
      setFilled(includes(state.board.filled, index));
    layer.pieces?.far.forEach(setFilledForSynchronize);
    layer.shed?.synchronize(state.board.shed, state.shedPick);
    plaques.show(plaqueItems(state));
    wahyuAt.position = worldOf(state.board.wahyu);
  };

  const tick = (deltaSeconds: number, elapsed: number) => {
    const tickCrate = (mesh: CrateMesh, id: string) => {
      const isDone = mesh.tick(deltaSeconds, elapsed, targets.get(id) ?? mesh.group.position);
      if (!isDone) return;
      dropObject(mesh.group);
      layer.crates.delete(id);
    };
    layer.crates.forEach(tickCrate);
    const { wahyu } = scene;
    const before = wahyu.position.clone();
    wahyu.position.lerp(wahyuAt.position, 1 - Math.exp(-deltaSeconds * 14));
    const isMoving = before.distanceTo(wahyu.position) > 0.002;
    if (isMoving) wahyu.rotation.y = Math.atan2(wahyu.position.x - before.x, wahyu.position.z - before.z);
    wahyu.position.y = isMoving ? Math.abs(Math.sin(elapsed * 14)) * 0.06 : 0;
  };

  return { synchronize, tick, exits };
}

export type View = ReturnType<typeof createView>;
