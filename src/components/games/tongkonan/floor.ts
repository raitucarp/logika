import * as THREE from "three";
import { makeBlock, makeMarker, makeRisoMaterial, pickable } from "../engine";
import type { GamePalette } from "../engine";
import { addAll } from "@/lib/three-add";
import { makeCornerMarks, makeSills } from "./floor-parts";
import { type FloorPlan } from "./plan";
import { FLOOR, SIZE } from "./plan-sizes";
import { hitBox, label, retext } from "./sprites";
import type { Textures } from "./textures";
import { bar, flat, setMeshVisible } from "./floor-helpers";
import type { SetSignIndex } from "./floor-types";

/**
 * The square floor of the house under construction: a dark wooden deck
 * framed by sill beams, corner marks for laying panels, a top of m × m tiles (or dominoes when the tiles are paired, with the
 * leftover tile drawn in), translucent overlays for the overlap (gold, over
 * both panels) and the two bare corners (green, on the floor), halving
 * lines for the pairing, pulsing rings for picked pieces, a ghost panel for
 * the hovered corner, and the two signs behind the floor. The board (all
 * but the signs) zooms as one piece when a cut turns the overlap into the
 * new floor. Overlays are unit planes scaled to size by `view-floor.ts`.
 */

export const DECK = "#6b4a2e";
export const TILE = "#f1dfb4";
export const TILE_ALT = "#e2c48e";
export const TILE_LINE = "#6e4c2a";

export function makeFloorZone(plan: FloorPlan, palette: GamePalette, textures: Textures) {
  const { soga, sage, ink, nila, paper } = palette;
  const group = new THREE.Group();
  const floorLength = FLOOR;
  const deck = makeBlock(floorLength + 0.36, 0.25, floorLength + 0.36, { color: DECK, halftone: 0.35 }, 0.08);
  deck.position.y = -0.3;
  const sills = makeSills(floorLength);
  const corners = makeCornerMarks(floorLength, soga);
  const topMaterial = makeRisoMaterial({ color: "#ffffff", halftone: 0.12 });
  const top = new THREE.Mesh(new THREE.PlaneGeometry(floorLength, floorLength), topMaterial);
  top.rotation.x = -Math.PI / 2;
  top.position.y = 0.006;
  top.receiveShadow = true;
  const holder = pickable(new THREE.Group(), { floor: true });
  holder.add(hitBox(floorLength, 0.05, floorLength));

  const overlap = flat(palette.gold, 0.5, 0.215);
  const bare = [flat(sage, 0.55, 0.012), flat(sage, 0.55, 0.012)];
  const lines = [bar(ink), bar(ink)];
  lines[1].rotation.y = Math.PI / 2;
  const rings = { overlap: makeMarker(palette.gold, 0.5), bare: makeMarker(nila, 0.5), hover: makeMarker(ink, 0.5) };
  rings.overlap.position.y = 0.23;
  rings.bare.position.y = 0.03;
  rings.hover.position.y = 0.24;
  Object.values(rings).forEach(setMeshVisible);
  const ghostMaterial = new THREE.MeshBasicMaterial({
    color: soga,
    transparent: true,
    opacity: 0.28,
    depthWrite: false,
  });
  const ghost = new THREE.Mesh(new THREE.BoxGeometry(1, 0.1, 1), ghostMaterial);
  ghost.position.y = 0.05;
  ghost.visible = false;

  const style = (border: string) => ({ color: ink, background: paper, border, size: SIZE.sign });
  const signs = [label(" ", style(soga)), label(" ", style(palette.gold))];
  const placeSign = ({ scale, userData, position }: THREE.Sprite, index: number) => {
    scale.multiplyScalar(plan.textScale);
    userData.k = plan.textScale;
    position.set(0, plan.signs[index].y, plan.signs[index].z);
  };
  signs.forEach(placeSign);
  const board = addAll(
    new THREE.Group(),
    deck,
    ...sills,
    ...corners.marks,
    top,
    holder,
    overlap,
    ...bare,
    ...lines,
    rings.overlap,
    rings.bare,
    rings.hover,
    ghost
  );
  addAll(group, board, ...signs);

  const shown = { tiles: "", signs: ["", ""] };
  /** Floor tiles: `m` per side, drawn plain or as dominoes. */
  const setTiles = (tilesPerSide: number, hasPairs: boolean) => {
    const key = `${tilesPerSide}|${hasPairs}`;
    if (key === shown.tiles) return;
    shown.tiles = key;
    topMaterial.map = textures.get(tilesPerSide, { base: TILE, alt: TILE_ALT, line: TILE_LINE, hasPairs, odd: soga });
    topMaterial.needsUpdate = true;
  };
  const setSign = (index: SetSignIndex, text: string | null) => {
    signs[index].visible = text !== null;
    if (text === null || text === shown.signs[index]) return;
    shown.signs[index] = text;
    retext(signs[index], text, style(index === 0 ? soga : palette.gold));
  };
  /** Place a unit overlay (a flat plane) as a square of side `s` centred at (x, z). */
  const square = (mesh: THREE.Object3D, side: number | null, x = 0, z = 0) => {
    const { scale, position } = mesh;
    mesh.visible = side !== null && side > 0;
    if (side !== null && side > 0) {
      scale.set(side, side, 1);
      position.x = x;
      position.z = z;
    }
  };
  /** A ring around a square of side `s` (or hidden). */
  const ring = (mesh: THREE.Mesh, side: number | null, x = 0, z = 0) => {
    const { scale, position } = mesh;
    mesh.visible = side !== null && side > 0;
    if (side !== null && side > 0) {
      scale.setScalar(Math.max(0.3, side * 0.72) / 0.5);
      position.x = x;
      position.z = z;
    }
  };
  /** Halving lines through the middle of a square of side `s` centred at (x, z), at height y. */
  const setLines = (side: number | null, x = 0, z = 0, y = 0.02) => {
    const placeHalvingLine = (line: THREE.Mesh<THREE.BoxGeometry, THREE.MeshBasicMaterial>) => {
      const { scale, position } = line;
      line.visible = side !== null;
      scale.x = side ?? 1;
      position.set(x, y, z);
    };
    return lines.forEach(placeHalvingLine);
  };
  const setGhost = (side: number | null, x = 0, z = 0) => {
    ghost.visible = side !== null;
    if (side !== null) {
      ghost.scale.set(side, 1, side);
      ghost.position.set(x, 0.05, z);
    }
  };

  return { group, board, holder, overlap, bare, rings, corners, setTiles, setSign, square, ring, setLines, setGhost };
}

export type FloorZone = ReturnType<typeof makeFloorZone>;
