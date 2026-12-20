import { map } from "lodash-es";
import { sackY, TEXT, type Mill } from "./layout";
import type { BuildRound, Round } from "./types";
import type { PanelContent } from "./text";

/** Label height above a sack (centre), for a tier. */
export const sackLabelY = (mill: Mill, ui: number, tier: number) =>
  sackY(mill) + 0.56 + ((TEXT.item * ui) / 2 + tier * TEXT.item * ui * 1.12) / 0.8165;

/** Label height of a bakul tag (centre): on the bakul's front, or below the floor line. */
export const basketLabelY = (ui: number, tier: number, isOnBasket: boolean) =>
  isOnBasket
    ? 0.22 - (tier * TEXT.item * ui * 1.12) / 0.8165
    : -0.2 - ((TEXT.item * ui) / 2 + tier * TEXT.item * ui * 1.12) / 0.8165;

/** How far in front of its bakul a tag stands, and how far in front of the bakul row the sealed mills stand. */
export const BASKET_LABEL_DELTA_Z = 0.45;

export const HOUSE_DELTA_Z = 0.3;

export const isBuild = (round: Round): round is BuildRound => round.kind === "build";

export const readRoundLength = ({ sacks }: Round) => sacks.length;

export const isCompare = ({ kind }: Round) => kind === "compare";

export const isNotBuild = ({ kind }: Round) => kind !== "build";

export const listButtonTexts = ({ buttons }: PanelContent) => map(buttons, "text");

export const countPanelLines = ({ lines }: PanelContent) => lines.length;

export const countPanelButtons = ({ buttons }: PanelContent) => buttons.length;
