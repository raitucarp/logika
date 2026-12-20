import * as THREE from "three";
import { flatMap, map } from "lodash-es";
import { makeBlock, makeFigure, makeRisoMaterial, pickable, shadowed } from "../engine";
import type { GamePalette } from "../engine";
import { at } from "./layout";
import { hitVolume, retext, sign, SIZE, otherText } from "./sprites";

/** The stone stair into the plaza, Ebu Lalu's council seat and the news crier. */

const WOOD = "#8a5a36";
const STONE = "#9d927d";

const label = (text: string, { paper, ink }: GamePalette, background: string, size: number) =>
  sign(text, { color: paper, background, border: ink, size });

/** Phones: the props shrink around their (unchanged) signs, positions included. */
export function shrinkProps(group: THREE.Group, shrinkFactor: number) {
  const shrinkProp = (child: THREE.Object3D) => {
    const { scale, position } = child;
    if (child instanceof THREE.Sprite) return;
    scale.multiplyScalar(shrinkFactor);
    position.multiplyScalar(shrinkFactor);
  };
  group.children.forEach(shrinkProp);
}

const createHalve = (depthOffset: number) => {
  const pillar = makeBlock(0.3, 1.1, 0.3, { color: STONE, halftone: 0.5 }, 0.08);
  const cap = makeBlock(0.4, 0.12, 0.4, { color: STONE, halftone: 0.5 }, 0.04);
  cap.position.y = 1.1;
  const half = new THREE.Group();
  half.add(pillar, cap);
  half.position.copy(at(0, depthOffset));
  return half;
};

/** Two standing stones flanking the stair up into the plaza; newcomers queue beside it. */
export function makeGate(text: string, palette: GamePalette, ui: number, tagY: number) {
  const group = pickable(new THREE.Group(), { action: "gate" });
  const halves = map([-0.6, 0.6], createHalve);
  const tag = label(text, palette, palette.clay, otherText(SIZE.gate, ui));
  tag.position.y = tagY;
  group.add(tag, hitVolume(0.9, 1.6), ...halves);
  return { group };
}

/** Ebu Lalu's council seat: a thatched shelter, the elder, and the drum that sounds for every council. */
export function makeElder(text: string, palette: GamePalette, ui: number, tagY: number) {
  const { paper, ink, gold, nila } = palette;
  const group = pickable(new THREE.Group(), { action: "check" });
  const floor = makeBlock(1.1, 0.14, 1.1, { color: WOOD, halftone: 0.4 }, 0.05);
  const roof = shadowed(
    new THREE.Mesh(new THREE.ConeGeometry(0.9, 0.8, 4), makeRisoMaterial({ color: "#9a7442", halftone: 0.5 }))
  );
  roof.rotation.y = Math.PI / 4;
  roof.position.y = 1.38;
  const postGeometry = new THREE.CylinderGeometry(0.035, 0.035, 1.05, 6);
  const postMaterial = makeRisoMaterial({ color: WOOD });
  const createPostPair = (x: number) => {
    const createMesh = (z: number) => {
      const mesh = shadowed(new THREE.Mesh(postGeometry, postMaterial));
      mesh.position.set(x, 0.65, z);
      return mesh;
    };
    return map([-0.44, 0.44], createMesh);
  };
  const posts = flatMap([-0.44, 0.44], createPostPair);
  const elder = makeFigure(paper, ink);
  elder.scale.setScalar(0.75);
  elder.position.set(-0.15, 0.14, -0.1);
  const drum = shadowed(
    new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 0.5, 10), makeRisoMaterial({ color: gold, halftone: 0.3 }))
  );
  drum.position.set(0.3, 0.75, 0.3);
  const tag = label(text, palette, nila, otherText(SIZE.elder, ui));
  tag.position.y = tagY;
  group.add(floor, roof, elder, drum, tag, hitVolume(0.65, 2.0), ...posts);
  const setSign = (text: string) =>
    retext(tag, text, { color: paper, background: nila, border: ink, size: otherText(SIZE.elder, ui) });
  return { group, drum, elder, setSign };
}

/** The news crier with his flag; the sign says after how many more housings the next news comes. */
export function makeMessenger(palette: GamePalette, ui: number, tagY: number) {
  const { clay, gold, paper, ink } = palette;
  const group = pickable(new THREE.Group(), { action: "kabar" });
  const figure = makeFigure(clay, gold);
  figure.scale.setScalar(0.66);
  const pole = shadowed(
    new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 1.2, 6), makeRisoMaterial({ color: WOOD }))
  );
  pole.position.set(0.22, 0.6, 0);
  const flag = makeBlock(0.34, 0.22, 0.02, { color: gold, halftone: 0.3 }, 0.01);
  flag.position.set(0.4, 0.98, 0);
  const tag = label(" ", palette, gold, otherText(SIZE.news, ui));
  tag.position.y = tagY;
  group.add(figure, pole, flag, tag, hitVolume(0.45, 1.4));
  const seen = { text: "" };
  const setNews = (text: string | null) => {
    const setNodeVisible = (node: THREE.Object3D) => (node.visible = text !== null);
    // The picker ignores only meshes that are themselves hidden, so hide every part.
    group.traverse(setNodeVisible);
    if (!text || text === seen.text) return;
    seen.text = text;
    retext(tag, text, { color: paper, background: gold, border: ink, size: otherText(SIZE.news, ui) });
  };
  return { group, figure, flag, setNews };
}
