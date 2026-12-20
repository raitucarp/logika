import React from "react";
import type { SchroederBernsteinPairPreset } from "@/data/schema/schroder-lab";
import {
  type SchroederBernsteinChainKind,
  type SchroederBernsteinLink,
  type SchroederBernsteinSide,
} from "./schroeder-bernstein-chains";
import { type Element } from "./schroeder-bernstein-math";

export type Side = "ternate" | "tidore";

export interface SchroederBernsteinChainsMapProps {
  readonly pair: SchroederBernsteinPairPreset;
  readonly link: SchroederBernsteinLink;
  readonly boats: { ternate: Element[]; tidore: Element[] };
  readonly kinds: { ternate: SchroederBernsteinChainKind[]; tidore: SchroederBernsteinChainKind[] };
  /** Keys ("side:boat") of the boats on the picked chain. */
  readonly lit: string[];
  readonly picked: { side: SchroederBernsteinSide; index: number } | null;
  readonly captions: { ternate: React.ReactNode; tidore: React.ReactNode };
  readonly moreMark: string;
  readonly onPick: (side: SchroederBernsteinSide, index: number) => void;
}
