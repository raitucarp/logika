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
  n: number;
  w: number;
}

export interface Measures {
  /** A stone's name with the widest comparison sign beside it. */
  stone: number;
  sign: number;
  lontar: Pack[];
  basket: Pack[];
  lontarTitle: number;
  basketTitle: number;
  gong: number;
  elder: number;
}

const widest = (texts: string[]) => max(map(texts, textWidth)) ?? 1;

/** The lontar of a round: its own slips (burned diagonals struck through) plus the diagonals carved in. */
function lontarPack(r: RoundInfo, labels: Labels): Pack {
  const carved = filter(r.basket, { kind: "diag" });
  const texts = flatMap(PHASES, (phase) => [
    ...map(r.slips, (s) => slipText(r, labels, s, phase)),
    ...map(filter(r.slips, { kind: "diag" }), (s) => `✕ ${slipText(r, labels, s, phase)}`),
    ...map(carved, (s) => slipText(r, labels, s, phase)),
  ]);
  return { n: r.slips.length + carved.length, w: widest(texts) };
}

const basketPack = (r: RoundInfo, labels: Labels): Pack => ({
  n: r.basket.length,
  w: widest(flatMap(PHASES, (phase) => map(r.basket, (s) => slipText(r, labels, s, phase)))),
});

export function measureTexts(spec: Spec, labels: Labels, terraces: number): Measures {
  const infos = map(spec.rounds, roundInfo);
  const names = flatMap(infos, (r) => map(r.spec.stones, (s) => r.label(s.id)));
  return {
    stone: widest(flatMap(names, (name) => map(NEEDS, (n) => `${name} ${tagOf(labels, n, true)}`))),
    sign: widest(map(range(1, terraces + 1), (k) => fill(labels.terraceSign, { k }))),
    lontar: map(infos, (r) => lontarPack(r, labels)),
    basket: map(filter(infos, (r) => r.basket.length > 0), (r) => basketPack(r, labels)),
    lontarTitle: textWidth(labels.lontarSign),
    basketTitle: textWidth(labels.basketSign),
    gong: textWidth(labels.gongSign),
    elder: widest(
      flatMap(infos, (r) => map(PHASES, (phase) => fill(labels.elderSign, { elder: r.spec.elder, kind: kindName(labels, shownKind(r, phase)) })))
    ),
  };
}
