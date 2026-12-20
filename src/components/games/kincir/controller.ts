import { constant, filter, find, includes, map } from "lodash-es";
import { P, match } from "ts-pattern";
import type { Build } from "./build";
import type { Flow } from "./flow";
import type { Probe } from "./probe";
import { outOf } from "./chute-rules";
import { sameTarget, type Target } from "./state";
import { fill, listOf, sackText } from "./text";
import type { ChuteSpecification } from "./types";

interface WhenOptionButtonInput {
  button: string;
}

interface WhenSackTappedInput {
  sack: string;
}

interface WhenBasketTappedInput {
  basket: string;
}

interface WhenChuteTappedInput {
  chute: string;
}

/** Player actions (a click or a key on whatever is under the pointer) and the hover notes that explain each piece. */
export function createController(flow: Flow, build: Build, probe: Probe) {
  const { verdict, answer, test } = probe;
  const { run, refuse, pickSack, pickBasket, liftChute, letGo } = build;
  const { labels, state, toast, view } = flow;

  /** One click: build cards lay chutes, sealed mills take test sacks, the board answers. */
  const tap = (target: Target | null) => {
    if (state.isDone) return;
    const kind = flow.round().kind;
    const whenButtonRun = () => void run();
    const whenRefuse = () => refuse();
    const whenSame = () => verdict(true);
    const whenDifferentButton = () => verdict(false);
    const whenOptionButton = ({ button }: WhenOptionButtonInput) => answer(Number(button.replace("opt", "")));
    const whenSackTapped = ({ sack }: WhenSackTappedInput) => (kind === "build" ? pickSack(sack) : void test(sack));
    const whenBasketTapped = ({ basket }: WhenBasketTappedInput) => pickBasket(basket);
    const whenChuteTapped = ({ chute }: WhenChuteTappedInput) => liftChute(chute);
    const whenHouseTapped = () => toast(kind === "compare" ? labels.noteMills : labels.noteHouse, "info");
    const otherwiseLetGo = () => (kind === "build" && state.chosen ? letGo() : undefined);
    match(target ?? {})
      .with({ button: "run" }, whenButtonRun)
      .with({ button: "refuse" }, whenRefuse)
      .with({ button: "same" }, whenSame)
      .with({ button: "diff" }, whenDifferentButton)
      .with({ button: P.string }, whenOptionButton)
      .with({ sack: P.string }, whenSackTapped)
      .with({ basket: P.string }, whenBasketTapped)
      .with({ chute: P.string }, whenChuteTapped)
      .with({ house: P.number }, whenHouseTapped)
      .otherwise(otherwiseLetGo);
  };

  const sackNote = (text: string) => {
    const round = flow.round();
    if (round.kind !== "build")
      return includes(state.tested, text)
        ? fill(labels.noteTested, { tag: sackText(round, labels, text, true) })
        : fill(labels.noteTest, { x: text });
    const outs = outOf(state.layout, text);
    const whenZero = () => fill(labels.noteSackNone, { x: text });
    const whenOne = () => fill(labels.noteSackOne, { x: text, y: outs[0] });
    const otherwiseSackSplit = () => fill(labels.noteSackSplit, { x: text, list: listOf(labels, outs) });
    return match(outs.length).with(0, whenZero).with(1, whenOne).otherwise(otherwiseSackSplit);
  };

  const basketNote = (basket: string) => {
    const round = flow.round();
    const landsInBasket = ([, y]: ChuteSpecification) => y === basket;
    const from = map(filter(state.layout, landsInBasket), 0);
    const keep = round.kind === "build" && includes(round.empty ?? [], basket) ? ` ${labels.noteKeepEmpty}` : "";
    return (
      (from.length
        ? fill(labels.noteBasket, { y: basket, list: listOf(labels, from) })
        : fill(labels.noteBasketEmpty, { y: basket })) + keep
    );
  };

  const buttonNote = (id: string) =>
    match(id)
      .with("run", constant(labels.noteRun))
      .with("refuse", constant(labels.noteRefuse))
      .with("same", constant(labels.noteSame))
      .with("diff", constant(labels.noteDiff))
      .otherwise(constant(labels.noteOption));

  /** The long explanation of whatever the pointer reaches. */
  const noteFor = (target: Target): string | null => {
    const whenSackHovered = ({ sack }: WhenSackTappedInput) => sackNote(sack);
    const whenBasketHovered = ({ basket }: WhenBasketTappedInput) => basketNote(basket);
    const whenChuteHovered = ({ chute }: WhenChuteTappedInput) => {
      const isHoveredChute = (candidateChuteSpecification: ChuteSpecification) =>
        JSON.stringify(candidateChuteSpecification) === chute;
      const chuteSpecification = find(state.layout, isHoveredChute);
      return chuteSpecification ? fill(labels.noteChute, { x: chuteSpecification[0], y: chuteSpecification[1] }) : null;
    };
    const whenButtonHovered = ({ button }: WhenOptionButtonInput) => buttonNote(button);
    const whenHouseHovered = () => (flow.round().kind === "compare" ? labels.noteMills : labels.noteHouse);
    return match(target)
      .with({ sack: P.string }, whenSackHovered)
      .with({ basket: P.string }, whenBasketHovered)
      .with({ chute: P.string }, whenChuteHovered)
      .with({ button: P.string }, whenButtonHovered)
      .with({ house: P.number }, whenHouseHovered)
      .otherwise(constant(null));
  };

  const hoverAt = (target: Target | null) => {
    if (sameTarget(target, state.hover) || (!target && !state.hover)) return;
    state.hover = target;
    view.synchronizeHover();
    const note = target && !state.isBusy && !state.isDone ? noteFor(target) : null;
    if (note) flow.note(note);
  };

  return { tap, hoverAt };
}

export type Controller = ReturnType<typeof createController>;
