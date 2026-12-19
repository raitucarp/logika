import * as THREE from "three";
import { includes, join, map } from "lodash-es";
import { makeBlock, makeMarker, makeRisoMaterial, pickable, shadowed } from "../engine";
import type { GamePalette } from "../engine";
import { boardSize, PEG_TOP, pegSpots, type Spot } from "./layout";
import { isLoop, pairOf } from "./rules";
import { dropObject, hitBox, label } from "./sprites";
import { makeThread, type ThreadLook } from "./threads";
import type { BoardSpec } from "./types";

/**
 * A pine peg board with gorga trim: carved prow pegs with their names, the
 * threads strung between them, rings for the pegs of the set A and a gold
 * glow for the pegs lit by Menyorot. Used full size for the workbench and
 * scaled down for the order card.
 */

const PINE = "#d9b98a";
const WOOD = "#8a5a36";

export interface PegboardOpts {
  readonly scale: number;
  /** Pegs and threads answer the pointer (workbench). */
  readonly isInteractive: boolean;
  readonly labelSize: number;
  /** Every other name of a row board stands behind its peg (crowded small boards). */
  readonly isStagger?: boolean;
}

export interface ThreadItem {
  readonly key: string;
  readonly look: ThreadLook;
}

interface StrandState {
  group: THREE.Group<THREE.Object3DEventMap>;
  key: string;
  mats: THREE.MeshStandardMaterial[];
}

export function makePegboard(board: BoardSpec, palette: GamePalette, pegboardOpts: PegboardOpts) {
  const { labelSize, isStagger, isInteractive } = pegboardOpts;
  const { ink, soga, gold, nila, paper, inkSoft } = palette;
  const { layout } = board;
  const group = new THREE.Group();
  const { scale } = pegboardOpts;
  const size = boardSize(board);
  const trim = makeBlock(size.w * scale + 0.22, 0.12, size.d * scale + 0.22, { color: ink, halftone: 0.3 }, 0.1);
  trim.position.y = -0.3;
  const top = makeBlock(size.w * scale, 0.16, size.d * scale, { color: PINE, halftone: 0.3 }, 0.08);
  top.position.y = -0.18;
  const bands = map([-1, 1], (side) => {
    const band = makeBlock(size.w * scale * 0.92, 0.02, 0.08, { color: soga, halftone: 0.2 }, 0.02);
    band.position.set(0, -0.02, (side * size.d * scale) / 2.25);
    return band;
  });
  group.add(trim, top, ...bands);

  const raw = pegSpots(board);
  const spots: Record<string, Spot> = Object.fromEntries(map(board.pegs, ({ id }) => [id, { x: raw[id].x * scale, z: raw[id].z * scale }]));
  const outOf = (id: string) => (layout === "row" ? new THREE.Vector3(0, 0, 1) : new THREE.Vector3(spots[id].x, 0, spots[id].z).normalize());
  const postGeo = new THREE.CylinderGeometry(0.06 * scale, 0.08 * scale, PEG_TOP * scale, 8);
  const postMat = makeRisoMaterial({ color: WOOD, halftone: 0.3 });
  const capGeo = new THREE.ConeGeometry(0.11 * scale, 0.22 * scale, 8);

  const pegs = map(board.pegs, (pegSpec, index) => {
    const { id } = pegSpec;
    const peg = new THREE.Group();
    peg.position.set(spots[id].x, 0, spots[id].z);
    const post = shadowed(new THREE.Mesh(postGeo, postMat));
    post.position.y = (PEG_TOP * scale) / 2;
    const capMat = makeRisoMaterial({ color: soga, halftone: 0.2, emissive: gold, emissiveIntensity: 0 });
    const cap = shadowed(new THREE.Mesh(capGeo, capMat));
    cap.position.y = PEG_TOP * scale + 0.1 * scale;
    const mark = makeMarker(nila, 0.34 * Math.max(scale, 0.8));
    const glow = makeMarker(gold, 0.26 * Math.max(scale, 0.8));
    mark.visible = false;
    glow.visible = false;
    const name = label(pegSpec.label ?? id, { color: ink, background: paper, border: inkSoft, size: labelSize });
    const out = outOf(id).multiplyScalar(layout === "row" ? 0.62 * scale : 0.5 * scale);
    const isBack = isStagger && layout === "row" && index % 2 === 1;
    name.position.set(out.x, 0.32 * scale + (isBack ? 0.45 : 0), isBack ? -out.z : out.z);
    peg.add(post, cap, mark, glow, name);
    if (isInteractive) {
      pickable(peg, { peg: id });
      pickable(name, { peg: id });
      peg.add(hitBox(0.62, 0.8, 0.62));
    }
    group.add(peg);
    return { id, peg, cap, capMat, mark, glow };
  });

  const strand: StrandState = { group: new THREE.Group(), key: "", mats: [] };
  group.add(strand.group);

  /** Rebuilds the threads only when the list (or its look) changed. */
  const setThreads = (items: ThreadItem[]) => {
    const key = join(map(items, ({ key, look }) => `${key}:${look.color}:${look.isBold ? 1 : 0}`), ";");
    if (key === strand.key) return;
    strand.key = key;
    dropObject(strand.group);
    strand.group = new THREE.Group();
    const built = map(items, (threadItem) => {
      const [x, y] = pairOf(threadItem.key);
      return makeThread(spots[x], spots[y], isLoop(threadItem.key), outOf(x), threadItem.look, PEG_TOP * scale + 0.02, scale);
    });
    built.forEach(({ group }) => strand.group.add(group));
    strand.mats = map(built, "mat");
    // New threads rise from the board.
    strand.group.scale.y = 0.05;
    group.add(strand.group);
  };

  const setMarks = (ids: string[]) => pegs.forEach(({ mark, id }) => (mark.visible = includes(ids, id)));
  const setGlow = (ids: string[] | null) =>
    pegs.forEach(({ id, glow, capMat }) => {
      const isOn = !!ids && includes(ids, id);
      glow.visible = isOn;
      capMat.emissiveIntensity = isOn ? 0.8 : 0;
    });

  const tick = (elapsed: number) => {
    pegs.forEach(({ cap, glow }, index) => (cap.position.y = PEG_TOP * scale + 0.1 * scale + (glow.visible ? 0.08 + Math.sin(elapsed * 4 + index) * 0.04 : 0)));
    strand.group.scale.y += (1 - strand.group.scale.y) * 0.12;
    // The latest power on the cloth shimmers.
    strand.mats.forEach((material) => {
      if (material.emissiveIntensity > 0) material.emissiveIntensity = 0.4 + Math.sin(elapsed * 5) * 0.2;
    });
  };

  /** Spot of a peg in the board's frame. */
  const spotOf = (id: string) => spots[id];
  return { group, setThreads, setMarks, setGlow, tick, spotOf, threads: () => strand.group };
}

export type Pegboard = ReturnType<typeof makePegboard>;
