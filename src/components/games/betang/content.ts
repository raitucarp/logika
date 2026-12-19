import { find, map, range, take } from "lodash-es";
import { match } from "ts-pattern";
import { roundLines } from "./plan";
import type { Shape } from "./layout";
import { doorText } from "./rules";
import type { SessionState, Target } from "./state";
import { fill, startTileText } from "./text";
import type { JudgeRound, Labels, ProgramRound, Round } from "./types";

/**
 * What the board shows for the state: the head (title and lines), the
 * roll-call ribbon (turn numbers over the doors called) and the controls
 * (program row and pieces, or the answers to a question or a proposal).
 */

export type Tone = "main" | "plain" | "tile" | "slot" | "empty" | "start" | "chip" | "repeat" | "bad" | "wait" | "turn" | "tail";

export interface Item {
  readonly text: string;
  readonly tone: Tone;
  readonly pick?: Target;
  /** Width of the cell the item sits in (program slots are all as wide as the widest piece). */
  readonly cell?: number;
}

export interface Head {
  readonly title: string;
  readonly lines: string[];
}

export interface Ribbon {
  readonly turns: Item[];
  readonly chips: Item[];
  readonly tail: Item | null;
}

/** Controls in groups; each group is flowed into rows of its own. */
export interface Controls {
  readonly groups: { readonly items: Item[] }[];
}

export function headOf(round: Round, state: SessionState, labels: Labels, shape: Shape): Head {
  if (state.phase === "ask" && state.ask) return { title: labels.askTitle, lines: [fill(labels.askLine, { x: doorText(state.ask.door) })] };
  return { title: round.title, lines: roundLines(round, shape) };
}

const turnItems = (from: number, count: number): Item[] => map(range(count), (index) => ({ text: String(from + index), tone: "turn", pick: { chip: index } }));

function programRibbon(state: SessionState, labels: Labels, count: number): Ribbon {
  if (!state.chips.length) {
    const chips = map(range(count), (index): Item => ({ text: labels.ribbonWait, tone: "wait", pick: { chip: index } }));
    return { turns: turnItems(1, count), chips, tail: null };
  }
  const shown = take(state.chips, count);
  const chips = map(shown, ({ door, mark }, index): Item => ({ text: door === null ? labels.chipHush : doorText(door), tone: mark === "plain" ? "chip" : mark, pick: { chip: index } }));
  const tail = match(state.tail)
    .with("more", () => labels.ribbonMore)
    .with("end", () => labels.ribbonEnd)
    .otherwise(() => null);
  return { turns: turnItems(1, shown.length), chips, tail: tail ? { text: tail, tone: "tail" } : null };
}

function judgeRibbon(judgeRound: JudgeRound, labels: Labels, count: number): Ribbon {
  const { calls, finite, turnFrom } = judgeRound;
  if (!calls.length) return { turns: [], chips: [], tail: { text: labels.ribbonEmpty, tone: "tail" } };
  const shown = take(calls, count);
  const chips = map(shown, (c, index): Item => ({ text: c, tone: "chip", pick: { chip: index } }));
  const tail = finite ? labels.ribbonEnd : labels.ribbonMore;
  return { turns: turnItems(turnFrom ?? 1, shown.length), chips, tail: { text: tail, tone: "tail" } };
}

export const ribbonOf = (round: Round, state: SessionState, labels: Labels, count: number): Ribbon =>
  round.kind === "judge" ? judgeRibbon(round, labels, count) : programRibbon(state, labels, count);

function programControls(programRound: ProgramRound, state: SessionState, labels: Labels, cell: number): Controls {
  const { starts } = programRound;
  const start: Item[] = starts.length ? [{ text: startTileText(labels, programRound, starts[state.start] ?? starts[0]), tone: "start", pick: { start: true } }] : [];
  const slots = map(range(programRound.slots), (index): Item => {
    const tile = find(programRound.tiles, { id: state.program[index] });
    return tile ? { text: tile.text, tone: "slot", pick: { slot: index }, cell } : { text: labels.slotEmpty, tone: "empty", pick: { slot: index }, cell };
  });
  const tiles = map(programRound.tiles, ({ text, id }): Item => ({ text, tone: "tile", pick: { tile: id } }));
  const buttons: Item[] = [
    { text: labels.btnRun, tone: "main", pick: { btn: "run" } },
    { text: labels.btnClear, tone: "plain", pick: { btn: "clear" } },
  ];
  return { groups: [{ items: [...start, ...slots] }, { items: [...tiles, ...buttons] }] };
}

export function controlsOf(round: Round, state: SessionState, labels: Labels, cell: number): Controls {
  if (round.kind === "judge")
    return {
      groups: [{ items: [
        { text: labels.btnValid, tone: "main", pick: { btn: "valid" } },
        { text: labels.btnInvalid, tone: "main", pick: { btn: "invalid" } },
      ] }],
    };
  if (state.phase === "ask" && state.ask)
    return { groups: [{ items: map(state.ask.options, (option, index): Item => ({ text: fill(labels.askOption, { n: option }), tone: "main", pick: { opt: index } })) }] };
  return programControls(round, state, labels, cell);
}
