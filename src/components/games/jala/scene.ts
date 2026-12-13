import * as THREE from "three";
import { flatMap, forEach, minBy, range, take } from "lodash-es";
import type { IsoStage } from "../engine";
import { buildAxes } from "./axes";
import { buildBay } from "./bay";
import { buildBoat } from "./boat";
import { createCursor } from "./cursor";
import { fitText, TALL_DEEP_FIT, TALL_FIT, WIDE_FIT, type TextFit } from "./fit";
import { frameView, screenBox, TALL } from "./frame";
import { makeLayout } from "./layout";
import { createMarks } from "./marks";
import { boardPlans } from "./plan";
import { buildRopes } from "./ropes";
import { buildShore } from "./shore";
import type { Labels, Spec } from "./types";

/**
 * Builds the whole diorama of one level and returns the handles the session
 * drives. `arrange(aspect)` lays the signs out for the canvas shape and
 * returns the screen box the camera must frame.
 */
export function buildScene(stage: IsoStage, spec: Spec, labels: Labels) {
  const { palette, root } = stage;
  const fit: TextFit = { ...WIDE_FIT };
  const layout = makeLayout(spec);
  const { rows, cols, layers, layerY } = layout;
  const axes = buildAxes(spec, layout, labels, palette, fit);
  const ropes = buildRopes(spec, layout, labels, palette);
  const shore = buildShore(spec, layout, labels, palette, axes.postsName);
  const bay = buildBay(layout, palette, shore.anchor);
  const boat = buildBoat(palette, layout.boatHome.clone().add(new THREE.Vector3(0, 0, -1.0)));
  root.add(bay.group, axes.group, ropes.group, shore.group, boat.group);
  const marks = createMarks(root, layout, palette, labels, fit);
  const cursor = createCursor(root, spec, layout, palette, fit);

  const corners = flatMap(range(layers), (k) => [
    new THREE.Vector3(-0.6, layerY(k), -0.6),
    new THREE.Vector3(cols - 0.4, layerY(k), -0.6),
    new THREE.Vector3(-0.6, layerY(k), rows - 0.4),
    new THREE.Vector3(cols - 0.4, layerY(k), rows - 0.4),
  ]);
  const boatPoints = [layout.boatHome.clone().setY(0.8), layout.boatHome.clone().add(new THREE.Vector3(0.6, 0, 0.6))];
  const scenery = [
    ...bay.treeTops,
    ...boatPoints,
    new THREE.Vector3(cols + 2.3, 0.1, 0.6),
    new THREE.Vector3(cols + 2.3, 0.1, -1.7),
    new THREE.Vector3(-2.2, layout.deckY, layout.bridgeZ),
    shore.anchor.clone().add(new THREE.Vector3(1.2, 0, 1.2)),
  ];
  const signs = [...axes.sprites, ...ropes.sprites];
  boat.sailTo(layout.boatHome);

  const arrange = (aspect: number) => {
    const tall = aspect < TALL;
    Object.assign(fit, !tall ? WIDE_FIT : layers > 1 ? TALL_DEEP_FIT : TALL_FIT);
    fitText(root, fit);
    marks.sync();
    axes.placeNames(tall);
    ropes.placeTags(tall, take(axes.sprites, rows + cols));
    forEach(bay.yard, (o) => (o.visible = !tall));
    if (!tall) {
      shore.place(null);
      return screenBox([...corners, ...scenery], [...signs, ...shore.sprites]);
    }
    // Portrait: the net, its signs and the boat's mooring; the board goes wherever the camera shows it largest.
    const net = screenBox([...corners, ...boatPoints], signs);
    const best = minBy(boardPlans(net, shore.parts), (p) => frameView(p.box, aspect).seen);
    shore.place(best?.spots ?? []);
    return best?.box ?? net;
  };

  return { layout, axes, ropes, shore, boat, marks, cursor, arrange };
}

export type Scene = ReturnType<typeof buildScene>;
