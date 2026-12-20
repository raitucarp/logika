import { compact, map, times } from "lodash-es";
import { parse, toNumber } from "./rational";
import { mixAt } from "./rules";
import { stringAt } from "./sequence";
import type { SessionState } from "./state";
import { fill, number, numberOf, stringById, styleOf } from "./text";
import { hoverLine, texts, type Picture, type Shape, type Tone, type Track } from "./picture-base";
import type { Labels, MixStep, SignStep, OtherString } from "./types";

/** The pictures of the steps about whole strings: pairing notes, mixing them, their sign and their order. */
const SHAPES: Shape[] = ["ball", "gem", "box", "down"];

const TONES: Tone[] = ["soga", "nila", "gold", "sage"];

export const trackOf = (string: OtherString, turns: number, index: number): Track => {
  const readStringPitch = (turn: number) => stringAt(string, turn);
  return { shape: SHAPES[index % 4], tone: TONES[index % 4], values: times(turns, readStringPitch) };
};

export const named = ({ shapes }: Labels, string: OtherString | undefined, index: number) =>
  string ? `${string.name} ${shapes[SHAPES[index % 4]]}` : "";

export function mix(labels: Labels, mixStep: MixStep, state: SessionState, base: Picture): Picture {
  const { target } = mixStep;
  const { operationAdd, operationMultiply, legendMixHover, legendMix, shapes, legendMixPick, targetLine } = labels;
  const findPickedString = (id: string) => stringById(mixStep, id);
  const [x, y] = map(state.picks, findPickedString);
  const isBoth = !!(x && y);
  const mixPitchOf = (firstString: OtherString, secondString: OtherString) => (turn: number) =>
    mixAt(mixStep.operation, firstString, secondString, turn);
  const track: Track | null =
    x && y ? { shape: "box", tone: "gold", values: times(mixStep.turns, mixPitchOf(x, y)) } : null;
  const tracks = compact([x && trackOf(x, mixStep.turns, 0), y && trackOf(y, mixStep.turns, 1), track]);
  const operation = mixStep.operation === "add" ? operationAdd : operationMultiply;
  const hoveredTurn = state.hover?.turn;
  const at = (string: OtherString, turn: number) => number(labels, stringAt(string, turn), styleOf(mixStep));
  const hover =
    x && y && hoveredTurn !== undefined
      ? fill(legendMixHover, {
          n: hoveredTurn,
          a: at(x, hoveredTurn),
          op: operation,
          b: at(y, hoveredTurn),
          h: number(labels, mixAt(mixStep.operation, x, y, hoveredTurn), styleOf(mixStep)),
        })
      : null;
  const legend = compact([
    isBoth
      ? fill(legendMix, { x: named(labels, x, 0), op: operation, y: named(labels, y, 1), h: shapes.box })
      : legendMixPick,
    hover ?? hoverLine(labels, mixStep, state, tracks),
  ]);
  const top = track ?? tracks[0];
  return {
    ...base,
    tracks,
    legend,
    rowTop: top ? texts(labels, mixStep, top.values) : [],
    lines: [{ value: toNumber(parse(target)), tone: "sage", text: fill(targetLine, { t: numberOf(labels, target) }) }],
  };
}

export function sign(labels: Labels, signStep: SignStep, state: SessionState, base: Picture): Picture {
  const { strings } = signStep;
  const { zeroLine, legendSign } = labels;
  const current = strings[Math.min(state.settled.length, strings.length - 1)];
  const tracks = [trackOf(current, signStep.turns, 0)];
  return {
    ...base,
    tracks,
    rowTop: texts(labels, signStep, tracks[0].values),
    lines: [{ value: 0, tone: "ink", text: zeroLine }],
    legend: compact([
      fill(legendSign, { name: named(labels, current, 0) }),
      hoverLine(labels, signStep, state, tracks),
    ]),
  };
}
