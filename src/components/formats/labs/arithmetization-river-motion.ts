import { forEach } from "lodash-es";
import { RAFT } from "./arithmetization-river-props";
import type { RaftKey } from "./arithmetization-river-rafts";
import type { RiverRig, RaftRig } from "./arithmetization-river-scene";
import { retag } from "./integer-hall-tag";
import type * as THREE from "three";

export interface RiverView {
  readonly crates: number;
  readonly floats: number;
  readonly picked: RaftKey | null;
  /** The text of each tag, already filled in. */
  readonly tags: { ulu: string; ilir: string; gauge: string };
}

/** How fast the rafts settle to a new load and cargo pops in (share of the gap per frame); how much a hovered tag grows. */
const SETTLE = 0.08;
const POP = 0.2;
export const HOVER_GROW = 1.15;

/**
 * One frame on the river: both rafts settle to the same depth (sink per unit of load × crates − floats) and bob
 * together on the same swell, the cargo grows in or out, the gold line rides the decks, and the hovered or picked
 * raft's roof glows.
 */
export function stepRiver(rig: RiverRig | null, view: RiverView, hover: RaftKey | null, elapsed: number) {
  if (!rig) return;
  const goal = -(view.crates - view.floats) * RAFT.sink;
  rig.sink += (goal - rig.sink) * SETTLE;
  const bob = Math.sin(elapsed * 1.6) * 0.008;
  const y = rig.sink + bob;
  const settleRaft = (raft: RaftRig) => {
    raft.group.position.y = y;
    raft.group.rotation.z = Math.sin(elapsed * 1.1) * 0.006;
    const grow = (list: typeof raft.crates, visibleCount: number) => {
      const growCargo = (item: THREE.Group, index: number) => {
        const nextScale = item.scale.x + ((index < visibleCount ? 1 : 0.001) - item.scale.x) * POP;
        item.scale.setScalar(nextScale);
        item.visible = nextScale > 0.01;
      };
      return forEach(list, growCargo);
    };
    grow(raft.crates, view.crates);
    grow(raft.floats, view.floats);
    const isLit = raft.key === hover || raft.key === view.picked;
    raft.roof.emissiveIntensity += ((isLit ? 0.55 : 0) - raft.roof.emissiveIntensity) * 0.2;
    retag(raft.tag, view.tags[raft.key]);
  };

  forEach(rig.rafts, settleRaft);
  rig.line.position.y = RAFT.deck + y;
  retag(rig.gaugeTag, view.tags.gauge);
}
