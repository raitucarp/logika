import * as THREE from "three";
import { map } from "lodash-es";
import type { GamePalette } from "../engine";
import { FLOOR, spoolSpot, type Extents, type Spot } from "./layout";
import { toolGlyph, type OrderInformation } from "./order";
import type { PortraitPlan } from "./plan";
import type { Bounds } from "./scenery";
import { makeSpool, makeStation } from "./stations";
import { fill, toolName } from "./peg-text";
import type { Labels } from "./types";
import type { Tool } from "./order";

/**
 * Where the workshop pieces stand in either arrangement: the wide-screen
 * one (rack left, bench middle, card right, stations in front) or the
 * portrait plan (card above the bench, stations in rows below it).
 */

export interface Spots {
  readonly card: Spot;
  readonly rack: Spot;
  readonly antar: Spot;
  readonly urai: Spot;
  /** Rack size, and its sign (height, depth) relative to the rack. */
  readonly rackSize: { readonly width: number; readonly depth: number };
  readonly rackSign: { readonly y: number; readonly z: number };
  readonly buttonSignY: number;
  /** Sign lines of a tool station and their heights. */
  readonly toolLines: (full: string, short: string, name: string) => string[];
  readonly toolSignY: number[];
  readonly tool: (index: number) => Spot;
  readonly spool: (index: number, spoolCount: number) => Spot;
  readonly spoolTag: { readonly x: number; readonly y: number };
  /** Depth of the bench sign row and the heights of the bench and A signs. */
  readonly signZ: number;
  readonly signY: [number, number];
  readonly scenery: Bounds;
}

/** The wide arrangement's text scale and the spacing of the tool stations (wide enough for their signs). */
export interface Wide {
  readonly textScale: number;
  readonly toolDeltaX: number;
  /** Left-most tool station (kept clear of the Urai sign). */
  readonly toolX0: number;
}

export function spotsFor(extension: Extents, plan: PortraitPlan | null, wide: Wide): Spots {
  const { toolX0, toolDeltaX } = wide;
  const { depth, cardX, cardZ, rackX, toolZ, cardWidth, width } = extension;
  if (!plan) {
    const back = -depth / 2 - 0.15;
    return {
      card: { x: cardX, z: cardZ },
      rack: { x: rackX, z: 0 },
      // Antar stands a little back, clear of the overlay buttons in the bottom-right corner.
      antar: { x: cardX, z: toolZ - 0.85 },
      urai: { x: rackX, z: toolZ },
      rackSize: { width: 0.95, depth: 3.0 },
      rackSign: { y: 1.45, z: -1.3 },
      buttonSignY: 0.86,
      toolLines: (full) => [full],
      toolSignY: [1.12],
      tool: (index) => ({ x: toolX0 + index * toolDeltaX, z: toolZ }),
      spool: (index, spoolCount) => spoolSpot(extension, index, spoolCount),
      spoolTag: { x: 0.5, y: 0.45 },
      signZ: back,
      signY: [1.6 + 0.42 * wide.textScale, 1.6],
      scenery: {
        x0: rackX - 1.1,
        x1: cardX + cardWidth / 2 + 1.0,
        z0: -depth / 2 - 1.3,
        z1: toolZ + 1.0,
        uliX: -width / 2 + 0.1,
      },
    };
  }
  const rack = plan.spotOf("rack");
  return {
    card: { x: plan.card.x, z: plan.card.z },
    rack,
    antar: plan.antar,
    urai: plan.urai,
    rackSize: { width: plan.rackWidth, depth: 0.7 },
    rackSign: { y: plan.rackSignY, z: 0 },
    buttonSignY: plan.buttonSignY,
    toolLines: (_, short, name) => [short, name],
    toolSignY: plan.toolSignY,
    tool: (index) => plan.spotOf("tool", index),
    spool: (index, spoolCount) => ({ x: rack.x + (index - (spoolCount - 1) / 2) * plan.spoolDeltaX, z: rack.z }),
    spoolTag: { x: 0, y: 0.92 },
    signZ: plan.sign.z,
    signY: [1, 1],
    scenery: { ...plan.bounds, uliX: plan.bounds.x1 - 0.6 },
  };
}

/** The tool stations and rack spools of one order, standing at their spots. */
export function orderPieces(information: OrderInformation, at: Spots, labels: Labels, palette: GamePalette) {
  const { gold, nila, sage, clay, soga, ink } = palette;
  const { toolSign, toolSignShort } = labels;
  const { toolLines, toolSignY, spoolTag } = at;
  const group = new THREE.Group();
  const inks = [gold, nila, sage, clay, soga];
  const createStation = (tool: Tool, index: number) => {
    const variables = { key: index + 1, glyph: toolGlyph(tool), name: toolName(labels, tool.kind) };
    const lines = toolLines(fill(toolSign, variables), fill(toolSignShort, variables), variables.name);
    const piece = makeStation(lines, toolSignY, inks[index % inks.length], palette, { tool: index });
    const spot = at.tool(index);
    piece.group.position.set(spot.x, FLOOR, spot.z);
    group.add(piece.group);
    return piece;
  };
  const stations = map(information.tools, createStation);
  const createSpool = (id: string, index: number) => {
    const spool = information.spools[id];
    const piece = makeSpool(id, spool ? palette[spool.ink] : ink, palette, spoolTag);
    const spot = at.spool(index, information.rack.length);
    piece.group.position.set(spot.x, FLOOR + 0.14, spot.z);
    group.add(piece.group);
    return [id, piece] as const;
  };
  const spools = map(information.rack, createSpool);
  return { group, stations, spools: new Map(spools) };
}
