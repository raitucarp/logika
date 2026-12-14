import { keys } from "lodash-es";
import { match } from "ts-pattern";
import type { IsoStage, StagePointer } from "../engine";
import type { Actions } from "./actions";
import type { Controller } from "./controller";
import type { Flow } from "./flow";
import { activeRuns, type Target } from "./state";

/** Runs a key action and reports the key as handled (so the page does not scroll). */
const handled = (fn: () => unknown) => {
  fn();
  return true;
};

const LETTERS = "abcdefghijklmnopqrs";

/**
 * Maps pointer and keyboard input to the controller. Keys: 1–3 choose an
 * order tab, letters pick stations in board order (or, for a laid line,
 * the pot of that name, else pots top to bottom), Enter sends,
 * Backspace clears, T refuses (or says "Tidak"), Y says "Ya".
 */
export function createInput(stage: IsoStage, f: Flow, ctl: Controller, act: Actions) {
  const { state, spec } = f;
  const targetAt = (p: StagePointer): Target | null => {
    const d = stage.pick(p.clientX, p.clientY)?.userData;
    return d ? { station: d.station, tab: d.tab, button: d.button, pot: d.pot, house: d.house } : null;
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
    const run = f.run();
    const o = run ? spec.orders[run.index] : null;
    const laidPot = !!o && o.kind === "make" && !!o.laid && f.pots;
    const claim = o?.kind === "claim";
    const letter = key.length === 1 ? LETTERS.indexOf(key.toLowerCase()) : -1;
    const tab = /^[1-3]$/.test(key) ? activeRuns(state)[Number(key) - 1] : undefined;
    const pots = keys(f.scene.pots);
    return match(key.toLowerCase())
      .when(() => !!tab, () => handled(() => act.choose(tab?.index ?? 0)))
      .with("enter", () => handled(() => void act.send()))
      .with("backspace", "delete", () => handled(act.clear))
      .with("y", () => (claim ? handled(() => act.answer(true)) : false))
      .with("t", () => handled(() => (claim ? act.answer(false) : act.refuse())))
      .when(() => laidPot && pots.includes(key.toLowerCase()), () => handled(() => act.pot(key.toLowerCase())))
      .when(() => laidPot && letter >= 0 && letter < pots.length, () => handled(() => act.pot(pots[letter])))
      .when(() => !laidPot && letter >= 0 && letter < spec.stations.length, () => handled(() => act.addStation(spec.stations[letter].id)))
      .otherwise(() => false);
  };

  return { onPointer, onKey };
}
