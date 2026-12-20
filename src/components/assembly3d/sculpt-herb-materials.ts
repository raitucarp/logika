import * as THREE from "three";
import { flatMap, forEach, map, range } from "lodash-es";
import type { SharedSurfacePack } from "./types";
import { createBadgeMaterials, type BadgeMaterials } from "./sculpt-badge-materials";
import { place } from "./sculpt-mirror-shelf";

interface PaintFloorTileInput {
  row: number;
  column: number;
}

/** Materials of Engkong Liong's herbal shop: the teak/rattan bundle plus drawer fronts, paper, porcelain, thread and floor tiles. */
export interface HerbMaterials extends BadgeMaterials {
  readonly front: THREE.MeshStandardMaterial;
  readonly inner: THREE.MeshStandardMaterial;
  readonly paper: THREE.MeshStandardMaterial;
  readonly thread: THREE.MeshStandardMaterial;
  readonly porcelain: THREE.MeshStandardMaterial[];
  readonly tiles: THREE.MeshStandardMaterial;
  readonly bead: THREE.MeshStandardMaterial;
}

/** The cabinet: five rows and five columns of drawers, each cell this wide and tall, this deep. */
export const SIZE = 5;
export const CELL_WIDTH = 0.36;
export const CELL_HEIGHT = 0.28;
export const DEPTH = 0.42;
export const PLINTH = 0.12;
export const CAB_WIDTH = SIZE * CELL_WIDTH;
export const CAB_HEIGHT = SIZE * CELL_HEIGHT;
/** The running example: drawer ⟨1, 2⟩ (code 7) and the four inner compartments of the ℕ³ drawer. */
export const PICK = { first: 1, second: 2 };
export const COMPARTMENTS = 4;

/** x of column m and y of row n (row 0 at the top) in cabinet coordinates, floor at y = 0, fronts at z = DEPTH / 2. */
export const cellX = (column: number) => (column - (SIZE - 1) / 2) * CELL_WIDTH;
export const cellY = (row: number) => PLINTH + (SIZE - 1 - row) * CELL_HEIGHT + CELL_HEIGHT / 2;

const createCell = (index: number) => {
  const describeCabinetCell = (otherIndex: number) => ({ row: index, column: otherIndex });
  return map(range(SIZE), describeCabinetCell);
};
export const cells = flatMap(range(SIZE), createCell);

type DrawFunction = (context: CanvasRenderingContext2D) => void;

const canvasTex = (width: number, height: number, draw: DrawFunction) => {
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const context = canvas.getContext("2d");
  if (context) draw(context);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
};

const describeTileRow = (index: number) => {
  const describeCabinetCell = (otherIndex: number) => ({ row: index, column: otherIndex });
  return map(range(4), describeCabinetCell);
};

const cells4 = flatMap(range(4), describeTileRow);

const paintTileFloor = (context: CanvasRenderingContext2D) => {
  context.fillStyle = "#9a4a32";
  context.fillRect(0, 0, 256, 256);
  context.strokeStyle = "#6b2f1f";
  context.lineWidth = 4;
  context.fillStyle = "#e9d6b0";
  const paintFloorTile = ({ row, column }: PaintFloorTileInput) => {
    context.strokeRect(row * 64, column * 64, 64, 64);
    context.beginPath();
    context.moveTo(row * 64 + 32, column * 64 + 14);
    context.lineTo(row * 64 + 50, column * 64 + 32);
    context.lineTo(row * 64 + 32, column * 64 + 50);
    context.lineTo(row * 64 + 14, column * 64 + 32);
    context.closePath();
    context.fill();
  };
  forEach(cells4, paintFloorTile);
};

/** Old Semarang floor tiles: terracotta squares with a cream diamond in each. */
const tileTexture = () => canvasTex(256, 256, paintTileFloor);

const createMeshStandardMaterial = (color: number) => new THREE.MeshStandardMaterial({ color, roughness: 0.25 });

export function createHerbMaterials(surface: SharedSurfacePack): HerbMaterials {
  const tiles = tileTexture();
  tiles.wrapS = THREE.RepeatWrapping;
  tiles.wrapT = THREE.RepeatWrapping;
  tiles.repeat.set(3, 3);
  return {
    ...createBadgeMaterials(surface),
    front: new THREE.MeshStandardMaterial({ color: 0x8a5a33, roughness: 0.6 }),
    inner: new THREE.MeshStandardMaterial({ color: 0xc89b6a, roughness: 0.85 }),
    paper: new THREE.MeshStandardMaterial({ color: 0xf1e3c4, roughness: 0.9, side: THREE.DoubleSide }),
    thread: new THREE.MeshStandardMaterial({
      color: 0xc0392b,
      roughness: 0.5,
      emissive: 0x5a120a,
      emissiveIntensity: 0.3,
    }),
    porcelain: map([0x2f5d8a, 0x8a2f2f, 0x2f6f5a], createMeshStandardMaterial),
    tiles: new THREE.MeshStandardMaterial({ map: tiles, roughness: 0.75 }),
    bead: new THREE.MeshStandardMaterial({ color: 0x5b3a22, roughness: 0.4 }),
  };
}

/** A small paper slip with a number on it (codes and triangular numbers), facing +z. */
export function numberSlip(text: string, background: string, width = 0.16, height = 0.09) {
  const paintSlipNumber = (context: CanvasRenderingContext2D) => {
    context.fillStyle = background;
    context.fillRect(0, 0, 128, 72);
    context.strokeStyle = "#5b3a22";
    context.lineWidth = 5;
    context.strokeRect(3, 3, 122, 66);
    context.fillStyle = "#2a1a10";
    context.font = "bold 46px Georgia, serif";
    context.textAlign = "center";
    context.textBaseline = "middle";
    context.fillText(text, 64, 39);
  };
  const tex = canvasTex(128, 72, paintSlipNumber);
  return place(
    new THREE.PlaneGeometry(width, height),
    new THREE.MeshStandardMaterial({ map: tex, roughness: 0.8 }),
    0,
    0,
    0
  );
}

/** A thin rod between two points (threads, abacus rods). */
export function rod(material: THREE.Material, from: THREE.Vector3, to: THREE.Vector3, radius = 0.008) {
  const mesh = place(new THREE.CylinderGeometry(radius, radius, from.distanceTo(to), 8), material, 0, 0, 0);
  mesh.position.copy(from).add(to).multiplyScalar(0.5);
  mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), to.clone().sub(from).normalize());
  return mesh;
}
