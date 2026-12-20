import { lab } from "./lab.styles";
import type { EquinumerosityItem } from "@/data/schema/equinumerosity-lab-match";

export const EQUINUMEROSITY_MATCH_CARD_CHOSEN_LABEL = { className: lab.label({ className: "flex-1" }) } as const;

export const createLeftItem = ({ id, name }: EquinumerosityItem) => ({ id, text: name });
