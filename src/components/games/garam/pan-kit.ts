import * as THREE from "three";
import { makeRisoMaterial, makeWaterMaterial } from "../engine";
import type { GamePalette } from "../engine";
import { PAN } from "./layout";

/**
 * One salt pan: a square of blue-green brine sunk between low clay dikes
 * (the click target); once Pak Rasyid rakes it the brine turns to a white
 * salt crust and a heap of salt rises; its tally number on a paper badge,
 * Nurul's pencilled number (a plain number in brackets) and Mas Hasan's
 * stake. Brine, heap and stake share their geometry and materials.
 */
export const SALT = "#f7f4ec";

export function makePanKit(palette: GamePalette) {
  const { gold, soga } = palette;
  return {
    plane: new THREE.PlaneGeometry(PAN, PAN),
    brine: makeWaterMaterial("#2f7f86", "#7fbcb4", 1),
    lane: makeWaterMaterial(gold, "#f2dc9a", 1),
    crust: makeRisoMaterial({ color: "#eef0ea", halftone: 0.3, roughness: 0.9 }),
    cone: new THREE.ConeGeometry(0.2, 0.26, 12).translate(0, 0.13, 0),
    salt: makeRisoMaterial({ color: SALT, halftone: 0.2, roughness: 0.95 }),
    pole: new THREE.CylinderGeometry(0.025, 0.03, 0.62, 6),
    cloth: new THREE.BoxGeometry(0.26, 0.16, 0.02),
    wood: makeRisoMaterial({ color: "#6b4426" }),
    red: makeRisoMaterial({ color: soga, halftone: 0.25 }),
  };
}

export type PanKit = ReturnType<typeof makePanKit>;
