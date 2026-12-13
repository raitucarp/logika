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
  hall: ReturnType<typeof buildPendapa>;
  scribes: Map<Coding, ScribeView>;
  floor: Map<FloorStation, THREE.Group>;
  tray: { group: THREE.Group }[];
  crate: { group: THREE.Group };
  gong: ReturnType<typeof makeGong> | null;
  grand: ReturnType<typeof makeGrandChest> | null;
  slots: THREE.Group[];
  tiles: TileViews;
  courier: THREE.Object3D;
}

/** Moves every part to its spot (hit volumes move with their groups) and stacks the plaques for text scale `ui`. */
export function arrange(p: Placeable, spots: Spots, ui: number) {
  p.hall.scenery.visible = !spots.portrait;
  p.hall.mat.position.copy(spots.mat);
  p.hall.placeFloor(spots.floor.center, spots.floor.scale);
  p.scribes.forEach((s, c) => {
    s.group.position.copy(spots.station[c]);
    s.stack(ui, spots.portrait);
  });
  p.floor.forEach((g, id) => g.position.copy(spots.station[id]));
  p.tray.forEach((t, i) => t.group.position.copy(spots.tray(i, p.tray.length)));
  p.crate.group.position.copy(spots.mat);
  if (p.gong) {
    p.gong.group.position.copy(spots.gong);
    p.gong.sign.position.y = spots.gongSignY;
  }
  if (p.grand) {
    p.grand.group.position.copy(spots.grand);
    p.grand.sign.position.y = spots.grandSignY;
    stackLines(p.grand.sign, ui);
  }
  p.slots.forEach((g, i) => g.position.copy(spots.slots[i]));
  [...p.tiles.values()].forEach((v, i) => {
    v.home.copy(spots.tiles[i] ?? spots.tiles[0]);
    v.group.position.copy(v.home);
  });
  p.courier.position.copy(spots.courierHome);
}
