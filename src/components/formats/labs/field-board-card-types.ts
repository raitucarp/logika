import type { FieldLawId, OrderedFieldsLabConfiguration } from "@/data/schema/ordered-fields-lab";
import { useFieldBoard } from "./use-field-board";

export interface RenderLawGroupInput {
  laws: FieldLawId[];
  label: string;
}

export interface RenderMemberChipInput {
  isMarked: boolean;
  text: string;
}

export interface RenderPartnerChipInput {
  second: string | null;
  first: string;
}

export interface LawGroupProps {
  readonly laws: FieldLawId[];
  readonly configuration: OrderedFieldsLabConfiguration;
  readonly board: ReturnType<typeof useFieldBoard>;
  readonly label: string;
}

export interface FieldBoardCardProps {
  readonly configuration: OrderedFieldsLabConfiguration;
}
