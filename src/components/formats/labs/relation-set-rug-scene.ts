import * as THREE from "three";
import { flatMap, forEach, map, range, values } from "lodash-es";
import { cellKey } from "./relation-set-math";
import { makeLabelSprite } from "./three-label";

const STEP = 0.5;
const TILE = 0.42;
const TILE_HEIGHT = 0.07;
const MATERIAL_TOP = 0;
const LIFT = 3.6;

export interface MaterialTile {
  readonly key: string;
  readonly isDiagonal: boolean;
  readonly mesh: THREE.Mesh;
  height: number;
}

export interface MaterialRig {
  readonly tiles: MaterialTile[];
  readonly materials: Record<"flat" | "raised" | "diagonal" | "hover" | "miss", THREE.MeshPhysicalMaterial>;
}

/** Pandan-leaf weave: alternating over/under strands drawn on a small canvas. */
function weaveTexture() {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 128;
  const context = canvas.getContext("2d");
  if (context) {
    context.fillStyle = "#c9a96a";
    context.fillRect(0, 0, 128, 128);
    const weaveStrandRow = (index: number) => {
      const weaveStrand = (otherIndex: number) => {
        const isOver = (index + otherIndex) % 2 === 0;
        context.fillStyle = isOver ? "#d9bd80" : "#b38f52";
        context.fillRect(otherIndex * 16 + 1, index * 16 + 1, 14, 14);
        context.fillStyle = "rgba(90,60,20,0.25)";
        if (isOver) context.fillRect(otherIndex * 16 + 1, index * 16 + 7, 14, 2);
        else context.fillRect(otherIndex * 16 + 7, index * 16 + 1, 2, 14);
      };
      return forEach(range(8), weaveStrand);
    };
    forEach(range(8), weaveStrandRow);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(4, 4);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

const glaze = (color: number, emissive = 0x000000, emissiveIntensity = 0) =>
  new THREE.MeshPhysicalMaterial({ color, roughness: 0.32, clearcoat: 0.8, emissive, emissiveIntensity });

const offset = (count: number, index: number) => (index - (count - 1) / 2) * STEP;

const disposeMaterial = (material: THREE.MeshPhysicalMaterial) => material.dispose();

/**
 * A square pandan mat whose rows (first coordinate) and columns (second coordinate) are the same
 * labelled set. Each cell is a tile; a raised, dyed tile is a pair that belongs to the relation.
 */
export function buildMaterialScene(scene: THREE.Scene, root: THREE.Group, labels: string[]) {
  scene.add(new THREE.HemisphereLight(0xfff4e0, 0x1b2433, 0.95));
  const key = new THREE.DirectionalLight(0xffebd0, 1.5);
  key.position.set(3, 7, 4);
  const rim = new THREE.DirectionalLight(0x7fd8e8, 0.55);
  rim.position.set(-5, 3, -4);
  scene.add(key, rim);

  const count = labels.length;
  const half = (count * STEP) / 2 + 0.12;
  const weave = weaveTexture();
  const base = new THREE.Mesh(
    new THREE.BoxGeometry(half * 2, 0.08, half * 2),
    new THREE.MeshStandardMaterial({ map: weave, roughness: 0.85 })
  );
  base.position.y = MATERIAL_TOP - 0.04;
  root.add(base);

  const materials: MaterialRig["materials"] = {
    flat: glaze(0xe2cb98),
    raised: glaze(0xe0603f, 0x5a1a0c, 0.25),
    diagonal: glaze(0xe6b54a, 0x6b4a10, 0.35),
    hover: glaze(0x7fd8e8, 0x1f6f7a, 0.5),
    miss: glaze(0x64748b, 0x111827, 0.2),
  };
  const geometry = new THREE.BoxGeometry(TILE, TILE_HEIGHT, TILE);
  const createTile = (index: number) => {
    const createRugTile = (otherIndex: number) => {
      const mesh = new THREE.Mesh(geometry, materials.flat);
      mesh.position.set(offset(count, otherIndex), MATERIAL_TOP + TILE_HEIGHT / 2, offset(count, index));
      mesh.userData.key = cellKey(index, otherIndex);
      root.add(mesh);
      return { key: cellKey(index, otherIndex), isDiagonal: index === otherIndex, mesh, height: 0 };
    };
    return map(range(count), createRugTile);
  };
  const tiles = flatMap(range(count), createTile);
  const addRugLabels = (label: string, index: number) => {
    const row = makeLabelSprite(label, "#c2412b");
    row.scale.set(0.62, 0.31, 1);
    row.position.set(-half - 0.3, 0.12, offset(count, index));
    const column = makeLabelSprite(label, "#0f766e");
    column.scale.set(0.62, 0.31, 1);
    column.position.set(offset(count, index), 0.12, -half - 0.22);
    root.add(row, column);
  };

  forEach(labels, addRugLabels);

  const rig: MaterialRig = { tiles, materials };
  const dispose = () => forEach(values(materials), disposeMaterial);
  return { rig, dispose };
}

/** Ease every tile toward raised (in the relation) or flat, and dye it for its state. */
export function stepMaterial(rig: MaterialRig, raised: Set<string>, hover: string | null, miss: string | null) {
  const easeTile = (tile: MaterialTile) => {
    const { key, mesh, isDiagonal } = tile;
    const isOn = raised.has(key);
    const restHeight = isOn ? 1 : 0;
    tile.height += (restHeight - tile.height) * 0.14;
    const screenY = 1 + tile.height * LIFT;
    mesh.scale.y = screenY;
    mesh.position.y = MATERIAL_TOP + (TILE_HEIGHT * screenY) / 2;
    const raisedDye = isDiagonal ? rig.materials.diagonal : rig.materials.raised;
    const dye = isOn ? raisedDye : rig.materials.flat;
    const restingDye = key === hover ? rig.materials.hover : dye;
    mesh.material = key === miss ? rig.materials.miss : restingDye;
  };
  forEach(rig.tiles, easeTile);
}
