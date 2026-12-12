import * as THREE from "three";
import { forEach } from "lodash-es";
import type { VillageRig } from "./eqv-village-scene";

const GREY = new THREE.Color(0x5b6474);
const target = new THREE.Vector3();
const shade = new THREE.Color();

export interface VillageFrame {
  /** True: houses walk to their kin group; false: they stand on the ring. */
  gathered: boolean;
  /** Houses of the spotlighted set [x]_R, or `null` when nothing is picked. */
  lit: Set<string> | null;
  /** The picked house itself. */
  focus: string | null;
  hovered: string | null;
}

/** Per-frame easing: houses glide between ring and kin mats, the picked group glows and rises. */
export function stepVillage(rig: VillageRig, frame: VillageFrame, elapsed: number) {
  const pulse = 0.5 + 0.5 * Math.sin(elapsed * 4);
  forEach(rig.houses, (h) => {
    const inSet = frame.lit === null || frame.lit.has(h.id);
    const lift = frame.lit !== null && inSet ? 0.18 + pulse * 0.05 : 0;
    target.copy(frame.gathered ? h.cluster : h.ring).setY(lift);
    h.group.position.lerp(target, 0.08);
    h.group.lookAt(0, h.group.position.y, 0);
    shade.copy(h.base).lerp(GREY, inSet ? 0 : 0.7);
    h.ikat.color.lerp(shade, 0.15);
    h.ikat.emissive.copy(h.base);
    h.ikat.emissiveIntensity = frame.lit !== null && inSet ? 0.25 + pulse * 0.3 : h.id === frame.hovered ? 0.3 : 0;
    h.lamp.emissiveIntensity = h.id === frame.focus ? 1.4 : inSet ? 0.5 : 0.08;
  });
  forEach(rig.mats, (m) => {
    m.mat.opacity += ((frame.gathered ? 0.85 : 0) - m.mat.opacity) * 0.08;
    m.mesh.visible = m.mat.opacity > 0.02;
    m.ngadhu?.scale.setScalar(Math.max(0.001, m.mat.opacity / 0.85));
  });
}
