import { compact, flatMap, join, map, uniq } from "lodash-es";
import { match } from "ts-pattern";
import { keyOf } from "./order";
import type { Labels, Lanes, Pan, Round, Spec } from "./types";

/** Wording helpers: placeholders, pan and lane names, and the content of Nurul's tally board. */

/** Fills `{key}` placeholders; unknown keys (and KaTeX groups) are left untouched. */
export const fill = (template: string, vars: Record<string, string | number>) =>
  template.replace(/\{(\w+)\}/g, (whole, key: string) => (key in vars ? String(vars[key]) : whole));

export const listOf = ({ listJoin, none }: Labels, items: string[]) => (items.length ? join(items, listJoin) : none);

export const rowLabel = ({ rowLabels, axisStart }: Spec, n: number) => rowLabels?.[n] ?? String(n + (axisStart ?? 0));
export const colLabel = ({ colLabels, axisStart }: Spec, m: number) => colLabels?.[m] ?? String(m + (axisStart ?? 0));

/** A pan's name, e.g. ⟨2, 7⟩ (or ⟨1, 0, 2⟩ when rows are labelled by pairs, or a sequence's own name). */
export const panName = (spec: Spec, { panName }: Labels, pan: Pan) =>
  spec.names?.[keyOf(pan)] ?? fill(panName, { r: rowLabel(spec, pan[0]), c: colLabel(spec, pan[1]) });

export const panList = (spec: Spec, labels: Labels, pans: Pan[]) => listOf(labels, map(pans, (pan) => panName(spec, labels, pan)));

/** A lane's name in sentences ("diagonal 3", "baris 0"). */
export const laneName = (labels: Labels, lanes: Lanes, k: number) =>
  fill(
    match(lanes)
      .with("free", () => labels.nameFree)
      .with("rows", () => labels.nameRows)
      .with("cols", () => labels.nameCols)
      .with("diagonals", () => labels.nameDiagonals)
      .with("shells", () => labels.nameShells)
      .exhaustive(),
    { k }
  );

/** A lane system's button text. */
export const laneButton = (labels: Labels, lanes: Lanes) =>
  match(lanes)
    .with("free", () => labels.nameFree)
    .with("rows", () => labels.laneRows)
    .with("cols", () => labels.laneCols)
    .with("diagonals", () => labels.laneDiagonals)
    .with("shells", () => labels.laneShells)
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

/** The board's buttons for a round (lane choice, options, undo and hint). */
export const buttonsOf = (round: Round, labels: Labels, isChoosing: boolean): PanelButton[] => {
  const help: PanelButton = { id: "hint", text: labels.btnHint, tone: "plain" };
  return match(round)
    .with({ kind: "rake" }, ({ choose }) =>
      isChoosing
        ? [...map(choose ?? [], (lanes): PanelButton => ({ id: `lane:${lanes}`, text: laneButton(labels, lanes), tone: "main" })), help]
        : [{ id: "undo", text: labels.btnUndo, tone: "plain" } satisfies PanelButton, help]
    )
    .with({ kind: "ask" }, ({ options }) => [...map(options ?? [], (option, index): PanelButton => ({ id: `opt${index}`, text: `${index + 1}. ${option}`, tone: "main" })), help])
    .exhaustive();
};

/** The board of a round, with its status line (the lane in work, or the next number). */
export const panelOf = (round: Round, labels: Labels, status: string | null, isChoosing: boolean): PanelContent => ({
  title: round.title,
  lines: compact([...round.lines, status]),
  buttons: buttonsOf(round, labels, isChoosing),
  hasStatus: !!status,
});

/** Every status line a level's board may show (for planning the board's width). */
export const statusSamples = ({ rounds, rows, cols }: Spec, labels: Labels) => {
  const systems = uniq(compact(flatMap(rounds, (round) => (round.kind === "rake" ? [round.lanes, ...(round.choose ?? [])] : []))));
  const far = rows + cols;
  return [
    labels.boardChoose,
    fill(labels.boardNext, { k: far * far }),
    ...map(systems, (system) => fill(system === "rows" || system === "cols" ? labels.boardLaneEndless : labels.boardLane, { lane: laneName(labels, system, far), left: far })),
  ];
};
