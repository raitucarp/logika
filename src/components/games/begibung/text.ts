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
export const nameOf = ({ itemName }: Labels, kind: ItemKind, text: string) => fill(itemName[kind], { t: text });

/** The name of an item of a finite row by its id. */
export function itemName(labels: Labels, row: Row, id: string) {
  const { items, kind } = row;
  const item = items.find((item) => item.id === id);
  return nameOf(labels, kind, item?.text ?? id);
}

export const buttonText = ({ btnCount, btnFlip, btnChain, btnUneven, btnServe }: Labels, id: ButtonId) =>
  match(id)
    .with("count", () => btnCount)
    .with("flip", () => btnFlip)
    .with("chain", () => btnChain)
    .with("uneven", () => btnUneven)
    .with("serve", () => btnServe)
    .exhaustive();

/** Key caps; "a" and "b" read "Cek tamu" / "Cek piring" while choosing and "Jawab" / "Gagal" while checked. */
export function keyText(labels: Labels, id: KeyId, words: [string, string, ...string[]], isChecking: boolean, buffer: string) {
  const { keyMinus, keyBack, keyAnswer, keyProbe, keyFail, dispEmpty } = labels;
  return match(id)
    .with("minus", () => keyMinus)
    .with("back", () => keyBack)
    .with("a", () => (isChecking ? keyAnswer : fill(keyProbe, { w: words[0] })))
    .with("b", () => (isChecking ? keyFail : fill(keyProbe, { w: words[1] })))
    .with("disp", () => (buffer === "" ? dispEmpty : buffer))
    .otherwise((d) => d);
}

/** What a rule does at a position, said for a check or a probe (words: the two rows). */
export function probeText(labels: Labels, words: [string, string, ...string[]], side: "top" | "bottom", n: number, probe: Probe) {
  const { probeOk, probeBackOk, probeOut, probeBackNone, probeBackMany, listJoin } = labels;
  const [wa, wb] = words;
  return match(probe)
    .with({ kind: "ok" }, (q) =>
      side === "top" ? fill(probeOk, { wa, wb, x: num(n), y: num(q.n) }) : fill(probeBackOk, { wa, wb, x: num(q.n), y: num(n) })
    )
    .with({ kind: "keluar" }, (q) => fill(probeOut, { wa, wb, x: num(n), y: num(q.n) }))
    .with({ kind: "kosong" }, () => fill(probeBackNone, { wa, wb, y: num(n) }))
    .with({ kind: "ganda" }, ({ ns }) => fill(probeBackMany, { wa, wb, y: num(n), xs: join(map(ns, num), listJoin) }))
    .exhaustive();
}
