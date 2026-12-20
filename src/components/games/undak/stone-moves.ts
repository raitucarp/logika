import * as THREE from "three";
import { constant, filter, join, keys, map, omit, some } from "lodash-es";
import { match } from "ts-pattern";
import { burst } from "../engine";
import type { IsometricStage } from "../engine";
import type { Flow } from "./flow";
import type { Scene } from "./scene";
import { conflictAt, freeSlot, loads, need, openTerraces } from "./rules";
import { type SessionState } from "./state";
import { explainConflict } from "./text";
import { fill } from "./text-fill";
import type { Labels, Specification } from "./types";

export interface StoneMovesContext {
  state: SessionState;
  synchronize: Flow["synchronize"];
  toast: Flow["toast"];
  needStrip: Labels["needStrip"];
  needClose: Labels["needClose"];
  information: Flow["information"];
  specification: Specification;
  holdStuck: Labels["holdStuck"];
  labels: Labels;
  lift: Labels["lift"];
  idle: () => boolean;
  listJoin: Labels["listJoin"];
  placeOk: Labels["placeOk"];
  placeTie: Labels["placeTie"];
  placeShare: Labels["placeShare"];
  full: Labels["full"];
  penalize: Flow["penalize"];
  scene: Scene;
  stage: IsometricStage;
  finishBuild: Flow["finishBuild"];
  pickFirst: Labels["pickFirst"];
}

export const createStoneMoves = ({
  state,
  synchronize,
  toast,
  needStrip,
  needClose,
  information,
  specification,
  holdStuck,
  labels,
  lift,
  idle,
  listJoin,
  placeOk,
  placeTie,
  placeShare,
  full,
  penalize,
  scene,
  stage,
  finishBuild,
  pickFirst,
}: StoneMovesContext) => {
  const deselect = () => {
    if (!state.held) return;
    state.held = null;
    synchronize();
  };

  /** Building happens only once the lontar is read as a strict order and before the diagonals are carved. */
  const canBuild = () => {
    if (state.phase === "build") return true;
    toast(state.phase === "strip" ? needStrip : needClose, "info");
    return false;
  };

  const hold = (id: string) => {
    const round = information();
    state.held = id;
    const isStuck =
      specification.hints &&
      openTerraces(round.order, id, omit(state.placed, id), round.specification.terraces, round.specification.width)
        .length === 0;
    toast(fill(isStuck ? holdStuck : labels.hold, { x: round.label(id) }), "info");
    synchronize();
  };

  const toYard = (id: string) => {
    Object.assign(state, { placed: omit(state.placed, id), slots: omit(state.slots, id), held: null });
    toast(fill(lift, { x: information().label(id) }), "info");
    synchronize();
  };

  const tapStone = (id: string) => {
    if (!idle() || !canBuild()) return;
    if (state.held !== id) return hold(id);
    if (state.placed[id] !== undefined) return toYard(id);
    state.held = null;
    synchronize();
  };

  const placed = (x: string, terrace: number, others: Record<string, number>) => {
    const round = information();
    const isOnSameTerrace = (key: string) => others[key] === terrace;
    const mates = filter(keys(others), isOnSameTerrace);
    const list = join(map(mates, round.label), listJoin);
    const isTie = (mate: string) => need(round.order, x, mate) === "tie";
    const isTied = some(mates, isTie);
    const template = match({ isAlone: mates.length === 0, isTied })
      .with({ isAlone: true }, constant(placeOk))
      .with({ isTied: true }, constant(placeTie))
      .otherwise(constant(placeShare));
    toast(fill(template, { x: round.label(x), k: terrace, list }), "good");
  };

  /** Set the held stone on terrace k: refused (with the reason) when it breaks a rule. */
  const place = (x: string, terrace: number) => {
    const round = information();
    const others = omit(state.placed, x);
    if (terrace < 1 || terrace > round.specification.terraces) return;
    if (state.placed[x] === terrace) return deselect();
    if ((loads(others)[terrace] ?? 0) >= round.specification.width)
      return toast(fill(full, { k: terrace, w: round.specification.width }), "info");
    const clash = conflictAt(round.order, x, terrace, others);
    if (clash) return penalize(explainConflict(round, labels, clash, terrace));
    const slot = freeSlot(others, state.slots, terrace, round.specification.width) ?? 0;
    Object.assign(state, {
      placed: { ...others, [x]: terrace },
      slots: { ...omit(state.slots, x), [x]: slot },
      held: null,
    });
    placed(x, terrace, others);
    const view = scene.layer.stones.get(x);
    if (view)
      burst(stage, view.group.getWorldPosition(new THREE.Vector3()).setY(view.home.y + 0.6), stage.palette.sage, 6);
    synchronize();
    if (keys(state.placed).length === round.specification.stones.length) finishBuild();
  };

  const tapTerrace = (terrace: number) => {
    if (!idle() || !canBuild()) return;
    if (!state.held) return toast(pickFirst, "info");
    place(state.held, terrace);
  };

  return { deselect, tapStone, tapTerrace };
};
