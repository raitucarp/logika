import type { ShopItem } from "./shop-types";

export const SELL_WINDOW = 2.5;

/** Touch slack: a tap this close (in tiles) to a pad counts as a tap on it. */
export const PAD_REACH = 0.75;

export const readGroup = ({ group }: ShopItem) => group;
