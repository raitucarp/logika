import * as THREE from "three";
import { keyOf } from "./state";
import type { PairSpecification } from "./types";

/**
 * Keeps one gawangan in step with the session: wax dots (pattern dots wear
 * a ring), the dye bath, columns cut away and the hover glow (the labels'
 * marks live in cloth-marks.ts).
 */
export const WAX = "#e3b448";

export const dotGeometry = new THREE.SphereGeometry(0.2, 16, 10);

export const ringGeometry = new THREE.TorusGeometry(0.25, 0.035, 6, 24);

export const readKey = ([column, row]: PairSpecification) => keyOf(column, row);

export const setNodeVisible = (node: THREE.Object3D) => void (node.visible = false);
