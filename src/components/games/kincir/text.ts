import { constant, join, map } from "lodash-es";
import { match } from "ts-pattern";
import type { Labels, Round, ProbeRound, CompareRound } from "./types";

interface CreateOptionButtonInput {
  text: string;
}

/** Wording helpers: placeholders, in-world tags and the order board's content. */

/** Fills `{key}` placeholders; unknown keys (and KaTeX groups) are left untouched. */
export const fill = (template: string, variables: Record<string, string | number>) => {
  const fillPlaceholder = (whole: string, key: string) => (key in variables ? String(variables[key]) : whole);
  return template.replace(/\{(\w+)\}/g, fillPlaceholder);
};

export const listOf = ({ listJoin, none }: Labels, items: string[]) => (items.length ? join(items, listJoin) : none);

/** The value the sealed mill gives a sack (probe rounds), or both mills' values (compare rounds). */
export const probeValue = (round: Round, sack: string) => {
  const whenProbeValue = ({ options, truth }: ProbeRound) => options[truth]?.values[sack] ?? "";
  return match(round).with({ kind: "probe" }, whenProbeValue).otherwise(constant(""));
};

/** A sack's in-world tag: its name, and after a test what came out of the sealed mill(s). */
export const sackText = (round: Round, labels: Labels, sack: string, isTested: boolean) => {
  const whenProbeTag = () => fill(labels.tagProbe, { x: sack, v: probeValue(round, sack) });
  const whenCompareTag = ({ firstMill, secondMill }: CompareRound) =>
    fill(labels.tagCompare, { x: sack, a: firstMill[sack] ?? "", b: secondMill[sack] ?? "" });
  return !isTested
    ? sack
    : match(round)
        .with({ kind: "probe" }, whenProbeTag)
        .with({ kind: "compare" }, whenCompareTag)
        .otherwise(constant(sack));
};

/** Every tag a sack of the round can show (for planning the row spacing). */
export const sackTexts = (round: Round, labels: Labels) => {
  const writeSackText = (sack: string) => sackText(round, labels, sack, round.kind !== "build");
  return [...round.sacks, ...map(round.sacks, writeSackText)];
};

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
}

const createOptionButton = ({ text }: CreateOptionButtonInput, index: number): PanelButton => ({
  id: `opt${index}`,
  text,
  tone: "main",
});
const whenProbePanel = ({ options }: ProbeRound) => map(options, createOptionButton);

/** The order board of a round: Acil Galuh's card and the answers the player can give. */
export const panelOf = (round: Round, labels: Labels): PanelContent => {
  const whenBuild = (): PanelButton[] => [
    { id: "run", text: labels.btnRun, tone: "main" },
    { id: "refuse", text: labels.btnRefuse, tone: "plain" },
  ];
  const whenComparePanel = (): PanelButton[] => [
    { id: "same", text: labels.btnSame, tone: "main" },
    { id: "diff", text: labels.btnDiff, tone: "main" },
  ];
  return {
    title: round.title,
    lines: round.lines,
    buttons: match(round)
      .with({ kind: "build" }, whenBuild)
      .with({ kind: "probe" }, whenProbePanel)
      .with({ kind: "compare" }, whenComparePanel)
      .exhaustive(),
  };
};
