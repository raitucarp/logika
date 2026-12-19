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
  const { ruleLine, emptyHouse, newsFooter, newsSign } = labels;
  const { modulus, testimonies } = spec;
  const isCurrentlyAudit = isAudit(spec);
  const keyOf = (id: string, where: number | "g") => (isCurrentlyAudit ? `${id}@${where}` : id);
  const { layout, figures, carpenter, ropes, board, messenger, select } = scene;

  const placements = (state: SessionState): Placement[] => [
    ...flatMap(state.houses, (house, h) =>
      house ? map(house, (id, index) => ({ key: keyOf(id, h), id, pos: layout.slot(h, index, house.length), lift: layout.lift(h, index, house.length) })) : []
    ),
    ...map(state.gate, (id, index) => ({ key: keyOf(id, "g"), id, pos: layout.queue(index), lift: layout.queueLift(index) })),
  ];

  const spotOf = (state: SessionState, id: string) => {
    const height = homeOf(state.houses, id);
    const house = state.houses[height];
    return house ? layout.slot(height, house.indexOf(id), house.length) : null;
  };

  const ropesOf = (state: SessionState): Rope[] =>
    compact(
      map(activeOf(spec, state.placed, state.struck), ({ t, i }) => {
        const [a, b] = [spotOf(state, t.a), spotOf(state, t.b)];
        const isTogether = homeOf(state.houses, t.a) === homeOf(state.houses, t.b);
        if (!a || !b || (!t.kin && !isTogether)) return null;
        const kind = match({ isKin: t.kin, isTogether })
        .with({ isKin: false }, () => "clash" as const)
        .with({ isTogether: true }, () => "calm" as const)
        .otherwise(() => "taut" as const);
      return { i, a, b, kind } satisfies Rope;
      })
    );

  const boardOf = (state: SessionState): BoardLine[] => {
    if (modulus) return [{ i: -1, text: fill(ruleLine, { n: modulus }), tone: "plain" }];
    const clashes = map(clashesOf(activeOf(spec, state.placed, state.struck)), "i");
    const picked = state.sel?.fig ? idOf(state.sel.fig) : "";
    const shown = filter(
      map(testimonies ?? [], (testimony, index) => ({ t: testimony, i: index })),
      ({ t }) => (t.after ?? 0) <= state.placed
    );
    return map(shown, ({ t, i }) => {
      const tone: LineTone = match({ isStruck: state.struck.includes(i), isClash: clashes.includes(i), isMine: t.a === picked || t.b === picked })
        .with({ isStruck: true }, () => "struck" as const)
        .with({ isClash: true }, () => "clash" as const)
        .with({ isMine: true }, () => "mine" as const)
        .otherwise(() => "plain" as const);
      // Struck lines keep their grid cell: the grey look alone marks them.
      return { i, text: lineOf(labels, t), tone };
    });
  };

  const where = (target: Target): THREE.Vector3 | null =>
    match(target)
      .with({ fig: P.string }, ({ fig }) => figures.positionOf(fig))
      .with({ plot: P.number }, ({ plot }) => layout.plot(plot))
      .with({ declare: P.number }, ({ declare }) => carpenter.plaques[declare - 1]?.getWorldPosition(new THREE.Vector3()).setY(0.05) ?? null)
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
    figures.sync(placements(state));
    scene.houses.forEach(({ set }, index) => {
      const house = state.houses[index];
      const settledName = house && (house.length ? houseName(labels, house) : emptyHouse);
      set(settledName);
    });
    ropes.sync(ropesOf(state));
    const news = filter(testimonies ?? [], ({ after }) => (after ?? 0) > state.placed).length;
    board.sync(boardOf(state), news ? fill(newsFooter, { n: news }) : null);
    carpenter.setRoofs(state.phase === "declare" ? 0 : state.roofs);
    carpenter.setDeclare(state.phase === "declare" && !state.isDone);
    const soon = nextNews(spec, state);
    messenger.setNews(soon !== null ? fill(newsSign, { n: soon }) : null);
    figures.select(state.sel?.fig ?? null);
    const sel = state.sel && !state.isDone ? where(state.sel) : null;
    mark(select, sel, state.sel?.plot !== undefined ? 2.2 : 1);
    const hov = state.hover && !state.isDone && !some([state.hover.line, state.hover.rope], (v) => v !== undefined) ? where(state.hover) : null;
    mark(scene.hover, hov, match(state)
      .when(() => state.hover?.plot !== undefined, () => 2.4)
      .when(() => state.hover?.action, () => 1.6)
      .otherwise(() => 1));
  };

  return { sync, spotOf };
}

export type View = ReturnType<typeof createView>;
