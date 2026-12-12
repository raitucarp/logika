import * as THREE from "three";
import { flatMap, range } from "lodash-es";
import type { IsoStage } from "../engine";
import { buildAxes } from "./axes";
import { buildBay } from "./bay";
import { buildBoat } from "./boat";
import { createCursor } from "./cursor";
import { screenBox } from "./frame";
import { makeLayout } from "./layout";
import { createMarks } from "./marks";
import { buildRopes } from "./ropes";
import { buildShore } from "./shore";
import type { Labels, Spec } from "./types";

/** Builds the whole diorama of one level and returns the handles the session drives. */
export function buildScene(stage: IsoStage, spec: Spec, labels: Labels) {
  const { palette, root } = stage;
  const layout = makeLayout(spec);
  const { rows, cols, layers, layerY } = layout;
  const axes = buildAxes(spec, layout, labels, palette);
  const ropes = buildRopes(spec, layout, labels, palette);
  const shore = buildShore(spec, layout, labels, palette, axes.postsName);
  const bay = buildBay(layout, palette, shore.anchor);
  const boat = buildBoat(palette, layout.boatHome.clone().add(new THREE.Vector3(0, 0, -1.0)));
  root.add(bay.group, axes.group, ropes.group, shore.group, boat.group);
  const marks = createMarks(root, layout, palette, labels);
  const cursor = createCursor(root, spec, layout, palette);

  const corners = flatMap(range(layers), (k) => [
    new THREE.Vector3(-0.6, layerY(k), -0.6),
    new THREE.Vector3(cols - 0.4, layerY(k), -0.6),
    new THREE.Vector3(-0.6, layerY(k), rows - 0.4),
    new THREE.Vector3(cols - 0.4, layerY(k), rows - 0.4),
  ]);
  const scenery = [
    ...bay.treeTops,
    layout.boatHome.clone().setY(0.8),
    layout.boatHome.clone().add(new THREE.Vector3(0.6, 0, 0.6)),
    new THREE.Vector3(cols + 2.3, 0.1, 0.6),
    new THREE.Vector3(cols + 2.3, 0.1, -1.7),
    new THREE.Vector3(-2.2, layout.deckY, layout.bridgeZ),
    shore.anchor.clone().add(new THREE.Vector3(1.2, 0, 1.2)),
  ];
  const box = screenBox([...corners, ...scenery], [...axes.sprites, ...ropes.sprites, ...shore.sprites]);
  boat.sailTo(layout.boatHome);

  return { layout, axes, ropes, shore, boat, marks, cursor, box };
}

export type Scene = ReturnType<typeof buildScene>;
