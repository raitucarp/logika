import * as THREE from "three";
import { filter, includes, join, keys, map, omit, some } from "lodash-es";
import { P, match } from "ts-pattern";
import { burst } from "../engine";
import type { IsoStage } from "../engine";
import type { Flow } from "./flow";
import type { Scene } from "./scene";
import { conflictAt, freeSlot, loads, need, openTerraces } from "./rules";
import { sameTarget, type SessionState, type Target } from "./state";
import { explainConflict, fill, kindDef, relNote, shownKind, slipNote } from "./text";
import type { Labels, Spec } from "./types";

/** Player actions on the punden: hold a stone, set it on a terrace, take it back, read slips, and hover notes. */
export function createController(stage: IsoStage, spec: Spec, labels: Labels, state: SessionState, scene: Scene, flow: Flow, refresh: () => void) {
  const { needStrip, needClose, holdStuck, lift, listJoin, placeOk, placeTie, placeShare, full, pickFirst, needBuild, gongNote } = labels;
  const { toast, sync, info, penalize, finishBuild, burn, carve } = flow;
  const idle = () => !state.isBusy && !state.isDone;

  const deselect = () => {
    if (!state.held) return;
    state.held = null;
    sync();
  };

  /** Building happens only once the lontar is read as a strict order and before the diagonals are carved. */
  const canBuild = () => {
    if (state.phase === "build") return true;
    toast(state.phase === "strip" ? needStrip : needClose, "info");
    return false;
  };

  const hold = (id: string) => {
    const round = info();
    state.held = id;
    const isStuck = spec.hints && openTerraces(round.order, id, omit(state.placed, id), round.spec.terraces, round.spec.width).length === 0;
    toast(fill(isStuck ? holdStuck : labels.hold, { x: round.label(id) }), "info");
    sync();
  };

  const toYard = (id: string) => {
    Object.assign(state, { placed: omit(state.placed, id), slots: omit(state.slots, id), held: null });
    toast(fill(lift, { x: info().label(id) }), "info");
    sync();
  };

  const tapStone = (id: string) => {
    if (!idle() || !canBuild()) return;
    if (state.held !== id) return hold(id);
    if (state.placed[id] !== undefined) return toYard(id);
    state.held = null;
    sync();
  };

  const placed = (x: string, k: number, others: Record<string, number>) => {
    const round = info();
    const mates = filter(keys(others), (key) => others[key] === k);
    const list = join(map(mates, round.label), listJoin);
    const isTied = some(mates, (mate) => need(round.order, x, mate) === "tie");
    const template = match({ isAlone: mates.length === 0, isTied })
      .with({ isAlone: true }, () => placeOk)
      .with({ isTied: true }, () => placeTie)
      .otherwise(() => placeShare);
    toast(fill(template, { x: round.label(x), k, list }), "good");
  };

  /** Set the held stone on terrace k: refused (with the reason) when it breaks a rule. */
  const place = (x: string, k: number) => {
    const round = info();
    const others = omit(state.placed, x);
    if (k < 1 || k > round.spec.terraces) return;
    if (state.placed[x] === k) return deselect();
    if ((loads(others)[k] ?? 0) >= round.spec.width) return toast(fill(full, { k, w: round.spec.width }), "info");
    const clash = conflictAt(round.order, x, k, others);
    if (clash) return penalize(explainConflict(round, labels, clash, k));
    const slot = freeSlot(others, state.slots, k, round.spec.width) ?? 0;
    Object.assign(state, { placed: { ...others, [x]: k }, slots: { ...omit(state.slots, x), [x]: slot }, held: null });
    placed(x, k, others);
    const view = scene.layer.stones.get(x);
    if (view) burst(stage, view.group.getWorldPosition(new THREE.Vector3()).setY(view.home.y + 0.6), stage.palette.sage, 6);
    sync();
    if (keys(state.placed).length === round.spec.stones.length) finishBuild();
  };

  const tapTerrace = (k: number) => {
    if (!idle() || !canBuild()) return;
    if (!state.held) return toast(pickFirst, "info");
    place(state.held, k);
  };

  const slipTap = (index: number) => {
    const slip = info().slips[index];
    if (slip && state.phase === "strip") burn(index);
    else if (slip) toast(slipNote(info(), labels, slip), "info");
  };

  const basketTap = (index: number) =>
    match({ phase: state.phase, isCarved: includes(state.added, index) })
      .with({ isCarved: true }, () => toast(slipNote(info(), labels, info().basket[index]), "info"))
      .with({ phase: "close" }, () => carve(index))
      .otherwise(() => toast(needBuild, "info"));

  /** One click (or key) on whatever is under it. */
  const tap = (target: Target | null) => {
    if (state.isDone) return;
    match(target ?? {})
      .with({ stone: P.string }, ({ stone }) => tapStone(stone))
      .with({ terrace: P.number }, ({ terrace }) => tapTerrace(terrace))
      .with({ slip: P.number }, ({ slip }) => slipTap(slip))
      .with({ basket: P.number }, ({ basket }) => basketTap(basket))
      .with({ action: "gong" }, () => flow.gong())
      .with({ elder: true }, () => toast(kindDef(labels, shownKind(info(), state.phase)), "info"))
      .otherwise(deselect);
  };

  /** The long explanation of whatever the pointer reaches (slip, gong, elder, or a stone compared with the one in hand). */
  const noteFor = (target: Target): string | null =>
    match(target)
      .with({ slip: P.number }, ({ slip }) => (info().slips[slip] ? slipNote(info(), labels, info().slips[slip]) : null))
      .with({ basket: P.number }, ({ basket }) => (info().basket[basket] ? slipNote(info(), labels, info().basket[basket]) : null))
      .with({ action: "gong" }, () => gongNote)
      .with({ elder: true }, () => kindDef(labels, shownKind(info(), state.phase)))
      .with({ stone: P.string }, ({ stone }) => (state.held && state.held !== stone ? relNote(info(), labels, state.held, stone) : null))
      .otherwise(() => null);

  const hoverAt = (target: Target | null) => {
    if (sameTarget(target, state.hover) || (!target && !state.hover)) return;
    state.hover = target;
    refresh();
    const note = target && !state.isBusy && !state.isDone ? noteFor(target) : null;
    if (note) toast(note, "info");
  };

  return { tap, tapStone, tapTerrace, hoverAt, deselect };
}

export type Controller = ReturnType<typeof createController>;
