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
  text: string;
  tone: Tone;
  pick?: Target;
  /** Width of the cell the item sits in (program slots are all as wide as the widest piece). */
  cell?: number;
}

export interface Head {
  title: string;
  lines: string[];
}

export interface Ribbon {
  turns: Item[];
  chips: Item[];
  tail: Item | null;
}

/** Controls in groups; each group is flowed into rows of its own. */
export interface Controls {
  groups: { items: Item[] }[];
}

export function headOf(r: Round, state: SessionState, labels: Labels, shape: Shape): Head {
  if (state.phase === "ask" && state.ask) return { title: labels.askTitle, lines: [fill(labels.askLine, { x: doorText(state.ask.door) })] };
  return { title: r.title, lines: roundLines(r, shape) };
}

const turnItems = (from: number, count: number): Item[] => map(range(count), (i) => ({ text: String(from + i), tone: "turn", pick: { chip: i } }));

function programRibbon(state: SessionState, labels: Labels, count: number): Ribbon {
  if (!state.chips.length) {
    const chips = map(range(count), (i): Item => ({ text: labels.ribbonWait, tone: "wait", pick: { chip: i } }));
    return { turns: turnItems(1, count), chips, tail: null };
  }
  const shown = take(state.chips, count);
  const chips = map(shown, (c, i): Item => ({ text: c.door === null ? labels.chipHush : doorText(c.door), tone: c.mark === "plain" ? "chip" : c.mark, pick: { chip: i } }));
  const tail = match(state.tail)
    .with("more", () => labels.ribbonMore)
    .with("end", () => labels.ribbonEnd)
    .otherwise(() => null);
  return { turns: turnItems(1, shown.length), chips, tail: tail ? { text: tail, tone: "tail" } : null };
}

function judgeRibbon(r: JudgeRound, labels: Labels, count: number): Ribbon {
  if (!r.calls.length) return { turns: [], chips: [], tail: { text: labels.ribbonEmpty, tone: "tail" } };
  const shown = take(r.calls, count);
  const chips = map(shown, (c, i): Item => ({ text: c, tone: "chip", pick: { chip: i } }));
  const tail = r.finite ? labels.ribbonEnd : labels.ribbonMore;
  return { turns: turnItems(r.turnFrom ?? 1, shown.length), chips, tail: { text: tail, tone: "tail" } };
}

export const ribbonOf = (r: Round, state: SessionState, labels: Labels, count: number): Ribbon =>
  r.kind === "judge" ? judgeRibbon(r, labels, count) : programRibbon(state, labels, count);

function programControls(r: ProgramRound, state: SessionState, labels: Labels, cell: number): Controls {
  const start: Item[] = r.starts.length ? [{ text: startTileText(labels, r, r.starts[state.start] ?? r.starts[0]), tone: "start", pick: { start: true } }] : [];
  const slots = map(range(r.slots), (i): Item => {
    const tile = find(r.tiles, { id: state.program[i] });
    return tile ? { text: tile.text, tone: "slot", pick: { slot: i }, cell } : { text: labels.slotEmpty, tone: "empty", pick: { slot: i }, cell };
  });
  const tiles = map(r.tiles, (x): Item => ({ text: x.text, tone: "tile", pick: { tile: x.id } }));
  const buttons: Item[] = [
    { text: labels.btnRun, tone: "main", pick: { btn: "run" } },
    { text: labels.btnClear, tone: "plain", pick: { btn: "clear" } },
  ];
  return { groups: [{ items: [...start, ...slots] }, { items: [...tiles, ...buttons] }] };
}

export function controlsOf(r: Round, state: SessionState, labels: Labels, cell: number): Controls {
  if (r.kind === "judge")
    return {
      groups: [{ items: [
        { text: labels.btnValid, tone: "main", pick: { btn: "valid" } },
        { text: labels.btnInvalid, tone: "main", pick: { btn: "invalid" } },
      ] }],
    };
  if (state.phase === "ask" && state.ask)
    return { groups: [{ items: map(state.ask.options, (n, i): Item => ({ text: fill(labels.askOption, { n }), tone: "main", pick: { opt: i } })) }] };
  return programControls(r, state, labels, cell);
}
