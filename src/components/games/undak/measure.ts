import { filter, flatMap, map, max, range } from "lodash-es";
import { roundInformation, type RoundInformation } from "./round";
import type { Phase } from "./state";
import { textWidth } from "./sprites";
import { NEEDS, tagOf } from "./text";
import { fill } from "./text-fill";
import { kindName, shownKind, slipText } from "./slip-text";
import type { Labels, Specification, StoneSpecification } from "./types";
import type { Slip } from "./round";
import type { Need } from "./rules";

/**
 * Widths (at label size 1) of every text the punden can show in any round
 * and phase, so the portrait layout can make room for the widest of each.
 */

const PHASES: Phase[] = ["strip", "build", "close", "settled"];

/** Slips one board holds in a round, and the widest of them. */
export interface Pack {
  readonly slipCount: number;
  readonly widest: number;
}

export interface Measures {
  /** A stone's name with the widest comparison sign beside it. */
  readonly stone: number;
  readonly sign: number;
  readonly lontar: Pack[];
  readonly basket: Pack[];
  readonly lontarTitle: number;
  readonly basketTitle: number;
  readonly gong: number;
  readonly elder: number;
}

const widest = (texts: string[]) => max(map(texts, textWidth)) ?? 1;

/** The lontar of a round: its own slips (burned diagonals struck through) plus the diagonals carved in. */
function lontarPack(round: RoundInformation, labels: Labels): Pack {
  const { slips } = round;
  const carved = filter(round.basket, { kind: "diag" });
  const createText = (phase: Phase) => {
    const writeSlipText = (slip: Slip) => slipText(round, labels, slip, phase);
    const writeBurnedSlip = (slip: Slip) => `✕ ${slipText(round, labels, slip, phase)}`;
    return [
      ...map(slips, writeSlipText),
      ...map(filter(slips, { kind: "diag" }), writeBurnedSlip),
      ...map(carved, writeSlipText),
    ];
  };
  const texts = flatMap(PHASES, createText);
  return { slipCount: slips.length + carved.length, widest: widest(texts) };
}

const basketPack = (round: RoundInformation, labels: Labels): Pack => {
  const writeBasketSlips = (phase: Phase) => {
    const writeSlipText = (slip: Slip) => slipText(round, labels, slip, phase);
    return map(round.basket, writeSlipText);
  };
  return {
    slipCount: round.basket.length,
    widest: widest(flatMap(PHASES, writeBasketSlips)),
  };
};

export function measureTexts(specification: Specification, labels: Labels, terraces: number): Measures {
  const { terraceSign, lontarSign, basketSign, gongSign, elderSign } = labels;
  const information = map(specification.rounds, roundInformation);
  const labelStones = ({ specification, label }: RoundInformation) => {
    const labelStone = ({ id }: StoneSpecification) => label(id);
    return map(specification.stones, labelStone);
  };
  const names = flatMap(information, labelStones);
  const writeTaggedNames = (name: string) => {
    const writeTaggedName = (need: Need) => `${name} ${tagOf(labels, need)}`;
    return map(NEEDS, writeTaggedName);
  };
  const fillIndex = (index: number) => fill(terraceSign, { k: index });
  const measureLontar = (round: RoundInformation) => lontarPack(round, labels);
  const isLengthAboveZero = ({ basket }: RoundInformation) => basket.length > 0;
  const measureBasket = (round: RoundInformation) => basketPack(round, labels);
  const writeElderSigns = (round: RoundInformation) => {
    const fillPhase = (phase: Phase) =>
      fill(elderSign, { elder: round.specification.elder, kind: kindName(labels, shownKind(round, phase)) });
    return map(PHASES, fillPhase);
  };
  return {
    stone: widest(flatMap(names, writeTaggedNames)),
    sign: widest(map(range(1, terraces + 1), fillIndex)),
    lontar: map(information, measureLontar),
    basket: map(filter(information, isLengthAboveZero), measureBasket),
    lontarTitle: textWidth(lontarSign),
    basketTitle: textWidth(basketSign),
    gong: textWidth(gongSign),
    elder: widest(flatMap(information, writeElderSigns)),
  };
}
