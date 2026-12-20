import * as THREE from "three";
import { map } from "lodash-es";
import { makeRisoMaterial, shadowed } from "../engine";
import type { GamePalette } from "../engine";

/**
 * One meriam karbit: a hollowed log lying on two cross-logs, its muzzle
 * raised toward the river, wrapped in painted rattan bands. The number
 * stands above it (and, in some rounds, the value f(n) above that). A gold
 * ring at the breech marks a cannon that should fire (tutorial); a red
 * ring marks a mistake. Firing kicks the barrel back and flashes the muzzle.
 */
const LOG = "#7b4a2b";

const MOUTH = "#2a1a12";

const BAND_COLORS = ({ gold, soga, nila }: GamePalette) => [gold, soga, nila];

export const TILT = 0.22;

export function makeBarrel(palette: GamePalette, isGhost: boolean) {
  const barrel = new THREE.Group();
  barrel.position.y = 0.44;
  barrel.rotation.x = TILT;
  const options = (color: string) =>
    makeRisoMaterial({ color, halftone: 0.35, transparent: isGhost, opacity: isGhost ? 0.3 : 1 });
  const log = new THREE.Mesh(new THREE.CylinderGeometry(0.25, 0.28, 1.2, 14), options(LOG));
  log.rotation.x = Math.PI / 2;
  const createBand = (color: string, index: number) => {
    const band = new THREE.Mesh(new THREE.TorusGeometry(0.275, 0.035, 6, 20), options(color));
    band.position.z = -0.45 + index * 0.42;
    return band;
  };
  const bands = map(BAND_COLORS(palette), createBand);
  const mouth = new THREE.Mesh(new THREE.CircleGeometry(0.19, 16), options(MOUTH));
  mouth.position.z = -0.61;
  mouth.rotation.y = Math.PI;
  barrel.add(log, mouth, ...bands);
  return shadowed(barrel);
}

export function makeCradle(isCurrentlyGhost: boolean) {
  const material = makeRisoMaterial({
    color: "#5e3a22",
    halftone: 0.4,
    transparent: isCurrentlyGhost,
    opacity: isCurrentlyGhost ? 0.3 : 1,
  });
  const createCross = (z: number) => {
    const cross = shadowed(new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, 0.75, 8), material));
    cross.rotation.z = Math.PI / 2;
    cross.position.set(0, z > 0 ? 0.1 : 0.22, z);
    return cross;
  };
  return map([0.32, -0.36], createCross);
}
