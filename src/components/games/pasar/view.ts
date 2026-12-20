import * as THREE from "three";
import { constant, fromPairs, map } from "lodash-es";
import { P, match } from "ts-pattern";
import { obligations } from "./rules";
import type { Demand } from "./board";
import type { Scene } from "./scene";
import { contractOf, type SessionState, type Target } from "./state";
import { boardNotes, fill } from "./text";
import { PROPS, type Labels, type Prop, type Specification } from "./types";
import type { StallView } from "./stall";

interface WhenWithStallInput {
  stall: string;
}

const whenDemanded = () => "must" as const;
const whenForbidden = () => "not" as const;
const otherwiseIdle = () => "idle" as const;

/**
 * Keeps the diorama in step with the session state: the selected stall, the
 * ribbons (with owed ribbons in hint levels), the contract board with the
 * last stamps (and the hovered badge row), the spool and the hover marker.
 */
export function createView(specification: Specification, labels: Labels, scene: Scene) {
  const { inspector, reject, board, ribbons, spool } = scene;
  const { stalls, contracts, hints } = specification;
  const ids = map(stalls, "id");

  const where = (target: Target): THREE.Vector3 | null => {
    const whenWithStall = ({ stall }: WhenWithStallInput) => scene.stalls.get(stall)?.group.position.clone() ?? null;
    const whenCheck = () => inspector.group.position.clone();
    const whenReject = () => reject.group.position.clone();
    return match(target)
      .with({ stall: P.string }, whenWithStall)
      .with({ action: "check" }, whenCheck)
      .with({ action: "reject" }, whenReject)
      .otherwise(constant(null));
  };

  /** The board rebuilds its rows only when the contract or the stamps change. */
  const synchronizeBoard = (state: SessionState) => {
    const contract = contractOf(specification, state);
    const demand = (prop: Prop): Demand =>
      match(contract.badges[prop]).with(true, whenDemanded).with(false, whenForbidden).otherwise(otherwiseIdle);
    const createDemand = (prop: Prop) => [prop, demand(prop)];
    board.set({
      head: fill(labels.contractHead, { merchant: contract.merchant, i: state.contract + 1, n: contracts.length }),
      notes: boardNotes(labels, contract),
      demands: fromPairs(map(PROPS, createDemand)) as Record<Prop, Demand>,
      stamps: state.stamps,
    });
    board.setHover(state.hover?.badge ?? null);
  };

  const synchronize = (state: SessionState) => {
    const contract = contractOf(specification, state);
    const setSelectedForSynchronize = ({ setSelected }: StallView, id: string) =>
      setSelected(state.from === id && !state.isDone);
    scene.stalls.forEach(setSelectedForSynchronize);
    const ghosts = hints && !state.isDone && !contract.impossible ? obligations(ids, contract, state.laid) : [];
    ribbons.synchronize({
      laid: state.laid,
      fixed: contract.fixed ?? [],
      ghosts,
      banned: contract.banned ?? [],
      contract: state.contract,
    });
    synchronizeBoard(state);
    spool.setLeft(contract.budget - state.laid.length);
    const at = state.hover ? where(state.hover) : null;
    scene.hover.visible = !!at && !state.isDone;
    if (at) scene.hover.position.set(at.x, at.y + (state.hover?.action ? 0.2 : 0.07), at.z);
    scene.hover.scale.setScalar(state.hover?.stall ? 1.35 : 1);
  };

  return { synchronize, where };
}

export type View = ReturnType<typeof createView>;
