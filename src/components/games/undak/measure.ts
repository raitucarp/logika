import { filter, flatMap, map, max, range } from "lodash-es";
import { roundInfo, type RoundInfo } from "./round";
import type { Phase } from "./state";
import { textWidth } from "./sprites";
import { fill, kindName, NEEDS, shownKind, slipText, tagOf } from "./text";
import type { Labels, Spec } from "./types";

/**
 * Widths (at label size 1) of every text the punden can show in any round
 * and phase, so the portrait layout can make room for the widest of each.
 */

const PHASES: Phase[] = ["strip", "build", "close", "settled"];

/** Slips one board holds in a round, and the widest of them. */
export interface Pack {
  readonly n: number;
  readonly w: number;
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
function lontarPack(round: RoundInfo, labels: Labels): Pack {
  const { slips } = round;
  const carved = filter(round.basket, { kind: "diag" });
  const texts = flatMap(PHASES, (phase) => [
    ...map(slips, (slip) => slipText(round, labels, slip, phase)),
    ...map(filter(slips, { kind: "diag" }), (slip) => `✕ ${slipText(round, labels, slip, phase)}`),
    ...map(carved, (slip) => slipText(round, labels, slip, phase)),
  ]);
  return { n: slips.length + carved.length, w: widest(texts) };
}

const basketPack = (round: RoundInfo, labels: Labels): Pack => ({
  n: round.basket.length,
  w: widest(flatMap(PHASES, (phase) => map(round.basket, (slip) => slipText(round, labels, slip, phase)))),
});

export function measureTexts(spec: Spec, labels: Labels, terraces: number): Measures {
  const { terraceSign, lontarSign, basketSign, gongSign, elderSign } = labels;
  const infos = map(spec.rounds, roundInfo);
  const names = flatMap(infos, ({ spec, label }) => map(spec.stones, ({ id }) => label(id)));
  return {
    stone: widest(flatMap(names, (name) => map(NEEDS, (need) => `${name} ${tagOf(labels, need)}`))),
    sign: widest(map(range(1, terraces + 1), (index) => fill(terraceSign, { k: index }))),
    lontar: map(infos, (round) => lontarPack(round, labels)),
    basket: map(filter(infos, ({ basket }) => basket.length > 0), (round) => basketPack(round, labels)),
    lontarTitle: textWidth(lontarSign),
    basketTitle: textWidth(basketSign),
    gong: textWidth(gongSign),
    elder: widest(
      flatMap(infos, (round) => map(PHASES, (phase) => fill(elderSign, { elder: round.spec.elder, kind: kindName(labels, shownKind(round, phase)) })))
    ),
  };
}
