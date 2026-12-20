import * as THREE from "three";
import { flatMap, forEach } from "lodash-es";
import { makeLabelSprite } from "./three-label";

interface ListNodeObjectsInput {
  mesh: THREE.Mesh<THREE.BufferGeometry, THREE.MeshStandardMaterial>;
  sprite: THREE.Sprite;
}

interface PairIdWithPositionInput {
  id: string;
  position: THREE.Vector3;
}

const ITEM_COLORS: Record<string, number> = {
  "1": 0xf06449,
  "2": 0xebc163,
  "3": 0x49b6c6,
  "4": 0x60a5fa,
  "5": 0xc084fc,
  "6": 0xf472b6,
};

const listNodeObjects = ({ mesh, sprite }: ListNodeObjectsInput) => [mesh, sprite];

const pairIdWithPosition = ({ id, position }: PairIdWithPositionInput) => [id, position] as const;

type GetNameFunction = (id: string) => string;

export function populateVessel(
  group: THREE.Group,
  items: string[],
  otherItems: string[],
  centerX: number,
  angleOffset: number,
  sphereGeometry: THREE.BufferGeometry,
  getName: GetNameFunction
) {
  const createNode = (id: string, index: number) => {
    const angle = (index / Math.max(1, items.length)) * Math.PI * 2 + angleOffset;
    const vector = new THREE.Vector3(centerX + Math.cos(angle) * 0.92, -0.08 + index * 0.32, Math.sin(angle) * 0.92);
    const isMatched = otherItems.includes(id);
    const mesh = new THREE.Mesh(
      sphereGeometry,
      new THREE.MeshStandardMaterial({
        color: ITEM_COLORS[id] ?? 0xffffff,
        emissive: isMatched ? 0x000000 : 0x7f1d1d,
        roughness: 0.25,
      })
    );
    mesh.position.copy(vector);

    const sprite = makeLabelSprite(getName(id), isMatched ? "#1e293b" : "#991b1b", "#ffffff");
    sprite.position.set(vector.x, vector.y + 0.48, vector.z);
    sprite.scale.set(1.15, 0.52, 1);
    return { id, position: vector, mesh, sprite };
  };
  const nodes = items.map(createNode);
  const addObject = (object: THREE.Sprite | THREE.Mesh<THREE.BufferGeometry, THREE.MeshStandardMaterial>) =>
    group.add(object);
  forEach(flatMap(nodes, listNodeObjects), addObject);
  return new Map(nodes.map(pairIdWithPosition));
}
