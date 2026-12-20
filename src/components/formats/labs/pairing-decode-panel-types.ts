import type { PairingBenchConfiguration, PairingNames } from "@/data/schema/pairing-lab";

export interface PairingDecodePanelProps {
  readonly configuration: PairingBenchConfiguration;
  readonly names: PairingNames;
  readonly code: number;
  readonly onCode: (code: number) => void;
}

export interface DecodeStepsProps {
  readonly configuration: PairingBenchConfiguration;
  readonly code: number;
  readonly names: PairingNames;
  readonly row: number;
  readonly column: number;
  readonly triangleNumber: number;
  readonly aisle: number;
  readonly next: number;
}

export interface CodePickerProps {
  readonly onCode: (code: number) => void;
  readonly code: number;
  readonly configuration: PairingBenchConfiguration;
}
