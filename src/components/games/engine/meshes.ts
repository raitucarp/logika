import * as THREE from "three";
import { times } from "lodash-es";
import { makeRisoMaterial, type RisoOptions } from "./shaders/riso-material";
import { makePulseMaterial } from "./shaders/fx-materials";

/** Mark an object as pickable and attach game data to it. */
export function pickable<T extends THREE.Object3D>(obj: T, data: Record<string, unknown>): T {
  Object.assign(obj.userData, { pick: true, ...data });
  return obj;
}

export function shadowed<T extends THREE.Object3D>(obj: T, cast = true, receive = true): T {
  obj.traverse((child) => {
    child.castShadow = cast;
    child.receiveShadow = receive;
  });
  return obj;
}

/** Rounded-edge block, the basic building piece of every board. */
export function makeBlock(w: number, h: number, d: number, opts: RisoOptions, bevel = 0.06) {
  const shape = new THREE.Shape();
  const r = Math.min(bevel, w / 2, d / 2);
  shape.moveTo(-w / 2 + r, -d / 2);
  shape.lineTo(w / 2 - r, -d / 2);
  shape.quadraticCurveTo(w / 2, -d / 2, w / 2, -d / 2 + r);
  shape.lineTo(w / 2, d / 2 - r);
  shape.quadraticCurveTo(w / 2, d / 2, w / 2 - r, d / 2);
  shape.lineTo(-w / 2 + r, d / 2);
  shape.quadraticCurveTo(-w / 2, d / 2, -w / 2, d / 2 - r);
  shape.lineTo(-w / 2, -d / 2 + r);
  shape.quadraticCurveTo(-w / 2, -d / 2, -w / 2 + r, -d / 2);
  const geo = new THREE.ExtrudeGeometry(shape, { depth: h, bevelEnabled: true, bevelSize: r * 0.6, bevelThickness: r * 0.6, bevelSegments: 2 });
  geo.rotateX(-Math.PI / 2);
  return shadowed(new THREE.Mesh(geo, makeRisoMaterial(opts)));
}

/** A board of `cols × rows` tiles centred on integer coordinates, with a plinth. */
export function makeBoard(cols: number, rows: number, top: string, side: string) {
  const group = new THREE.Group();
  const plinth = makeBlock(cols + 0.6, 0.5, rows + 0.6, { color: side, halftone: 0.4 }, 0.18);
  plinth.position.set((cols - 1) / 2, -0.62, (rows - 1) / 2);
  const surface = new THREE.Mesh(
    new THREE.BoxGeometry(cols, 0.12, rows),
    makeRisoMaterial({ color: top, grid: true, halftone: 0.22 })
  );
  surface.position.set((cols - 1) / 2, -0.06, (rows - 1) / 2);
  surface.receiveShadow = true;
  group.add(plinth, surface);
  return group;
}

/** Flat pulsing ring that marks a tile or object. */
export function makeMarker(color: string, radius = 0.42) {
  const ring = new THREE.Mesh(new THREE.RingGeometry(radius * 0.72, radius, 40), makePulseMaterial(color));
  ring.rotation.x = -Math.PI / 2;
  ring.position.y = 0.02;
  ring.renderOrder = 2;
  return ring;
}

export interface TextSpriteOptions {
  color?: string;
  background?: string;
  border?: string;
  size?: number;
  font?: string;
}

/** Camera-facing text label drawn to a canvas texture. */
export function makeTextSprite(text: string, opts: TextSpriteOptions = {}) {
  const size = opts.size ?? 0.42;
  const fontPx = 64;
  const font = `700 ${fontPx}px ${opts.font ?? "'Plus Jakarta Sans', system-ui, sans-serif"}`;
  const measure = document.createElement("canvas").getContext("2d");
  if (measure) measure.font = font;
  const textWidth = measure ? measure.measureText(text).width : fontPx * text.length * 0.6;
  const canvas = document.createElement("canvas");
  canvas.width = Math.ceil(textWidth + fontPx * 0.9);
  canvas.height = Math.ceil(fontPx * 1.5);
  const ctx = canvas.getContext("2d");
  if (ctx) {
    if (opts.background) {
      ctx.fillStyle = opts.background;
      ctx.beginPath();
      ctx.roundRect(4, 4, canvas.width - 8, canvas.height - 8, canvas.height / 2.4);
      ctx.fill();
      if (opts.border) {
        ctx.strokeStyle = opts.border;
        ctx.lineWidth = 5;
        ctx.stroke();
      }
    }
    ctx.font = font;
    ctx.fillStyle = opts.color ?? "#181c26";
    ctx.strokeStyle = ctx.fillStyle;
    ctx.lineWidth = 2.5; // thickens hairline glyphs such as ℕ ℤ ℚ ℝ 𝔹
    ctx.lineJoin = "round";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.strokeText(text, canvas.width / 2, canvas.height / 2 + 3);
    ctx.fillText(text, canvas.width / 2, canvas.height / 2 + 3);
  }
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 4;
  const sprite = new THREE.Sprite(new THREE.SpriteMaterial({ map: texture, transparent: true, depthWrite: false }));
  sprite.scale.set((size * canvas.width) / canvas.height, size, 1);
  sprite.renderOrder = 5;
  return sprite;
}

/** Low tropical tree for scenery: trunk plus stacked leaf cones. */
export function makeTree(leaf: string, trunk: string, height = 1.4) {
  const group = new THREE.Group();
  const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.09, height * 0.5, 8), makeRisoMaterial({ color: trunk }));
  stem.position.y = height * 0.25;
  group.add(stem);
  times(3, (i) => {
    const cone = new THREE.Mesh(
      new THREE.ConeGeometry(0.42 - i * 0.1, height * 0.38, 9),
      makeRisoMaterial({ color: leaf, halftone: 0.45 })
    );
    cone.position.y = height * (0.45 + i * 0.18);
    group.add(cone);
  });
  return shadowed(group);
}
