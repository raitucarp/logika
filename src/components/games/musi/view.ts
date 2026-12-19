import * as THREE from "three";
import { match } from "ts-pattern";
import { valueOf } from "./builds";
import { BANKS, canForget, canTranslate } from "./rules";
import type { Scene } from "./scene";
import { phaseOf, type SessionState } from "./state";
import { goalText, repText, subText } from "./text";
import type { BankId, Labels, Spec } from "./types";

/**
 * Keeps the river in step with the session state: each raft's record, load,
 * side line and goal sign, the rope between the rafts, the plaques of the
 * phase (locked tools turn grey) and the hover ring.
 */
export function createView(spec: Spec, labels: Labels, scene: Scene) {
  const { stops } = spec;
  const { palette, layer, raftAt, showPhase } = scene;

  /** Bundles and stones a raft carries: [a, b] on a slip raft, one kind by the sign on Ulu's raft. */
  const loadOf = (bank: BankId, state: SessionState): [number, number] => {
    const build = spec[bank].build;
    const rep = state.core.reps[bank];
    return match(build)
      .returnType<[number, number]>()
      .with("slip", "slipAlt", () => [rep[0], rep[1]])
      .with("signed", () => [Math.max(rep[0], 0), Math.max(-rep[0], 0)])
      .otherwise(() => [0, 0]);
  };

  const syncBank = (bank: BankId, state: SessionState) => {
    const row = layer.rows?.[bank];
    if (!row) return;
    const build = spec[bank].build;
    const rep = state.core.reps[bank];
    const { isPlain } = state.core;
    row.setRecord(repText(labels, build, rep, isPlain));
    row.setSide(subText(labels, spec, bank, state.core));
    const stop = stops[state.stop];
    row.setGoal(goalText(labels, spec, bank, stop, isPlain), !stop);
    const [a, b] = loadOf(bank, state);
    row.cargo.set(a, b, !isPlain && valueOf(build, rep)[1] === 1);
  };

  const plaqueLook = (id: string, state: SessionState) => {
    if (state.hover === id && !state.isDone) return "hot" as const;
    const step = stops[state.stop];
    const isOff = match(id)
      .with("forget", () => !canForget(spec, state.core))
      .with("tr", () => !canTranslate(spec, state.core))
      .with("claim", () => step?.kind !== "best")
      .otherwise(() => false);
    return isOff ? ("used" as const) : ("plain" as const);
  };

  const syncMarkers = (state: SessionState) => {
    const h = state.isDone ? null : state.hover;
    const plaque = h ? layer.plaques?.plaques.find(({ id }) => id === h) : undefined;
    const raft = h?.startsWith("raft:") ? raftAt(h.slice(5) as BankId) : null;
    const position = plaque?.group.position ?? raft;
    scene.hover.visible = !!position;
    if (position) scene.hover.position.set(position.x, 0.05, position.z + (raft ? 0.75 : 0));
    scene.hover.scale.setScalar(raft ? 2 : 1);
    layer.plaques?.plaques.forEach(({ setLook, id }) => setLook(plaqueLook(id, state)));
  };

  const sync = (state: SessionState) => {
    if (!layer.plan) return;
    const phase = phaseOf(spec, state);
    if (layer.phase !== phase) showPhase(phase);
    BANKS.forEach((bankId) => syncBank(bankId, state));
    const isBad = state.flash?.tone === "bad";
    const material = layer.rope?.material;
    if (material && "color" in material && material.color instanceof THREE.Color) material.color.set(isBad ? palette.soga : palette.sage);
    syncMarkers(state);
  };

  return { sync, syncMarkers };
}

export type View = ReturnType<typeof createView>;
