import * as THREE from "three";
import { findIndex, includes, indexOf, map, omit, range, reject } from "lodash-es";
import { P, match } from "ts-pattern";
import { slotX, standY, terraceZ, yardSpot } from "./layout";
import type { SlipItem } from "./lontar";
import { freeSlot, need, openTerraces } from "./rules";
import type { RoundInfo } from "./round";
import type { Scene } from "./scene";
import type { SessionState, Target } from "./state";
import { fill, kindName, shownKind, slipText, tagOf } from "./text";
import type { Labels, Spec } from "./types";

/**
 * Keeps the hill in step with the session state: where every stone rests,
 * the stone in hand with the comparison tags of the standing stones, the
 * landing rings (hint levels), the lontar and basket slips, the elder's sign
 * and the hover marker.
 */
export function createView(spec: Spec, labels: Labels, scene: Scene, info: () => RoundInfo) {
  const { hints } = spec;
  const homeOf = ({ spec }: RoundInfo, state: SessionState, id: string): THREE.Vector3 => {
    const { grid } = scene;
    const k = state.placed[id];
    if (k !== undefined) return new THREE.Vector3(slotX(grid, state.slots[id] ?? 0, spec.width), standY(grid, k), terraceZ(grid, k));
    const spot = yardSpot(grid, findIndex(spec.stones, { id }), spec.stones.length);
    return new THREE.Vector3(spot.x, 0.06, spot.z);
  };

  const syncStones = (round: RoundInfo, state: SessionState) => {
    const held = state.isDone ? null : state.held;
    scene.layer.stones.forEach(({ home, setHeld, setTag }, id) => {
      home.copy(homeOf(round, state, id));
      setHeld(held === id);
      const tagged = hints && held && id !== held && state.placed[id] !== undefined;
      setTag(tagged && held ? tagOf(labels, need(round.order, id, held)) : null);
    });
  };

  /** Hint levels: a ring on the next free slot of every terrace that accepts the stone in hand. */
  const syncRings = (round: RoundInfo, state: SessionState) => {
    const { order, spec } = round;
    const { held } = state;
    const others = omit(state.placed, held ?? "");
    const open = held && hints && state.phase === "build" && !state.isDone ? openTerraces(order, held, others, spec.terraces, spec.width) : [];
    scene.layer.terraces.forEach(({ setRing, k }) => setRing(includes(open, k) ? freeSlot(others, state.slots, k, spec.width) : null));
  };

  /** Basket slips still waiting to be carved (close rounds). */
  const waiting = (round: RoundInfo, state: SessionState) => reject(range(round.basket.length), (index) => includes(state.added, index));

  const syncSlips = (round: RoundInfo, state: SessionState) => {
    const { slips, spec } = round;
    const lontar = map(slips, (slip, index): SlipItem => {
      const isBurned = includes(state.burned, index);
      const text = slipText(round, labels, slip, state.phase);
      const style = match({ isLaw: slip.kind === "law", isBurned })
        .with({ isLaw: true }, () => "law" as const)
        .with({ isBurned: true }, () => "burned" as const)
        .otherwise(() => "plain" as const);
      return { text: isBurned ? `✕ ${text}` : text, style, pick: { slip: index } };
    });
    const carved = map(state.added, (index): SlipItem => ({ text: slipText(round, labels, round.basket[index], state.phase), style: "carved", pick: { basket: index } }));
    scene.lontar.setSlips([...lontar, ...carved]);
    const isOpen = spec.ledger === "close" && (state.phase === "build" || state.phase === "close");
    scene.basket.setSlips(isOpen ? map(waiting(round, state), (index): SlipItem => ({ text: slipText(round, labels, round.basket[index], state.phase), style: "plain", pick: { basket: index } })) : []);
  };

  const where = (state: SessionState, target: Target): THREE.Vector3 | null =>
    match(target)
      .with({ stone: P.string }, ({ stone }) => scene.layer.stones.get(stone)?.group.position.clone().setY(state.placed[stone] ? standY(scene.grid, state.placed[stone]) : 0.06) ?? null)
      .with({ terrace: P.number }, ({ terrace }) => scene.layer.terraces[terrace - 1]?.anchor.clone() ?? null)
      .with({ action: "gong" }, () => scene.gong.group.position.clone())
      .with({ elder: true }, () => scene.elder.group.position.clone())
      .otherwise(() => null);

  const syncHover = (round: RoundInfo, state: SessionState) => {
    const { hover } = state;
    const at = hover && !state.isDone ? where(state, hover) : null;
    scene.hover.visible = !!at;
    if (at) scene.hover.position.set(at.x, at.y + 0.03, at.z);
    scene.hover.scale.setScalar(
      match(hover ?? {})
        .with({ terrace: P.number }, () => 1.5)
        .with({ action: "gong" }, { elder: true }, () => 1.6)
        .otherwise(() => 1.1)
    );
    const carvedAt = hover?.basket !== undefined ? indexOf(state.added, hover.basket) : -1;
    scene.lontar.highlight(hover?.slip ?? (carvedAt >= 0 ? round.slips.length + carvedAt : null));
    const waitAt = hover?.basket !== undefined ? indexOf(waiting(round, state), hover.basket) : -1;
    scene.basket.highlight(waitAt >= 0 ? waitAt : null);
  };

  const sync = (state: SessionState) => {
    const round = info();
    syncStones(round, state);
    syncRings(round, state);
    syncSlips(round, state);
    syncHover(round, state);
    scene.elder.setSign(fill(labels.elderSign, { elder: round.spec.elder, kind: kindName(labels, shownKind(round, state.phase)) }));
  };

  return { sync };
}

export type View = ReturnType<typeof createView>;
