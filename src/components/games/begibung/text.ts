import { constant, join, map } from "lodash-es";
import { match } from "ts-pattern";
import type { ButtonId } from "./panel-plan";
import type { KeyId } from "./panel-plan-rows";
import type { Probe } from "./sets";
import type { ItemKind, Labels, Row, Item } from "./types";

type Digit = "0" | "2" | "3" | "1" | "4" | "5" | "6" | "7" | "8" | "9";

interface Outcome {
  partner: number;
}

interface WhenGandaInput {
  partners: number[];
}

/** Turns game facts into in-world Unicode text and teaching messages. */

/** Fills `{key}` placeholders; unknown keys (and KaTeX groups) are left untouched. */
export const fill = (template: string, variables: Record<string, string | number>) => {
  const fillPlaceholder = (whole: string, key: string) => (key in variables ? String(variables[key]) : whole);
  return template.replace(/\{(\w+)\}/g, fillPlaceholder);
};

/** A whole number with a true minus sign (−3). */
export const number = (integer: number) => (integer < 0 ? `−${-integer}` : String(integer));

/** How an item is named in a message ("kobokan cicak", "Sapri"). */
export const nameOf = ({ itemName }: Labels, kind: ItemKind, text: string) => fill(itemName[kind], { t: text });

/** The name of an item of a finite row by its id. */
export function itemName(labels: Labels, row: Row, id: string) {
  const { items, kind } = row;
  const hasItemId = (item: Item) => item.id === id;
  const item = items.find(hasItemId);
  return nameOf(labels, kind, item?.text ?? id);
}

export const buttonText = ({ buttonCount, buttonFlip, buttonChain, buttonUneven, buttonServe }: Labels, id: ButtonId) =>
  match(id)
    .with("count", constant(buttonCount))
    .with("flip", constant(buttonFlip))
    .with("chain", constant(buttonChain))
    .with("uneven", constant(buttonUneven))
    .with("serve", constant(buttonServe))
    .exhaustive();

const otherwiseDigit = (digit: Digit) => digit;

/** Key caps; "a" and "b" read "Cek tamu" / "Cek piring" while choosing and "Jawab" / "Gagal" while checked. */
export function keyText(
  labels: Labels,
  id: KeyId,
  words: [string, string, ...string[]],
  isChecking: boolean,
  buffer: string
) {
  const { keyMinus, keyBack, keyAnswer, keyProbe, keyFail, displayEmpty } = labels;
  const whenAnswerKey = () => (isChecking ? keyAnswer : fill(keyProbe, { w: words[0] }));
  const whenFailKey = () => (isChecking ? keyFail : fill(keyProbe, { w: words[1] }));
  const whenDisplay = () => (buffer === "" ? displayEmpty : buffer);
  return match(id)
    .with("minus", constant(keyMinus))
    .with("back", constant(keyBack))
    .with("a", whenAnswerKey)
    .with("b", whenFailKey)
    .with("disp", whenDisplay)
    .otherwise(otherwiseDigit);
}

type Side = "top" | "bottom";

/** What a rule does at a position, said for a check or a probe (words: the two rows). */
export function probeText(
  labels: Labels,
  words: [string, string, ...string[]],
  side: Side,
  position: number,
  probe: Probe
) {
  const { probeOk, probeBackOk, probeOut, probeBackNone, probeBackMany, listJoin } = labels;
  const [firstWord, secondWord] = words;
  const whenOk = (outcome: Outcome) =>
    side === "top"
      ? fill(probeOk, { wa: firstWord, wb: secondWord, x: number(position), y: number(outcome.partner) })
      : fill(probeBackOk, { wa: firstWord, wb: secondWord, x: number(outcome.partner), y: number(position) });
  const whenKeluar = (outcome: Outcome) =>
    fill(probeOut, { wa: firstWord, wb: secondWord, x: number(position), y: number(outcome.partner) });
  const whenKosong = () => fill(probeBackNone, { wa: firstWord, wb: secondWord, y: number(position) });
  const whenGanda = ({ partners }: WhenGandaInput) =>
    fill(probeBackMany, {
      wa: firstWord,
      wb: secondWord,
      y: number(position),
      xs: join(map(partners, number), listJoin),
    });
  return match(probe)
    .with({ kind: "ok" }, whenOk)
    .with({ kind: "keluar" }, whenKeluar)
    .with({ kind: "kosong" }, whenKosong)
    .with({ kind: "ganda" }, whenGanda)
    .exhaustive();
}
