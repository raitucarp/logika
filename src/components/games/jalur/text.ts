import { constant, includes } from "lodash-es";
import { match } from "ts-pattern";
import { parse } from "./rules";
import type { Call, Labels, Specification } from "./types";
import { callCount, chainText, fill, isGuest, pairText } from "./seat-text";

/** Turns the jalur's arithmetic into in-world Unicode text and teaching messages. */


/** "seat 2^n × odd" in words, for the toast that says a clan keeps boarding for ever. */
export const patternText = ({ patternOdd, patternPower }: Labels, clanNumber: number) => (clanNumber === 0 ? patternOdd : fill(patternPower, { p: 2 ** clanNumber }));

/** What the board shows: who calls, the rower or number in large type, and what to do (or the work so far). */
export interface BoardView {
  readonly phase: "naik" | "pacu" | "selesai";
  readonly item: number;
  readonly call: number;
  readonly typed: string;
  readonly work: number[];
  readonly time: number;
  /** A tall canvas: no bank, rowers are typed as "suku,urutan". */
  readonly isTall: boolean;
}

export function boardText(labels: Labels, specification: Specification, boardView: BoardView) {
  const { time, isTall } = boardView;
  const { board, race, rule, tools } = specification;
  const {
    finishTitle,
    finishBig,
    subTwoThree,
    subFormula,
    subSkip,
    boardTitle,
    typedSeat,
    callTitleGuest,
    callTitle,
    typedCode,
    subWho,
    bigWhoCode,
    bigWhoSeat,
    subAtEmptyTall,
    subAtTall,
    subAtEmpty,
    subAt,
    bigAtCode,
    bigAtSeat,
    typedPair,
  } = labels;
  const rowers = board?.rowers ?? [];
  const calls = race?.calls ?? [];
  const call = calls[Math.min(boardView.call, calls.length - 1)];
  if (boardView.phase === "selesai" || (boardView.phase === "pacu" && !call)) {
    return { title: finishTitle, big: fill(finishBig, { t: Math.round(time) }), sub: " " };
  }
  if (boardView.phase === "naik" || !call) {
    const hasFormula = () => board?.formula;
    const hint = match(rule)
      .when(constant(rule === "duatiga"), constant(subTwoThree))
      .when(hasFormula, constant(subFormula))
      .otherwise(constant(subSkip));
    return {
      title: fill(boardTitle, { i: Math.min(boardView.item + 1, rowers.length), n: rowers.length }),
      big: pairText(labels, rowers[Math.min(boardView.item, rowers.length - 1)] ?? "0,0"),
      sub: boardView.typed ? fill(typedSeat, { v: boardView.typed }) : hint,
    };
  }
  const isCode = callCount(call) === "kode";
  const title = fill(isGuest(specification, call) ? callTitleGuest : callTitle, {
    i: boardView.call + 1,
    n: calls.length,
  });
  if (call.who !== undefined) {
    const [clanNumber, rowerNumber] = parse(call.who);
    const typed = boardView.typed ? fill(isCode ? typedCode : typedSeat, { v: boardView.typed }) : subWho;
    return { title, big: fill(isCode ? bigWhoCode : bigWhoSeat, { n: clanNumber, m: rowerNumber }), sub: typed };
  }
  const isEmptyCase = includes(tools, "kosong");
  const whenTall = () => (isEmptyCase ? subAtEmptyTall : subAtTall);
  const idle = match(isTall)
    .when(constant(isTall), whenTall)
    .when(constant(isEmptyCase), constant(subAtEmpty))
    .otherwise(constant(subAt));
  const whenHasTyped = () => fill(typedPair, { v: boardView.typed });
  const whenLengthAboveOne = () => chainText(labels, boardView.work);
  return {
    title,
    big: fill(isCode ? bigAtCode : bigAtSeat, { x: call.at ?? 0 }),
    sub: match(boardView)
      .when(constant(boardView.typed), whenHasTyped)
      .when(constant(boardView.work.length > 1), whenLengthAboveOne)
      .otherwise(constant(idle)),
  };
}

/** The line Sari calls when a call opens. */
export function callIntro(labels: Labels, specification: Specification, call: Call) {
  const { say, who, at } = call;
  const { guestPrefix, callWhoCode, callWhoSeat, callAtCode, callAtSeat } = labels;
  if (say) return say;
  const isCurrentlyCode = callCount(call) === "kode";
  const pre = isGuest(specification, call) ? guestPrefix : "";
  const line =
    who !== undefined
      ? fill(isCurrentlyCode ? callWhoCode : callWhoSeat, { item: pairText(labels, who) })
      : fill(isCurrentlyCode ? callAtCode : callAtSeat, { x: at ?? 0 });
  return `${pre}${line}`;
}
