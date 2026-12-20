import type { PairingNames, PairingRange, PairingTesterConfiguration } from "@/data/schema/pairing-lab";

export interface SizeSliderProps {
  readonly label: string;
  readonly range: PairingRange;
  readonly value: number;
  readonly onChange: (nextSize: number) => void;
}

export interface PairingTesterCardProps {
  readonly configuration: PairingTesterConfiguration;
  readonly names: PairingNames;
}

export type SetFunction = (nextSize: number) => void;
