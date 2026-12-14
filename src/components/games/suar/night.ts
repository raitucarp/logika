import * as THREE from "three";
import { filter, forEach, map } from "lodash-es";
import { match } from "ts-pattern";
import type { IsoStage } from "../engine";

/**
 * Night over Pulau Lengkuas: a deep blue sky behind the stage and a cooler,
 * softer light (moonlight instead of the warm sun), still bright enough
 * that the boats, the book and the tags read clearly. Returns a function
 * that puts the stage's own sky and lights back when the level ends.
 */

const SKY = "#101827";

export function nightFall(stage: IsoStage) {
  const scene = stage.scene;
  const lights = filter(scene.children, (c): c is THREE.Light => c instanceof THREE.Light);
  const saved = map(lights, (l) => ({ light: l, color: l.color.clone(), intensity: l.intensity, ground: l instanceof THREE.HemisphereLight ? l.groundColor.clone() : null }));
  const background = scene.background instanceof THREE.Color ? scene.background.clone() : null;

  scene.background = new THREE.Color(SKY);
  forEach(lights, (l) =>
    match(l)
      .when(
        (x): x is THREE.HemisphereLight => x instanceof THREE.HemisphereLight,
        (h) => {
          h.color.set("#b9c8e6");
          h.groundColor.set("#5a4a52");
          h.intensity = 0.95;
        }
      )
      .when(
        (x) => x instanceof THREE.DirectionalLight && x.castShadow,
        (d) => {
          d.color.set("#dfe6ff");
          d.intensity = 1.7;
        }
      )
      .otherwise((r) => {
        r.intensity = 0.9;
      })
  );

  return () => {
    if (background) scene.background = background;
    forEach(saved, ({ light, color, intensity, ground }) => {
      light.color.copy(color);
      light.intensity = intensity;
      if (ground && light instanceof THREE.HemisphereLight) light.groundColor.copy(ground);
    });
  };
}
