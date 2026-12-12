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
  const { toast, sync, info } = flow;
  const idle = () => !state.busy && !state.done;

  const deselect = () => {
    if (!state.held) return;
    state.held = null;
    sync();
  };

  /** Building happens only once the lontar is read as a strict order and before the diagonals are carved. */
  const canBuild = () => {
    if (state.phase === "build") return true;
    toast(state.phase === "strip" ? labels.needStrip : labels.needClose, "info");
    return false;
  };

  const hold = (id: string) => {
    const r = info();
    state.held = id;
    const stuck = spec.hints && openTerraces(r.order, id, omit(state.placed, id), r.spec.terraces, r.spec.width).length === 0;
    toast(fill(stuck ? labels.holdStuck : labels.hold, { x: r.label(id) }), "info");
    sync();
  };

  const toYard = (id: string) => {
    Object.assign(state, { placed: omit(state.placed, id), slots: omit(state.slots, id), held: null });
    toast(fill(labels.lift, { x: info().label(id) }), "info");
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
    const r = info();
    const mates = filter(keys(others), (y) => others[y] === k);
    const list = join(map(mates, r.label), labels.listJoin);
    const tied = some(mates, (y) => need(r.order, x, y) === "tie");
    const template = match({ alone: mates.length === 0, tied })
      .with({ alone: true }, () => labels.placeOk)
      .with({ tied: true }, () => labels.placeTie)
      .otherwise(() => labels.placeShare);
    toast(fill(template, { x: r.label(x), k, list }), "good");
  };

  /** Set the held stone on terrace k: refused (with the reason) when it breaks a rule. */
  const place = (x: string, k: number) => {
    const r = info();
    const others = omit(state.placed, x);
    if (k < 1 || k > r.spec.terraces) return;
    if (state.placed[x] === k) return deselect();
    if ((loads(others)[k] ?? 0) >= r.spec.width) return toast(fill(labels.full, { k, w: r.spec.width }), "info");
    const clash = conflictAt(r.order, x, k, others);
    if (clash) return flow.penalize(explainConflict(r, labels, clash, k));
    const slot = freeSlot(others, state.slots, k, r.spec.width) ?? 0;
    Object.assign(state, { placed: { ...others, [x]: k }, slots: { ...omit(state.slots, x), [x]: slot }, held: null });
    placed(x, k, others);
    const view = scene.layer.stones.get(x);
    if (view) burst(stage, view.group.getWorldPosition(new THREE.Vector3()).setY(view.home.y + 0.6), stage.palette.sage, 6);
    sync();
    if (keys(state.placed).length === r.spec.stones.length) flow.finishBuild();
  };

  const tapTerrace = (k: number) => {
    if (!idle() || !canBuild()) return;
    if (!state.held) return toast(labels.pickFirst, "info");
    place(state.held, k);
  };

  const slipTap = (i: number) => {
    const slip = info().slips[i];
    if (slip && state.phase === "strip") flow.burn(i);
    else if (slip) toast(slipNote(info(), labels, slip), "info");
  };

  const basketTap = (i: number) =>
    match({ phase: state.phase, carved: includes(state.added, i) })
      .with({ carved: true }, () => toast(slipNote(info(), labels, info().basket[i]), "info"))
      .with({ phase: "close" }, () => flow.carve(i))
      .otherwise(() => toast(labels.needBuild, "info"));

  /** One click (or key) on whatever is under it. */
  const tap = (t: Target | null) => {
    if (state.done) return;
    match(t ?? {})
      .with({ stone: P.string }, ({ stone }) => tapStone(stone))
      .with({ terrace: P.number }, ({ terrace }) => tapTerrace(terrace))
      .with({ slip: P.number }, ({ slip }) => slipTap(slip))
      .with({ basket: P.number }, ({ basket }) => basketTap(basket))
      .with({ action: "gong" }, () => flow.gong())
      .with({ elder: true }, () => toast(kindDef(labels, shownKind(info(), state.phase)), "info"))
      .otherwise(deselect);
  };

  /** The long explanation of whatever the pointer reaches (slip, gong, elder, or a stone compared with the one in hand). */
  const noteFor = (t: Target): string | null =>
    match(t)
      .with({ slip: P.number }, ({ slip }) => (info().slips[slip] ? slipNote(info(), labels, info().slips[slip]) : null))
      .with({ basket: P.number }, ({ basket }) => (info().basket[basket] ? slipNote(info(), labels, info().basket[basket]) : null))
      .with({ action: "gong" }, () => labels.gongNote)
      .with({ elder: true }, () => kindDef(labels, shownKind(info(), state.phase)))
      .with({ stone: P.string }, ({ stone }) => (state.held && state.held !== stone ? relNote(info(), labels, state.held, stone) : null))
      .otherwise(() => null);

  const hoverAt = (t: Target | null) => {
    if (sameTarget(t, state.hover) || (!t && !state.hover)) return;
    state.hover = t;
    refresh();
    const note = t && !state.busy && !state.done ? noteFor(t) : null;
    if (note) toast(note, "info");
  };

  return { tap, tapStone, tapTerrace, hoverAt, deselect };
}

export type Controller = ReturnType<typeof createController>;
