import { match } from "ts-pattern";
import type { NumberClass } from "./types";

export interface NumberInformation {
  readonly numberClass: NumberClass;
  /** Simplified value when the written form hides it (√9 → "3", 4/2 → "2"), else null. */
  readonly value: string | null;
}

const MINUS = /^[-−]/;

const formatInteger = (integer: number) => (integer < 0 ? `−${-integer}` : String(integer));

const whenZero = () => "zero" as const;

const whenOne = () => "pos" as const;

const otherwiseNegative = () => "neg" as const;

const integerClass = (integer: number): NumberClass =>
  match(Math.sign(integer)).with(0, whenZero).with(1, whenOne).otherwise(otherwiseNegative);

const asInteger = (integer: number, isHidden: boolean): NumberInformation => ({
  numberClass: integerClass(integer),
  value: isHidden ? formatInteger(integer) : null,
});

const fromRatio = (ratio: number, isHidden: boolean): NumberInformation =>
  Number.isInteger(ratio) ? asInteger(ratio, isHidden) : { numberClass: "frac", value: null };

const hasPiSymbol = (writtenNumber: string) => writtenNumber.includes("π");

const whenPiSymbol = () => ({ numberClass: "irr" as const, value: null });

const isSquareRoot = (writtenNumber: string) => writtenNumber.startsWith("√");

const isFraction = (writtenNumber: string) => writtenNumber.includes("/");

/** Classify a written number: "7", "−3", "1/2", "0,75", "√2", "√9", "π". */
export function parseNumber(raw: string): NumberInformation {
  const sign = MINUS.test(raw) ? -1 : 1;
  const body = raw.replace(MINUS, "");
  const whenSquareRoot = (writtenNumber: string) => {
    const root = Math.sqrt(Number(writtenNumber.slice(1)));
    return Number.isInteger(root) ? asInteger(sign * root, true) : { numberClass: "irr" as const, value: null };
  };
  const whenFraction = (writtenNumber: string) => {
    const [top, bottom] = writtenNumber.split("/").map(Number);
    return fromRatio((sign * top) / bottom, true);
  };
  const otherwiseDecimal = (writtenNumber: string) =>
    fromRatio(sign * Number(writtenNumber.replace(",", ".")), writtenNumber.includes(","));
  return match(body)
    .when(hasPiSymbol, whenPiSymbol)
    .when(isSquareRoot, whenSquareRoot)
    .when(isFraction, whenFraction)
    .otherwise(otherwiseDecimal);
}
