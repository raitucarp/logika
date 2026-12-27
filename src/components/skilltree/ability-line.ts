import { lowerFirst } from "lodash-es";
import skilltreeCopy from "@/data/copy/skilltree.json";

const {
  skills: { nowYouCan },
} = skilltreeCopy;
const PART_ABILITY: Readonly<Record<string, string>> = skilltreeCopy.partAbility;

/** Every ability is written to follow "Sekarang kamu bisa", so the tree reads as what the reader will be able to do. */
export const abilityLine = (ability: string) => `${nowYouCan} ${lowerFirst(ability)}.`;

/** What a whole part of the curriculum lets the reader do, or nothing for a part without one. */
export const partAbilityOf = (partId: string): string | undefined => PART_ABILITY[partId];
