import * as THREE from "three";
import { compact, map } from "lodash-es";
import type { InteractivePartSpecification, PartRegistrar, SocketRing } from "./types";

/** The gold pin on a part: its grip, also once the part is assembled. */
function makeHandlePin(partGroup: THREE.Group, socketRadius: number) {
  const bounds = new THREE.Box3().setFromObject(partGroup);
  const { x: partWidth } = bounds.getSize(new THREE.Vector3());
  const pinGeometry = new THREE.SphereGeometry(0.095, 16, 14);
  const pinMaterial = new THREE.MeshStandardMaterial({ color: 0xe8be58, roughness: 0.22, metalness: 0.82 });
  const handlePin = new THREE.Mesh(pinGeometry, pinMaterial);
  const pinX = Math.min(Math.max(partWidth * 0.42, 0.32), socketRadius * 0.88);
  const pinY = Math.max(bounds.max.y + 0.06, 0.22);
  handlePin.position.set(pinX, pinY, 0.14);
  handlePin.userData.isPartHandle = true;
  return handlePin;
}

/** The ring on the floor that shows where a part belongs; invisible until the part is wanted there. */
function makeSocketRing({ x, y, z }: THREE.Vector3, socketRadius: number): SocketRing {
  const ringGeometry = new THREE.RingGeometry(socketRadius * 0.78, socketRadius, 40);
  const ringMaterial = new THREE.MeshBasicMaterial({
    color: 0xf7c95c,
    transparent: true,
    opacity: 0,
    side: THREE.DoubleSide,
  });
  const socketRing = new THREE.Mesh(ringGeometry, ringMaterial);
  socketRing.rotation.x = -Math.PI / 2;
  socketRing.position.set(x, y + 0.04, z);
  return socketRing;
}

export const createPartRegistrar =
  (root: THREE.Group, { current }: React.RefObject<readonly number[]>): PartRegistrar =>
  (stepNumber, label, group, assembledPosition, explodedPosition, socketRadius = 1) => {
    group.add(makeHandlePin(group, socketRadius));
    const setStepNumber = ({ userData }: THREE.Object3D) => {
      userData.stepNumber = stepNumber;
    };
    group.traverse(setStepNumber);
    const isAssembled = current.includes(stepNumber);
    group.position.copy(isAssembled ? assembledPosition : explodedPosition);

    const socketRing = makeSocketRing(assembledPosition, socketRadius);
    root.add(group, socketRing);
    const partSpecification: InteractivePartSpecification = {
      stepNumber,
      label,
      group,
      assembledPosition,
      explodedPosition,
      socketRadius,
      socketRing,
    };
    Object.assign(group.userData, { partSpecification });
  };

const createPartSpecification = ({ userData }: THREE.Object3D) => {
  const { partSpecification }: { partSpecification?: InteractivePartSpecification } = userData;
  return partSpecification;
};

/** Registered parts in registration order, read from the scene graph instead of a mutable list. */
export const collectRegisteredParts = ({ children }: THREE.Group): InteractivePartSpecification[] => {
  const partSpecifications = map(children, createPartSpecification);
  return compact(partSpecifications);
};
