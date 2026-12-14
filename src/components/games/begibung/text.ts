import { join, map } from "lodash-es";
import { match } from "ts-pattern";
import type { KeyId, ButtonId } from "./panel-plan";
import type { Probe } from "./sets";
import type { ItemKind, Labels, Row } from "./types";

/** Turns game facts into in-world Unicode text and teaching messages. */

/** Fills `{key}` placeholders; unknown keys (and KaTeX groups) are left untouched. */
export const fill = (template: string, vars: Record<string, string | number>) =>
  template.replace(/\{(\w+)\}/g, (whole, key: string) => (key in vars ? String(vars[key]) : whole));

/** A whole number with a true minus sign (−3). */
export const num = (n: number) => (n < 0 ? `−${-n}` : String(n));

/** How an item is named in a message ("kobokan cicak", "Sapri"). */
export const nameOf = (labels: Labels, kind: ItemKind, text: string) => fill(labels.itemName[kind], { t: text });

/** The name of an item of a finite row by its id. */
export function itemName(labels: Labels, row: Row, id: string) {
  const item = row.items.find((i) => i.id === id);
  return nameOf(labels, row.kind, item?.text ?? id);
}

export const buttonText = (labels: Labels, id: ButtonId) =>
  match(id)
    .with("count", () => labels.btnCount)
    .with("flip", () => labels.btnFlip)
    .with("chain", () => labels.btnChain)
    .with("uneven", () => labels.btnUneven)
    .with("serve", () => labels.btnServe)
    .exhaustive();

/** Key caps; "a" and "b" read "Cek tamu" / "Cek piring" while choosing and "Jawab" / "Gagal" while checked. */
export function keyText(labels: Labels, id: KeyId, words: [string, string], checking: boolean, buffer: string) {
  return match(id)
    .with("minus", () => labels.keyMinus)
    .with("back", () => labels.keyBack)
    .with("a", () => (checking ? labels.keyAnswer : fill(labels.keyProbe, { w: words[0] })))
    .with("b", () => (checking ? labels.keyFail : fill(labels.keyProbe, { w: words[1] })))
    .with("disp", () => (buffer === "" ? labels.dispEmpty : buffer))
    .otherwise((d) => d);
}

/** What a rule does at a position, said for a check or a probe (words: the two rows). */
export function probeText(labels: Labels, words: [string, string], side: "top" | "bottom", n: number, p: Probe) {
  const [wa, wb] = words;
  return match(p)
    .with({ kind: "ok" }, (q) =>
      side === "top" ? fill(labels.probeOk, { wa, wb, x: num(n), y: num(q.n) }) : fill(labels.probeBackOk, { wa, wb, x: num(q.n), y: num(n) })
    )
    .with({ kind: "keluar" }, (q) => fill(labels.probeOut, { wa, wb, x: num(n), y: num(q.n) }))
    .with({ kind: "kosong" }, () => fill(labels.probeBackNone, { wa, wb, y: num(n) }))
    .with({ kind: "ganda" }, (q) => fill(labels.probeBackMany, { wa, wb, y: num(n), xs: join(map(q.ns, num), labels.listJoin) }))
    .exhaustive();
}
