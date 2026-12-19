import type { GamePalette } from "../engine";
import { boardSpots } from "./boards";
import { makeElder, makeGong } from "./fixtures";
import type { Look } from "./look";
import { makeBasket, makeLontar } from "./lontar";
import { buildScenery } from "./scenery";
import type { Labels } from "./types";

/**
 * The pieces that stay for the whole level (lontar, basket, gong, elder and
 * the hill), each where the composition put it. A level without close
 * rounds gets an empty basket board that stays hidden.
 */
export function buildFurniture(look: Look, palette: GamePalette, labels: Labels) {
  const { lontarSign, basketSign, gongSign } = labels;
  const { plan } = look;
  const lontar = makeLontar(boardSpots(plan, plan.lontar), palette, lontarSign, plan.size);
  const basketBoard = plan.basket ?? plan.lontar;
  const basket = makeBasket(boardSpots(plan, basketBoard), palette, basketSign, plan.size);
  const gong = makeGong(gongSign, palette, look);
  const elder = makeElder(palette, look);
  lontar.group.position.set(0, 0, plan.lontar.z);
  basket.group.position.set(0, 0, basketBoard.z);
  gong.group.position.set(plan.gong.x, 0, plan.gong.z);
  elder.group.position.set(plan.elder.x, 0.02, plan.elder.z);
  const scenery = buildScenery(palette, plan.ground, plan.hasTrees);
  return { scenery, lontar, basket, gong, elder };
}
