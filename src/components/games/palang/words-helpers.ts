import { map, range } from "lodash-es";
import type { Option } from "./state";
import type { TebakStep, ClueCard, PilihStep } from "./types";

const createCard = (index: number): Option => ({ kind: "card", index });

/** The plaques of a step and what they say, the sign above them and the line a step opens with. */
export const cards = (houseCount: number): Option[] => map(range(2 ** houseCount), createCard);

const describeClueOption = (_: ClueCard, index: number): Option => ({ kind: "clue", index });

export const whenTebakOptions = ({ clues }: TebakStep) => map(clues ?? [], describeClueOption);

export const whenCobaOptions = (): Option[] => [{ kind: "mustahil" }];

export const whenDiri = (): Option[] => [];

const describePilihOption = (_: string, index: number): Option => ({ kind: "pilih", index });

export const whenPilihOptions = (pilihStep: PilihStep) => map(pilihStep.options, describePilihOption);

export const whenPilihSign = ({ sign }: PilihStep) => sign;
