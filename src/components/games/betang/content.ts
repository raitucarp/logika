import { constant, find, map, range, take } from "lodash-es";
import { match } from "ts-pattern";
import { roundLines } from "./plan";
import type { Shape } from "./layout";
import { doorText } from "./rules";
import type { SessionState, Chip } from "./state";
import { fill, startTileText } from "./text";
import type { JudgeRound, Labels, ProgramRound, Round, TileSpecification } from "./types";
import type { Controls, Head, Item, Ribbon } from "./ribbon-types";

interface CreateTurnItemResult {
  text: string;
  tone: "turn";
  pick: { chip: number };
}

export function headOf(round: Round, state: SessionState, labels: Labels, shape: Shape): Head {
  if (state.phase === "ask" && state.ask)
    return { title: labels.askTitle, lines: [fill(labels.askLine, { x: doorText(state.ask.door) })] };
  return { title: round.title, lines: roundLines(round, shape) };
}

const turnItems = (from: number, count: number): Item[] => {
  const createTurnItem = (index: number): CreateTurnItemResult => ({
    text: String(from + index),
    tone: "turn",
    pick: { chip: index },
  });
  return map(range(count), createTurnItem);
};

function programRibbon(state: SessionState, labels: Labels, count: number): Ribbon {
  if (!state.chips.length) {
    const createWaitingChip = (index: number): Item => ({
      text: labels.ribbonWait,
      tone: "wait",
      pick: { chip: index },
    });
    const chips = map(range(count), createWaitingChip);
    return { turns: turnItems(1, count), chips, tail: null };
  }
  const shown = take(state.chips, count);
  const createDoorChip = ({ door, mark }: Chip, index: number): Item => ({
    text: door === null ? labels.chipHush : doorText(door),
    tone: mark === "plain" ? "chip" : mark,
    pick: { chip: index },
  });
  const chips = map(shown, createDoorChip);
  const tail = match(state.tail)
    .with("more", constant(labels.ribbonMore))
    .with("end", constant(labels.ribbonEnd))
    .otherwise(constant(null));
  return { turns: turnItems(1, shown.length), chips, tail: tail ? { text: tail, tone: "tail" } : null };
}

const createCallChip = (callText: string, index: number): Item => ({
  text: callText,
  tone: "chip",
  pick: { chip: index },
});

function judgeRibbon(judgeRound: JudgeRound, labels: Labels, count: number): Ribbon {
  const { calls, finite, turnFrom } = judgeRound;
  if (!calls.length) return { turns: [], chips: [], tail: { text: labels.ribbonEmpty, tone: "tail" } };
  const shown = take(calls, count);
  const chips = map(shown, createCallChip);
  const tail = finite ? labels.ribbonEnd : labels.ribbonMore;
  return { turns: turnItems(turnFrom ?? 1, shown.length), chips, tail: { text: tail, tone: "tail" } };
}

export const ribbonOf = (round: Round, state: SessionState, labels: Labels, count: number): Ribbon =>
  round.kind === "judge" ? judgeRibbon(round, labels, count) : programRibbon(state, labels, count);

const createTile = ({ text, id }: TileSpecification): Item => ({ text, tone: "tile", pick: { tile: id } });

function programControls(programRound: ProgramRound, state: SessionState, labels: Labels, cell: number): Controls {
  const { starts } = programRound;
  const start: Item[] = starts.length
    ? [
        {
          text: startTileText(labels, programRound, starts[state.start] ?? starts[0]),
          tone: "start",
          pick: { start: true },
        },
      ]
    : [];
  const createSlot = (index: number): Item => {
    const tile = find(programRound.tiles, { id: state.program[index] });
    return tile
      ? { text: tile.text, tone: "slot", pick: { slot: index }, cell }
      : { text: labels.slotEmpty, tone: "empty", pick: { slot: index }, cell };
  };
  const slots = map(range(programRound.slots), createSlot);
  const tiles = map(programRound.tiles, createTile);
  const buttons: Item[] = [
    { text: labels.btnRun, tone: "main", pick: { button: "run" } },
    { text: labels.btnClear, tone: "plain", pick: { button: "clear" } },
  ];
  return { groups: [{ items: [...start, ...slots] }, { items: [...tiles, ...buttons] }] };
}

export function controlsOf(round: Round, state: SessionState, labels: Labels, cell: number): Controls {
  if (round.kind === "judge")
    return {
      groups: [
        {
          items: [
            { text: labels.btnValid, tone: "main", pick: { button: "valid" } },
            { text: labels.btnInvalid, tone: "main", pick: { button: "invalid" } },
          ],
        },
      ],
    };
  if (state.phase === "ask" && state.ask) {
    const createItem = (option: number, index: number): Item => ({
      text: fill(labels.askOption, { n: option }),
      tone: "main",
      pick: { optionIndex: index },
    });
    return { groups: [{ items: map(state.ask.options, createItem) }] };
  }
  return programControls(round, state, labels, cell);
}
