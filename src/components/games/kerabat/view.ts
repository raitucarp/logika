import * as THREE from "three";
import { compact, constant, filter, flatMap, map, some } from "lodash-es";
import { P, match } from "ts-pattern";
import type { Placement } from "./figures";
import { activeOf } from "./relation";
import type { Rope } from "./ropes";
import { homeOf } from "./rules";
import type { Scene } from "./scene";
import { isAudit } from "./state";
import { nextNews } from "./hud-items";
import { type SessionState, type Target } from "./session-types";
import { fill, houseName } from "./text";
import type { Labels, Specification, Testimony } from "./types";
import type { Indexed } from "./relation";
import type { HouseView } from "./house";
import { createBoardLines, whenNotKin } from "./board-lines";
import type { WhenWithDeclareInput, WhenWithFigureInput, WhenWithPlotInput } from "./view-targets";
const whenTogether = () => "calm" as const;
const otherwiseKind = () => "taut" as const;
const hasPointedIndex = (pointedIndex: number | undefined) => pointedIndex !== undefined;

/**
 * Keeps the village in step with the session state: villagers walk to the
 * gate queue or their house yard, houses rise and fall, kinship ropes and
 * the notice board follow the known testimonies, the carpenter's stack
 * shows the free roofs, the crier the coming news, and two rings mark what
 * is chosen and what is under the pointer.
 */
export function createView(specification: Specification, labels: Labels, scene: Scene) {
  const { ruleLine, emptyHouse, newsFooter, newsSign } = labels;
  const { modulus, testimonies } = specification;
  const isCurrentlyAudit = isAudit(specification);
  const keyOf = (id: string, where: number | "g") => (isCurrentlyAudit ? `${id}@${where}` : id);
  const { layout, figures, carpenter, ropes, board, messenger, select } = scene;

  const placements = (state: SessionState): Placement[] => {
    const placeHouseMembers = (house: string[] | null, otherIndex: number) => {
      if (!house) return [];
      const placeHouseMember = (id: string, index: number) => ({
        key: keyOf(id, otherIndex),
        id,
        position: layout.slot(otherIndex, index, house.length),
        lift: layout.lift(otherIndex, index, house.length),
      });
      return map(house, placeHouseMember);
    };
    const placeGateVillager = (id: string, index: number) => ({
      key: keyOf(id, "g"),
      id,
      position: layout.queue(index),
      lift: layout.queueLift(index),
    });
    return [...flatMap(state.houses, placeHouseMembers), ...map(state.gate, placeGateVillager)];
  };

  const spotOf = (state: SessionState, id: string) => {
    const height = homeOf(state.houses, id);
    const house = state.houses[height];
    return house ? layout.slot(height, house.indexOf(id), house.length) : null;
  };

  const ropesOf = (state: SessionState): Rope[] => {
    const createRope = ({ testimony, index }: Indexed) => {
      const [first, second] = [spotOf(state, testimony.first), spotOf(state, testimony.second)];
      const isTogether = homeOf(state.houses, testimony.first) === homeOf(state.houses, testimony.second);
      if (!first || !second || (!testimony.kin && !isTogether)) return null;
      const kind = match({ isKin: testimony.kin, isTogether })
        .with({ isKin: false }, whenNotKin)
        .with({ isTogether: true }, whenTogether)
        .otherwise(otherwiseKind);
      return { index, start: first, end: second, kind } satisfies Rope;
    };
    return compact(map(activeOf(specification, state.placed, state.struck), createRope));
  };
  const { boardOf } = createBoardLines({ modulus, ruleLine, specification, testimonies, labels });

  const where = (target: Target): THREE.Vector3 | null => {
    const whenWithFigure = ({ figure }: WhenWithFigureInput) => figures.positionOf(figure);
    const whenWithPlot = ({ plot }: WhenWithPlotInput) => layout.plot(plot);
    const whenWithDeclare = ({ declare }: WhenWithDeclareInput) =>
      carpenter.plaques[declare - 1]?.getWorldPosition(new THREE.Vector3()).setY(0.05) ?? null;
    const whenCheck = () => layout.elder.clone();
    const whenRoofs = () => layout.carpenter.clone();
    const whenGate = () => layout.gate.clone();
    const whenKabar = () => layout.messenger.clone();
    return match(target)
      .with({ figure: P.string }, whenWithFigure)
      .with({ plot: P.number }, whenWithPlot)
      .with({ declare: P.number }, whenWithDeclare)
      .with({ action: "check" }, whenCheck)
      .with({ action: "roofs" }, whenRoofs)
      .with({ action: "gate" }, whenGate)
      .with({ action: "kabar" }, whenKabar)
      .otherwise(constant(null));
  };

  const mark = (ring: THREE.Mesh, at: THREE.Vector3 | null, scale: number) => {
    ring.visible = !!at;
    if (at) ring.position.set(at.x, 0.06, at.z);
    ring.scale.setScalar(scale);
  };

  const synchronize = (state: SessionState) => {
    figures.synchronize(placements(state));
    const refreshHouse = ({ set }: HouseView, index: number) => {
      const house = state.houses[index];
      const settledName = house && (house.length ? houseName(labels, house) : emptyHouse);
      set(settledName);
    };
    scene.houses.forEach(refreshHouse);
    ropes.synchronize(ropesOf(state));
    const isHeldBack = ({ after }: Testimony) => (after ?? 0) > state.placed;
    const news = filter(testimonies ?? [], isHeldBack).length;
    board.synchronize(boardOf(state), news ? fill(newsFooter, { n: news }) : null);
    carpenter.setRoofs(state.phase === "declare" ? 0 : state.roofs);
    carpenter.setDeclare(state.phase === "declare" && !state.isDone);
    const soon = nextNews(specification, state);
    messenger.setNews(soon !== null ? fill(newsSign, { n: soon }) : null);
    figures.select(state.selected?.figure ?? null);
    const selected = state.selected && !state.isDone ? where(state.selected) : null;
    mark(select, selected, state.selected?.plot !== undefined ? 2.2 : 1);
    const hover =
      state.hover && !state.isDone && !some([state.hover.line, state.hover.rope], hasPointedIndex)
        ? where(state.hover)
        : null;
    const hasPlot = () => state.hover?.plot !== undefined;
    const hasAction = () => state.hover?.action;
    mark(
      scene.hover,
      hover,
      match(state).when(hasPlot, constant(2.4)).when(hasAction, constant(1.6)).otherwise(constant(1))
    );
  };

  return { synchronize, spotOf };
}

export type View = ReturnType<typeof createView>;
