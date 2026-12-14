import { countBy, flatMap, map } from "lodash-es";
import { match } from "ts-pattern";
import { clueStatus, type Status } from "./rules";
import { clothOf, colsLeft, type SessionState } from "./state";
import { clueText, fill, setText, wrap } from "./text";
import type { Labels, Spec, StepSpec } from "./types";

/** What the papan shows during a step: a title, short lines (clues with their status) and buttons. */

export type ButtonTone = "main" | "plain";

export interface PanelLine {
  text: string;
  /** The clue this line belongs to (hover explains it). */
  clue?: number;
}

export interface PanelContent {
  title: string;
  lines: PanelLine[];
  buttons: { id: string; text: string; tone: ButtonTone }[];
}

const mark = (labels: Labels, s: Status) =>
  match(s)
    .with("ok", () => labels.statusOk)
    .with("open", () => labels.statusOpen)
    .with("bad", () => labels.statusBad)
    .exhaustive();

/** Clue lines broken at `chars` characters; every piece remembers its clue. */
const clueLines = (texts: string[], chars: number): PanelLine[] =>
  flatMap(texts, (t, i) => map(wrap(t, chars), (text, k) => ({ text: k === 0 ? text : `   ${text}`, clue: i })));

const plain = (texts: string[], chars: number): PanelLine[] => map(flatMap(texts, (t) => wrap(t, chars)), (text) => ({ text }));

/** `compact` (phones) leaves out the column rule line; the HUD counts the columns. */
export function panelOf(spec: Spec, labels: Labels, state: SessionState, chars: number, compact = false): PanelContent {
  const step: StepSpec = spec.steps[state.step];
  const cloth = clothOf(spec, state.step);
  const cols = cloth.cols;
  const main = (id: string, text: string) => [{ id, text, tone: "main" as const }];
  return match(step)
    .with({ kind: "paint" }, (s) => {
      const done = countBy(cols, (c) => (state.dots[c] ?? []).length === 1).true ?? 0;
      const rule = `${mark(labels, done === cols.length ? "ok" : "open")} ${fill(labels.ruleLine, { done, n: cols.length })}`;
      const clues = map(s.clues ?? [], (c) => `${mark(labels, clueStatus(c, state.dots, cols))} ${clueText(labels, c)}`);
      return { title: s.title, lines: [...(compact ? [] : plain([rule], chars)), ...clueLines(clues, chars)], buttons: main("celup", labels.btnCelup) };
    })
    .with({ kind: "inspect" }, (s) => {
      const found = state.found.length ? [fill(labels.inspectFound, { list: setText(state.found) })] : [];
      return { title: s.title, lines: plain([labels.inspectLine, labels.inspectClick, ...found], chars), buttons: main("terima", labels.btnTerima) };
    })
    .with({ kind: "cut" }, (s) => {
      const left = cols.length - s.keep.length - state.cut.length;
      return { title: s.title, lines: plain([fill(labels.cutSet, { set: setText(s.keep) }), fill(labels.cutLeft, { n: left })], chars), buttons: [] };
    })
    .with({ kind: "image" }, (s) => {
      const left = colsLeft(cloth, state);
      const head = left.length === cols.length ? fill(labels.imageAll, { set: setText(left) }) : fill(labels.imageSet, { set: setText(left) });
      const marked = cloth.rows.filter((r) => state.marked.includes(r));
      const pick = marked.length ? fill(labels.imagePick, { set: setText(marked) }) : labels.imageNone;
      return { title: s.title, lines: plain([head, labels.imageClick, pick], chars), buttons: main("serah", labels.btnSerah) };
    })
    .with({ kind: "ask" }, (s) => ({
      title: s.title,
      lines: plain([s.question], chars),
      buttons: map(s.options, (o, i) => ({ id: `opt${i}`, text: fill(labels.optionFormat, { key: i + 1, text: o.text }), tone: "plain" as const })),
    }))
    .exhaustive();
}

/** The papan's widest content for planning: every row marked, every column done. */
export function widestPanel(spec: Spec, labels: Labels, state: SessionState, chars: number, compact: boolean): PanelContent {
  const cloth = clothOf(spec, state.step);
  return panelOf(spec, labels, { ...state, marked: cloth.rows, found: cloth.cols }, chars, compact);
}
