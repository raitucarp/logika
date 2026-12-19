import * as THREE from "three";
import { forEach, range } from "lodash-es";

/** Drawer cell size, depth and how far an open drawer slides out (scene units). */
export const CELL_W = 0.46;
export const CELL_H = 0.32;
export const DEPTH = 0.5;
export const OPEN = 0.4;
export const PLINTH = 0.16;

export const mesh = (geo: THREE.BufferGeometry, mat: THREE.Material, x: number, y: number, z: number) => {
  const m = new THREE.Mesh(geo, mat);
  m.position.set(x, y, z);
  return m;
};

/** Font size as a share of a tag's height: a tag `h` px tall on screen shows text of `TAG_FONT · h` CSS px. */
export const TAG_FONT = 0.69;
const TAG_PX = 128;

/** A small number tag that can be repainted (drawer codes, compartment codes, axis numbers); `aspect` = width / height. */
export interface PaiTag {
  readonly sprite: THREE.Sprite;
  readonly aspect: number;
  readonly paint: (text: string, bg?: string) => void;
}

export function makeTag(bg: string, fg: string, aspect = 1.5): PaiTag {
  const w = Math.round(TAG_PX * aspect);
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = TAG_PX;
  const ctx = canvas.getContext("2d");
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  const paint = (text: string, fill = bg) => {
    if (!ctx) return;
    ctx.clearRect(0, 0, w, TAG_PX);
    ctx.fillStyle = fill;
    ctx.beginPath();
    ctx.roundRect(4, 4, w - 8, TAG_PX - 8, 24);
    ctx.fill();
    ctx.lineWidth = 5;
    ctx.strokeStyle = "rgba(59,36,20,0.55)";
    ctx.stroke();
    ctx.fillStyle = fg;
    ctx.font = `bold ${Math.round(TAG_PX * TAG_FONT)}px system-ui, sans-serif`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(text, w / 2, TAG_PX / 2 + 4);
    tex.needsUpdate = true;
  };
  const sprite = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true, depthTest: false }));
  sprite.scale.set(0.2 * aspect, 0.2, 1);
  sprite.renderOrder = 5;
  return { sprite, aspect, paint };
}

/** Sizes a tag so it is `height` scene units tall. */
export const sizeTag = ({ sprite, aspect }: PaiTag, height: number) => sprite.scale.set(height * aspect, height, 1);

/** Dried herbs: a heap of small irregular lumps of one colour inside a box of width w. */
export function herbHeap(color: number, w: number, d: number, seed: number, count = 7) {
  const g = new THREE.Group();
  const mat = new THREE.MeshStandardMaterial({ color, roughness: 0.95, flatShading: true });
  forEach(range(count), (i) => {
    const r = 0.025 + ((seed + i * 3) % 4) * 0.006;
    const lump = mesh(new THREE.DodecahedronGeometry(r, 0), mat, ((i % 4) / 3 - 0.5) * w * 0.7, r * 0.8, (Math.floor(i / 4) - 0.5) * d * 0.45);
    lump.rotation.set(i, seed + i, 0);
    g.add(lump);
  });
  return g;
}

/** Herb colours: chrysanthemum, ginseng, wolfberry, cinnamon, mint, liquorice. */
export const HERBS = [0xe8c14e, 0xd9c08f, 0xc0392b, 0x8a4b2a, 0x5f8f4e, 0xb88a4a];

export interface DrawerMeshes {
  readonly group: THREE.Group;
  readonly front: THREE.Mesh;
  readonly frontMat: THREE.MeshStandardMaterial;
  readonly herbs: THREE.Group;
  readonly dividers: THREE.Group;
}

/** One drawer: a carved front with a brass ring pull and a paper slip, an open box behind it, herbs, and (hidden) the inner dividers. */
export function makeDrawer(wood: THREE.Material, inner: THREE.Material, brass: THREE.Material, paper: THREE.Material, compartments: number, seed: number): DrawerMeshes {
  const g = new THREE.Group();
  const w = CELL_W - 0.04;
  const h = CELL_H - 0.04;
  const frontMat = new THREE.MeshStandardMaterial({ color: 0x8a5a33, roughness: 0.6, emissive: 0xffb84d, emissiveIntensity: 0 });
  const front = mesh(new THREE.BoxGeometry(w, h, 0.03), frontMat, 0, 0, 0);
  const ring = mesh(new THREE.TorusGeometry(0.03, 0.007, 8, 18), brass, 0, -h * 0.22, 0.03);
  g.add(front, ring, mesh(new THREE.BoxGeometry(0.03, 0.02, 0.02), brass, 0, -h * 0.22 + 0.03, 0.02));
  g.add(mesh(new THREE.PlaneGeometry(w * 0.5, h * 0.3), paper, 0, h * 0.18, 0.016));
  const bw = w - 0.03;
  const bd = DEPTH - 0.06;
  g.add(mesh(new THREE.BoxGeometry(bw, 0.012, bd), inner, 0, -h / 2 + 0.01, -bd / 2));
  forEach([-1, 1], (s) => g.add(mesh(new THREE.BoxGeometry(0.012, h * 0.7, bd), wood, (s * bw) / 2, -h * 0.15, -bd / 2)));
  g.add(mesh(new THREE.BoxGeometry(bw, h * 0.7, 0.012), wood, 0, -h * 0.15, -bd));

  const herbs = herbHeap(HERBS[seed % HERBS.length], bw, bd, seed);
  herbs.position.set(0, -h / 2 + 0.016, -bd / 2);
  const dividers = new THREE.Group();
  forEach(range(1, compartments), (k) => dividers.add(mesh(new THREE.BoxGeometry(0.01, h * 0.5, bd), wood, -bw / 2 + (k * bw) / compartments, -h * 0.25, -bd / 2)));
  forEach(range(compartments), (k) => {
    const heap = herbHeap(HERBS[(seed + k + 1) % HERBS.length], bw / compartments, bd, seed + k, 4);
    heap.scale.set(0.6, 1, 1);
    heap.position.set(-bw / 2 + ((k + 0.5) * bw) / compartments, -h / 2 + 0.016, -bd / 2);
    dividers.add(heap);
  });
  dividers.visible = false;
  g.add(herbs, dividers);
  return { group: g, front, frontMat, herbs, dividers };
}

/** Where compartment k of a drawer sits along its width (drawer-local x). */
export const compartmentX = (k: number, compartments: number) => {
  const bw = CELL_W - 0.07;
  return -bw / 2 + ((k + 0.5) * bw) / compartments;
};
