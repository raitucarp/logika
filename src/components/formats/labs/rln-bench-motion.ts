import * as THREE from "three";
import { filter, flatMap, forEach, map, toPairs } from "lodash-es";
import { match } from "ts-pattern";
import { fitCamera, sizeLabels, worldCorners } from "./zig-three-fit";
import type { BenchKey } from "./rln-bench-props";
import type { BenchRig } from "./rln-bench-scene";

/** The camera looks at the bench from the front and above, along this direction. */
export const VIEW_DIR = new THREE.Vector3(0, 1.3, 1).normalize();
const MARGIN = 0.15;
const GLOW = 0xffc23a;
/** Label glyph height in CSS pixels: 13 on a phone-width stage, 15 on anything wider. */
const labelPx = (width: number) => (width < 520 ? 13 : 15);
/** A label canvas is this many times its glyph height (see `makeScreenLabel`). */
const TAG_PER_EM = 1 / 0.7;
const ease = (x: number) => 1 - (1 - Math.min(1, Math.max(0, x))) ** 3;

interface BenchView {
  readonly hovered: BenchKey | null;
  readonly picked: BenchKey | null;
}

/** How strongly a part glows: pointed at, picked, or neither. */
const glowOf = (key: string, { hovered, picked }: BenchView) =>
  match(key)
    .when((k) => k === hovered, () => 0.55)
    .when((k) => k === picked, () => 0.32)
    .otherwise(() => 0);

/** Hover glows brighter than a pick; the two panels are lowered onto the floor one after the other. */
export function stepBench(rig: BenchRig | null, view: BenchView, elapsed: number) {
  if (!rig) return;
  forEach(toPairs(rig.glow), ([key, mats]) => {
    const on = glowOf(key, view);
    forEach(mats, (m) => {
      m.emissive.setHex(GLOW);
      m.emissiveIntensity = on;
    });
  });
  forEach(rig.drops, ({ position }, i) => {
    position.y = 0.7 * (1 - ease((elapsed - 0.15 - i * 0.45) / 0.6));
  });
}

/**
 * Sizes the labels, then fits the camera twice: to the bench's box, then to that box plus the full extent of every
 * label at the scale the first fit gives, so neither a part nor a tag is cut at the canvas edges.
 */
export function fitBench(rig: BenchRig, root: THREE.Group, camera: THREE.PerspectiveCamera, widthPx: number, heightPx: number) {
  const em = labelPx(widthPx);
  sizeLabels(rig.labels, camera, heightPx, em);
  const box = worldCorners(rig.bounds, root);
  fitCamera(camera, box, VIEW_DIR, MARGIN);
  const centre = new THREE.Box3().setFromPoints(box).getCenter(new THREE.Vector3());
  const span = 2 * Math.tan(THREE.MathUtils.degToRad(camera.fov / 2));
  const pxPerUnit = heightPx / Math.max(0.01, camera.position.distanceTo(centre) * span);
  camera.updateMatrixWorld();
  const right = new THREE.Vector3().setFromMatrixColumn(camera.matrixWorld, 0);
  const up = new THREE.Vector3().setFromMatrixColumn(camera.matrixWorld, 1);
  const tagH = (em * TAG_PER_EM) / pxPerUnit;
  const extents = flatMap(filter(rig.labels, ({ visible }) => visible), (s) => {
    const at = s.getWorldPosition(new THREE.Vector3());
    const { aspect = 1 }: { aspect?: number } = s.userData;
    const halfW = (tagH * aspect) / 2;
    return map([[-1, -1], [1, -1], [-1, 1], [1, 1]], ([i, j]) => at.clone().addScaledVector(right, i * halfW).addScaledVector(up, (j * tagH) / 2));
  });
  fitCamera(camera, [...box, ...extents], VIEW_DIR, MARGIN);
}
