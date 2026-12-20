import * as THREE from "three";
import { map } from "lodash-es";
import { makeBlock, makeMarker, makeRisoMaterial, makeTextSprite, makeToken, pickable, shadowed } from "../engine";
import type { GamePalette } from "../engine";
import { boxAround, screenBox, towardCamera, type ScreenBox } from "./frame";
import type { StallSpecification } from "./types";

/**
 * A floating stall: a bamboo raft with four posts, a pyramid roof in the
 * stall's ink, its goods on the deck and its letter at the raft's left on
 * screen (stalls stacked in one screen column would cover a letter above
 * the roof). A wide invisible collar and the letter make it easy to click.
 */

export const ANCHOR_Y = 1.02;
export const LOOP_Y = 0.8;
const WOOD = "#a8743f";
const BAMBOO = "#c9a66b";
const LABEL_Y = 0.4;
/** Screen gap from the stall's centre to the letter's inner edge (past the raft and the eaves). */
const LABEL_GAP = 0.7;
/** Screen extent of raft and roof around the stall's centre. */
const BODY = { side: 0.66, below: 0.45, above: 0.86 };

export interface StallView {
  readonly id: string;
  readonly group: THREE.Group;
  readonly setSelected: (isOn: boolean) => void;
  /** Screen boxes of the stall's body and of its letter, for tags to keep clear of. */
  readonly blockers: () => ScreenBox[];
  /** Grows the letter (portrait phones). */
  readonly setUi: (ui: number) => void;
  readonly tick: (elapsed: number, index: number) => void;
}

/** Invisible but raycastable volume (the picker skips only `visible = false`). */
export const hitVolume = (radius: number, height: number) => {
  const mesh = new THREE.Mesh(
    new THREE.CylinderGeometry(radius, radius, height, 12),
    new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false, colorWrite: false })
  );
  mesh.position.y = height / 2;
  mesh.userData.noFrame = true;
  return mesh;
};

export function makeStall(specification: StallSpecification, color: string, palette: GamePalette): StallView {
  const { ink, paper, nila } = palette;
  const { id, at } = specification;
  const group = pickable(new THREE.Group(), { stall: id });
  const deck = new THREE.Group();
  const raft = makeBlock(0.9, 0.12, 0.9, { color: WOOD, halftone: 0.4 }, 0.05);
  raft.position.y = -0.04;
  const postGeometry = new THREE.CylinderGeometry(0.03, 0.03, 0.58, 6);
  const postMaterial = makeRisoMaterial({ color: BAMBOO, halftone: 0.3 });
  const createPost = ([x, z]: number[]) => {
    const post = shadowed(new THREE.Mesh(postGeometry, postMaterial));
    post.position.set(x, 0.37, z);
    return post;
  };
  const posts = map(
    [
      [-0.34, -0.34],
      [0.34, -0.34],
      [-0.34, 0.34],
      [0.34, 0.34],
    ],
    createPost
  );
  const roof = shadowed(
    new THREE.Mesh(new THREE.ConeGeometry(0.66, 0.36, 4), makeRisoMaterial({ color, halftone: 0.3 }))
  );
  roof.rotation.y = Math.PI / 4;
  roof.position.y = 0.84;
  const token = makeToken(specification.kind);
  token.position.y = 0.08;
  deck.add(raft, roof, token, ...posts);

  const label = makeTextSprite(id, { color: ink, background: paper, border: color, size: 0.42 });
  const labelSize = label.scale.clone();
  const setUi = (ui: number) => {
    label.scale.set(labelSize.x * ui, labelSize.y * ui, 1);
    const SQUARE_ROOT_OF_TWO = (LABEL_GAP + label.scale.x / 2) / Math.SQRT2;
    towardCamera(label.position.set(-SQUARE_ROOT_OF_TWO, LABEL_Y, SQUARE_ROOT_OF_TWO));
  };
  setUi(1);
  label.renderOrder = 7;
  label.material.depthTest = false;
  const ring = makeMarker(nila, 0.62);
  ring.position.y = 0.06;
  ring.visible = false;
  group.add(deck, label, ring, hitVolume(0.58, 1.75));
  group.position.set(at[0], 0, at[1]);

  return {
    id,
    group,
    setSelected: (isOn) => (ring.visible = isOn),
    setUi,
    blockers: () => [boxAround(group.position, BODY.side, BODY.below, BODY.above), screenBox([label])],
    tick: (elapsed, index) => {
      deck.position.y = Math.sin(elapsed * 1.6 + index * 1.7) * 0.025;
      deck.rotation.z = Math.sin(elapsed * 1.1 + index) * 0.015;
    },
  };
}
