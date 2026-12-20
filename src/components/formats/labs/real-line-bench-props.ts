import * as THREE from "three";
import { forEach, map, range } from "lodash-es";

/** Everything on the bench a learner can point at. */
export type BenchKey = "floor" | "firstPanel" | "secondPanel" | "overlap" | "cornerL" | "cornerR" | "batten" | "ruler";

export const box = (
  width: number,
  height: number,
  depth: number,
  material: THREE.Material,
  x: number,
  y: number,
  z: number
) => {
  const mesh = new THREE.Mesh(new THREE.BoxGeometry(width, height, depth), material);
  mesh.position.set(x, y, z);
  return mesh;
};

/** A material of its own (so a hover glow lights only that part). */
export const standard = (color: number, extra: THREE.MeshStandardMaterialParameters = {}) =>
  new THREE.MeshStandardMaterial({ color, roughness: 0.7, ...extra });

/**
 * A carved Toraja panel face: red ground, black and yellow bands round the edge, and rows of the pa'barre allo
 * sun disc and interlocking hooks in white, yellow and black (the four colours of passura' carving).
 */
export function carvedTexture(ground: string, accent: string) {
  const size = 256;
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const context = canvas.getContext("2d");
  if (context) {
    context.fillStyle = ground;
    context.fillRect(0, 0, size, size);
    const drawBorderBand = ([inset, color]:
      readonly [0, "#1d1712"] | readonly [10, string] | readonly [18, "#1d1712"]) => {
      context.strokeStyle = color;
      context.lineWidth = 8;
      context.strokeRect(inset + 4, inset + 4, size - 2 * inset - 8, size - 2 * inset - 8);
    };
    forEach(
      [
        [0, "#1d1712"],
        [10, accent],
        [18, "#1d1712"],
      ] as const,
      drawBorderBand
    );
    const drawMotifRow = (index: number) => {
      const drawSunMotif = (otherIndex: number) => {
        const centerX = 64 + index * 64;
        const centerY = 64 + otherIndex * 64;
        context.fillStyle = "#1d1712";
        context.beginPath();
        context.arc(centerX, centerY, 22, 0, Math.PI * 2);
        context.fill();
        context.strokeStyle = accent;
        context.lineWidth = 5;
        const drawSunRay = (index: number) => {
          const angle = (index * Math.PI) / 4;
          context.beginPath();
          context.moveTo(centerX + 9 * Math.cos(angle), centerY + 9 * Math.sin(angle));
          context.lineTo(centerX + 19 * Math.cos(angle), centerY + 19 * Math.sin(angle));
          context.stroke();
        };
        forEach(range(8), drawSunRay);
        context.fillStyle = "#f4ead6";
        context.beginPath();
        context.arc(centerX, centerY, 6, 0, Math.PI * 2);
        context.fill();
      };
      return forEach(range(3), drawSunMotif);
    };
    forEach(range(3), drawMotifRow);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/** A square outline of four thin bars round (x, z) with side w, lying at height y. */
export function frame(width: number, material: THREE.Material, x: number, y: number, z: number, bar = 0.025) {
  const group = new THREE.Group();
  const addFrameBars = (side: number) => {
    group.add(box(width + bar, bar, bar, material, x, y, z + (side * width) / 2));
    group.add(box(bar, bar, width + bar, material, x + (side * width) / 2, y, z));
  };
  forEach([-1, 1], addFrameBars);
  return group;
}

/** A flat, nearly invisible square used only to catch the pointer over a region. */
export function hitPlane(
  width: number,
  x: number,
  y: number,
  z: number,
  key: BenchKey,
  color = 0xffffff,
  opacity = 0.001
) {
  const mesh = new THREE.Mesh(
    new THREE.PlaneGeometry(width, width),
    standard(color, { transparent: true, opacity, depthWrite: false })
  );
  mesh.rotation.x = -Math.PI / 2;
  mesh.position.set(x, y, z);
  mesh.userData.key = key;
  return mesh;
}

/** The packed-earth yard of the carpenters, warm light, and the low stilts under the floor. */
export function addYard(scene: THREE.Scene, root: THREE.Group, floorX: number, half: number) {
  scene.add(new THREE.HemisphereLight(0xfff4e2, 0x9a7a52, 1.7));
  const sun = new THREE.DirectionalLight(0xffe7c2, 1.5);
  sun.position.set(-3, 6, 4);
  scene.add(sun);
  const ground = new THREE.Mesh(new THREE.CircleGeometry(14, 48), standard(0xd9c29a, { roughness: 0.95 }));
  ground.rotation.x = -Math.PI / 2;
  ground.position.y = -0.36;
  const post = standard(0x5a3a22);
  const createFloorPost = ([screenX, size]: number[]) =>
    box(0.12, 0.3, 0.12, post, floorX + screenX * (half - 0.12), -0.2, size * (half - 0.12));
  root.add(
    ground,
    ...map(
      [
        [-1, -1],
        [-1, 1],
        [1, -1],
        [1, 1],
      ],
      createFloorPost
    )
  );
}
