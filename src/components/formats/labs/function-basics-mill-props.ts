import * as THREE from "three";
import { map, times } from "lodash-es";

export const MILL_COLORS = {
  burlap: 0xc9a46a,
  rope: 0x7a5a32,
  ulin: 0x5b3a24,
  ulinLight: 0x8a5a34,
  rattan: 0xc79a4e,
  bamboo: 0xb9a35a,
  water: 0x3d7f78,
  paddle: 0x6b4a2c,
};

const standard = (color: number, roughness = 0.6, metalness = 0) =>
  new THREE.MeshStandardMaterial({ color, roughness, metalness });

const mesh = (geometry: THREE.BufferGeometry, material: THREE.Material, x = 0, y = 0, z = 0) => {
  const mesh = new THREE.Mesh(geometry, material);
  mesh.position.set(x, y, z);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  return mesh;
};

/** A name tag whose font shrinks so long names ("Karang Dukuh", "Banua Anyar") still fit the pill. */
function makeNameTag(text: string, background: string, foreground: string) {
  const canvas = document.createElement("canvas");
  canvas.width = 320;
  canvas.height = 112;
  const context = canvas.getContext("2d");
  if (context) {
    context.fillStyle = background;
    context.beginPath();
    context.roundRect(8, 14, 304, 84, 36);
    context.fill();
    context.font = "bold 44px system-ui, sans-serif";
    const size = Math.min(44, Math.floor((44 * 272) / Math.max(1, context.measureText(text).width)));
    context.font = `bold ${size}px system-ui, sans-serif`;
    context.fillStyle = foreground;
    context.textAlign = "center";
    context.textBaseline = "middle";
    context.fillText(text, 160, 57);
  }
  const sprite = new THREE.Sprite(
    new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(canvas), transparent: true })
  );
  sprite.scale.set(0.8, 0.28, 1);
  return sprite;
}

/** A ground halo ring that shows the picked sack, a jam, or a filled basket. */
export function makeHalo(inner: number, outer: number) {
  const material = new THREE.MeshBasicMaterial({
    color: 0xffffff,
    transparent: true,
    opacity: 0,
    depthWrite: false,
    side: THREE.DoubleSide,
  });
  const ring = new THREE.Mesh(new THREE.RingGeometry(inner, outer, 36), material);
  ring.rotation.x = -Math.PI / 2;
  return { ring, material };
}

/** A plump burlap sack of padi with a rope tie and a name tag; the body is the pick target. */
export function makeSack(id: string, name: string) {
  const group = new THREE.Group();
  const body = mesh(new THREE.SphereGeometry(0.2, 22, 16), standard(MILL_COLORS.burlap, 0.95), 0, 0.2, 0);
  body.scale.set(1, 1.25, 0.9);
  body.userData.pickKey = `d:${id}`;
  const neck = mesh(new THREE.CylinderGeometry(0.06, 0.1, 0.12, 14), standard(MILL_COLORS.burlap, 0.95), 0, 0.47, 0);
  const tie = mesh(new THREE.TorusGeometry(0.065, 0.018, 8, 18), standard(MILL_COLORS.rope, 0.8), 0, 0.46, 0);
  tie.rotation.x = Math.PI / 2;
  const tuft = mesh(new THREE.ConeGeometry(0.07, 0.09, 10), standard(0xe2c46a, 0.9), 0, 0.57, 0);
  const tag = makeNameTag(name, "#4a3016", "#f6ead2");
  tag.position.y = 0.82;
  group.add(body, neck, tie, tuft, tag);
  return { group, body };
}

const createBand = (y: number) => {
  const band = mesh(new THREE.TorusGeometry(0.22 + y * 0.3, 0.008, 6, 32), standard(0x8f6a32, 0.8), 0, y, 0);
  band.rotation.x = Math.PI / 2;
  return band;
};

/** A woven rattan bakul: an open basket wider at the rim, with a rim band and a name tag in front. */
export function makeBakul(id: string, name: string) {
  const group = new THREE.Group();
  const rattan = standard(MILL_COLORS.rattan, 0.85);
  rattan.side = THREE.DoubleSide;
  const wall = mesh(new THREE.CylinderGeometry(0.3, 0.2, 0.34, 26, 1, true), rattan, 0, 0.17, 0);
  wall.userData.pickKey = `c:${id}`;
  const floor = mesh(new THREE.CircleGeometry(0.2, 26), rattan, 0, 0.01, 0);
  floor.rotation.x = -Math.PI / 2;
  const rim = mesh(new THREE.TorusGeometry(0.3, 0.025, 8, 32), standard(MILL_COLORS.ulinLight, 0.6), 0, 0.34, 0);
  rim.rotation.x = Math.PI / 2;
  const bands = map([0.1, 0.22], createBand);
  const tag = makeNameTag(name, "#1f4f4a", "#f2fbf8");
  tag.position.set(0, 0.16, 0.46);
  group.add(wall, floor, rim, ...bands, tag);
  return { group, wall };
}

const createPaddle = (index: number) => {
  const angle = (index * 2 * Math.PI) / 12;
  const otherMesh = mesh(
    new THREE.BoxGeometry(0.32, 0.05, 0.4),
    standard(MILL_COLORS.paddle, 0.75),
    Math.cos(angle) * 0.98,
    Math.sin(angle) * 0.98,
    0
  );
  otherMesh.rotation.z = angle + Math.PI / 2;
  return otherMesh;
};

/** The kincir: an ulin water wheel with paddles, turning on an axle along z. Returns the spinning part. */
export function makeWheel() {
  const group = new THREE.Group();
  const wood = standard(MILL_COLORS.ulin, 0.7);
  const spin = new THREE.Group();
  const createRim = (z: number) => mesh(new THREE.TorusGeometry(0.95, 0.04, 8, 40), wood, 0, 0, z);
  const rims = map([-0.16, 0.16], createRim);
  const createSpoke = (index: number) => {
    const otherMesh = mesh(new THREE.BoxGeometry(0.05, 1.9, 0.05), wood);
    otherMesh.rotation.z = (index * Math.PI) / 8;
    return otherMesh;
  };
  const spokes = times(8, createSpoke);
  const paddles = times(12, createPaddle);
  const hub = mesh(new THREE.CylinderGeometry(0.1, 0.1, 0.5, 16), standard(0x3a2a1c, 0.5, 0.3));
  hub.rotation.x = Math.PI / 2;
  spin.add(...rims, ...spokes, ...paddles, hub);
  const createWheelPost = (z: number) => mesh(new THREE.BoxGeometry(0.1, 1.3, 0.1), wood, 0, -0.45, z);
  const posts = map([-0.32, 0.32], createWheelPost);
  group.add(spin, ...posts);
  return { group, spin };
}
