import type * as THREE from "three";
import { includes, without } from "lodash-es";
import { match } from "ts-pattern";
import type { BasketId } from "./crate";
import type { Context, Outcome } from "./outcome";
import { decode, encode, normalizedBox, sameBox } from "./rules";
import type { Tasks } from "./tasks";
import { boxText, fill, messageText, nameOf, scribeName, scribeRule } from "./text";
import type { Coding, Station } from "./types";

export interface BasketWorkContext {
  current: Tasks["current"];
  idle: () => boolean;
  state: Context["state"];
  labels: Context["labels"];
  specification: Context["specification"];
  toast: Outcome["toast"];
  refresh: Tasks["refresh"];
  mistake: Outcome["mistake"];
  cheer: Outcome["cheer"];
  materialTop: () => THREE.Vector3;
  send: (station: Station) => Promise<void>;
}

export const createBasketWork = ({
  current,
  idle,
  state,
  labels,
  specification,
  toast,
  refresh,
  mistake,
  cheer,
  materialTop,
  send,
}: BasketWorkContext) => {
  const tapBasket = (basketId: BasketId) => {
    const task = current();
    if (!idle() || task?.kind !== "pack") return;
    const list = state[basketId];
    const held = state.holding;
    const variables = {
      basket: basketId === "small" ? labels.smallName : labels.bigName,
      x: held ? nameOf(specification, held) : "",
    };
    const whenWithoutHeld = () => ({
      next: [],
      note: list.length ? fill(labels.toastEmptied, variables) : labels.toastNeedToken,
    });
    const whenHas = () => ({ next: without(list, held ?? ""), note: fill(labels.toastTake, variables) });
    const whenFull = () =>
      basketId === "small"
        ? { next: [held ?? ""], note: null }
        : { next: list, note: fill(labels.toastFull, variables) };
    const otherwiseStep = () => ({ next: [...list, held ?? ""], note: null });
    const step = match({
      held,
      isHas: !!held && includes(list, held),
      isFull: list.length >= (basketId === "small" ? 1 : 2),
    })
      .with({ held: null }, whenWithoutHeld)
      .with({ isHas: true }, whenHas)
      .with({ isFull: true }, whenFull)
      .otherwise(otherwiseStep);
    state[basketId] = step.next;
    const isSame = state.small.length > 0 && sameBox([state.small], [state.big]);
    const filled = fill(isSame ? labels.toastSame : labels.toastPut, {
      ...variables,
      box: boxText(specification, normalizedBox([state.small, state.big]), labels),
    });
    toast(step.note ?? filled);
    refresh();
  };

  const deliver = (to: Coding) => {
    const task = current();
    if (task?.kind !== "pack") return;
    const box = normalizedBox([state.small, state.big]);
    const read = decode(box, to);
    const variables = {
      scribe: scribeName(to, labels),
      box: boxText(specification, box, labels),
      msg: messageText(specification, task.pair, labels),
      rule: scribeRule(to, labels),
    };
    if (box.length === 0) return toast(labels.packEmpty);
    if (to !== task.to)
      return void mistake(fill(labels.packWrongScribe, { want: scribeName(task.to, labels), got: variables.scribe }));
    if (!read) return void mistake(fill(labels.packNotCode, variables));
    if (!sameBox(box, encode(to, task.pair)))
      return void mistake(fill(labels.packWrongBox, { ...variables, read: messageText(specification, read, labels) }));
    cheer(fill(labels.packOk, variables), materialTop());
    void send(to);
  };

  return { tapBasket, deliver };
};
