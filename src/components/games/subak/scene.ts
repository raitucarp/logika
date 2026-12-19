import * as THREE from "three";
import { filter, findIndex, map } from "lodash-es";
import { makeMarker, makeTextSprite, pickable } from "../engine";
import type { GamePalette } from "../engine";
import { boardSize, cellAt, cropTiles, type Tile } from "./rules";
import { fill } from "./notation";
import { createCropFactory } from "./crops";
import { badgeNumber, createLegend, makeBadge } from "./legend";
import { makeFlowButton, makePedestal, makeShrine, type Shrine } from "./shrine";
import { BANK_TOP, buildTerrain } from "./terrain";
import { styleAt } from "./water";
import type { Labels, Spec } from "./types";

/** Builds the whole diorama of one level and returns the handles the session animates. */

export interface CropView {
  readonly at: Tile;
  readonly group: THREE.Group;
  /** Numbered badge keyed to the legend. */
  readonly badge: THREE.Sprite;
}

export const TRAY_X = -1.75;
export const tileKey = ([x, z]: Tile) => `${x},${z}`;

export function buildScene(root: THREE.Group, spec: Spec, labels: Labels, palette: GamePalette) {
  const { paper, soga, ink } = palette;
  const { flowButton, disjointSign } = labels;
  const { sources, disjoint } = spec;
  const { rows } = boardSize(spec);
  const terrain = buildTerrain(spec, palette);
  root.add(terrain.group);
  const makeCrop = createCropFactory(palette);

  const crops = new Map(
    map(cropTiles(spec), (at) => {
      const key = cellAt(spec, at);
      const crop = spec.crops[key];
      const group = pickable(makeCrop(crop.kind), { tile: at });
      group.position.set(at[0], terrain.topY(at), at[1]);
      const badge = makeBadge(badgeNumber(spec, key), crop, palette);
      badge.position.set(at[0], terrain.topY(at) + 0.9, at[1]);
      badge.userData.base = badge.scale.clone();
      root.add(group, badge);
      return [tileKey(at), { at, group, badge } satisfies CropView] as const;
    })
  );

  const waiting = filter(sources, ({ at }) => !at);
  const traySlot = (id: string) => {
    const index = findIndex(waiting, (source) => source.id === id);
    return new THREE.Vector3(TRAY_X, BANK_TOP + 0.29, index);
  };
  const pedestals = map(waiting, ({ id }) => {
    const pedestal = makePedestal(palette);
    pedestal.position.copy(traySlot(id)).setY(BANK_TOP + 0.08);
    root.add(pedestal);
    return pedestal;
  });

  const shrines = new Map(
    map(sources, (source, index): [string, Shrine] => {
      const shrine = makeShrine(source, styleAt(index), palette);
      root.add(shrine.group);
      return [source.id, shrine];
    })
  );

  const button = makeFlowButton(flowButton, palette);
  button.group.position.set(TRAY_X, BANK_TOP + 0.12, rows - 1 + 0.2);
  root.add(button.group);

  // Disjointness signs live in the panel, drawn over whatever scenery lies behind it.
  const signs = map(disjoint ?? [], (pair) => {
    const names = map(pair, (id) => sources.find((source) => source.id === id)?.name ?? id);
    const sign = makeTextSprite(fill(disjointSign, { a: names[0], b: names[1] }), {
      color: paper,
      background: soga,
      border: ink,
      size: 0.4,
    });
    sign.material.depthTest = false;
    sign.renderOrder = 6;
    root.add(sign);
    return sign;
  });
  const legend = createLegend(spec, labels, palette);
  root.add(legend.group);

  const hover = makeMarker(ink, 0.47);
  hover.visible = false;
  root.add(hover);

  return { terrain, crops, waiting, pedestals, shrines, traySlot, button, signs, legend, hover };
}

export type SceneHandles = ReturnType<typeof buildScene>;
