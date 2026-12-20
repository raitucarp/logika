import { countBy, flatMap, map } from "lodash-es";
import { match } from "ts-pattern";
import { clueStatus } from "./rules";
import { clothOf, columnsLeft, type SessionState } from "./state";
import { clueText, fill, setText, wrap } from "./text";
import type {
  Labels,
  Specification,
  StepSpecification,
  PaintStep,
  ClueSpecification,
  InspectStep,
  CutStep,
  ImageStep,
  AskStep,
  OptionSpecification,
} from "./types";
import { createPlainLine, mark } from "./content-helpers";
import type { PanelContent, PanelLine } from "./content-types";

/** Clue lines broken at `chars` characters; every piece remembers its clue. */
const clueLines = (texts: string[], characters: number): PanelLine[] => {
  const createClueLine = (eachText: string, index: number) => {
    const createClueTextLine = (text: string, textIndex: number) => ({
      text: textIndex === 0 ? text : `   ${text}`,
      clue: index,
    });
    return map(wrap(eachText, characters), createClueTextLine);
  };
  return flatMap(texts, createClueLine);
};

const plain = (texts: string[], characters: number): PanelLine[] => {
  const wrapText = (text: string) => wrap(text, characters);
  return map(flatMap(texts, wrapText), createPlainLine);
};

/** `compact` (phones) leaves out the column rule line; the HUD counts the columns. */
export function panelOf(
  specification: Specification,
  labels: Labels,
  state: SessionState,
  characters: number,
  isCompact = false
): PanelContent {
  const {
    ruleLine,
    buttonCelup,
    inspectFound,
    inspectLine,
    inspectClick,
    buttonTerima,
    cutSet,
    cutLeft,
    imageAll,
    imageSet,
    imagePick,
    imageNone,
    imageClick,
    buttonSerah,
    optionFormat,
  } = labels;
  const step: StepSpecification = specification.steps[state.step];
  const cloth = clothOf(specification, state.step);
  const { columns } = cloth;
  const main = (id: string, text: string) => [{ id, text, tone: "main" as const }];
  const whenPaint = (paintStep: PaintStep) => {
    const hasSingleDot = (column: string) => (state.dots[column] ?? []).length === 1;
    const done = countBy(columns, hasSingleDot).true ?? 0;
    const rule = `${mark(labels, done === columns.length ? "ok" : "open")} ${fill(ruleLine, { done, n: columns.length })}`;
    const createClue = (clue: ClueSpecification) =>
      `${mark(labels, clueStatus(clue, state.dots, columns))} ${clueText(labels, clue)}`;
    const clues = map(paintStep.clues ?? [], createClue);
    return {
      title: paintStep.title,
      lines: [...(isCompact ? [] : plain([rule], characters)), ...clueLines(clues, characters)],
      buttons: main("celup", buttonCelup),
    };
  };
  const whenInspect = ({ title }: InspectStep) => {
    const found = state.found.length ? [fill(inspectFound, { list: setText(state.found) })] : [];
    return {
      title,
      lines: plain([inspectLine, inspectClick, ...found], characters),
      buttons: main("terima", buttonTerima),
    };
  };
  const whenCut = ({ keep, title }: CutStep) => {
    const left = columns.length - keep.length - state.cut.length;
    return {
      title,
      lines: plain([fill(cutSet, { set: setText(keep) }), fill(cutLeft, { n: left })], characters),
      buttons: [],
    };
  };
  const whenImage = ({ title }: ImageStep) => {
    const left = columnsLeft(cloth, state);
    const head =
      left.length === columns.length ? fill(imageAll, { set: setText(left) }) : fill(imageSet, { set: setText(left) });
    const isInMarked = (row: string) => state.marked.includes(row);
    const marked = cloth.rows.filter(isInMarked);
    const pick = marked.length ? fill(imagePick, { set: setText(marked) }) : imageNone;
    return { title, lines: plain([head, imageClick, pick], characters), buttons: main("serah", buttonSerah) };
  };
  const whenAsk = ({ title, question, options }: AskStep) => {
    const createButton = ({ text }: OptionSpecification, index: number) => ({
      id: `opt${index}`,
      text: fill(optionFormat, { key: index + 1, text }),
      tone: "plain" as const,
    });
    return {
      title,
      lines: plain([question], characters),
      buttons: map(options, createButton),
    };
  };
  return match(step)
    .with({ kind: "paint" }, whenPaint)
    .with({ kind: "inspect" }, whenInspect)
    .with({ kind: "cut" }, whenCut)
    .with({ kind: "image" }, whenImage)
    .with({ kind: "ask" }, whenAsk)
    .exhaustive();
}

/** The papan's widest content for planning: every row marked, every column done. */
export function widestPanel(
  specification: Specification,
  labels: Labels,
  state: SessionState,
  characters: number,
  isCurrentlyCompact: boolean
): PanelContent {
  const cloth = clothOf(specification, state.step);
  return panelOf(
    specification,
    labels,
    { ...state, marked: cloth.rows, found: cloth.columns },
    characters,
    isCurrentlyCompact
  );
}
