import { match } from "ts-pattern";
import type { IsoStage, StagePointer } from "../engine";
import type { Build } from "./build";
import type { Controller } from "./controller";
import type { Flow } from "./flow";
import type { Probe } from "./probe";
import type { Target } from "./state";

/** Runs a key action and reports the key as handled (so the page does not scroll). */
const handled = (fn: () => unknown) => {
  fn();
  return true;
};

const LETTERS = "abcdefghi";

/**
 * Maps pointer and keyboard input to the controller. Keys: 1–9 choose a
 * sack (or test it in a sealed mill), a–i pick a bakul (or an option card),
 * Enter runs the wheel, Backspace lifts the chosen sack's chutes, Escape
 * lets go, S and B say "the same" or "different" for two mills.
 */
export function createInput(stage: IsoStage, f: Flow, ctl: Controller, build: Build, probe: Probe) {
  const { state } = f;
  const targetAt = (p: StagePointer): Target | null => {
    const d = stage.pick(p.clientX, p.clientY)?.userData;
    return d ? { sack: d.sack, basket: d.basket, chute: d.chute, button: d.button, house: d.house } : null;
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

  const onKey = (key: string): boolean => {
    if (state.done) return false;
    const r = f.round();
    const sack = /^[1-9]$/.test(key) ? r.sacks[Number(key) - 1] : undefined;
    const letter = key.length === 1 ? LETTERS.indexOf(key.toLowerCase()) : -1;
    const basket = r.kind === "build" && letter >= 0 ? r.baskets[letter] : undefined;
    return match(r.kind)
      .with("build", () =>
        match(key)
          .when(() => !!sack, () => handled(() => build.pickSack(sack ?? "")))
          .when(() => !!basket, () => handled(() => build.pickBasket(basket ?? "")))
          .with("Enter", () => handled(() => void build.run()))
          .with("Backspace", "Delete", () => handled(build.clearSack))
          .with("Escape", () => handled(build.letGo))
          .otherwise(() => false)
      )
      .with("probe", () =>
        match(key)
          .when(() => !!sack, () => handled(() => void probe.test(sack ?? "")))
          .when(() => letter >= 0, () => handled(() => probe.answer(letter)))
          .otherwise(() => false)
      )
      .with("compare", () =>
        match(key.toLowerCase())
          .when(() => !!sack, () => handled(() => void probe.test(sack ?? "")))
          .with("s", () => handled(() => probe.verdict(true)))
          .with("b", () => handled(() => probe.verdict(false)))
          .otherwise(() => false)
      )
      .exhaustive();
  };

  return { onPointer, onKey };
}
