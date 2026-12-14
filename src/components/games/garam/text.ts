import { compact, flatMap, join, map, uniq } from "lodash-es";
import { match } from "ts-pattern";
import { keyOf } from "./order";
import type { Labels, Lanes, Pan, Round, Spec } from "./types";

/** Wording helpers: placeholders, pan and lane names, and the content of Nurul's tally board. */

/** Fills `{key}` placeholders; unknown keys (and KaTeX groups) are left untouched. */
export const fill = (template: string, vars: Record<string, string | number>) =>
  template.replace(/\{(\w+)\}/g, (whole, key: string) => (key in vars ? String(vars[key]) : whole));

export const listOf = (labels: Labels, items: string[]) => (items.length ? join(items, labels.listJoin) : labels.none);

export const rowLabel = (spec: Spec, n: number) => spec.rowLabels?.[n] ?? String(n + (spec.axisStart ?? 0));
export const colLabel = (spec: Spec, m: number) => spec.colLabels?.[m] ?? String(m + (spec.axisStart ?? 0));

/** A pan's name, e.g. ⟨2, 7⟩ (or ⟨1, 0, 2⟩ when rows are labelled by pairs, or a sequence's own name). */
export const panName = (spec: Spec, labels: Labels, p: Pan) =>
  spec.names?.[keyOf(p)] ?? fill(labels.panName, { r: rowLabel(spec, p[0]), c: colLabel(spec, p[1]) });

export const panList = (spec: Spec, labels: Labels, pans: Pan[]) => listOf(labels, map(pans, (p) => panName(spec, labels, p)));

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
  id: string;
  text: string;
  tone: ButtonTone;
}

export interface PanelContent {
  title: string;
  lines: string[];
  buttons: PanelButton[];
  /** The last line is the status line (drawn in gold). */
  status: boolean;
}

/** The board's buttons for a round (lane choice, options, undo and hint). */
export const buttonsOf = (r: Round, labels: Labels, choosing: boolean): PanelButton[] => {
  const help: PanelButton = { id: "hint", text: labels.btnHint, tone: "plain" };
  return match(r)
    .with({ kind: "rake" }, (k) =>
      choosing
        ? [...map(k.choose ?? [], (l): PanelButton => ({ id: `lane:${l}`, text: laneButton(labels, l), tone: "main" })), help]
        : [{ id: "undo", text: labels.btnUndo, tone: "plain" } satisfies PanelButton, help]
    )
    .with({ kind: "ask" }, (a) => [...map(a.options ?? [], (o, i): PanelButton => ({ id: `opt${i}`, text: `${i + 1}. ${o}`, tone: "main" })), help])
    .exhaustive();
};

/** The board of a round, with its status line (the lane in work, or the next number). */
export const panelOf = (r: Round, labels: Labels, status: string | null, choosing: boolean): PanelContent => ({
  title: r.title,
  lines: compact([...r.lines, status]),
  buttons: buttonsOf(r, labels, choosing),
  status: !!status,
});

/** Every status line a level's board may show (for planning the board's width). */
export const statusSamples = (spec: Spec, labels: Labels) => {
  const systems = uniq(compact(flatMap(spec.rounds, (r) => (r.kind === "rake" ? [r.lanes, ...(r.choose ?? [])] : []))));
  const far = spec.rows + spec.cols;
  return [
    labels.boardChoose,
    fill(labels.boardNext, { k: far * far }),
    ...map(systems, (l) => fill(l === "rows" || l === "cols" ? labels.boardLaneEndless : labels.boardLane, { lane: laneName(labels, l, far), left: far })),
  ];
};
