import * as THREE from "three";
import { match } from "ts-pattern";
import { valueOf } from "./builds";
import { canForget, canTranslate } from "./rules";
import { BANKS } from "./core";
import type { Scene } from "./scene";
import { phaseOf, type SessionState } from "./state";
import { goalText, representativeText, subText } from "./text";
import type { BankId, Labels, Specification } from "./types";
import { constant } from "lodash-es";
import type { PlaqueLook } from "./plaques";

interface IsHoveredPlaqueInput {
  id: string;
}

interface SetLookPlaqueInput {
  setLook: (look: PlaqueLook) => void;
  id: string;
}

const otherwiseEmptyLoad = (): [number, number] => [0, 0];

/**
 * Keeps the river in step with the session state: each raft's record, load,
 * side line and goal sign, the rope between the rafts, the plaques of the
 * phase (locked tools turn grey) and the hover ring.
 */
export function createView(specification: Specification, labels: Labels, scene: Scene) {
  const { stops } = specification;
  const { palette, layer, raftAt, showPhase } = scene;

  /** Bundles and stones a raft carries: [a, b] on a slip raft, one kind by the sign on Ulu's raft. */
  const loadOf = (bank: BankId, state: SessionState): [number, number] => {
    const build = specification[bank].build;
    const representative = state.core.representatives[bank];
    const whenSlipOrSlipAlt = (): [number, number] => [representative[0], representative[1]];
    const whenSigned = (): [number, number] => [Math.max(representative[0], 0), Math.max(-representative[0], 0)];
    return match(build)
      .returnType<[number, number]>()
      .with("slip", "slipAlt", whenSlipOrSlipAlt)
      .with("signed", whenSigned)
      .otherwise(otherwiseEmptyLoad);
  };

  const synchronizeBank = (bank: BankId, state: SessionState) => {
    const row = layer.rows?.[bank];
    if (!row) return;
    const build = specification[bank].build;
    const representative = state.core.representatives[bank];
    const { isPlain } = state.core;
    row.setRecord(representativeText(labels, build, representative, isPlain));
    row.setSide(subText(labels, specification, bank, state.core));
    const stop = stops[state.stop];
    row.setGoal(goalText(labels, specification, bank, stop, isPlain), !stop);
    const [first, second] = loadOf(bank, state);
    row.cargo.set(first, second, !isPlain && valueOf(build, representative)[1] === 1);
  };

  const plaqueLook = (id: string, state: SessionState) => {
    if (state.hover === id && !state.isDone) return "hot" as const;
    const step = stops[state.stop];
    const whenForget = () => !canForget(specification, state.core);
    const whenTranslatePlaque = () => !canTranslate(specification, state.core);
    const whenClaim = () => step?.kind !== "best";
    const isOff = match(id)
      .with("forget", whenForget)
      .with("tr", whenTranslatePlaque)
      .with("claim", whenClaim)
      .otherwise(constant(false));
    return isOff ? ("used" as const) : ("plain" as const);
  };

  const synchronizeMarkers = (state: SessionState) => {
    const hoveredId = state.isDone ? null : state.hover;
    const isHoveredPlaque = ({ id }: IsHoveredPlaqueInput) => id === hoveredId;
    const plaque = hoveredId ? layer.plaques?.plaques.find(isHoveredPlaque) : undefined;
    const raft = hoveredId?.startsWith("raft:") ? raftAt(hoveredId.slice(5) as BankId) : null;
    const position = plaque?.group.position ?? raft;
    scene.hover.visible = !!position;
    if (position) scene.hover.position.set(position.x, 0.05, position.z + (raft ? 0.75 : 0));
    scene.hover.scale.setScalar(raft ? 2 : 1);
    const setLookPlaque = ({ setLook, id }: SetLookPlaqueInput) => setLook(plaqueLook(id, state));
    layer.plaques?.plaques.forEach(setLookPlaque);
  };

  const synchronize = (state: SessionState) => {
    if (!layer.plan) return;
    const phase = phaseOf(specification, state);
    if (layer.phase !== phase) showPhase(phase);
    const synchronizeBankForSynchronize = (bankId: BankId) => synchronizeBank(bankId, state);
    BANKS.forEach(synchronizeBankForSynchronize);
    const isBad = state.flash?.tone === "bad";
    const material = layer.rope?.material;
    if (material && "color" in material && material.color instanceof THREE.Color)
      material.color.set(isBad ? palette.soga : palette.sage);
    synchronizeMarkers(state);
  };

  return { synchronize, synchronizeMarkers };
}

export type View = ReturnType<typeof createView>;
