import type * as THREE from "three";
import type { buildPendapa, makeGong } from "./hall";
import type { Spots } from "./layout";
import { stackLines } from "./signs";
import type { ScribeView } from "./scribe";
import type { FloorStation, makeGrandChest } from "./stations";
import type { TileViews } from "./tiles";
import type { Coding } from "./types";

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
  hall.mat.position.copy(spots.mat);
  hall.placeFloor(spots.floor.center, spots.floor.scale);
  scribes.forEach((scribe, coding) => {
    scribe.group.position.copy(spots.station[coding]);
    scribe.stack(ui, spots.isPortrait);
  });
  placeable.floor.forEach(({ position }, id) => position.copy(spots.station[id]));
  placeable.tray.forEach(({ group }, index) => group.position.copy(spots.tray(index, placeable.tray.length)));
  crate.group.position.copy(spots.mat);
  if (placeable.gong) {
    placeable.gong.group.position.copy(spots.gong);
    placeable.gong.sign.position.y = spots.gongSignY;
  }
  if (placeable.grand) {
    placeable.grand.group.position.copy(spots.grand);
    placeable.grand.sign.position.y = spots.grandSignY;
    stackLines(placeable.grand.sign, ui);
  }
  placeable.slots.forEach(({ position }, index) => position.copy(spots.slots[index]));
  [...placeable.tiles.values()].forEach((tile, index) => {
    const { home } = tile;
    home.copy(spots.tiles[index] ?? spots.tiles[0]);
    tile.group.position.copy(home);
  });
  courier.position.copy(spots.courierHome);
}
