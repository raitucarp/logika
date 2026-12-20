import * as THREE from "three";
import { flatMap, map, times } from "lodash-es";
import { makeBlock, makeFigure, makeRisoMaterial, makeTextSprite, pickable, shadowed } from "../engine";
import type { GamePalette } from "../engine";
import { boxAround, screenBox, towardCamera } from "./frame";
import { hitVolume } from "./stall";

/** Things on the right quay: the inspector's pavilion, the ribbon spool, the merchant and the reject post. */

const WOOD = "#8a5a36";
const SIGN = 0.48;

const sign = (text: string, { paper, ink }: GamePalette, background: string, size: number) => {
  const sprite = makeTextSprite(text, { color: paper, background, border: ink, size });
  sprite.material.depthTest = false;
  sprite.renderOrder = 7;
  return sprite;
};

/** Scales a sign sprite to `ui` times its built size (portrait phones). */
const sizer = ({ scale }: THREE.Sprite) => {
  const built = scale.clone();
  return (ui: number) => scale.set(built.x * ui, built.y * ui, 1);
};

/** The inspector's pavilion: a roofed table, the inspector, and the big stamp that comes down on every check. */
export function makeInspector(label: string, palette: GamePalette) {
  const { nila, clay, ink, gold, soga } = palette;
  const group = pickable(new THREE.Group(), { action: "check" });
  const floor = makeBlock(1.05, 0.12, 1.05, { color: WOOD, halftone: 0.4 }, 0.06);
  const roof = shadowed(
    new THREE.Mesh(new THREE.ConeGeometry(0.85, 0.42, 4), makeRisoMaterial({ color: nila, halftone: 0.3 }))
  );
  roof.rotation.y = Math.PI / 4;
  roof.position.y = 1.32;
  const postGeometry = new THREE.CylinderGeometry(0.035, 0.035, 1.0, 6);
  const postMaterial = makeRisoMaterial({ color: WOOD });
  const createPostPair = (x: number) => {
    const createMesh = (z: number) => {
      const mesh = shadowed(new THREE.Mesh(postGeometry, postMaterial));
      mesh.position.set(x, 0.62, z);
      return mesh;
    };
    return map([-0.42, 0.42], createMesh);
  };
  const posts = flatMap([-0.42, 0.42], createPostPair);
  const table = makeBlock(0.55, 0.36, 0.4, { color: clay, halftone: 0.4 }, 0.05);
  table.position.set(0.12, 0.12, 0.18);
  const figure = makeFigure(nila, ink);
  figure.position.set(-0.2, 0.12, -0.16);
  const stamp = new THREE.Group();
  const handle = shadowed(
    new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.06, 0.22, 8), makeRisoMaterial({ color: gold, metalness: 0.3 }))
  );
  handle.position.y = 0.15;
  const pad = makeBlock(0.2, 0.06, 0.2, { color: soga }, 0.03);
  stamp.add(handle, pad);
  stamp.position.set(0.12, 0.56, 0.18);
  const tag = sign(label, palette, nila, SIGN);
  towardCamera(tag.position.set(0, 1.9, 0));
  group.add(floor, roof, table, figure, stamp, tag, hitVolume(0.6, 2.0), ...posts);
  /** Pavilion (eaves to roof tip) and sign on screen, for tags to keep clear of. */
  const blockers = () => [boxAround(group.position, 0.88, 0.45, 1.28), screenBox([tag])];
  return { group, stamp, figure, setUi: sizer(tag), blockers };
}

/** The spool of ribbons: one coloured roll per ribbon still free. */
export function makeSpool(rolls: number, palette: GamePalette) {
  const { soga, nila, gold, sage } = palette;
  const group = new THREE.Group();
  const base = makeBlock(0.42, 0.08, 0.42, { color: WOOD, halftone: 0.4 }, 0.05);
  const peg = new THREE.Mesh(
    new THREE.CylinderGeometry(0.025, 0.025, rolls * 0.085 + 0.2, 6),
    makeRisoMaterial({ color: WOOD })
  );
  peg.position.y = (rolls * 0.085 + 0.2) / 2;
  const geometry = new THREE.CylinderGeometry(0.15, 0.15, 0.07, 16);
  const inks = [soga, nila, gold, sage];
  const createRoll = (index: number) => {
    const roll = shadowed(
      new THREE.Mesh(geometry, makeRisoMaterial({ color: inks[index % inks.length], halftone: 0.3 }))
    );
    roll.position.y = 0.12 + index * 0.085;
    return roll;
  };
  const stack = times(rolls, createRoll);
  group.add(base, peg, ...stack);
  return {
    group,
    setLeft: (remaining: number) => {
      const setMeshVisible = (mesh: THREE.Mesh<THREE.CylinderGeometry, THREE.MeshStandardMaterial>, index: number) =>
        (mesh.visible = index < remaining);
      return stack.forEach(setMeshVisible);
    },
  };
}

/** The merchant who brings the contract, beside a crate of goods. */
export function makeMerchant(palette: GamePalette) {
  const { clay, soga, gold } = palette;
  const group = new THREE.Group();
  const crate = makeBlock(0.4, 0.3, 0.4, { color: clay, halftone: 0.4 }, 0.05);
  crate.position.set(0.32, 0, 0.12);
  const figure = makeFigure(soga, gold);
  group.add(crate, figure);
  return { group, figure };
}

/** The reject post: a bamboo pole with a torn scroll and its sign. */
export function makeRejectPost(label: string, palette: GamePalette) {
  const { ink, paper, soga } = palette;
  const group = pickable(new THREE.Group(), { action: "reject" });
  const base = makeBlock(0.5, 0.1, 0.5, { color: ink, halftone: 0.4 }, 0.05);
  const pole = shadowed(
    new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.05, 1.0, 6), makeRisoMaterial({ color: "#c9a66b" }))
  );
  pole.position.y = 0.55;
  const scroll = makeBlock(0.36, 0.42, 0.05, { color: paper, halftone: 0.3 }, 0.02);
  scroll.position.set(0, 0.5, 0.06);
  scroll.rotation.set(0, Math.PI / 4, 0.12);
  const crossMaterial = makeRisoMaterial({ color: soga, emissive: soga, emissiveIntensity: 0.3 });
  const createBar = (angle: number) => {
    const bar = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.4, 0.07), crossMaterial);
    bar.position.set(0.03, 0.71, 0.09);
    bar.rotation.set(0, Math.PI / 4, angle);
    return bar;
  };
  const cross = map([0.7, -0.7], createBar);
  const tag = sign(label, palette, soga, SIGN);
  towardCamera(tag.position.set(0, 1.35, 0));
  group.add(base, pole, scroll, tag, hitVolume(0.45, 1.5), ...cross);
  /** Post and sign on screen, for tags to keep clear of. */
  const blockers = () => [boxAround(group.position, 0.38, 0.32, 0.9), screenBox([tag])];
  return { group, setUi: sizer(tag), blockers };
}
