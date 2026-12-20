import * as THREE from "three";
import { filter, find, findIndex, forEach } from "lodash-es";
import { match } from "ts-pattern";
import type { Assignment, KindVerdict } from "./function-kind-kind-math";
import type { RowRig, DancerRig, MaterialRig } from "./function-kind-saman-scene";

interface IsCrowdAboveOneInput {
  crowd: number;
}

export interface RowView {
  readonly assignment: Assignment;
  readonly verdict: KindVerdict;
}

const SHARE_GAP = 0.27;
const GLOW = { empty: 0xe6be5c, crowded: 0xd9412f, perfect: 0x2f8f5b };
const target = new THREE.Vector3();

/** Where a dancer should kneel: his mat, shifted aside when he shares it. */
function kneelSpot(rig: RowRig, view: RowView, dancerId: string) {
  const material = find(rig.seats, { id: view.assignment[dancerId] });
  if (!material) return null;
  const isSharingSeat = ({ id }: DancerRig) => view.assignment[id] === material.id;
  const sharing = filter(rig.dancers, isSharingSeat);
  const dancerIndex = findIndex(sharing, { id: dancerId });
  return { base: material.base, offset: (dancerIndex - (sharing.length - 1) / 2) * SHARE_GAP, crowd: sharing.length };
}

const whenWalking = () => ({ z: 0, x: -0.12 });
const isCrowdAboveOne = ({ crowd }: IsCrowdAboveOneInput) => crowd > 1;
const whenCrowdedGlow = () => ({ color: GLOW.crowded, opacity: 0.75 });
const whenPerfectGlow = () => ({ color: GLOW.perfect, opacity: 0.55 });
const otherwiseGlow = () => ({ color: GLOW.perfect, opacity: 0 });

/**
 * One frame of the row: dancers walk to their mats (bobbing on the way), kneel, and then
 * clap-sway in alternating unison when the row is perfect, or lean apart when two share a mat.
 */
export function stepRow(rig: RowRig | null, view: RowView, elapsed: number) {
  if (!rig) return;
  const animateDancer = ({ id, figure, home }: DancerRig, index: number) => {
    const spot = kneelSpot(rig, view, id);
    const group = figure.group;
    target.copy(spot ? spot.base : home);
    target.x += spot?.offset ?? 0;
    target.y = 0;
    const gap = group.position.distanceTo(target);
    group.position.lerp(target, 0.07);
    const isWalking = gap > 0.04;
    group.position.y = isWalking ? Math.abs(Math.sin(elapsed * 11 + index)) * 0.06 : 0;
    const torso = figure.torso;
    const whenPerfectSway = () => ({
      z: Math.sin(elapsed * 3.2 + (index % 2) * Math.PI) * 0.24,
      x: Math.sin(elapsed * 6.4) * 0.08,
    });
    const whenCrowdedSway = () => ({
      z: -Math.sign(spot?.offset ?? 0) * 0.28 + Math.sin(elapsed * 9 + index) * 0.03,
      x: 0,
    });
    const otherwiseSway = () => ({ z: Math.sin(elapsed * 1.6 + index) * 0.05, x: 0 });
    const sway = match({ isWalking, isPerfect: view.verdict.isBijective, crowd: spot?.crowd ?? 1 })
      .with({ isWalking: true }, whenWalking)
      .with({ isPerfect: true }, whenPerfectSway)
      .when(isCrowdAboveOne, whenCrowdedSway)
      .otherwise(otherwiseSway);
    torso.rotation.z = sway.z;
    torso.rotation.x = sway.x;
  };
  forEach(rig.dancers, animateDancer);
  const lightSeat = (otherRig: MaterialRig) => {
    const isKneelingHere = ({ id }: DancerRig) => view.assignment[id] === otherRig.id;
    const crowd = filter(rig.dancers, isKneelingHere).length;
    const whenCrowdZero = () => ({ color: GLOW.empty, opacity: 0.45 + Math.sin(elapsed * 4) * 0.25 });
    const glow = match({ crowd, isPerfect: view.verdict.isBijective })
      .with({ crowd: 0 }, whenCrowdZero)
      .when(isCrowdAboveOne, whenCrowdedGlow)
      .with({ isPerfect: true }, whenPerfectGlow)
      .otherwise(otherwiseGlow);
    otherRig.glow.color.setHex(glow.color);
    otherRig.glow.opacity = glow.opacity;
  };
  forEach(rig.seats, lightSeat);
}
