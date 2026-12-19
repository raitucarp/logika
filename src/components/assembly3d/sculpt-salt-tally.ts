import * as THREE from "three";
import { forEach, range } from "lodash-es";
import { place } from "./sculpt-mirror-shelf";
import { rod } from "./sculpt-suar-mats";
import { DIKE_H, SIDE, ZIG_ORDER, panAt, type SaltMats } from "./sculpt-salt-mats";
import { zigCode } from "@/components/formats/labs/zig-math";

const BOARD = 512;
const CELL = BOARD / (SIDE + 1);

/** Paints Nurul's slate: the array of tally numbers, row heads 0 … 4 down the side, column heads along the top. */
function paintTally(): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = BOARD;
  canvas.height = BOARD;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    ctx.fillStyle = "#26323a";
    ctx.fillRect(0, 0, BOARD, BOARD);
    ctx.strokeStyle = "rgba(240,236,226,0.35)";
    ctx.lineWidth = 3;
    forEach(range(1, SIDE + 1), (i) => {
      ctx.beginPath();
      ctx.moveTo(i * CELL, 8);
      ctx.lineTo(i * CELL, BOARD - 8);
      ctx.moveTo(8, i * CELL);
      ctx.lineTo(BOARD - 8, i * CELL);
      ctx.stroke();
    });
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.font = "bold 44px system-ui, sans-serif";
    forEach(range(SIDE), (i) => {
      ctx.fillStyle = "#e6be5c";
      ctx.fillText(String(i), (i + 1.5) * CELL, CELL / 2);
      ctx.fillText(String(i), CELL / 2, (i + 1.5) * CELL);
    });
    ctx.fillStyle = "#f0ece2";
    forEach(range(SIDE), (n) =>
      forEach(range(SIDE), (m) => {
        ctx.fillText(n + m < SIDE ? String(zigCode({ n, m })) : "…", (m + 1.5) * CELL, (n + 1.5) * CELL);
      })
    );
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/** Nurul's tally slate on a bamboo easel, offset from the field towards the viewer. */
function makeTallySlate(mats: SaltMats) {
  const { bamboo, darkTeak } = mats;
  const group = new THREE.Group();
  const top = new THREE.Vector3(0, 0.62, 0);
  forEach([[-0.2, 0.1], [0.2, 0.1], [0, -0.2]], ([x, z]) => group.add(rod(bamboo, new THREE.Vector3(x, 0, z), top, 0.012)));
  const slate = new THREE.Group();
  slate.add(place(new THREE.BoxGeometry(0.5, 0.5, 0.025), darkTeak, 0, 0, -0.014));
  const face = new THREE.Mesh(new THREE.PlaneGeometry(0.46, 0.46), new THREE.MeshStandardMaterial({ map: paintTally(), roughness: 0.85 }));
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
export function makeHeapsAndTally(mats: SaltMats, slateAt: THREE.Vector3) {
  const group = new THREE.Group();
  const heapGeo = new THREE.ConeGeometry(0.11, 0.13, 9);
  forEach(ZIG_ORDER, ({ n, m }) => {
    const at = panAt(n, m);
    group.add(place(heapGeo, mats.salt, at.x, DIKE_H * 0.32 + 0.065, at.z));
  });
  const slate = makeTallySlate(mats);
  slate.position.copy(slateAt);
  slate.rotation.y = -0.35;
  group.add(slate);
  return group;
}
