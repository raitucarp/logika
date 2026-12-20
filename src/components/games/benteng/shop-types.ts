import * as THREE from "three";
import { type ScreenBox } from "./frame-boxes";
import { type Look } from "./look";
import type { TowerSpecification } from "./types";

export interface ResetCardLayoutInput {
  item: { group: THREE.Group; tag: THREE.Sprite; specification: TowerSpecification };
  touch: THREE.Sprite;
  deck: THREE.Mesh<THREE.ExtrudeGeometry, THREE.MeshStandardMaterial>;
}

export interface CopyPositionInput {
  item: { group: THREE.Group; tag: THREE.Sprite; specification: TowerSpecification };
  home: THREE.Vector3;
}

export interface CreateSizeInput {
  item: { group: THREE.Group; tag: THREE.Sprite; specification: TowerSpecification };
}

export interface PlaceCardOnDeckInput {
  item: { group: THREE.Group; tag: THREE.Sprite; specification: TowerSpecification };
  deck: THREE.Mesh<THREE.ExtrudeGeometry, THREE.MeshStandardMaterial>;
}

export interface SetMaterialOpacityInput {
  item: { group: THREE.Group; tag: THREE.Sprite; specification: TowerSpecification };
  touch: THREE.Sprite;
}

export interface ShopItem {
  readonly group: THREE.Group;
  readonly tag: THREE.Sprite;
  readonly specification: TowerSpecification;
}

export interface Shop {
  readonly items: ShopItem[];
  readonly select: (index: number | null) => void;
  readonly refresh: (coins: number) => void;
  /** Lays the shop out for a look (in portrait the cards go under `above`) and returns its screen box. */
  readonly layout: (look: Look, above: ScreenBox) => ScreenBox;
}
