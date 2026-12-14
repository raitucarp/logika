import { join, map } from "lodash-es";
import { match } from "ts-pattern";
import type { Labels, Round } from "./types";

/** Wording helpers: placeholders, in-world tags and the order board's content. */

/** Fills `{key}` placeholders; unknown keys (and KaTeX groups) are left untouched. */
export const fill = (template: string, vars: Record<string, string | number>) =>
  template.replace(/\{(\w+)\}/g, (whole, key: string) => (key in vars ? String(vars[key]) : whole));

export const listOf = (labels: Labels, items: string[]) => (items.length ? join(items, labels.listJoin) : labels.none);

/** The value the sealed mill gives a sack (probe rounds), or both mills' values (compare rounds). */
export const probeValue = (r: Round, sack: string) =>
  match(r)
    .with({ kind: "probe" }, (p) => p.options[p.truth]?.values[sack] ?? "")
    .otherwise(() => "");

/** A sack's in-world tag: its name, and after a test what came out of the sealed mill(s). */
export const sackText = (r: Round, labels: Labels, sack: string, tested: boolean) =>
  !tested
    ? sack
    : match(r)
        .with({ kind: "probe" }, () => fill(labels.tagProbe, { x: sack, v: probeValue(r, sack) }))
        .with({ kind: "compare" }, (c) => fill(labels.tagCompare, { x: sack, a: c.a[sack] ?? "", b: c.b[sack] ?? "" }))
        .otherwise(() => sack);

/** Every tag a sack of the round can show (for planning the row spacing). */
export const sackTexts = (r: Round, labels: Labels) => [...r.sacks, ...map(r.sacks, (s) => sackText(r, labels, s, r.kind !== "build"))];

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
}

/** The order board of a round: Acil Galuh's card and the answers the player can give. */
export const panelOf = (r: Round, labels: Labels): PanelContent => ({
  title: r.title,
  lines: r.lines,
  buttons: match(r)
    .with({ kind: "build" }, (): PanelButton[] => [
      { id: "run", text: labels.btnRun, tone: "main" },
      { id: "refuse", text: labels.btnRefuse, tone: "plain" },
    ])
    .with({ kind: "probe" }, (p) => map(p.options, (o, i): PanelButton => ({ id: `opt${i}`, text: o.text, tone: "main" })))
    .with({ kind: "compare" }, (): PanelButton[] => [
      { id: "same", text: labels.btnSame, tone: "main" },
      { id: "diff", text: labels.btnDiff, tone: "main" },
    ])
    .exhaustive(),
});
