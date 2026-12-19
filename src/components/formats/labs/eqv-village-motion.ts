import * as THREE from "three";
import { forEach } from "lodash-es";
import type { VillageRig } from "./eqv-village-scene";

const GREY = new THREE.Color(0x5b6474);
const target = new THREE.Vector3();
const shade = new THREE.Color();

export interface VillageFrame {
  /** True: houses walk to their kin group; false: they stand on the ring. */
  readonly isGathered: boolean;
  /** Houses of the spotlighted set [x]_R, or `null` when nothing is picked. */
  readonly lit: Set<string> | null;
  /** The picked house itself. */
  readonly focus: string | null;
  readonly hovered: string | null;
}

/** Per-frame easing: houses glide between ring and kin mats, the picked group glows and rises. */
export function stepVillage(rig: VillageRig, frame: VillageFrame, elapsed: number) {
  const pulse = 0.5 + 0.5 * Math.sin(elapsed * 4);
  forEach(rig.houses, ({ id, cluster, ring, group, base, ikat, lamp }) => {
    const isInSet = frame.lit === null || frame.lit.has(id);
    const isLitMember = frame.lit !== null && isInSet;
    const lift = isLitMember ? 0.18 + pulse * 0.05 : 0;
    target.copy(frame.isGathered ? cluster : ring).setY(lift);
    group.position.lerp(target, 0.08);
    group.lookAt(0, group.position.y, 0);
    shade.copy(base).lerp(GREY, isInSet ? 0 : 0.7);
    ikat.color.lerp(shade, 0.15);
    ikat.emissive.copy(base);
    const hoverGlow = id === frame.hovered ? 0.3 : 0;
    const memberGlow = isInSet ? 0.5 : 0.08;
    ikat.emissiveIntensity = isLitMember ? 0.25 + pulse * 0.3 : hoverGlow;
    lamp.emissiveIntensity = id === frame.focus ? 1.4 : memberGlow;
  });
  forEach(rig.mats, ({ mat, mesh, ngadhu }) => {
    mat.opacity += ((frame.isGathered ? 0.85 : 0) - mat.opacity) * 0.08;
    mesh.visible = mat.opacity > 0.02;
    ngadhu?.scale.setScalar(Math.max(0.001, mat.opacity / 0.85));
  });
}
