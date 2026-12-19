import * as THREE from "three";
import { P, match } from "ts-pattern";
import { EASE } from "../engine";
import type { GameEvent, Tweener } from "../engine";
import { freeSpots, moved, toggled } from "./edits";
import { cabinetById, exists, has, inHall, liveContents, sameTile } from "./rules";
import { standY, type SceneHandles } from "./scene";
import { hudItems, sameTarget, type SessionState, type Target } from "./state";
import { fill, setText, varsFor } from "./text";
import type { View } from "./view";
import type { Labels, Spec } from "./types";

interface ControllerDeps {
  readonly spec: Spec;
  readonly labels: Labels;
  readonly state: SessionState;
  readonly scene: SceneHandles;
  readonly view: View;
  readonly tween: Tweener;
  readonly emit: (gameEvent: GameEvent) => void;
  readonly flow: { readonly check: () => Promise<void>; readonly declare: (id: string) => unknown };
}

/** Player actions: pick a cabinet to edit, pull or cut cords, carry cabinets, light the lamp, use the stone. */
export function createController({ spec, labels, state, scene, view, tween, emit, flow }: ControllerDeps) {
  const toast = (text: string, tone: "good" | "bad" | "info" = "info") => emit({ type: "toast", text, tone });
  const hud = () => emit({ type: "hud", items: hudItems(spec, state, labels) });
  const refresh = () => view.sync(state);
  const idle = () => !state.isBusy && !state.isDone;
  const setOf = (id: string) => setText(spec, liveContents(state.world, id), labels);

  /** Any change to the hall wipes the verdicts of the last check. */
  const changed = () => {
    Object.assign(state, { status: {}, reasons: {}, lastFixed: null });
    hud();
    refresh();
  };

  const ruled = (id: string) => !!cabinetById(spec, id)?.rule;
  const lockedNote = (id: string) => fill(labels.toastLocked, { ...varsFor(spec, id), set: setOf(id) });

  /** Plain cabinets can be picked too (for the stone), but their contents never change. */
  const select = (id: string | null) => {
    state.selected = id;
    if (id) toast(ruled(id) ? fill(labels.toastSelect, varsFor(spec, id)) : lockedNote(id));
    hud();
    refresh();
  };

  const tapSign = (id: string) => {
    if (!idle() || !exists(state.world, id)) return;
    select(state.selected === id ? null : id);
  };

  const toggleCord = (cab: string, x: string) => {
    state.world = toggled(state.world, cab, x);
    state.moves += 1;
    const isOn = has(state.world, cab, x);
    const template = match({ self: cab === x, isOn })
      .with({ self: true, isOn: true }, () => labels.toastSelfIn)
      .with({ self: true }, () => labels.toastSelfOut)
      .with({ isOn: true }, () => labels.toastAdd)
      .otherwise(() => labels.toastRemove);
    toast(fill(template, { ...varsFor(spec, cab, x), set: setOf(cab) }), isOn ? "good" : "info");
    changed();
  };

  const tapThing = (id: string) => {
    if (!idle() || !exists(state.world, id)) return;
    if (!state.selected) return cabinetById(spec, id) ? tapSign(id) : toast(labels.toastPickFirst);
    if (!ruled(state.selected)) return toast(lockedNote(state.selected));
    toggleCord(state.selected, id);
  };

  const tapSpot = (index: number) => {
    const id = state.selected;
    const to = spec.spots?.[index];
    if (!idle() || !id || !to) return;
    if (!cabinetById(spec, id)?.movable) return toast(fill(labels.toastNotMovable, varsFor(spec, id)));
    if (!freeSpots(spec, state.world).some((tile) => sameTile(tile, to))) return;
    state.world = moved(state.world, id, to);
    state.moves += 1;
    const group = scene.cabinets.get(id)?.group;
    const home = new THREE.Vector3(to[0], standY(spec, to), to[1]);
    if (group) {
      group.userData.home = home;
      void tween.to(group.position, { x: home.x, y: home.y, z: home.z }, 0.5, EASE.inOutCubic);
    }
    const where = fill(inHall(spec, to) ? labels.whereHall : labels.whereOut, { hall: spec.hall?.name ?? "" });
    toast(fill(labels.toastMoved, { ...varsFor(spec, id), where }), "good");
    changed();
  };

  const tapAction = (action: "check" | "declare") =>
    match(action)
      .with("check", () => void flow.check())
      .with("declare", () => (state.selected ? flow.declare(state.selected) : toast(labels.toastStoneNeedPick)))
      .exhaustive();

  /** One click (or Space on the keyboard cursor) on whatever is under it. */
  const tap = (target: Target | null) => {
    if (state.isDone) return;
    match(target ?? {})
      .with({ sign: P.string }, ({ sign }) => tapSign(sign))
      .with({ cab: P.string }, ({ cab }) => tapThing(cab))
      .with({ item: P.string }, ({ item }) => tapThing(item))
      .with({ spot: P.number }, ({ spot }) => tapSpot(spot))
      .with({ action: P.string }, ({ action }) => tapAction(action))
      .otherwise(() => idle() && state.selected && select(null));
  };

  /** Hover moves the marker; reaching a cabinet that failed the last check repeats why. */
  const hoverAt = (target: Target | null) => {
    if (sameTarget(target, state.hover) || (!target && !state.hover)) return;
    const before = state.hover?.cab ?? state.hover?.sign;
    const id = target?.cab ?? target?.sign;
    state.hover = target;
    refresh();
    const why = id && id !== before ? state.reasons[id] : undefined;
    if (why && !state.isBusy) toast(why, "bad");
  };

  return { tap, tapSign, hoverAt, select, hud, refresh };
}

export type Controller = ReturnType<typeof createController>;
