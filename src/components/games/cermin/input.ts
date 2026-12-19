import { filter, map, range } from "lodash-es";
import { match } from "ts-pattern";
import type { IsoStage, StagePointer } from "../engine";
import { exists } from "./rules";
import type { Controller } from "./controller";
import type { SessionState, Target } from "./state";
import type { Spec } from "./types";

const NEXT = ["ArrowRight", "ArrowDown"];
const PREV = ["ArrowLeft", "ArrowUp"];

/** Runs a key action and reports the key as handled (so the page does not scroll). */
const handled = (action: () => unknown) => () => {
  action();
  return true;
};

/** Maps pointer and keyboard input to controller actions. */
export function createInput(stage: IsoStage, spec: Spec, state: SessionState, controller: Controller) {
  /** Pick targets: everything except cabinets that no longer exist. */
  const { hoverAt, tap, select, tapSign } = controller;
  const { cabinets, items, spots } = spec;
  const { root, pick } = stage;
  const live = () => filter(root.children, ({ userData }) => !userData.cab || exists(state.world, userData.cab));
  const targetAt = ({ clientX, clientY }: StagePointer): Target | null => {
    const data = pick(clientX, clientY, live())?.userData;
    return data ? { cab: data.cab, sign: data.sign, item: data.item, spot: data.spot, action: data.action } : null;
  };

  const onPointer = (pointer: StagePointer) => {
    if (state.isDone) return;
    const target = targetAt(pointer);
    match(pointer.kind)
      .with("move", () => hoverAt(target))
      .with("down", () => tap(target))
      .with("up", () => undefined)
      .exhaustive();
  };

  /** Everything the keyboard cursor can visit, in a fixed order. */
  const targets = (): Target[] => [
    ...map(filter(cabinets, ({ id }) => exists(state.world, id)), ({ id }) => ({ cab: id })),
    ...map(items, ({ id }) => ({ item: id })),
    ...map(range((spots ?? []).length), (spot) => ({ spot })),
    { action: "check" },
    { action: "declare" },
  ];

  const step = (d: number) => {
    const list = targets();
    state.cursor = (((state.cursor + d) % list.length) + list.length) % list.length;
    hoverAt(list[state.cursor] ?? null);
    return true;
  };

  const onKey = (key: string) => {
    if (state.isDone) return false;
    const digit = Number(key);
    const order = filter(cabinets, ({ id }) => exists(state.world, id));
    return match(key)
      .with("Enter", handled(() => tap({ action: "check" })))
      .with("x", "X", handled(() => tap({ action: "declare" })))
      .with("Escape", handled(() => select(null)))
      .with(" ", handled(() => tap(targets()[state.cursor] ?? null)))
      .when((pressedKey) => NEXT.includes(pressedKey), () => step(1))
      .when((pressedKey) => PREV.includes(pressedKey), () => step(-1))
      .when(
        () => digit >= 1 && digit <= order.length,
        handled(() => tapSign(order[digit - 1].id))
      )
      .otherwise(() => false);
  };

  return { onPointer, onKey };
}
