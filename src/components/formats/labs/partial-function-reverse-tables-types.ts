import type {
  PartialFunctionMember,
  PartialFunctionNames,
  PartialFunctionReverseConfiguration,
  PartialFunctionSignal,
} from "@/data/schema/partial-lab";
import { type Entry } from "./partial-function-book-math";
import type { ReverseRow } from "./partial-function-reverse-math";

export interface PartialFunctionReverseTablesProps {
  readonly configuration: PartialFunctionReverseConfiguration;
  readonly signals: PartialFunctionSignal[];
  readonly replies: PartialFunctionMember[];
  readonly names: PartialFunctionNames;
  readonly entries: Entry[];
  readonly rows: ReverseRow[];
  readonly onCycle: (x: string) => void;
}

export interface ReplyRowProps {
  readonly row: ReverseRow;
  readonly reverseName: string;
  readonly configuration: PartialFunctionReverseConfiguration;
}

export interface SignalButtonProps {
  readonly entries: Entry[];
  readonly id: string;
  readonly onCycle: (x: string) => void;
  readonly color: string;
  readonly functionName: string;
  readonly replies: PartialFunctionMember[];
  readonly configuration: PartialFunctionReverseConfiguration;
  readonly name: string;
}
