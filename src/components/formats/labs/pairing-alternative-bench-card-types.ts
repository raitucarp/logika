import React from "react";
import type { PairingAlternativeBenchConfiguration, PairingAlternativeNames } from "@/data/schema/pairing-alt-lab";
import { usePairingAlternativeBench } from "./use-pairing-alternative-bench";
import type { PairingAlternativePlacement } from "./pairing-alternative-math";

export interface BenchReadoutsProps {
  readonly configuration: PairingAlternativeBenchConfiguration;
  readonly names: PairingAlternativeNames;
  readonly bench: ReturnType<typeof usePairingAlternativeBench>;
  readonly count: number;
  readonly last: PairingAlternativePlacement | null;
  readonly clan: number | null;
}

export interface SeatControlsProps {
  readonly bench: ReturnType<typeof usePairingAlternativeBench>;
  readonly configuration: PairingAlternativeBenchConfiguration;
  readonly countLess: () => void;
  readonly total: number;
  readonly count: number;
  readonly changeCount: ({ target }: React.ChangeEvent<HTMLInputElement, HTMLInputElement>) => void;
  readonly countMore: () => void;
  readonly resetCount: () => void;
}

export interface PairingAlternativeBenchCardProps {
  readonly configuration: PairingAlternativeBenchConfiguration;
  readonly names: PairingAlternativeNames;
}
