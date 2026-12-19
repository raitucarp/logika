import { filter, find, includes, map } from "lodash-es";
import { P, match } from "ts-pattern";
import type { Build } from "./build";
import type { Flow } from "./flow";
import type { Probe } from "./probe";
import { outOf } from "./rules";
import { sameTarget, type Target } from "./state";
import { fill, listOf, sackText } from "./text";

/** Player actions (a click or a key on whatever is under the pointer) and the hover notes that explain each piece. */
export function createController(flow: Flow, build: Build, probe: Probe) {
  const { verdict, answer, test } = probe;
  const { run, refuse, pickSack, pickBasket, liftChute, letGo } = build;
  const { labels, state, toast, view } = flow;

  /** One click: build cards lay chutes, sealed mills take test sacks, the board answers. */
  const tap = (target: Target | null) => {
    if (state.isDone) return;
    const kind = flow.round().kind;
    match(target ?? {})
      .with({ button: "run" }, () => void run())
      .with({ button: "refuse" }, () => refuse())
      .with({ button: "same" }, () => verdict(true))
      .with({ button: "diff" }, () => verdict(false))
      .with({ button: P.string }, ({ button }) => answer(Number(button.replace("opt", ""))))
      .with({ sack: P.string }, ({ sack }) => (kind === "build" ? pickSack(sack) : void test(sack)))
      .with({ basket: P.string }, ({ basket }) => pickBasket(basket))
      .with({ chute: P.string }, ({ chute }) => liftChute(chute))
      .with({ house: P.number }, () => toast(kind === "compare" ? labels.noteMills : labels.noteHouse, "info"))
      .otherwise(() => (kind === "build" && state.chosen ? letGo() : undefined));
  };

  const sackNote = (text: string) => {
    const round = flow.round();
    if (round.kind !== "build") return includes(state.tested, text) ? fill(labels.noteTested, { tag: sackText(round, labels, text, true) }) : fill(labels.noteTest, { x: text });
    const outs = outOf(state.layout, text);
    return match(outs.length)
      .with(0, () => fill(labels.noteSackNone, { x: text }))
      .with(1, () => fill(labels.noteSackOne, { x: text, y: outs[0] }))
      .otherwise(() => fill(labels.noteSackSplit, { x: text, list: listOf(labels, outs) }));
  };

  const basketNote = (b: string) => {
    const round = flow.round();
    const from = map(filter(state.layout, ([, y]) => y === b), 0);
    const keep = round.kind === "build" && includes(round.empty ?? [], b) ? ` ${labels.noteKeepEmpty}` : "";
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
  const noteFor = (target: Target): string | null =>
    match(target)
      .with({ sack: P.string }, ({ sack }) => sackNote(sack))
      .with({ basket: P.string }, ({ basket }) => basketNote(basket))
      .with({ chute: P.string }, ({ chute }) => {
        const chuteSpec = find(state.layout, (candidateChuteSpec) => JSON.stringify(candidateChuteSpec) === chute);
        return chuteSpec ? fill(labels.noteChute, { x: chuteSpec[0], y: chuteSpec[1] }) : null;
      })
      .with({ button: P.string }, ({ button }) => buttonNote(button))
      .with({ house: P.number }, () => (flow.round().kind === "compare" ? labels.noteMills : labels.noteHouse))
      .otherwise(() => null);

  const hoverAt = (target: Target | null) => {
    if (sameTarget(target, state.hover) || (!target && !state.hover)) return;
    state.hover = target;
    view.syncHover();
    const note = target && !state.isBusy && !state.isDone ? noteFor(target) : null;
    if (note) flow.note(note);
  };

  return { tap, hoverAt };
}

export type Controller = ReturnType<typeof createController>;
