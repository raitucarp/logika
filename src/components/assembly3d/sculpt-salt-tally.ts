import * as THREE from "three";
import { forEach, range } from "lodash-es";
import { place } from "./sculpt-mirror-shelf";
import { rod } from "./sculpt-suar-materials";
import { DIKE_HEIGHT, SIDE, ZIG_ORDER, panAt, type SaltMaterials } from "./sculpt-salt-materials";
import { zigCode } from "@/components/formats/labs/zig-math";
import type { Pan } from "@/components/formats/labs/zig-math";

const BOARD = 512;
const CELL = BOARD / (SIDE + 1);

/** Paints Nurul's slate: the array of tally numbers, row heads 0 … 4 down the side, column heads along the top. */
function paintTally(): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = BOARD;
  canvas.height = BOARD;
  const context = canvas.getContext("2d");
  if (context) {
    context.fillStyle = "#26323a";
    context.fillRect(0, 0, BOARD, BOARD);
    context.strokeStyle = "rgba(240,236,226,0.35)";
    context.lineWidth = 3;
    const strokeGridLines = (index: number) => {
      context.beginPath();
      context.moveTo(index * CELL, 8);
      context.lineTo(index * CELL, BOARD - 8);
      context.moveTo(8, index * CELL);
      context.lineTo(BOARD - 8, index * CELL);
      context.stroke();
    };
    forEach(range(1, SIDE + 1), strokeGridLines);
    context.textAlign = "center";
    context.textBaseline = "middle";
    context.font = "bold 44px system-ui, sans-serif";
    const paintHeadNumbers = (index: number) => {
      context.fillStyle = "#e6be5c";
      context.fillText(String(index), (index + 1.5) * CELL, CELL / 2);
      context.fillText(String(index), CELL / 2, (index + 1.5) * CELL);
    };
    forEach(range(SIDE), paintHeadNumbers);
    context.fillStyle = "#f0ece2";
    const paintTallyRow = (index: number) => {
      const fillTextOtherIndex = (otherIndex: number) => {
        context.fillText(
          index + otherIndex < SIDE ? String(zigCode({ row: index, column: otherIndex })) : "…",
          (otherIndex + 1.5) * CELL,
          (index + 1.5) * CELL
        );
      };
      return forEach(range(SIDE), fillTextOtherIndex);
    };
    forEach(range(SIDE), paintTallyRow);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/** Nurul's tally slate on a bamboo easel, offset from the field towards the viewer. */
function makeTallySlate(materials: SaltMaterials) {
  const { bamboo, darkTeak } = materials;
  const group = new THREE.Group();
  const top = new THREE.Vector3(0, 0.62, 0);
  const placeEaselLeg = ([x, z]: number[]) => group.add(rod(bamboo, new THREE.Vector3(x, 0, z), top, 0.012));
  forEach(
    [
      [-0.2, 0.1],
      [0.2, 0.1],
      [0, -0.2],
    ],
    placeEaselLeg
  );
  const slate = new THREE.Group();
  slate.add(place(new THREE.BoxGeometry(0.5, 0.5, 0.025), darkTeak, 0, 0, -0.014));
  const face = new THREE.Mesh(
    new THREE.PlaneGeometry(0.46, 0.46),
    new THREE.MeshStandardMaterial({ map: paintTally(), roughness: 0.85 })
  );
  slate.add(face);
  slate.position.set(0, 0.4, 0.09);
  slate.rotation.x = -0.25;
  group.add(slate);
  return group;
}

/**
 * Step 5 · the heaps and the tally: in each of the fifteen pans of the first five diagonals a white heap of
 * salt, and beside the field Nurul's slate with the array 0, 1, 3, 6, 10 / 2, 4, 7, 11 / 5, 8, 12 / 9, 13 / 14.
 */
export function makeHeapsAndTally(materials: SaltMaterials, slateAt: THREE.Vector3) {
  const group = new THREE.Group();
  const heapGeometry = new THREE.ConeGeometry(0.11, 0.13, 9);
  const heapSaltOnPan = ({ row, column }: Pan) => {
    const at = panAt(row, column);
    group.add(place(heapGeometry, materials.salt, at.x, DIKE_HEIGHT * 0.32 + 0.065, at.z));
  };
  forEach(ZIG_ORDER, heapSaltOnPan);
  const slate = makeTallySlate(materials);
  slate.position.copy(slateAt);
  slate.rotation.y = -0.35;
  group.add(slate);
  return group;
}
