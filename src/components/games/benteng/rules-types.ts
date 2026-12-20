import type { NumberDomain, TowerSpecification, UnitKind, TowerBase } from "./types";

export interface WhenNumberTowerInput {
  domain: NumberDomain;
}

export interface WhenWordInput {
  alphabet: string;
  maxLength?: number;
}

export interface WhenStreamInput {
  alphabet: string;
}

export type WhenWordAndWordInput = TowerBase & {
  readonly kind: "word";
  readonly alphabet: string;
  readonly maxLength?: number;
};

export type WhenStreamAndStreamInput = TowerBase & { readonly kind: "stream"; readonly alphabet: string };

export interface WhenWithWelcomingInput {
  welcoming: TowerSpecification;
}

export interface OtherwiseFirstRefusalInput {
  first: TowerSpecification;
}

/** Pure rules of Benteng Bilangan: which tower's set contains which wanderer. */
export interface UnitLike {
  readonly kind: UnitKind;
  readonly label: string;
}

export type LeakReason =
  | {
      readonly key: "leakUnguarded" | "leakOverwhelmed" | "leakBusy" | "leakKind" | "leakFinite" | "leakWordInNet";
      readonly glyph: string;
    }
  | { readonly key: "leakZero" | "leakNeg" | "leakFrac" | "leakIrr"; readonly glyph: string }
  | { readonly key: "leakLetter" | "leakStreamLetter"; readonly glyph: string; readonly letter: string }
  | { readonly key: "leakLong"; readonly glyph: string; readonly length: number; readonly max: number };
