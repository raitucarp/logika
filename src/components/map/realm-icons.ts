import type { IconType } from "react-icons";
import {
  GiBookPile,
  GiCastle,
  GiChurch,
  GiGalaxy,
  GiHourglass,
  GiLanternFlame,
  GiLighthouse,
  GiMaze,
  GiObservatory,
  GiPagoda,
  GiPalmTree,
  GiPrism,
  GiRailway,
  GiRopeBridge,
  GiScrollQuill,
  GiSplitArrows,
  GiStoneWall,
  GiVillage,
  GiWaterMill,
} from "react-icons/gi";

/** The landmark of each realm, by the `icon` key in world.json. */
export const REALM_ICONS: Record<string, IconType> = {
  lighthouse: GiLighthouse,
  pagoda: GiPagoda,
  castle: GiCastle,
  lantern: GiLanternFlame,
  prism: GiPrism,
  village: GiVillage,
  observatory: GiObservatory,
  ropeBridge: GiRopeBridge,
  waterMill: GiWaterMill,
  railway: GiRailway,
  maze: GiMaze,
  palm: GiPalmTree,
  galaxy: GiGalaxy,
  hourglass: GiHourglass,
  stoneWall: GiStoneWall,
  split: GiSplitArrows,
  church: GiChurch,
  scroll: GiScrollQuill,
  books: GiBookPile,
};

export const realmIcon = (key: string): IconType => REALM_ICONS[key] ?? GiLighthouse;
