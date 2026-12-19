import { countBy, flatMap, map } from "lodash-es";
import { match } from "ts-pattern";
import { clueStatus, type Status } from "./rules";
import { clothOf, colsLeft, type SessionState } from "./state";
import { clueText, fill, setText, wrap } from "./text";
import type { Labels, Spec, StepSpec } from "./types";

/** What the papan shows during a step: a title, short lines (clues with their status) and buttons. */

export type ButtonTone = "main" | "plain";

export interface PanelLine {
  readonly text: string;
  /** The clue this line belongs to (hover explains it). */
  readonly clue?: number;
}

export interface PanelContent {
  readonly title: string;
  readonly lines: PanelLine[];
  readonly buttons: { readonly id: string; readonly text: string; readonly tone: ButtonTone }[];
}

const mark = ({ statusOk, statusOpen, statusBad }: Labels, status: Status) =>
  match(status)
    .with("ok", () => statusOk)
    .with("open", () => statusOpen)
    .with("bad", () => statusBad)
    .exhaustive();

/** Clue lines broken at `chars` characters; every piece remembers its clue. */
const clueLines = (texts: string[], chars: number): PanelLine[] =>
  flatMap(texts, (eachText, index) => map(wrap(eachText, chars), (text, textIndex) => ({ text: textIndex === 0 ? text : `   ${text}`, clue: index })));

const plain = (texts: string[], chars: number): PanelLine[] => map(flatMap(texts, (text) => wrap(text, chars)), (text) => ({ text }));

/** `compact` (phones) leaves out the column rule line; the HUD counts the columns. */
export function panelOf(spec: Spec, labels: Labels, state: SessionState, chars: number, isCompact = false): PanelContent {
  const { ruleLine, btnCelup, inspectFound, inspectLine, inspectClick, btnTerima, cutSet, cutLeft, imageAll, imageSet, imagePick, imageNone, imageClick, btnSerah, optionFormat } = labels;
  const step: StepSpec = spec.steps[state.step];
  const cloth = clothOf(spec, state.step);
  const { cols } = cloth;
  const main = (id: string, text: string) => [{ id, text, tone: "main" as const }];
  return match(step)
    .with({ kind: "paint" }, (paintStep) => {
      const done = countBy(cols, (col) => (state.dots[col] ?? []).length === 1).true ?? 0;
      const rule = `${mark(labels, done === cols.length ? "ok" : "open")} ${fill(ruleLine, { done, n: cols.length })}`;
      const clues = map(paintStep.clues ?? [], (clue) => `${mark(labels, clueStatus(clue, state.dots, cols))} ${clueText(labels, clue)}`);
      return { title: paintStep.title, lines: [...(isCompact ? [] : plain([rule], chars)), ...clueLines(clues, chars)], buttons: main("celup", btnCelup) };
    })
    .with({ kind: "inspect" }, ({ title }) => {
      const found = state.found.length ? [fill(inspectFound, { list: setText(state.found) })] : [];
      return { title, lines: plain([inspectLine, inspectClick, ...found], chars), buttons: main("terima", btnTerima) };
    })
    .with({ kind: "cut" }, ({ keep, title }) => {
      const left = cols.length - keep.length - state.cut.length;
      return { title, lines: plain([fill(cutSet, { set: setText(keep) }), fill(cutLeft, { n: left })], chars), buttons: [] };
    })
    .with({ kind: "image" }, ({ title }) => {
      const left = colsLeft(cloth, state);
      const head = left.length === cols.length ? fill(imageAll, { set: setText(left) }) : fill(imageSet, { set: setText(left) });
      const marked = cloth.rows.filter((row) => state.marked.includes(row));
      const pick = marked.length ? fill(imagePick, { set: setText(marked) }) : imageNone;
      return { title, lines: plain([head, imageClick, pick], chars), buttons: main("serah", btnSerah) };
    })
    .with({ kind: "ask" }, ({ title, question, options }) => ({
      title,
      lines: plain([question], chars),
      buttons: map(options, ({ text }, index) => ({ id: `opt${index}`, text: fill(optionFormat, { key: index + 1, text }), tone: "plain" as const })),
    }))
    .exhaustive();
}

/** The papan's widest content for planning: every row marked, every column done. */
export function widestPanel(spec: Spec, labels: Labels, state: SessionState, chars: number, isCurrentlyCompact: boolean): PanelContent {
  const cloth = clothOf(spec, state.step);
  return panelOf(spec, labels, { ...state, marked: cloth.rows, found: cloth.cols }, chars, isCurrentlyCompact);
}
