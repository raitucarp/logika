import * as THREE from "three";
import { flatMap, minBy, range, take } from "lodash-es";
import type { IsoStage } from "../engine";
import { buildAxes } from "./axes";
import { buildBay } from "./bay";
import { buildBoat } from "./boat";
import { createCursor } from "./cursor";
import { fitText, PHONE_DEEP_FIT, PHONE_FIT, type TextFit } from "./fit";
import { frameView, screenBox } from "./frame";
import { makeLayout } from "./layout";
import { createMarks, READING_CAP } from "./marks";
import { boardPlans, type Plan } from "./plan";
import { buildRopes } from "./ropes";
import { buildShore } from "./shore";
import { floorFor, isPhone, MIN_SPRITE_PX } from "./sizing";
import type { Labels, Spec } from "./types";

/**
 * Builds the whole diorama of one level and returns the handles the session
 * drives. `arrange(w, h)` sizes the text and lays the signs out for a canvas
 * of that many CSS px, and returns the screen box the camera must frame:
 * the net, its signs, the boat's mooring and the board (scenery is cropped).
 */
export function buildScene(stage: IsoStage, spec: Spec, labels: Labels) {
  const { palette, root } = stage;
  const fit: TextFit = { ...PHONE_FIT };
  const layout = makeLayout(spec);
  const { rows, cols, layers, layerY } = layout;
  const axes = buildAxes(spec, layout, labels, palette, fit);
  const ropes = buildRopes(spec, layout, labels, palette);
  const shore = buildShore(spec, labels, palette);
  const bay = buildBay(layout, palette);
  const boat = buildBoat(palette, layout.boatHome.clone().add(new THREE.Vector3(0, 0, -1.0)));
  root.add(bay.group, axes.group, ropes.group, shore.group, boat.group);
  const signs = [...axes.sprites, ...ropes.sprites];
  const marks = createMarks(root, layout, palette, labels, fit, signs);
  const cursor = createCursor(root, spec, layout, palette, fit);

  const corners = flatMap(range(layers), (index) => [
    new THREE.Vector3(-0.6, layerY(index), -0.6),
    new THREE.Vector3(cols - 0.4, layerY(index), -0.6),
    new THREE.Vector3(-0.6, layerY(index), rows - 0.4),
    new THREE.Vector3(cols - 0.4, layerY(index), rows - 0.4),
  ]);
  const boatPoints = [layout.boatHome.clone().setY(0.8), layout.boatHome.clone().add(new THREE.Vector3(0.6, 0, 0.6))];
  boat.sailTo(layout.boatHome);

  /** Sizes the text for a fit and picks the board placement the camera shows largest. */
  const compose = (next: TextFit, width: number, height: number): Plan => {
    Object.assign(fit, next);
    fitText(root, fit);
    axes.placeNames();
    ropes.placeTags(take(axes.sprites, rows + cols));
    marks.sync();
    const net = screenBox([...corners, ...boatPoints], signs);
    const plans = boardPlans(net, shore.parts);
    return minBy(plans, ({ box }) => frameView(box, width, height).seen) ?? plans[0];
  };

  const arrange = (width: number, height: number) => {
    // Off phones, body text (0.3 units at base) is drawn at the floor; larger signs keep their lead, smaller ones rise to it.
    const sized = (floor: number) => ({ k: floor / 0.3, floor });
    const shown = (floor: number) => floor * frameView(compose(sized(floor), width, height).box, width, height).ppu;
    const phone = layers > 1 ? PHONE_DEEP_FIT : PHONE_FIT;
    const plan = compose(isPhone(width, height) ? phone : sized(floorFor(width, height, shown)), width, height);
    shore.place(plan);
    // Readings capped to fit between neighbours would drop under the target size here: show fewer, larger ones.
    marks.spread(READING_CAP * frameView(plan.box, width, height).ppu < MIN_SPRITE_PX);
    return plan.box;
  };

  return { layout, axes, ropes, shore, boat, marks, cursor, arrange };
}

export type Scene = ReturnType<typeof buildScene>;
