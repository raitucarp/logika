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

const trackOf = (s: Str, turns: number, i: number): Track => ({ shape: SHAPES[i % 4], tone: TONES[i % 4], values: times(turns, (n) => strAt(s, n)) });
const named = (labels: Labels, s: Str | undefined, i: number) => (s ? `${s.name} ${labels.shapes[SHAPES[i % 4]]}` : "");

function pair(labels: Labels, s: PairStep, st: SessionState, base: Picture): Picture {
  const l = strById(s, st.left);
  const r = strById(s, st.right);
  const tracks = compact([l && trackOf(l, s.turns, 0), r && trackOf(r, s.turns, 1)]);
  const n = st.hover?.turn;
  const beat = l && r && n !== undefined ? fill(labels.legendBeat, { n, d: num(labels, abs(sub(strAt(l, n), strAt(r, n))), styleOf(s)) }) : null;
  const pairs = chunk(st.settled, 2).map(([a, b]) => `${strById(s, a)?.name}–${strById(s, b)?.name}`);
  const legend = compact([
    l && r ? fill(labels.legendPair, { l: named(labels, l, 0), r: named(labels, r, 1) }) : labels.legendPick,
    beat ?? hoverLine(labels, s, st, tracks),
    pairs.length ? fill(labels.legendPaired, { list: pairs.join(labels.listSep) }) : null,
  ]);
  return {
    ...base, tracks, beats: !!(l && r), legend,
    rowTop: l ? texts(labels, s, tracks[0].values) : [],
    rowBottom: r ? texts(labels, s, tracks[tracks.length - 1].values) : [],
  };
}

function mix(labels: Labels, s: MixStep, st: SessionState, base: Picture): Picture {
  const [x, y] = map(st.picks, (id) => strById(s, id));
  const both = !!(x && y);
  const h: Track | null = x && y ? { shape: "box", tone: "gold", values: times(s.turns, (n) => mixAt(s.op, x, y, n)) } : null;
  const tracks = compact([x && trackOf(x, s.turns, 0), y && trackOf(y, s.turns, 1), h]);
  const op = s.op === "add" ? labels.opAdd : labels.opMul;
  const n = st.hover?.turn;
  const at = (v: Str, k: number) => num(labels, strAt(v, k), styleOf(s));
  const hover = x && y && n !== undefined ? fill(labels.legendMixHover, { n, a: at(x, n), op, b: at(y, n), h: num(labels, mixAt(s.op, x, y, n), styleOf(s)) }) : null;
  const legend = compact([
    both ? fill(labels.legendMix, { x: named(labels, x, 0), op, y: named(labels, y, 1), h: labels.shapes.box }) : labels.legendMixPick,
    hover ?? hoverLine(labels, s, st, tracks),
  ]);
  const top = h ?? tracks[0];
  return {
    ...base, tracks, legend, rowTop: top ? texts(labels, s, top.values) : [],
    lines: [{ value: toNum(parse(s.target)), tone: "sage", text: fill(labels.targetLine, { t: numOf(labels, s.target) }) }],
  };
}

function sign(labels: Labels, s: SignStep, st: SessionState, base: Picture): Picture {
  const cur = s.strings[Math.min(st.settled.length, s.strings.length - 1)];
  const tracks = [trackOf(cur, s.turns, 0)];
  return {
    ...base, tracks, rowTop: texts(labels, s, tracks[0].values),
    lines: [{ value: 0, tone: "ink", text: labels.zeroLine }],
    legend: compact([fill(labels.legendSign, { name: named(labels, cur, 0) }), hoverLine(labels, s, st, tracks)]),
  };
}

function order(labels: Labels, s: OrderStep, st: SessionState, base: Picture): Picture {
  const tracks = map(s.strings, (x, i) => trackOf(x, s.turns, i));
  const hung = map(st.settled, (id) => strById(s, id)?.name ?? "");
  return {
    ...base, tracks,
    legend: compact([
      map(s.strings, (x, i) => named(labels, x, i)).join(labels.listSep),
      hung.length ? fill(labels.legendOrder, { list: hung.join(labels.orderSep) }) : labels.legendOrderNone,
      hoverLine(labels, s, st, tracks),
    ]),
  };
}

export function stringsPicture(labels: Labels, s: StrStep, st: SessionState, [lo, hi]: [number, number]): Picture {
  const base = { ...blank(s, lo, hi), ruler: ruler(labels, lo, hi, styleOf(s)) };
  return match(s)
    .with({ kind: "pair" }, (x) => pair(labels, x, st, base))
    .with({ kind: "mix" }, (x) => mix(labels, x, st, base))
    .with({ kind: "sign" }, (x) => sign(labels, x, st, base))
    .with({ kind: "order" }, (x) => order(labels, x, st, base))
    .exhaustive();
}
