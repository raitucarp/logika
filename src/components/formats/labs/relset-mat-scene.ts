import * as THREE from "three";
import { flatMap, forEach, map, range, values } from "lodash-es";
import { cellKey } from "./relset-math";
import { makeLabelSprite } from "./three-label";

const STEP = 0.5;
const TILE = 0.42;
const TILE_H = 0.07;
const MAT_TOP = 0;
const LIFT = 3.6;

export interface MatTile {
  key: string;
  diagonal: boolean;
  mesh: THREE.Mesh;
  h: number;
}

export interface MatRig {
  tiles: MatTile[];
  mats: Record<"flat" | "raised" | "diagonal" | "hover" | "miss", THREE.MeshPhysicalMaterial>;
}

/** Pandan-leaf weave: alternating over/under strands drawn on a small canvas. */
function weaveTexture() {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 128;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    ctx.fillStyle = "#c9a96a";
    ctx.fillRect(0, 0, 128, 128);
    forEach(range(8), (r) =>
      forEach(range(8), (c) => {
        const over = (r + c) % 2 === 0;
        ctx.fillStyle = over ? "#d9bd80" : "#b38f52";
        ctx.fillRect(c * 16 + 1, r * 16 + 1, 14, 14);
        ctx.fillStyle = "rgba(90,60,20,0.25)";
        ctx.fillRect(over ? c * 16 + 1 : c * 16 + 7, over ? r * 16 + 7 : r * 16 + 1, over ? 14 : 2, over ? 2 : 14);
      })
    );
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(4, 4);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

const glaze = (color: number, emissive = 0x000000, emissiveIntensity = 0) =>
  new THREE.MeshPhysicalMaterial({ color, roughness: 0.32, clearcoat: 0.8, emissive, emissiveIntensity });

const offset = (count: number, idx: number) => (idx - (count - 1) / 2) * STEP;

/**
 * A square pandan mat whose rows (first coordinate) and columns (second coordinate) are the same
 * labelled set. Each cell is a tile; a raised, dyed tile is a pair that belongs to the relation.
 */
export function buildMatScene(scene: THREE.Scene, root: THREE.Group, labels: string[]) {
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
  base.position.y = MAT_TOP - 0.04;
  root.add(base);

  const mats: MatRig["mats"] = {
    flat: glaze(0xe2cb98),
    raised: glaze(0xe0603f, 0x5a1a0c, 0.25),
    diagonal: glaze(0xe6b54a, 0x6b4a10, 0.35),
    hover: glaze(0x7fd8e8, 0x1f6f7a, 0.5),
    miss: glaze(0x64748b, 0x111827, 0.2),
  };
  const geo = new THREE.BoxGeometry(TILE, TILE_H, TILE);
  const tiles = flatMap(range(count), (i) =>
    map(range(count), (j) => {
      const mesh = new THREE.Mesh(geo, mats.flat);
      mesh.position.set(offset(count, j), MAT_TOP + TILE_H / 2, offset(count, i));
      mesh.userData.key = cellKey(i, j);
      root.add(mesh);
      return { key: cellKey(i, j), diagonal: i === j, mesh, h: 0 };
    })
  );

  forEach(labels, (label, idx) => {
    const row = makeLabelSprite(label, "#c2412b");
    row.scale.set(0.62, 0.31, 1);
    row.position.set(-half - 0.3, 0.12, offset(count, idx));
    const col = makeLabelSprite(label, "#0f766e");
    col.scale.set(0.62, 0.31, 1);
    col.position.set(offset(count, idx), 0.12, -half - 0.22);
    root.add(row, col);
  });

  const rig: MatRig = { tiles, mats };
  const dispose = () => forEach(values(mats), (m) => m.dispose());
  return { rig, dispose };
}

/** Ease every tile toward raised (in the relation) or flat, and dye it for its state. */
export function stepMat(rig: MatRig, raised: Set<string>, hover: string | null, miss: string | null) {
  forEach(rig.tiles, (t) => {
    const on = raised.has(t.key);
    t.h += ((on ? 1 : 0) - t.h) * 0.14;
    const sy = 1 + t.h * LIFT;
    t.mesh.scale.y = sy;
    t.mesh.position.y = MAT_TOP + (TILE_H * sy) / 2;
    const dye = on ? (t.diagonal ? rig.mats.diagonal : rig.mats.raised) : rig.mats.flat;
    t.mesh.material = t.key === miss ? rig.mats.miss : t.key === hover ? rig.mats.hover : dye;
  });
}
