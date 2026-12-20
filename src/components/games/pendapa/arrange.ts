import type * as THREE from "three";
import type { buildPendapa, makeGong } from "./hall";
import type { Spots } from "./layout";
import { stackLines } from "./signs";
import type { ScribeView } from "./scribe";
import type { FloorStation, makeGrandChest } from "./stations";
import type { TileViews } from "./tiles";
import type { Coding } from "./types";

interface PlaceTrayTokenInput {
  group: THREE.Group;
}

interface Tile {
  readonly group: THREE.Group;
  readonly home: THREE.Vector3;
}

/** The parts of the diorama whose place depends on the layout. */
export interface Placeable {
  readonly hall: ReturnType<typeof buildPendapa>;
  readonly scribes: Map<Coding, ScribeView>;
  readonly floor: Map<FloorStation, THREE.Group>;
  readonly tray: { readonly group: THREE.Group }[];
  readonly crate: { readonly group: THREE.Group };
  readonly gong: ReturnType<typeof makeGong> | null;
  readonly grand: ReturnType<typeof makeGrandChest> | null;
  readonly slots: THREE.Group[];
  readonly tiles: TileViews;
  readonly courier: THREE.Object3D;
}

/** Moves every part to its spot (hit volumes move with their groups) and stacks the plaques for text scale `ui`. */
export function arrange(placeable: Placeable, spots: Spots, ui: number) {
  const { hall, scribes, crate, courier } = placeable;
  hall.scenery.visible = !spots.isPortrait;
  hall.material.position.copy(spots.rug);
  hall.placeFloor(spots.floor.center, spots.floor.scale);
  const placeScribe = (scribe: ScribeView, coding: Coding) => {
    scribe.group.position.copy(spots.station[coding]);
    scribe.stack(ui, spots.isPortrait);
  };
  scribes.forEach(placeScribe);
  const placeFloorStation = ({ position }: THREE.Group, id: FloorStation) => position.copy(spots.station[id]);
  placeable.floor.forEach(placeFloorStation);
  const placeTrayToken = ({ group }: PlaceTrayTokenInput, index: number) =>
    group.position.copy(spots.tray(index, placeable.tray.length));
  placeable.tray.forEach(placeTrayToken);
  crate.group.position.copy(spots.rug);
  if (placeable.gong) {
    placeable.gong.group.position.copy(spots.gong);
    placeable.gong.sign.position.y = spots.gongSignY;
  }
  if (placeable.grand) {
    placeable.grand.group.position.copy(spots.grand);
    placeable.grand.sign.position.y = spots.grandSignY;
    stackLines(placeable.grand.sign, ui);
  }
  const placeSlot = ({ position }: THREE.Group, index: number) => position.copy(spots.slots[index]);
  placeable.slots.forEach(placeSlot);
  const placeTile = (tile: Tile, index: number) => {
    const { home } = tile;
    home.copy(spots.tiles[index] ?? spots.tiles[0]);
    tile.group.position.copy(home);
  };
  [...placeable.tiles.values()].forEach(placeTile);
  courier.position.copy(spots.courierHome);
}
