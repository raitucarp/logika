import React from "react";
import type { EquivalenceRemainderConfiguration } from "@/data/schema/equivalence-lab";

export interface RemainderVerdict {
  readonly tone: "idle" | "same" | "different";
  readonly lines: string[];
  readonly note: string;
}

export interface DivisorSliderProps {
  readonly divisor: number;
  readonly configuration: EquivalenceRemainderConfiguration;
  readonly changeDivisor: ({ target }: React.ChangeEvent<HTMLInputElement, HTMLInputElement>) => void;
}

export interface EquivalenceRemainderCardProps {
  readonly configuration: EquivalenceRemainderConfiguration;
}
