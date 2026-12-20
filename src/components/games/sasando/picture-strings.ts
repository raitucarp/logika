import { chunk, compact, map } from "lodash-es";
import { match } from "ts-pattern";
import { absolute, sub } from "./rational";
import { stringAt } from "./sequence";
import type { SessionState } from "./state";
import { fill, number, stringById, styleOf } from "./text";
import { blank, hoverLine, ruler, texts, type Picture } from "./picture-base";
import type { Labels, MixStep, OrderStep, PairStep, SignStep, OtherString } from "./types";
import { mix, named, sign, trackOf } from "./picture-strings-mix";

type StringStep = PairStep | MixStep | SignStep | OrderStep;

function pair(labels: Labels, pairStep: PairStep, state: SessionState, base: Picture): Picture {
  const { legendBeat, legendPair, legendPick, legendPaired, listSeparator } = labels;
  const string = stringById(pairStep, state.left);
  const currentString = stringById(pairStep, state.right);
  const tracks = compact([
    string && trackOf(string, pairStep.turns, 0),
    currentString && trackOf(currentString, pairStep.turns, 1),
  ]);
  const turn = state.hover?.turn;
  const beat =
    string && currentString && turn !== undefined
      ? fill(legendBeat, {
          n: turn,
          d: number(labels, absolute(sub(stringAt(string, turn), stringAt(currentString, turn))), styleOf(pairStep)),
        })
      : null;
  const createPair = ([first, second]: string[]) =>
    `${stringById(pairStep, first)?.name}–${stringById(pairStep, second)?.name}`;
  const pairs = chunk(state.settled, 2).map(createPair);
  const legend = compact([
    string && currentString
      ? fill(legendPair, { l: named(labels, string, 0), r: named(labels, currentString, 1) })
      : legendPick,
    beat ?? hoverLine(labels, pairStep, state, tracks),
    pairs.length ? fill(legendPaired, { list: pairs.join(listSeparator) }) : null,
  ]);
  return {
    ...base,
    tracks,
    isBeating: !!(string && currentString),
    legend,
    rowTop: string ? texts(labels, pairStep, tracks[0].values) : [],
    rowBottom: currentString ? texts(labels, pairStep, tracks[tracks.length - 1].values) : [],
  };
}

function order(labels: Labels, orderStep: OrderStep, state: SessionState, base: Picture): Picture {
  const { strings } = orderStep;
  const { listSeparator, legendOrder, orderSeparator, legendOrderNone } = labels;
  const trackOfString = (string: OtherString, index: number) => trackOf(string, orderStep.turns, index);
  const tracks = map(strings, trackOfString);
  const readHungName = (id: string) => stringById(orderStep, id)?.name ?? "";
  const hung = map(state.settled, readHungName);
  const writeStringName = (string: OtherString, index: number) => named(labels, string, index);
  return {
    ...base,
    tracks,
    legend: compact([
      map(strings, writeStringName).join(listSeparator),
      hung.length ? fill(legendOrder, { list: hung.join(orderSeparator) }) : legendOrderNone,
      hoverLine(labels, orderStep, state, tracks),
    ]),
  };
}

export function stringsPicture(
  labels: Labels,
  stringStep: StringStep,
  state: SessionState,
  [low, high]: [number, number]
): Picture {
  const base = { ...blank(stringStep, low, high), ruler: ruler(labels, low, high, styleOf(stringStep)) };
  const whenPair = (pairStep: PairStep) => pair(labels, pairStep, state, base);
  const whenMix = (mixStep: MixStep) => mix(labels, mixStep, state, base);
  const whenSign = (signStep: SignStep) => sign(labels, signStep, state, base);
  const whenOrder = (orderStep: OrderStep) => order(labels, orderStep, state, base);
  return match(stringStep)
    .with({ kind: "pair" }, whenPair)
    .with({ kind: "mix" }, whenMix)
    .with({ kind: "sign" }, whenSign)
    .with({ kind: "order" }, whenOrder)
    .exhaustive();
}
