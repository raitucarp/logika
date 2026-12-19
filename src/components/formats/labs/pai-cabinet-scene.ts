import * as THREE from "three";
import { flatMap, map, range } from "lodash-es";
import { CELL_H, CELL_W, DEPTH, PLINTH, makeDrawer, makeTag, type PaiTag } from "./pai-cabinet-props";
import { addShop } from "./pai-cabinet-shop";
import { keyOf, zigzag } from "./pai-math";

export interface DrawerRig {
  readonly key: string;
  readonly n: number;
  readonly m: number;
  readonly group: THREE.Group;
  readonly front: THREE.Mesh;
  readonly frontMat: THREE.MeshStandardMaterial;
  readonly herbs: THREE.Group;
  readonly dividers: THREE.Group;
  readonly tag: PaiTag;
  /** Eased opening 0 (shut) → 1 (out). */
  s: number;
}

export interface CabinetRig {
  readonly size: number;
  readonly drawers: DrawerRig[];
  readonly rowTags: PaiTag[];
  readonly colTags: PaiTag[];
  /** One tag per inner compartment, moved to whichever drawer is open. */
  readonly compTags: PaiTag[];
  /** Leader lines from the compartment tags to their compartments. */
  readonly leaders: THREE.Line[];
  /** Signature of what the compartment tags show now. */
  compSig: string;
  readonly frontZ: number;
  /** Height of every tag (scene units), set from the stage size so the text stays readable. */
  labelH: number;
}

/** x of column m and y of row n (row 0 at the top), for a size × size cabinet standing on the floor. */
export const cellX = (size: number, m: number) => (m - (size - 1) / 2) * CELL_W;
export const cellY = (size: number, n: number) => PLINTH + (size - 1 - n) * CELL_H + CELL_H / 2;

/** Row numbers down the left side and column numbers along the top edge (placed each frame, as their size follows the stage). */
function addAxes(root: THREE.Group, size: number) {
  const make = (i: number) => {
    const t = makeTag("#5b3a22", "#fbefd6");
    t.paint(String(i));
    root.add(t.sprite);
    return t;
  };
  return { rowTags: map(range(size), make), colTags: map(range(size), make) };
}

/** A leader line from a compartment tag down to its compartment. */
function makeLeader() {
  const geo = new THREE.BufferGeometry().setAttribute("position", new THREE.Float32BufferAttribute([0, 0, 0, 0, 0, 0], 3));
  const line = new THREE.Line(geo, new THREE.LineBasicMaterial({ color: 0x1f5c6e, depthTest: false }));
  line.renderOrder = 5;
  line.visible = false;
  return line;
}

/** Builds Engkong Liong's wall cabinet: size × size drawers, each with a hidden code tag, plus compartment tags. */
export function buildCabinetScene(scene: THREE.Scene, root: THREE.Group, size: number, compartments: number): CabinetRig {
  addShop(scene, root, size);
  const axes = addAxes(root, size);
  const wood = new THREE.MeshStandardMaterial({ color: 0x6b4226, roughness: 0.7 });
  const inner = new THREE.MeshStandardMaterial({ color: 0xc89b6a, roughness: 0.8 });
  const brass = new THREE.MeshStandardMaterial({ color: 0xd4a84a, roughness: 0.3, metalness: 0.85 });
  const paper = new THREE.MeshStandardMaterial({ color: 0xf1e3c4, roughness: 0.9 });
  const frontZ = DEPTH / 2;

  const drawers = flatMap(range(size), (n) =>
    map(range(size), (m) => {
      const d = makeDrawer(wood, inner, brass, paper, compartments, n * 7 + m * 3);
      d.group.position.set(cellX(size, m), cellY(size, n), frontZ);
      d.front.userData.key = keyOf({ n, m });
      const tag = makeTag("#f6dd96", "#3b2414");
      tag.paint(String(zigzag({ n, m })));
      tag.sprite.position.set(0, 0, 0.06);
      tag.sprite.visible = false;
      d.group.add(tag.sprite);
      root.add(d.group);
      return { key: keyOf({ n, m }), n, m, ...d, tag, s: 0 };
    })
  );

  const compTags = map(range(compartments), () => {
    const t = makeTag("#1f5c6e", "#ffffff", 2);
    t.sprite.visible = false;
    t.sprite.renderOrder = 6;
    return t;
  });
  return { size, drawers, ...axes, compTags, leaders: map(compTags, makeLeader), compSig: "", frontZ, labelH: 0.15 };
}
