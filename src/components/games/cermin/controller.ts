import * as THREE from "three";
import { P, match } from "ts-pattern";
import { EASE } from "../engine";
import { freeSpots, moved, toggled } from "./edits";
import { cabinetById, exists, has, inHall, liveContents, sameTile } from "./hall-world";
import { standY } from "./scene";
import { hudItems, sameTarget, type Target } from "./state";
import { fill, setText, variablesFor } from "./text";
import type { Tile } from "./types";
import { constant } from "lodash-es";
import type { ToastTone } from "../engine/types";
import type {
  Action,
  ControllerDependencies,
  WhenWithActionInput,
  WhenWithCabInput,
  WhenWithItemInput,
  WhenWithSignInput,
  WhenWithSpotInput,
} from "./controller-types";

/** Player actions: pick a cabinet to edit, pull or cut cords, carry cabinets, light the lamp, use the stone. */
export function createController({
  specification,
  labels,
  state,
  scene,
  view,
  tween,
  emit,
  flow,
}: ControllerDependencies) {
  const toast = (text: string, tone: ToastTone = "info") => emit({ type: "toast", text, tone });
  const hud = () => emit({ type: "hud", items: hudItems(specification, state, labels) });
  const refresh = () => view.synchronize(state);
  const idle = () => !state.isBusy && !state.isDone;
  const setOf = (id: string) => setText(specification, liveContents(state.world, id), labels);

  /** Any change to the hall wipes the verdicts of the last check. */
  const changed = () => {
    Object.assign(state, { status: {}, reasons: {}, lastFixed: null });
    hud();
    refresh();
  };

  const ruled = (id: string) => !!cabinetById(specification, id)?.rule;
  const lockedNote = (id: string) => fill(labels.toastLocked, { ...variablesFor(specification, id), set: setOf(id) });

  /** Plain cabinets can be picked too (for the stone), but their contents never change. */
  const select = (id: string | null) => {
    state.selected = id;
    if (id) toast(ruled(id) ? fill(labels.toastSelect, variablesFor(specification, id)) : lockedNote(id));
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
      .with({ self: true, isOn: true }, constant(labels.toastSelfIn))
      .with({ self: true }, constant(labels.toastSelfOut))
      .with({ isOn: true }, constant(labels.toastAdd))
      .otherwise(constant(labels.toastRemove));
    toast(fill(template, { ...variablesFor(specification, cab, x), set: setOf(cab) }), isOn ? "good" : "info");
    changed();
  };

  const tapThing = (id: string) => {
    if (!idle() || !exists(state.world, id)) return;
    if (!state.selected) return cabinetById(specification, id) ? tapSign(id) : toast(labels.toastPickFirst);
    if (!ruled(state.selected)) return toast(lockedNote(state.selected));
    toggleCord(state.selected, id);
  };

  const tapSpot = (index: number) => {
    const id = state.selected;
    const to = specification.spots?.[index];
    if (!idle() || !id || !to) return;
    if (!cabinetById(specification, id)?.movable)
      return toast(fill(labels.toastNotMovable, variablesFor(specification, id)));
    const isTappedSpot = (tile: Tile) => sameTile(tile, to);
    if (!freeSpots(specification, state.world).some(isTappedSpot)) return;
    state.world = moved(state.world, id, to);
    state.moves += 1;
    const group = scene.cabinets.get(id)?.group;
    const home = new THREE.Vector3(to[0], standY(specification, to), to[1]);
    if (group) {
      group.userData.home = home;
      void tween.to(group.position, { x: home.x, y: home.y, z: home.z }, 0.5, EASE.inOutCubic);
    }
    const where = fill(inHall(specification, to) ? labels.whereHall : labels.whereOut, {
      hall: specification.hall?.name ?? "",
    });
    toast(fill(labels.toastMoved, { ...variablesFor(specification, id), where }), "good");
    changed();
  };

  const tapAction = (action: Action) => {
    const whenCheck = () => void flow.check();
    const whenDeclare = () => (state.selected ? flow.declare(state.selected) : toast(labels.toastStoneNeedPick));
    return match(action).with("check", whenCheck).with("declare", whenDeclare).exhaustive();
  };

  /** One click (or Space on the keyboard cursor) on whatever is under it. */
  const tap = (target: Target | null) => {
    if (state.isDone) return;
    const whenWithSign = ({ sign }: WhenWithSignInput) => tapSign(sign);
    const whenWithCab = ({ cab }: WhenWithCabInput) => tapThing(cab);
    const whenWithItem = ({ item }: WhenWithItemInput) => tapThing(item);
    const whenWithSpot = ({ spot }: WhenWithSpotInput) => tapSpot(spot);
    const whenWithAction = ({ action }: WhenWithActionInput) => tapAction(action);
    const otherwiseDeselect = () => idle() && state.selected && select(null);
    match(target ?? {})
      .with({ sign: P.string }, whenWithSign)
      .with({ cab: P.string }, whenWithCab)
      .with({ item: P.string }, whenWithItem)
      .with({ spot: P.number }, whenWithSpot)
      .with({ action: P.string }, whenWithAction)
      .otherwise(otherwiseDeselect);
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
