import { filter, find, includes, map } from "lodash-es";
import { P, match } from "ts-pattern";
import type { Build } from "./build";
import type { Flow } from "./flow";
import type { Probe } from "./probe";
import { outOf } from "./rules";
import { sameTarget, type Target } from "./state";
import { fill, listOf, sackText } from "./text";

/** Player actions (a click or a key on whatever is under the pointer) and the hover notes that explain each piece. */
export function createController(f: Flow, build: Build, probe: Probe) {
  const { labels, state } = f;

  /** One click: build cards lay chutes, sealed mills take test sacks, the board answers. */
  const tap = (t: Target | null) => {
    if (state.done) return;
    const kind = f.round().kind;
    match(t ?? {})
      .with({ button: "run" }, () => void build.run())
      .with({ button: "refuse" }, () => build.refuse())
      .with({ button: "same" }, () => probe.verdict(true))
      .with({ button: "diff" }, () => probe.verdict(false))
      .with({ button: P.string }, ({ button }) => probe.answer(Number(button.replace("opt", ""))))
      .with({ sack: P.string }, ({ sack }) => (kind === "build" ? build.pickSack(sack) : void probe.test(sack)))
      .with({ basket: P.string }, ({ basket }) => build.pickBasket(basket))
      .with({ chute: P.string }, ({ chute }) => build.liftChute(chute))
      .with({ house: P.number }, () => f.toast(kind === "compare" ? labels.noteMills : labels.noteHouse, "info"))
      .otherwise(() => (kind === "build" && state.chosen ? build.letGo() : undefined));
  };

  const sackNote = (s: string) => {
    const r = f.round();
    if (r.kind !== "build") return includes(state.tested, s) ? fill(labels.noteTested, { tag: sackText(r, labels, s, true) }) : fill(labels.noteTest, { x: s });
    const outs = outOf(state.layout, s);
    return match(outs.length)
      .with(0, () => fill(labels.noteSackNone, { x: s }))
      .with(1, () => fill(labels.noteSackOne, { x: s, y: outs[0] }))
      .otherwise(() => fill(labels.noteSackSplit, { x: s, list: listOf(labels, outs) }));
  };

  const basketNote = (b: string) => {
    const r = f.round();
    const from = map(filter(state.layout, ([, y]) => y === b), 0);
    const keep = r.kind === "build" && includes(r.empty ?? [], b) ? ` ${labels.noteKeepEmpty}` : "";
    return (from.length ? fill(labels.noteBasket, { y: b, list: listOf(labels, from) }) : fill(labels.noteBasketEmpty, { y: b })) + keep;
  };

  const buttonNote = (id: string) =>
    match(id)
      .with("run", () => labels.noteRun)
      .with("refuse", () => labels.noteRefuse)
      .with("same", () => labels.noteSame)
      .with("diff", () => labels.noteDiff)
      .otherwise(() => labels.noteOption);

  /** The long explanation of whatever the pointer reaches. */
  const noteFor = (t: Target): string | null =>
    match(t)
      .with({ sack: P.string }, ({ sack }) => sackNote(sack))
      .with({ basket: P.string }, ({ basket }) => basketNote(basket))
      .with({ chute: P.string }, ({ chute }) => {
        const c = find(state.layout, (x) => JSON.stringify(x) === chute);
        return c ? fill(labels.noteChute, { x: c[0], y: c[1] }) : null;
      })
      .with({ button: P.string }, ({ button }) => buttonNote(button))
      .with({ house: P.number }, () => (f.round().kind === "compare" ? labels.noteMills : labels.noteHouse))
      .otherwise(() => null);

  const hoverAt = (t: Target | null) => {
    if (sameTarget(t, state.hover) || (!t && !state.hover)) return;
    state.hover = t;
    f.view.syncHover();
    const note = t && !state.busy && !state.done ? noteFor(t) : null;
    if (note) f.note(note);
  };

  return { tap, hoverAt };
}

export type Controller = ReturnType<typeof createController>;
