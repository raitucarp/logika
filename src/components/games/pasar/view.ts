import * as THREE from "three";
import { fromPairs, map } from "lodash-es";
import { P, match } from "ts-pattern";
import { obligations } from "./rules";
import type { Demand } from "./board";
import type { Scene } from "./scene";
import { contractOf, type SessionState, type Target } from "./state";
import { boardNotes, fill } from "./text";
import { PROPS, type Labels, type Prop, type Spec } from "./types";

/**
 * Keeps the diorama in step with the session state: the selected stall, the
 * ribbons (with owed ribbons in hint levels), the contract board with the
 * last stamps (and the hovered badge row), the spool and the hover marker.
 */
export function createView(spec: Spec, labels: Labels, scene: Scene) {
  const ids = map(spec.stalls, "id");

  const where = (t: Target): THREE.Vector3 | null =>
    match(t)
      .with({ stall: P.string }, ({ stall }) => scene.stalls.get(stall)?.group.position.clone() ?? null)
      .with({ action: "check" }, () => scene.inspector.group.position.clone())
      .with({ action: "reject" }, () => scene.reject.group.position.clone())
      .otherwise(() => null);

  /** The board rebuilds its rows only when the contract or the stamps change. */
  const syncBoard = (state: SessionState) => {
    const c = contractOf(spec, state);
    const demand = (p: Prop): Demand =>
      match(c.badges[p])
        .with(true, () => "must" as const)
        .with(false, () => "not" as const)
        .otherwise(() => "idle" as const);
    scene.board.set({
      head: fill(labels.contractHead, { merchant: c.merchant, i: state.contract + 1, n: spec.contracts.length }),
      notes: boardNotes(labels, c),
      demands: fromPairs(map(PROPS, (p) => [p, demand(p)])) as Record<Prop, Demand>,
      stamps: state.stamps,
    });
    scene.board.setHover(state.hover?.badge ?? null);
  };

  const sync = (state: SessionState) => {
    const c = contractOf(spec, state);
    scene.stalls.forEach((s, id) => s.setSelected(state.from === id && !state.done));
    const ghosts = spec.hints && !state.done && !c.impossible ? obligations(ids, c, state.laid) : [];
    scene.ribbons.sync({ laid: state.laid, fixed: c.fixed ?? [], ghosts, banned: c.banned ?? [], contract: state.contract });
    syncBoard(state);
    scene.spool.setLeft(c.budget - state.laid.length);
    const at = state.hover ? where(state.hover) : null;
    scene.hover.visible = !!at && !state.done;
    if (at) scene.hover.position.set(at.x, at.y + (state.hover?.action ? 0.2 : 0.07), at.z);
    scene.hover.scale.setScalar(state.hover?.stall ? 1.35 : 1);
  };

  return { sync, where };
}

export type View = ReturnType<typeof createView>;
