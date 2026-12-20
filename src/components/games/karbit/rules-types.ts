import type { Rule } from "./types";

export interface WhenDaftarInput {
  items: number[];
}

export interface WhenKelipatanInput {
  divisor: number;
  remainder?: number;
}

export interface WhenMulaiInput {
  lowerBound: number;
}

export interface WhenBitInput {
  bits: string;
}

export interface WhenHimpunanOrPolaInput {
  rule: Rule;
}

export interface WhenNilaiInput {
  values: number[];
}

export interface WhenParsialInput {
  values: (number | null)[];
}

export interface WhenPasanganInput {
  pairs: [number, number][];
}
