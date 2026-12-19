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
  const { scene } = stage;
  const lights = filter(scene.children, (child): child is THREE.Light => child instanceof THREE.Light);
  const saved = map(lights, (light) => ({ light, color: light.color.clone(), intensity: light.intensity, ground: light instanceof THREE.HemisphereLight ? light.groundColor.clone() : null }));
  const background = scene.background instanceof THREE.Color ? scene.background.clone() : null;

  scene.background = new THREE.Color(SKY);
  forEach(lights, (light) =>
    match(light)
      .when(
        (otherLight): otherLight is THREE.HemisphereLight => otherLight instanceof THREE.HemisphereLight,
        (hemisphereLight) => {
          hemisphereLight.color.set("#b9c8e6");
          hemisphereLight.groundColor.set("#5a4a52");
          hemisphereLight.intensity = 0.95;
        }
      )
      .when(
        (otherLight) => otherLight instanceof THREE.DirectionalLight && otherLight.castShadow,
        (otherLight) => {
          otherLight.color.set("#dfe6ff");
          otherLight.intensity = 1.7;
        }
      )
      .otherwise((otherLight) => {
        otherLight.intensity = 0.9;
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
