import * as THREE from "three";
import { filter, find, findIndex, forEach } from "lodash-es";
import { match } from "ts-pattern";
import type { Assignment, KindVerdict } from "./fnk-kind-math";
import type { RowRig } from "./fnk-saman-scene";

export interface RowView {
  f: Assignment;
  verdict: KindVerdict;
}

const SHARE_GAP = 0.27;
const GLOW = { empty: 0xe6be5c, crowded: 0xd9412f, perfect: 0x2f8f5b };
const target = new THREE.Vector3();

/** Where a dancer should kneel: his mat, shifted aside when he shares it. */
function kneelSpot(rig: RowRig, view: RowView, dancerId: string) {
  const mat = find(rig.mats, { id: view.f[dancerId] });
  if (!mat) return null;
  const sharing = filter(rig.dancers, (d) => view.f[d.id] === mat.id);
  const k = findIndex(sharing, { id: dancerId });
  return { base: mat.base, offset: (k - (sharing.length - 1) / 2) * SHARE_GAP, crowd: sharing.length };
}

/**
 * One frame of the row: dancers walk to their mats (bobbing on the way), kneel, and then
 * clap-sway in alternating unison when the row is perfect, or lean apart when two share a mat.
 */
export function stepRow(rig: RowRig | null, view: RowView, elapsed: number) {
  if (!rig) return;
  forEach(rig.dancers, (d, i) => {
    const spot = kneelSpot(rig, view, d.id);
    const g = d.figure.group;
    target.copy(spot ? spot.base : d.home);
    target.x += spot?.offset ?? 0;
    target.y = 0;
    const gap = g.position.distanceTo(target);
    g.position.lerp(target, 0.07);
    const walking = gap > 0.04;
    g.position.y = walking ? Math.abs(Math.sin(elapsed * 11 + i)) * 0.06 : 0;
    const torso = d.figure.torso;
    const sway = match({ walking, perfect: view.verdict.bijective, crowd: spot?.crowd ?? 1 })
      .with({ walking: true }, () => ({ z: 0, x: -0.12 }))
      .with({ perfect: true }, () => ({ z: Math.sin(elapsed * 3.2 + (i % 2) * Math.PI) * 0.24, x: Math.sin(elapsed * 6.4) * 0.08 }))
      .when((s) => s.crowd > 1, () => ({ z: -Math.sign(spot?.offset ?? 0) * 0.28 + Math.sin(elapsed * 9 + i) * 0.03, x: 0 }))
      .otherwise(() => ({ z: Math.sin(elapsed * 1.6 + i) * 0.05, x: 0 }));
    torso.rotation.z = sway.z;
    torso.rotation.x = sway.x;
  });
  forEach(rig.mats, (m) => {
    const crowd = filter(rig.dancers, (d) => view.f[d.id] === m.id).length;
    const glow = match({ crowd, perfect: view.verdict.bijective })
      .with({ crowd: 0 }, () => ({ color: GLOW.empty, opacity: 0.45 + Math.sin(elapsed * 4) * 0.25 }))
      .when((s) => s.crowd > 1, () => ({ color: GLOW.crowded, opacity: 0.75 }))
      .with({ perfect: true }, () => ({ color: GLOW.perfect, opacity: 0.55 }))
      .otherwise(() => ({ color: GLOW.perfect, opacity: 0 }));
    m.glow.color.setHex(glow.color);
    m.glow.opacity = glow.opacity;
  });
}
