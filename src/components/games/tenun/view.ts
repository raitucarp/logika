import * as THREE from "three";
import { find, includes, map } from "lodash-es";
import { P, match } from "ts-pattern";
import type { GamePalette } from "../engine";
import type { OrderInfo } from "./order";
import type { ThreadItem } from "./pegboard";
import { isLoop } from "./rules";
import type { Scene } from "./scene";
import type { SessionState, Target } from "./state";
import { aText, benchText, fill } from "./text";
import type { Work } from "./work";
import type { Labels } from "./types";

/**
 * Keeps the workshop in step with the session state: the threads on the
 * bench (spool inks while only ∪ and ∖ were used, gold for crafted threads,
 * white for Id loops, the latest power glowing), the pegs of A and the lit
 * pegs of a sorotan, the bench and A signs, and the hover marker.
 */

/** Ink of every bench thread. */
function threadItems(info: OrderInfo, work: Work, palette: GamePalette): ThreadItem[] {
  const { gold, paper } = palette;
  const { set, rel, isPure, chains, n, cur } = work;
  const { spec, isClosure } = info;
  if (set) return [];
  const spoolInk = (k: string) => {
    const spool = find(info.board.spools, ({ id }) => includes(info.spools[id]?.rel ?? [], k));
    return spool ? palette[spool.ink] : gold;
  };
  const base = info.spools[spec.start ?? ""];
  return map(rel, (key): ThreadItem => {
    const color = match({ isClosure, isPure })
      .with({ isClosure: true }, () =>
        match(key)
          .when(() => base && includes(base.rel, key), () => palette[base.ink])
          .when(() => isLoop(key) && !(key in chains), () => paper)
          .otherwise(() => gold)
      )
      .with({ isPure: true }, () => spoolInk(key))
      .otherwise(() => gold);
    return { key, look: { color, isBold: isClosure && n > 1 && includes(cur, key), pick: { thread: key } } };
  });
}

export function createView(labels: Labels, scene: Scene, palette: GamePalette, info: () => OrderInfo) {
  const { antar, urai, setSigns } = scene;
  const where = (target: Target): THREE.Vector3 | null => {
    const { peg } = target;
    const spot = peg ? scene.bench()?.spotOf(peg) : undefined;
    return match(target)
      .with({ peg: P.string }, () => (spot ? new THREE.Vector3(spot.x, 0.02, spot.z) : null))
      .with({ tool: P.number }, ({ tool }) => scene.layer.stations[tool]?.group.position.clone() ?? null)
      .with({ spool: P.string }, ({ spool }) => scene.layer.spools.get(spool)?.group.position.clone() ?? null)
      .with({ action: "antar" }, () => antar.group.position.clone())
      .with({ action: "urai" }, () => urai.group.position.clone())
      .otherwise(() => null);
  };

  const syncHover = (state: SessionState) => {
    const { hover } = state;
    const point = hover && !state.isDone ? where(hover) : null;
    scene.hover.visible = !!point;
    if (point) scene.hover.position.set(point.x, point.y + 0.03, point.z);
    scene.hover.scale.setScalar(hover?.peg ? 0.9 : 1.5);
    scene.layer.stations.forEach(({ setHot }, index) => setHot(hover?.tool === index));
    scene.layer.spools.forEach(({ setHot }, id) => setHot(hover?.spool === id));
    antar.setHot(hover?.action === "antar");
    urai.setHot(hover?.action === "urai");
  };

  const sync = (state: SessionState) => {
    const order = info();
    const bench = scene.bench();
    bench?.setThreads(threadItems(order, state.work, palette));
    bench?.setMarks(order.isUsingA ? state.marked : []);
    bench?.setGlow(state.work.set);
    setSigns(benchText(order, labels, state.work), order.isUsingA ? fill(labels.aSign, { a: aText(order, state.marked) }) : null);
    syncHover(state);
  };

  return { sync };
}

export type View = ReturnType<typeof createView>;
