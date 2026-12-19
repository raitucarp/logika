import { join, map } from "lodash-es";
import { match } from "ts-pattern";
import type { Labels, Round } from "./types";

/** Wording helpers: placeholders, in-world tags and the order board's content. */

/** Fills `{key}` placeholders; unknown keys (and KaTeX groups) are left untouched. */
export const fill = (template: string, vars: Record<string, string | number>) =>
  template.replace(/\{(\w+)\}/g, (whole, key: string) => (key in vars ? String(vars[key]) : whole));

export const listOf = ({ listJoin, none }: Labels, items: string[]) => (items.length ? join(items, listJoin) : none);

/** The value the sealed mill gives a sack (probe rounds), or both mills' values (compare rounds). */
export const probeValue = (round: Round, sack: string) =>
  match(round)
    .with({ kind: "probe" }, ({ options, truth }) => options[truth]?.values[sack] ?? "")
    .otherwise(() => "");

/** A sack's in-world tag: its name, and after a test what came out of the sealed mill(s). */
export const sackText = (round: Round, labels: Labels, sack: string, isTested: boolean) =>
  !isTested
    ? sack
    : match(round)
        .with({ kind: "probe" }, () => fill(labels.tagProbe, { x: sack, v: probeValue(round, sack) }))
        .with({ kind: "compare" }, ({ a, b }) => fill(labels.tagCompare, { x: sack, a: a[sack] ?? "", b: b[sack] ?? "" }))
        .otherwise(() => sack);

/** Every tag a sack of the round can show (for planning the row spacing). */
export const sackTexts = (round: Round, labels: Labels) => [...round.sacks, ...map(round.sacks, (sack) => sackText(round, labels, sack, round.kind !== "build"))];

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

/** The order board of a round: Acil Galuh's card and the answers the player can give. */
export const panelOf = (round: Round, labels: Labels): PanelContent => ({
  title: round.title,
  lines: round.lines,
  buttons: match(round)
    .with({ kind: "build" }, (): PanelButton[] => [
      { id: "run", text: labels.btnRun, tone: "main" },
      { id: "refuse", text: labels.btnRefuse, tone: "plain" },
    ])
    .with({ kind: "probe" }, ({ options }) => map(options, ({ text }, index): PanelButton => ({ id: `opt${index}`, text, tone: "main" })))
    .with({ kind: "compare" }, (): PanelButton[] => [
      { id: "same", text: labels.btnSame, tone: "main" },
      { id: "diff", text: labels.btnDiff, tone: "main" },
    ])
    .exhaustive(),
});
