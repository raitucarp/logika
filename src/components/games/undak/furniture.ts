import type { GamePalette } from "../engine";
import { bandSpots, lontarSpots } from "./boards";
import { makeElder, makeGong } from "./fixtures";
import type { Extents } from "./layout";
import type { Look } from "./look";
import { makeBasket, makeLontar } from "./lontar";
import type { Plan } from "./portrait";
import { buildScenery, type Ground } from "./scenery";
import type { Labels } from "./types";

/**
 * The pieces that stay for the whole level (lontar, basket, gong, elder and
 * the hill), placed for the look: around the punden on wide canvases, or
 * stacked on phones (boards in a band behind and above it, elder and gong in
 * a row in front of the yard).
 */

/** Hill under the whole portrait composition and paving under the yard rows. */
function groundOf(plan: Plan, ext: Extents, panelZ: number): Ground {
  const g = plan.grid;
  const rows = Math.ceil(ext.stones / g.perRow);
  const half = (g.perRow * g.sx) / 2 + 0.3;
  return {
    hill: [plan.box.sx0 - 0.4, plan.box.sx1 + 0.4, panelZ - 0.6, plan.bottomZ + 0.7],
    yard: [-half, half, g.yardZ - 0.55, g.yardZ + (rows - 1) * g.rowZ + 0.55],
  };
}

export function buildFurniture(ext: Extents, look: Look, palette: GamePalette, labels: Labels) {
  const plan = look.plan;
  const panelZ = ext.backZ - 0.5;
  const lontar = makeLontar(plan ? bandSpots(plan, plan.lontar, panelZ) : lontarSpots(ext.slips), palette, labels.lontarSign, look.text);
  const basket = makeBasket(plan?.basket ? bandSpots(plan, plan.basket, panelZ) : null, palette, labels.basketSign, look.text);
  const gong = makeGong(labels.gongSign, palette, look);
  const elder = makeElder(palette, look);
  if (plan) {
    lontar.group.position.set(0, 0, panelZ);
    basket.group.position.set(0, 0, panelZ);
    gong.group.position.set(plan.gongX, 0, plan.bottomZ);
    elder.group.position.set(plan.elderX, 0.02, plan.bottomZ);
  } else {
    lontar.group.position.set(ext.lontarX, 0, 0.7);
    basket.group.position.set(ext.gongX - 0.1, 0, look.grid.yardZ + 0.7);
    gong.group.position.set(ext.gongX, 0, -0.9);
    elder.group.position.set(-ext.length / 2 - 0.85, 0.02, look.grid.yardZ + 0.75);
  }
  const scenery = buildScenery(ext, palette, labels.yardSign, look.grid, plan ? groundOf(plan, ext, panelZ) : undefined);
  return { scenery, lontar, basket, gong, elder };
}
