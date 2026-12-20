import type { InverseChecksCopy, InverseMember, InverseStripConfiguration } from "@/data/schema/inverses-lab";
import { type StripDirection } from "./inverse-strip-math";

export interface InverseScribe3DCardProps {
  readonly configuration: InverseStripConfiguration;
  readonly checks: InverseChecksCopy;
  readonly signs: InverseMember[];
  readonly spellings: InverseMember[];
}

export interface ScribeState {
  readonly tableId: string;
  readonly direction: StripDirection;
  readonly run: number;
  readonly picked: number | null;
}
