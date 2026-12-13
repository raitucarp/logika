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
  const homeOf = (r: RoundInfo, state: SessionState, id: string): THREE.Vector3 => {
    const g = scene.grid;
    const k = state.placed[id];
    if (k !== undefined) return new THREE.Vector3(slotX(g, state.slots[id] ?? 0, r.spec.width), standY(g, k), terraceZ(g, k));
    const spot = yardSpot(g, findIndex(r.spec.stones, { id }), r.spec.stones.length);
    return new THREE.Vector3(spot.x, 0.06, spot.z);
  };

  const syncStones = (r: RoundInfo, state: SessionState) => {
    const held = state.done ? null : state.held;
    scene.layer.stones.forEach((view, id) => {
      view.home.copy(homeOf(r, state, id));
      view.setHeld(held === id);
      const tagged = spec.hints && held && id !== held && state.placed[id] !== undefined;
      view.setTag(tagged && held ? tagOf(labels, need(r.order, id, held), scene.look.portrait) : null);
    });
  };

  /** Hint levels: a ring on the next free slot of every terrace that accepts the stone in hand. */
  const syncRings = (r: RoundInfo, state: SessionState) => {
    const held = state.held;
    const others = omit(state.placed, held ?? "");
    const open = held && spec.hints && state.phase === "build" && !state.done ? openTerraces(r.order, held, others, r.spec.terraces, r.spec.width) : [];
    scene.layer.terraces.forEach((t) => t.setRing(includes(open, t.k) ? freeSlot(others, state.slots, t.k, r.spec.width) : null));
  };

  /** Basket slips still waiting to be carved (close rounds). */
  const waiting = (r: RoundInfo, state: SessionState) => reject(range(r.basket.length), (i) => includes(state.added, i));

  const syncSlips = (r: RoundInfo, state: SessionState) => {
    const lontar = map(r.slips, (s, i): SlipItem => {
      const burned = includes(state.burned, i);
      const text = slipText(r, labels, s, state.phase);
      const style = match({ law: s.kind === "law", burned })
        .with({ law: true }, () => "law" as const)
        .with({ burned: true }, () => "burned" as const)
        .otherwise(() => "plain" as const);
      return { text: burned ? `✕ ${text}` : text, style, pick: { slip: i } };
    });
    const carved = map(state.added, (i): SlipItem => ({ text: slipText(r, labels, r.basket[i], state.phase), style: "carved", pick: { basket: i } }));
    scene.lontar.setSlips([...lontar, ...carved]);
    const open = r.spec.ledger === "close" && (state.phase === "build" || state.phase === "close");
    scene.basket.setSlips(open ? map(waiting(r, state), (i): SlipItem => ({ text: slipText(r, labels, r.basket[i], state.phase), style: "plain", pick: { basket: i } })) : []);
  };

  const where = (state: SessionState, t: Target): THREE.Vector3 | null =>
    match(t)
      .with({ stone: P.string }, ({ stone }) => scene.layer.stones.get(stone)?.group.position.clone().setY(state.placed[stone] ? standY(scene.grid, state.placed[stone]) : 0.06) ?? null)
      .with({ terrace: P.number }, ({ terrace }) => scene.layer.terraces[terrace - 1]?.anchor.clone() ?? null)
      .with({ action: "gong" }, () => scene.gong.group.position.clone())
      .with({ elder: true }, () => scene.elder.group.position.clone())
      .otherwise(() => null);

  const syncHover = (r: RoundInfo, state: SessionState) => {
    const t = state.hover;
    const at = t && !state.done ? where(state, t) : null;
    scene.hover.visible = !!at;
    if (at) scene.hover.position.set(at.x, at.y + 0.03, at.z);
    scene.hover.scale.setScalar(
      match(t ?? {})
        .with({ terrace: P.number }, () => 1.5)
        .with({ action: "gong" }, { elder: true }, () => 1.6)
        .otherwise(() => 1.1)
    );
    const carvedAt = t?.basket !== undefined ? indexOf(state.added, t.basket) : -1;
    scene.lontar.highlight(t?.slip ?? (carvedAt >= 0 ? r.slips.length + carvedAt : null));
    const waitAt = t?.basket !== undefined ? indexOf(waiting(r, state), t.basket) : -1;
    scene.basket.highlight(waitAt >= 0 ? waitAt : null);
  };

  const sync = (state: SessionState) => {
    const r = info();
    syncStones(r, state);
    syncRings(r, state);
    syncSlips(r, state);
    syncHover(r, state);
    scene.elder.setSign(fill(labels.elderSign, { elder: r.spec.elder, kind: kindName(labels, shownKind(r, state.phase)) }));
  };

  return { sync };
}

export type View = ReturnType<typeof createView>;
