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
function threadItems(info: OrderInfo, w: Work, palette: GamePalette): ThreadItem[] {
  if (w.set) return [];
  const spoolInk = (k: string) => {
    const s = find(info.board.spools, (sp) => includes(info.spools[sp.id]?.rel ?? [], k));
    return s ? palette[s.ink] : palette.gold;
  };
  const base = info.spools[info.spec.start ?? ""];
  return map(w.rel, (key): ThreadItem => {
    const color = match({ closure: info.closure, pure: w.pure })
      .with({ closure: true }, () =>
        base && includes(base.rel, key) ? palette[base.ink] : isLoop(key) && !(key in w.chains) ? palette.paper : palette.gold
      )
      .with({ pure: true }, () => spoolInk(key))
      .otherwise(() => palette.gold);
    return { key, look: { color, bold: info.closure && w.n > 1 && includes(w.cur, key), pick: { thread: key } } };
  });
}

export function createView(labels: Labels, scene: Scene, palette: GamePalette, info: () => OrderInfo) {
  const where = (t: Target): THREE.Vector3 | null => {
    const spot = t.peg ? scene.bench()?.spotOf(t.peg) : undefined;
    return match(t)
      .with({ peg: P.string }, () => (spot ? new THREE.Vector3(spot.x, 0.02, spot.z) : null))
      .with({ tool: P.number }, ({ tool }) => scene.layer.stations[tool]?.group.position.clone() ?? null)
      .with({ spool: P.string }, ({ spool }) => scene.layer.spools.get(spool)?.group.position.clone() ?? null)
      .with({ action: "antar" }, () => scene.antar.group.position.clone())
      .with({ action: "urai" }, () => scene.urai.group.position.clone())
      .otherwise(() => null);
  };

  const syncHover = (state: SessionState) => {
    const t = state.hover;
    const p = t && !state.done ? where(t) : null;
    scene.hover.visible = !!p;
    if (p) scene.hover.position.set(p.x, p.y + 0.03, p.z);
    scene.hover.scale.setScalar(t?.peg ? 0.9 : 1.5);
    scene.layer.stations.forEach((s, i) => s.setHot(t?.tool === i));
    scene.layer.spools.forEach((s, id) => s.setHot(t?.spool === id));
    scene.antar.setHot(t?.action === "antar");
    scene.urai.setHot(t?.action === "urai");
  };

  const sync = (state: SessionState) => {
    const r = info();
    const bench = scene.bench();
    bench?.setThreads(threadItems(r, state.work, palette));
    bench?.setMarks(r.usesA ? state.marked : []);
    bench?.setGlow(state.work.set);
    scene.setSigns(benchText(r, labels, state.work), r.usesA ? fill(labels.aSign, { a: aText(r, state.marked) }) : null);
    syncHover(state);
  };

  return { sync };
}

export type View = ReturnType<typeof createView>;
