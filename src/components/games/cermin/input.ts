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
const handled = (fn: () => unknown) => () => {
  fn();
  return true;
};

/** Maps pointer and keyboard input to controller actions. */
export function createInput(stage: IsoStage, spec: Spec, state: SessionState, ctl: Controller) {
  /** Pick targets: everything except cabinets that no longer exist. */
  const live = () => filter(stage.root.children, (o) => !o.userData.cab || exists(state.world, o.userData.cab as string));
  const targetAt = (p: StagePointer): Target | null => {
    const data = stage.pick(p.clientX, p.clientY, live())?.userData;
    return data ? { cab: data.cab, sign: data.sign, item: data.item, spot: data.spot, action: data.action } : null;
  };

  const onPointer = (p: StagePointer) => {
    if (state.done) return;
    const t = targetAt(p);
    match(p.kind)
      .with("move", () => ctl.hoverAt(t))
      .with("down", () => ctl.tap(t))
      .with("up", () => undefined)
      .exhaustive();
  };

  /** Everything the keyboard cursor can visit, in a fixed order. */
  const targets = (): Target[] => [
    ...map(filter(spec.cabinets, (c) => exists(state.world, c.id)), (c) => ({ cab: c.id })),
    ...map(spec.items, (i) => ({ item: i.id })),
    ...map(range((spec.spots ?? []).length), (spot) => ({ spot })),
    { action: "check" },
    { action: "declare" },
  ];

  const step = (d: number) => {
    const list = targets();
    state.cursor = (((state.cursor + d) % list.length) + list.length) % list.length;
    ctl.hoverAt(list[state.cursor] ?? null);
    return true;
  };

  const onKey = (key: string) => {
    if (state.done) return false;
    const digit = Number(key);
    const order = filter(spec.cabinets, (c) => exists(state.world, c.id));
    return match(key)
      .with("Enter", handled(() => ctl.tap({ action: "check" })))
      .with("x", "X", handled(() => ctl.tap({ action: "declare" })))
      .with("Escape", handled(() => ctl.select(null)))
      .with(" ", handled(() => ctl.tap(targets()[state.cursor] ?? null)))
      .when((k) => NEXT.includes(k), () => step(1))
      .when((k) => PREV.includes(k), () => step(-1))
      .when(
        () => digit >= 1 && digit <= order.length,
        handled(() => ctl.tapSign(order[digit - 1].id))
      )
      .otherwise(() => false);
  };

  return { onPointer, onKey };
}
