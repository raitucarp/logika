import { compact, constant, flatMap, join, map, uniq } from "lodash-es";
import { match } from "ts-pattern";
import { keyOf } from "./order";
import type { Labels, Lanes, Pan, Round, Specification, RakeRound, AskRound } from "./types";

type System = "rows" | "shells" | "free" | "cols" | "diagonals";

/** Wording helpers: placeholders, pan and lane names, and the content of Nurul's tally board. */

/** Fills `{key}` placeholders; unknown keys (and KaTeX groups) are left untouched. */
export const fill = (template: string, variables: Record<string, string | number>) => {
  const fillPlaceholder = (whole: string, key: string) => (key in variables ? String(variables[key]) : whole);
  return template.replace(/\{(\w+)\}/g, fillPlaceholder);
};

export const listOf = ({ listJoin, none }: Labels, items: string[]) => (items.length ? join(items, listJoin) : none);

export const rowLabel = ({ rowLabels, axisStart }: Specification, row: number) =>
  rowLabels?.[row] ?? String(row + (axisStart ?? 0));
export const columnLabel = ({ columnLabels, axisStart }: Specification, column: number) =>
  columnLabels?.[column] ?? String(column + (axisStart ?? 0));

/** A pan's name, e.g. ⟨2, 7⟩ (or ⟨1, 0, 2⟩ when rows are labelled by pairs, or a sequence's own name). */
export const panName = (specification: Specification, { panName }: Labels, pan: Pan) =>
  specification.names?.[keyOf(pan)] ??
  fill(panName, { r: rowLabel(specification, pan[0]), c: columnLabel(specification, pan[1]) });

export const panList = (specification: Specification, labels: Labels, pans: Pan[]) => {
  const readPanName = (pan: Pan) => panName(specification, labels, pan);
  return listOf(labels, map(pans, readPanName));
};

/** A lane's name in sentences ("diagonal 3", "baris 0"). */
export const laneName = (labels: Labels, lanes: Lanes, laneIndex: number) =>
  fill(
    match(lanes)
      .with("free", constant(labels.nameFree))
      .with("rows", constant(labels.nameRows))
      .with("cols", constant(labels.nameCols))
      .with("diagonals", constant(labels.nameDiagonals))
      .with("shells", constant(labels.nameShells))
      .exhaustive(),
    { k: laneIndex }
  );

/** A lane system's button text. */
export const laneButton = (labels: Labels, lanes: Lanes) =>
  match(lanes)
    .with("free", constant(labels.nameFree))
    .with("rows", constant(labels.laneRows))
    .with("cols", constant(labels.laneCols))
    .with("diagonals", constant(labels.laneDiagonals))
    .with("shells", constant(labels.laneShells))
    .exhaustive();

export type ButtonTone = "main" | "plain";

export interface PanelButton {
  readonly id: string;
  readonly text: string;
  readonly tone: ButtonTone;
}

export interface PanelContent {
  readonly title: string;
  readonly lines: string[];
  readonly buttons: PanelButton[];
  /** The last line is the status line (drawn in gold). */
  readonly hasStatus: boolean;
}

const createOptionButton = (option: string, index: number): PanelButton => ({
  id: `opt${index}`,
  text: `${index + 1}. ${option}`,
  tone: "main",
});

/** The board's buttons for a round (lane choice, options, undo and hint). */
export const buttonsOf = (round: Round, labels: Labels, isChoosing: boolean): PanelButton[] => {
  const help: PanelButton = { id: "hint", text: labels.btnHint, tone: "plain" };
  const whenRake = ({ choose }: RakeRound) => {
    const createLaneButton = (lanes: Lanes): PanelButton => ({
      id: `lane:${lanes}`,
      text: laneButton(labels, lanes),
      tone: "main",
    });
    return isChoosing
      ? [...map(choose ?? [], createLaneButton), help]
      : [{ id: "undo", text: labels.btnUndo, tone: "plain" } satisfies PanelButton, help];
  };
  const whenAsk = ({ options }: AskRound) => [...map(options ?? [], createOptionButton), help];
  return match(round).with({ kind: "rake" }, whenRake).with({ kind: "ask" }, whenAsk).exhaustive();
};

/** The board of a round, with its status line (the lane in work, or the next number). */
export const panelOf = (round: Round, labels: Labels, status: string | null, isChoosing: boolean): PanelContent => ({
  title: round.title,
  lines: compact([...round.lines, status]),
  buttons: buttonsOf(round, labels, isChoosing),
  hasStatus: !!status,
});

/** Every status line a level's board may show (for planning the board's width). */
export const statusSamples = ({ rounds, rows, columns }: Specification, labels: Labels) => {
  const createSystem = (round: Round) => (round.kind === "rake" ? [round.lanes, ...(round.choose ?? [])] : []);
  const systems = uniq(compact(flatMap(rounds, createSystem)));
  const far = rows + columns;
  const fillSystem = (system: System) =>
    fill(system === "rows" || system === "cols" ? labels.boardLaneEndless : labels.boardLane, {
      lane: laneName(labels, system, far),
      left: far,
    });
  return [labels.boardChoose, fill(labels.boardNext, { k: far * far }), ...map(systems, fillSystem)];
};
