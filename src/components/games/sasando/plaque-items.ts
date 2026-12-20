import { map, times } from "lodash-es";
import { match } from "ts-pattern";
import type { Labels, Step, OtherString, SettleStep, PairStep, MixStep, OrderStep } from "./types";

export interface PlaqueItem {
  readonly id: string;
  readonly text: string;
  /** Start a new row before this plaque. */
  readonly isBreak?: boolean;
}

const stringPlaques = (prefix: string, strings: OtherString[], isBreak = false): PlaqueItem[] => {
  const createStringPlaque = ({ id, name }: OtherString, index: number) => ({
    id: `${prefix}:${id}`,
    text: name,
    isBreak: isBreak && index === 0,
  });
  return map(strings, createStringPlaque);
};

const createDigitPlaque = (index: number) => ({ id: `d${index}`, text: String(index) });

const whenOrder = ({ strings }: OrderStep) => stringPlaques("S", strings);

/** The plaques of a step, in order, with the id each click reports. */
export function plaquesOf(labels: Labels, step: Step): PlaqueItem[] {
  const {
    plaqueTurn,
    plaqueListen,
    plaqueNever,
    plaqueLock,
    plaqueJoin,
    plaqueAdd,
    plaqueMultiply,
    signNegative,
    signZero,
    signPositive,
    plaqueDown,
    plaqueUp,
    plaqueMeet,
  } = labels;
  const whenSettlePlaques = ({ claim }: SettleStep) => [
    { id: "turn", text: plaqueTurn },
    { id: "listen", text: plaqueListen },
    ...(claim ? [{ id: "never", text: plaqueNever }] : []),
  ];
  const whenDigitsPlaques = () => [...times(10, createDigitPlaque), { id: "lock", text: plaqueLock }];
  const whenPairPlaques = ({ left, right }: PairStep) => [
    ...stringPlaques("L", left),
    ...stringPlaques("R", right, true),
    { id: "join", text: plaqueJoin },
  ];
  const whenMixPlaques = ({ strings, operation }: MixStep) => [
    ...stringPlaques("S", strings),
    { id: "listen", text: operation === "add" ? plaqueAdd : plaqueMultiply },
  ];
  const whenSign = () => [
    { id: "neg", text: signNegative },
    { id: "zero", text: signZero },
    { id: "pos", text: signPositive },
  ];
  const whenBisectPlaques = () => [
    { id: "down", text: plaqueDown },
    { id: "up", text: plaqueUp },
    { id: "meet", text: plaqueMeet },
  ];
  return match(step)
    .with({ kind: "settle" }, whenSettlePlaques)
    .with({ kind: "digits" }, whenDigitsPlaques)
    .with({ kind: "pair" }, whenPairPlaques)
    .with({ kind: "mix" }, whenMixPlaques)
    .with({ kind: "sign" }, whenSign)
    .with({ kind: "order" }, whenOrder)
    .with({ kind: "bisect" }, whenBisectPlaques)
    .exhaustive();
}
