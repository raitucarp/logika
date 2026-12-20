import * as THREE from "three";
import { makeBasket, makeBin, makeHouse } from "./pieces";

export type HouseParts = ReturnType<typeof makeHouse>;

export type BinParts = ReturnType<typeof makeBin>;

export interface PairSackWithBinResult {
  sack: THREE.Group;
  tag: THREE.Sprite;
  options: { color: string; background: string; border: string; size: number };
  group: THREE.Group;
  bump: () => void;
  setHot: (isOn: boolean) => void;
  tick: (deltaSeconds: number) => void;
}

export type BasketParts = ReturnType<typeof makeBasket>;

/**
 * Builds the mill of one level (turned so the river runs behind it): the
 * scenery, the order board, and per round the bins on the loft, the bakul
 * row (build cards) or the sealed mill houses (probe and compare cards),
 * and the chutes. Pieces stand where the plan puts them.
 */
type Bin = ReturnType<typeof makeBin>;

type Basket = ReturnType<typeof makeBasket>;

type House = ReturnType<typeof makeHouse>;

export interface SceneHeld {
  layer: THREE.Group;
  bins: Record<string, Bin>;
  baskets: Record<string, Basket>;
  houses: House[];
}
