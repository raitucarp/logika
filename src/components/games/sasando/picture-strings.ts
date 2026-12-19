import { chunk, compact, map, times } from "lodash-es";
import { match } from "ts-pattern";
import { abs, parse, sub, toNum } from "./rat";
import { mixAt } from "./rules";
import { strAt } from "./seq";
import type { SessionState } from "./state";
import { fill, num, numOf, strById, styleOf } from "./text";
import { blank, hoverLine, ruler, texts, type Picture, type Shape, type Tone, type Track } from "./picture-base";
import type { Labels, MixStep, OrderStep, PairStep, SignStep, Str } from "./types";

/** The pictures of the steps about whole strings: pairing notes, mixing them, their sign and their order. */

const SHAPES: Shape[] = ["ball", "gem", "box", "down"];
const TONES: Tone[] = ["soga", "nila", "gold", "sage"];

type StrStep = PairStep | MixStep | SignStep | OrderStep;

const trackOf = (string: Str, turns: number, index: number): Track => ({ shape: SHAPES[index % 4], tone: TONES[index % 4], values: times(turns, (turn) => strAt(string, turn)) });
const named = ({ shapes }: Labels, string: Str | undefined, index: number) => (string ? `${string.name} ${shapes[SHAPES[index % 4]]}` : "");

function pair(labels: Labels, pairStep: PairStep, state: SessionState, base: Picture): Picture {
  const { legendBeat, legendPair, legendPick, legendPaired, listSep } = labels;
  const string = strById(pairStep, state.left);
  const currentString = strById(pairStep, state.right);
  const tracks = compact([string && trackOf(string, pairStep.turns, 0), currentString && trackOf(currentString, pairStep.turns, 1)]);
  const turn = state.hover?.turn;
  const beat = string && currentString && turn !== undefined ? fill(legendBeat, { n: turn, d: num(labels, abs(sub(strAt(string, turn), strAt(currentString, turn))), styleOf(pairStep)) }) : null;
  const pairs = chunk(state.settled, 2).map(([a, b]) => `${strById(pairStep, a)?.name}–${strById(pairStep, b)?.name}`);
  const legend = compact([
    string && currentString ? fill(legendPair, { l: named(labels, string, 0), r: named(labels, currentString, 1) }) : legendPick,
    beat ?? hoverLine(labels, pairStep, state, tracks),
    pairs.length ? fill(legendPaired, { list: pairs.join(listSep) }) : null,
  ]);
  return {
    ...base, tracks, isBeating: !!(string && currentString), legend,
    rowTop: string ? texts(labels, pairStep, tracks[0].values) : [],
    rowBottom: currentString ? texts(labels, pairStep, tracks[tracks.length - 1].values) : [],
  };
}

function mix(labels: Labels, mixStep: MixStep, state: SessionState, base: Picture): Picture {
  const { target } = mixStep;
  const { opAdd, opMul, legendMixHover, legendMix, shapes, legendMixPick, targetLine } = labels;
  const [x, y] = map(state.picks, (id) => strById(mixStep, id));
  const isBoth = !!(x && y);
  const track: Track | null = x && y ? { shape: "box", tone: "gold", values: times(mixStep.turns, (turn) => mixAt(mixStep.op, x, y, turn)) } : null;
  const tracks = compact([x && trackOf(x, mixStep.turns, 0), y && trackOf(y, mixStep.turns, 1), track]);
  const op = mixStep.op === "add" ? opAdd : opMul;
  const n = state.hover?.turn;
  const at = (string: Str, k: number) => num(labels, strAt(string, k), styleOf(mixStep));
  const hover = x && y && n !== undefined ? fill(legendMixHover, { n, a: at(x, n), op, b: at(y, n), h: num(labels, mixAt(mixStep.op, x, y, n), styleOf(mixStep)) }) : null;
  const legend = compact([
    isBoth ? fill(legendMix, { x: named(labels, x, 0), op, y: named(labels, y, 1), h: shapes.box }) : legendMixPick,
    hover ?? hoverLine(labels, mixStep, state, tracks),
  ]);
  const top = track ?? tracks[0];
  return {
    ...base, tracks, legend, rowTop: top ? texts(labels, mixStep, top.values) : [],
    lines: [{ value: toNum(parse(target)), tone: "sage", text: fill(targetLine, { t: numOf(labels, target) }) }],
  };
}

function sign(labels: Labels, signStep: SignStep, state: SessionState, base: Picture): Picture {
  const { strings } = signStep;
  const { zeroLine, legendSign } = labels;
  const current = strings[Math.min(state.settled.length, strings.length - 1)];
  const tracks = [trackOf(current, signStep.turns, 0)];
  return {
    ...base, tracks, rowTop: texts(labels, signStep, tracks[0].values),
    lines: [{ value: 0, tone: "ink", text: zeroLine }],
    legend: compact([fill(legendSign, { name: named(labels, current, 0) }), hoverLine(labels, signStep, state, tracks)]),
  };
}

function order(labels: Labels, orderStep: OrderStep, state: SessionState, base: Picture): Picture {
  const { strings } = orderStep;
  const { listSep, legendOrder, orderSep, legendOrderNone } = labels;
  const tracks = map(strings, (string, index) => trackOf(string, orderStep.turns, index));
  const hung = map(state.settled, (id) => strById(orderStep, id)?.name ?? "");
  return {
    ...base, tracks,
    legend: compact([
      map(strings, (string, index) => named(labels, string, index)).join(listSep),
      hung.length ? fill(legendOrder, { list: hung.join(orderSep) }) : legendOrderNone,
      hoverLine(labels, orderStep, state, tracks),
    ]),
  };
}

export function stringsPicture(labels: Labels, strStep: StrStep, state: SessionState, [lo, hi]: [number, number]): Picture {
  const base = { ...blank(strStep, lo, hi), ruler: ruler(labels, lo, hi, styleOf(strStep)) };
  return match(strStep)
    .with({ kind: "pair" }, (pairStep) => pair(labels, pairStep, state, base))
    .with({ kind: "mix" }, (mixStep) => mix(labels, mixStep, state, base))
    .with({ kind: "sign" }, (signStep) => sign(labels, signStep, state, base))
    .with({ kind: "order" }, (orderStep) => order(labels, orderStep, state, base))
    .exhaustive();
}
