import * as THREE from "three";
import { compact, filter, flatMap, map, some } from "lodash-es";
import { P, match } from "ts-pattern";
import type { BoardLine, LineTone } from "./board";
import type { Placement } from "./figures";
import { activeOf, clashesOf } from "./relation";
import type { Rope } from "./ropes";
import { homeOf } from "./rules";
import type { Scene } from "./scene";
import { idOf, isAudit, nextNews, type SessionState, type Target } from "./state";
import { fill, houseName, lineOf } from "./text";
import type { Labels, Spec } from "./types";

/**
 * Keeps the village in step with the session state: villagers walk to the
 * gate queue or their house yard, houses rise and fall, kinship ropes and
 * the notice board follow the known testimonies, the carpenter's stack
 * shows the free roofs, the crier the coming news, and two rings mark what
 * is chosen and what is under the pointer.
 */
export function createView(spec: Spec, labels: Labels, scene: Scene) {
  const audit = isAudit(spec);
  const keyOf = (id: string, where: number | "g") => (audit ? `${id}@${where}` : id);
  const { layout } = scene;

  const placements = (state: SessionState): Placement[] => [
    ...flatMap(state.houses, (m, h) =>
      m ? map(m, (id, k) => ({ key: keyOf(id, h), id, pos: layout.slot(h, k, m.length), lift: layout.lift(h, k, m.length) })) : []
    ),
    ...map(state.gate, (id, k) => ({ key: keyOf(id, "g"), id, pos: layout.queue(k), lift: layout.queueLift(k) })),
  ];

  const spotOf = (state: SessionState, id: string) => {
    const h = homeOf(state.houses, id);
    const m = state.houses[h];
    return m ? layout.slot(h, m.indexOf(id), m.length) : null;
  };

  const ropesOf = (state: SessionState): Rope[] =>
    compact(
      map(activeOf(spec, state.placed, state.struck), ({ t, i }) => {
        const [a, b] = [spotOf(state, t.a), spotOf(state, t.b)];
        const together = homeOf(state.houses, t.a) === homeOf(state.houses, t.b);
        if (!a || !b || (!t.kin && !together)) return null;
        return { i, a, b, kind: !t.kin ? "clash" : together ? "calm" : "taut" } satisfies Rope;
      })
    );

  const boardOf = (state: SessionState): BoardLine[] => {
    if (spec.modulus) return [{ i: -1, text: fill(labels.ruleLine, { n: spec.modulus }), tone: "plain" }];
    const clashes = map(clashesOf(activeOf(spec, state.placed, state.struck)), "i");
    const picked = state.sel?.fig ? idOf(state.sel.fig) : "";
    const shown = filter(
      map(spec.testimonies ?? [], (t, i) => ({ t, i })),
      ({ t }) => (t.after ?? 0) <= state.placed
    );
    return map(shown, ({ t, i }) => {
      const tone: LineTone = match({ struck: state.struck.includes(i), clash: clashes.includes(i), mine: t.a === picked || t.b === picked })
        .with({ struck: true }, () => "struck" as const)
        .with({ clash: true }, () => "clash" as const)
        .with({ mine: true }, () => "mine" as const)
        .otherwise(() => "plain" as const);
      // Phones keep struck lines in their grid cell: the grey look alone marks them.
      const struck = tone === "struck" && !layout.phone;
      return { i, text: struck ? fill(labels.struckLine, { line: lineOf(labels, t) }) : lineOf(labels, t), tone };
    });
  };

  const where = (t: Target): THREE.Vector3 | null =>
    match(t)
      .with({ fig: P.string }, ({ fig }) => scene.figures.positionOf(fig))
      .with({ plot: P.number }, ({ plot }) => layout.plot(plot))
      .with({ declare: P.number }, ({ declare }) => scene.carpenter.plaques[declare - 1]?.getWorldPosition(new THREE.Vector3()).setY(0.05) ?? null)
      .with({ action: "check" }, () => layout.elder.clone())
      .with({ action: "roofs" }, () => layout.carpenter.clone())
      .with({ action: "gate" }, () => layout.gate.clone())
      .with({ action: "kabar" }, () => layout.messenger.clone())
      .otherwise(() => null);

  const mark = (ring: THREE.Mesh, at: THREE.Vector3 | null, scale: number) => {
    ring.visible = !!at;
    if (at) ring.position.set(at.x, 0.06, at.z);
    ring.scale.setScalar(scale);
  };

  const sync = (state: SessionState) => {
    scene.figures.sync(placements(state));
    scene.houses.forEach((h, i) => {
      const m = state.houses[i];
      h.set(m ? (m.length ? houseName(labels, m) : labels.emptyHouse) : null);
    });
    scene.ropes.sync(ropesOf(state));
    const news = filter(spec.testimonies ?? [], (t) => (t.after ?? 0) > state.placed).length;
    scene.board.sync(boardOf(state), news ? fill(layout.phone ? labels.newsFooterShort : labels.newsFooter, { n: news }) : null);
    scene.carpenter.setRoofs(state.phase === "declare" ? 0 : state.roofs);
    scene.carpenter.setDeclare(state.phase === "declare" && !state.done);
    const soon = nextNews(spec, state);
    scene.messenger.setNews(soon !== null ? fill(layout.phone ? labels.newsSignShort : labels.newsSign, { n: soon }) : null);
    scene.figures.select(state.sel?.fig ?? null);
    const sel = state.sel && !state.done ? where(state.sel) : null;
    mark(scene.select, sel, state.sel?.plot !== undefined ? 2.2 : 1);
    const hov = state.hover && !state.done && !some([state.hover.line, state.hover.rope], (v) => v !== undefined) ? where(state.hover) : null;
    mark(scene.hover, hov, state.hover?.plot !== undefined ? 2.4 : state.hover?.action ? 1.6 : 1);
  };

  return { sync, spotOf };
}

export type View = ReturnType<typeof createView>;
