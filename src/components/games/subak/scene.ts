import * as THREE from "three";
import { filter, findIndex, forEach, map } from "lodash-es";
import { makeMarker, makeTextSprite, pickable } from "../engine";
import type { GamePalette } from "../engine";
import { boardSize, cellAt, cropTiles, type Tile } from "./rules";
import { cropTag, fill } from "./notation";
import { createCropFactory } from "./crops";
import { badgeNumber, createLegend, makeBadge } from "./legend";
import { makeFlowButton, makePedestal, makeShrine, type Shrine } from "./shrine";
import { BANK_TOP, buildTerrain } from "./terrain";
import { styleAt } from "./water";
import type { Labels, Spec } from "./types";

/** Builds the whole diorama of one level and returns the handles the session animates. */

export interface CropView {
  at: Tile;
  group: THREE.Group;
  /** Full condition tag (wide screens). */
  label: THREE.Sprite;
  /** Numbered badge keyed to the legend (portrait screens). */
  badge: THREE.Sprite;
}

export const TRAY_X = -1.75;
export const LABEL_SMALL = 0.22;
export const LABEL_BIG = 0.36;
export const tileKey = ([x, z]: Tile) => `${x},${z}`;

export function buildScene(root: THREE.Group, spec: Spec, labels: Labels, palette: GamePalette) {
  const { cols, rows } = boardSize(spec);
  const terrain = buildTerrain(spec, palette);
  root.add(terrain.group);
  const makeCrop = createCropFactory(palette);

  const crops = new Map(
    map(cropTiles(spec), (at) => {
      const key = cellAt(spec, at);
      const crop = spec.crops[key];
      const group = pickable(makeCrop(crop.kind), { tile: at });
      group.position.set(at[0], terrain.topY(at), at[1]);
      const label = makeTextSprite(cropTag(crop, spec, labels), {
        color: palette.ink,
        background: palette.paper,
        border: crop.dry ? palette.soga : palette.sage,
        size: LABEL_SMALL,
      });
      const badge = makeBadge(badgeNumber(spec, key), crop, palette);
      badge.visible = false;
      forEach([label, badge], (s) => {
        s.position.set(at[0], terrain.topY(at) + 0.9, at[1]);
        s.userData.base = s.scale.clone();
      });
      root.add(group, label, badge);
      return [tileKey(at), { at, group, label, badge } satisfies CropView] as const;
    })
  );

  const waiting = filter(spec.sources, (s) => !s.at);
  const traySlot = (id: string) => {
    const i = findIndex(waiting, (s) => s.id === id);
    return new THREE.Vector3(TRAY_X, BANK_TOP + 0.29, i);
  };
  const pedestals = map(waiting, (s) => {
    const pedestal = makePedestal(palette);
    pedestal.position.copy(traySlot(s.id)).setY(BANK_TOP + 0.08);
    root.add(pedestal);
    return pedestal;
  });

  const shrines = new Map(
    map(spec.sources, (s, i): [string, Shrine] => {
      const shrine = makeShrine(s, styleAt(i), palette);
      root.add(shrine.group);
      return [s.id, shrine];
    })
  );

  const button = makeFlowButton(labels.flowButton, palette);
  button.group.position.set(TRAY_X, BANK_TOP + 0.12, rows - 1 + 0.2);
  root.add(button.group);

  const signs = map(spec.disjoint ?? [], (pair, i) => {
    const names = map(pair, (id) => spec.sources.find((s) => s.id === id)?.name ?? id);
    const sign = makeTextSprite(fill(labels.disjointSign, { a: names[0], b: names[1] }), {
      color: palette.paper,
      background: palette.soga,
      border: palette.ink,
      size: 0.4,
    });
    sign.position.set(cols - 1 - i * 2, terrain.topY([0, 0]) + 1.5, -0.8);
    root.add(sign);
    return sign;
  });
  const legend = createLegend(spec, labels, palette);
  root.add(legend.group);

  const hover = makeMarker(palette.ink, 0.47);
  hover.visible = false;
  root.add(hover);

  return { terrain, crops, waiting, pedestals, shrines, traySlot, button, signs, legend, hover };
}

export type SceneHandles = ReturnType<typeof buildScene>;
