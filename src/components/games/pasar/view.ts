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
  const { inspector, reject, board, ribbons, spool } = scene;
  const { stalls, contracts, hints } = spec;
  const ids = map(stalls, "id");

  const where = (target: Target): THREE.Vector3 | null =>
    match(target)
      .with({ stall: P.string }, ({ stall }) => scene.stalls.get(stall)?.group.position.clone() ?? null)
      .with({ action: "check" }, () => inspector.group.position.clone())
      .with({ action: "reject" }, () => reject.group.position.clone())
      .otherwise(() => null);

  /** The board rebuilds its rows only when the contract or the stamps change. */
  const syncBoard = (state: SessionState) => {
    const contract = contractOf(spec, state);
    const demand = (prop: Prop): Demand =>
      match(contract.badges[prop])
        .with(true, () => "must" as const)
        .with(false, () => "not" as const)
        .otherwise(() => "idle" as const);
    board.set({
      head: fill(labels.contractHead, { merchant: contract.merchant, i: state.contract + 1, n: contracts.length }),
      notes: boardNotes(labels, contract),
      demands: fromPairs(map(PROPS, (p) => [p, demand(p)])) as Record<Prop, Demand>,
      stamps: state.stamps,
    });
    board.setHover(state.hover?.badge ?? null);
  };

  const sync = (state: SessionState) => {
    const contract = contractOf(spec, state);
    scene.stalls.forEach(({ setSelected }, id) => setSelected(state.from === id && !state.isDone));
    const ghosts = hints && !state.isDone && !contract.impossible ? obligations(ids, contract, state.laid) : [];
    ribbons.sync({ laid: state.laid, fixed: contract.fixed ?? [], ghosts, banned: contract.banned ?? [], contract: state.contract });
    syncBoard(state);
    spool.setLeft(contract.budget - state.laid.length);
    const at = state.hover ? where(state.hover) : null;
    scene.hover.visible = !!at && !state.isDone;
    if (at) scene.hover.position.set(at.x, at.y + (state.hover?.action ? 0.2 : 0.07), at.z);
    scene.hover.scale.setScalar(state.hover?.stall ? 1.35 : 1);
  };

  return { sync, where };
}

export type View = ReturnType<typeof createView>;
