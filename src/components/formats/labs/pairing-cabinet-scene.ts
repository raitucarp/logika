import * as THREE from "three";
import { flatMap, map, range } from "lodash-es";
import { CELL_HEIGHT, CELL_WIDTH, DEPTH, PLINTH, makeDrawer } from "./pairing-cabinet-props";
import { makeTag, type PairingTag } from "./pairing-cabinet-tag";
import { addShop } from "./pairing-cabinet-shop";
import { keyOf, zigzag } from "./pairing-math";

export interface DrawerRig {
  readonly key: string;
  readonly first: number;
  readonly second: number;
  readonly group: THREE.Group;
  readonly front: THREE.Mesh;
  readonly frontMaterial: THREE.MeshStandardMaterial;
  readonly herbs: THREE.Group;
  readonly dividers: THREE.Group;
  readonly tag: PairingTag;
  /** Eased opening 0 (shut) → 1 (out). */
  openness: number;
}

export interface CabinetRig {
  readonly size: number;
  readonly drawers: DrawerRig[];
  readonly rowTags: PairingTag[];
  readonly columnTags: PairingTag[];
  /** One tag per inner compartment, moved to whichever drawer is open. */
  readonly compartmentTags: PairingTag[];
  /** Leader lines from the compartment tags to their compartments. */
  readonly leaders: THREE.Line[];
  /** Signature of what the compartment tags show now. */
  compartmentSignature: string;
  readonly frontZ: number;
  /** Height of every tag (scene units), set from the stage size so the text stays readable. */
  labelHeight: number;
}

/** x of column m and y of row n (row 0 at the top), for a size × size cabinet standing on the floor. */
export const cellX = (size: number, column: number) => (column - (size - 1) / 2) * CELL_WIDTH;
export const cellY = (size: number, row: number) => PLINTH + (size - 1 - row) * CELL_HEIGHT + CELL_HEIGHT / 2;

/** Row numbers down the left side and column numbers along the top edge (placed each frame, as their size follows the stage). */
function addAxes(root: THREE.Group, size: number) {
  const make = (index: number) => {
    const tag = makeTag("#5b3a22", "#fbefd6");
    tag.paint(String(index));
    root.add(tag.sprite);
    return tag;
  };
  return { rowTags: map(range(size), make), columnTags: map(range(size), make) };
}

/** A leader line from a compartment tag down to its compartment. */
function makeLeader() {
  const geometry = new THREE.BufferGeometry().setAttribute(
    "position",
    new THREE.Float32BufferAttribute([0, 0, 0, 0, 0, 0], 3)
  );
  const line = new THREE.Line(geometry, new THREE.LineBasicMaterial({ color: 0x1f5c6e, depthTest: false }));
  line.renderOrder = 5;
  line.visible = false;
  return line;
}

const createComponentTag = () => {
  const tag = makeTag("#1f5c6e", "#ffffff", 2);
  tag.sprite.visible = false;
  tag.sprite.renderOrder = 6;
  return tag;
};

/** Builds Engkong Liong's wall cabinet: size × size drawers, each with a hidden code tag, plus compartment tags. */
export function buildCabinetScene(
  scene: THREE.Scene,
  root: THREE.Group,
  size: number,
  compartments: number
): CabinetRig {
  addShop(scene, root, size);
  const axes = addAxes(root, size);
  const wood = new THREE.MeshStandardMaterial({ color: 0x6b4226, roughness: 0.7 });
  const inner = new THREE.MeshStandardMaterial({ color: 0xc89b6a, roughness: 0.8 });
  const brass = new THREE.MeshStandardMaterial({ color: 0xd4a84a, roughness: 0.3, metalness: 0.85 });
  const paper = new THREE.MeshStandardMaterial({ color: 0xf1e3c4, roughness: 0.9 });
  const frontZ = DEPTH / 2;
  const createDrawer = (index: number) => {
    const createDrawerRig = (otherIndex: number) => {
      const meshes = makeDrawer(wood, inner, brass, paper, compartments, index * 7 + otherIndex * 3);
      meshes.group.position.set(cellX(size, otherIndex), cellY(size, index), frontZ);
      meshes.front.userData.key = keyOf({ first: index, second: otherIndex });
      const tag = makeTag("#f6dd96", "#3b2414");
      tag.paint(String(zigzag({ first: index, second: otherIndex })));
      tag.sprite.position.set(0, 0, 0.06);
      tag.sprite.visible = false;
      meshes.group.add(tag.sprite);
      root.add(meshes.group);
      return {
        key: keyOf({ first: index, second: otherIndex }),
        first: index,
        second: otherIndex,
        ...meshes,
        tag,
        openness: 0,
      };
    };
    return map(range(size), createDrawerRig);
  };

  const drawers = flatMap(range(size), createDrawer);

  const componentTags = map(range(compartments), createComponentTag);
  return {
    size,
    drawers,
    ...axes,
    compartmentTags: componentTags,
    leaders: map(componentTags, makeLeader),
    compartmentSignature: "",
    frontZ,
    labelHeight: 0.15,
  };
}
