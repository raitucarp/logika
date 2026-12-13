import * as THREE from "three";
import { map } from "lodash-es";
import type { GamePalette } from "../engine";
import { FLOOR, spoolSpot, type Extents, type Spot } from "./layout";
import { toolGlyph, type OrderInfo } from "./order";
import type { PortraitPlan } from "./plan";
import type { Bounds } from "./scenery";
import { makeSpool, makeStation } from "./stations";
import { fill, toolName } from "./text";
import type { Labels } from "./types";

/**
 * Where the workshop pieces stand in either arrangement: the wide-screen
 * one (rack left, bench middle, card right, stations in front) or the
 * portrait plan (card above the bench, stations in rows below it).
 */

export interface Spots {
  card: Spot;
  rack: Spot;
  antar: Spot;
  urai: Spot;
  /** Rack size, and its sign (height, depth) relative to the rack. */
  rackSize: { w: number; d: number };
  rackSign: { y: number; z: number };
  buttonSignY: number;
  /** Sign lines of a tool station and their heights. */
  toolLines: (full: string, short: string, name: string) => string[];
  toolSignY: number[];
  tool: (i: number) => Spot;
  spool: (i: number, n: number) => Spot;
  spoolTag: { x: number; y: number };
  /** Depth of the bench sign row and the heights of the bench and A signs. */
  signZ: number;
  signY: [number, number];
  scenery: Bounds;
}

/** The wide arrangement's text scale and the spacing of the tool stations (wide enough for their signs). */
export interface Wide {
  k: number;
  toolDx: number;
  /** Left-most tool station (kept clear of the Urai sign). */
  toolX0: number;
}

export function spotsFor(ext: Extents, plan: PortraitPlan | null, wide: Wide): Spots {
  if (!plan) {
    const back = -ext.d / 2 - 0.15;
    return {
      card: { x: ext.cardX, z: ext.cardZ },
      rack: { x: ext.rackX, z: 0 },
      // Antar stands a little back, clear of the overlay buttons in the bottom-right corner.
      antar: { x: ext.cardX, z: ext.toolZ - 0.85 },
      urai: { x: ext.rackX, z: ext.toolZ },
      rackSize: { w: 0.95, d: 3.0 },
      rackSign: { y: 1.45, z: -1.3 },
      buttonSignY: 0.86,
      toolLines: (full) => [full],
      toolSignY: [1.12],
      tool: (i) => ({ x: wide.toolX0 + i * wide.toolDx, z: ext.toolZ }),
      spool: (i, n) => spoolSpot(ext, i, n),
      spoolTag: { x: 0.5, y: 0.45 },
      signZ: back,
      signY: [1.6 + 0.42 * wide.k, 1.6],
      scenery: { x0: ext.rackX - 1.1, x1: ext.cardX + ext.cardW / 2 + 1.0, z0: -ext.d / 2 - 1.3, z1: ext.toolZ + 1.0, uliX: -ext.w / 2 + 0.1 },
    };
  }
  const rack = plan.spotOf("rack");
  return {
    card: { x: plan.card.x, z: plan.card.z },
    rack,
    antar: plan.antar,
    urai: plan.urai,
    rackSize: { w: plan.rackW, d: 0.7 },
    rackSign: { y: plan.rackSignY, z: 0 },
    buttonSignY: plan.buttonSignY,
    toolLines: (_, short, name) => [short, name],
    toolSignY: plan.toolSignY,
    tool: (i) => plan.spotOf("tool", i),
    spool: (i, n) => ({ x: rack.x + (i - (n - 1) / 2) * plan.spoolDx, z: rack.z }),
    spoolTag: { x: 0, y: 0.92 },
    signZ: plan.sign.z,
    signY: [1, 1],
    scenery: { ...plan.bounds, uliX: plan.bounds.x1 - 0.6 },
  };
}

/** The tool stations and rack spools of one order, standing at their spots. */
export function orderPieces(info: OrderInfo, at: Spots, labels: Labels, palette: GamePalette) {
  const group = new THREE.Group();
  const inks = [palette.gold, palette.nila, palette.sage, palette.clay, palette.soga];
  const stations = map(info.tools, (t, i) => {
    const vars = { key: i + 1, glyph: toolGlyph(t), name: toolName(labels, t.kind) };
    const lines = at.toolLines(fill(labels.toolSign, vars), fill(labels.toolSignShort, vars), vars.name);
    const piece = makeStation(lines, at.toolSignY, inks[i % inks.length], palette, { tool: i });
    const spot = at.tool(i);
    piece.group.position.set(spot.x, FLOOR, spot.z);
    group.add(piece.group);
    return piece;
  });
  const spools = map(info.rack, (id, i) => {
    const s = info.spools[id];
    const piece = makeSpool(id, s ? palette[s.ink] : palette.ink, palette, at.spoolTag);
    const spot = at.spool(i, info.rack.length);
    piece.group.position.set(spot.x, FLOOR + 0.14, spot.z);
    group.add(piece.group);
    return [id, piece] as const;
  });
  return { group, stations, spools: new Map(spools) };
}
