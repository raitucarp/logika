import * as THREE from "three";
import { filter, forEach, map } from "lodash-es";
import { match } from "ts-pattern";
import type { IsometricStage } from "../engine";

interface RestoreLightInput {
  light: THREE.Light<THREE.LightShadow<THREE.Camera> | undefined>;
  color: THREE.Color;
  intensity: number;
  ground: THREE.Color | null;
}

/**
 * Night over Pulau Lengkuas: a deep blue sky behind the stage and a cooler,
 * softer light (moonlight instead of the warm sun), still bright enough
 * that the boats, the book and the tags read clearly. Returns a function
 * that puts the stage's own sky and lights back when the level ends.
 */

const SKY = "#101827";

const isLight = (child: THREE.Object3D): child is THREE.Light => child instanceof THREE.Light;
const rememberLight = (light: THREE.Light<THREE.LightShadow<THREE.Camera> | undefined>) => ({
  light,
  color: light.color.clone(),
  intensity: light.intensity,
  ground: light instanceof THREE.HemisphereLight ? light.groundColor.clone() : null,
});
const isHemisphereLight = (
  otherLight: THREE.Light<THREE.LightShadow<THREE.Camera> | undefined>
): otherLight is THREE.HemisphereLight => otherLight instanceof THREE.HemisphereLight;
const whenHemisphereLight = (hemisphereLight: THREE.HemisphereLight) => {
  hemisphereLight.color.set("#b9c8e6");
  hemisphereLight.groundColor.set("#5a4a52");
  hemisphereLight.intensity = 0.95;
};
const isShadowLight = (otherLight: THREE.Light<THREE.LightShadow<THREE.Camera> | undefined>) =>
  otherLight instanceof THREE.DirectionalLight && otherLight.castShadow;
const whenShadowLight = (otherLight: THREE.Light<THREE.LightShadow<THREE.Camera> | undefined>) => {
  otherLight.color.set("#dfe6ff");
  otherLight.intensity = 1.7;
};
const otherwiseFillLight = (otherLight: THREE.Light<THREE.LightShadow<THREE.Camera> | undefined>) => {
  otherLight.intensity = 0.9;
};
const softenLight = (light: THREE.Light<THREE.LightShadow<THREE.Camera> | undefined>) =>
  match(light)
    .when(isHemisphereLight, whenHemisphereLight)
    .when(isShadowLight, whenShadowLight)
    .otherwise(otherwiseFillLight);
const restoreLight = ({ light, color, intensity, ground }: RestoreLightInput) => {
  light.color.copy(color);
  light.intensity = intensity;
  if (ground && light instanceof THREE.HemisphereLight) light.groundColor.copy(ground);
};

export function nightFall(stage: IsometricStage) {
  const { scene } = stage;
  const lights = filter(scene.children, isLight);
  const saved = map(lights, rememberLight);
  const background = scene.background instanceof THREE.Color ? scene.background.clone() : null;

  scene.background = new THREE.Color(SKY);
  forEach(lights, softenLight);

  return () => {
    if (background) scene.background = background;
    forEach(saved, restoreLight);
  };
}
