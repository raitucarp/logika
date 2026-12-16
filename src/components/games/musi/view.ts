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
  const { palette } = scene;

  /** Bundles and stones a raft carries: [a, b] on a slip raft, one kind by the sign on Ulu's raft. */
  const loadOf = (bank: BankId, state: SessionState): [number, number] => {
    const build = spec[bank].build;
    const rep = state.core.reps[bank];
    return match(build)
      .with("slip", "slipAlt", () => [rep[0], rep[1]] as [number, number])
      .with("signed", () => [Math.max(rep[0], 0), Math.max(-rep[0], 0)] as [number, number])
      .otherwise(() => [0, 0] as [number, number]);
  };

  const syncBank = (bank: BankId, state: SessionState) => {
    const row = scene.layer.rows?.[bank];
    if (!row) return;
    const build = spec[bank].build;
    const rep = state.core.reps[bank];
    const plain = state.core.plain;
    row.setRecord(repText(labels, build, rep, plain));
    row.setSide(subText(labels, spec, bank, state.core));
    const stop = spec.stops[state.stop];
    row.setGoal(goalText(labels, spec, bank, stop, plain), !stop);
    const [a, b] = loadOf(bank, state);
    row.cargo.set(a, b, !plain && valueOf(build, rep)[1] === 1);
  };

  const plaqueLook = (id: string, state: SessionState) => {
    if (state.hover === id && !state.done) return "hot" as const;
    const step = spec.stops[state.stop];
    const off = match(id)
      .with("forget", () => !canForget(spec, state.core))
      .with("tr", () => !canTranslate(spec, state.core))
      .with("claim", () => step?.kind !== "best")
      .otherwise(() => false);
    return off ? ("used" as const) : ("plain" as const);
  };

  const syncMarkers = (state: SessionState) => {
    const h = state.done ? null : state.hover;
    const plaque = h ? scene.layer.plaques?.plaques.find((p) => p.id === h) : undefined;
    const raft = h?.startsWith("raft:") ? scene.raftAt(h.slice(5) as BankId) : null;
    const pos = plaque?.group.position ?? raft;
    scene.hover.visible = !!pos;
    if (pos) scene.hover.position.set(pos.x, 0.05, pos.z + (raft ? 0.75 : 0));
    scene.hover.scale.setScalar(raft ? 2 : 1);
    scene.layer.plaques?.plaques.forEach((p) => p.setLook(plaqueLook(p.id, state)));
  };

  const sync = (state: SessionState) => {
    if (!scene.layer.plan) return;
    const phase = phaseOf(spec, state);
    if (scene.layer.phase !== phase) scene.showPhase(phase);
    BANKS.forEach((b) => syncBank(b, state));
    const bad = state.flash?.tone === "bad";
    const mat = scene.layer.rope?.material;
    if (mat && "color" in mat) (mat.color as { set: (c: string) => void }).set(bad ? palette.soga : palette.sage);
    syncMarkers(state);
  };

  return { sync, syncMarkers };
}

export type View = ReturnType<typeof createView>;
