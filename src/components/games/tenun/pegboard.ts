import * as THREE from "three";
import { includes, join, map } from "lodash-es";
import { makeMarker, makeRisoMaterial, pickable, shadowed } from "../engine";
import type { GamePalette } from "../engine";
import { PEG_TOP, pegSpots, type Spot } from "./layout";
import { isLoop, pairOf } from "./rules";
import { dropObject, hitBox, label } from "./sprites";
import { makeThread } from "./threads";
import type { BoardSpecification, PegSpecification } from "./types";
import { makePegboardBase } from "./pegboard-base";
import {
  LightPegInput,
  PegboardOptions,
  ScalePegSpotResult,
  SetMarkVisibleInput,
  SetPositionYInput,
  StrandState,
  Thread,
  ThreadItem,
  WOOD,
} from "./pegboard-types";

const writeThreadKey = ({ key, look }: ThreadItem) => `${key}:${look.color}:${look.isBold ? 1 : 0}`;

export function makePegboard(board: BoardSpecification, palette: GamePalette, pegboardOptions: PegboardOptions) {
  const { labelSize, isStagger, isInteractive } = pegboardOptions;
  const { ink, soga, gold, nila, paper, inkSoft } = palette;
  const { layout } = board;
  const group = new THREE.Group();
  const { scale } = pegboardOptions;
  group.add(...makePegboardBase(board, palette, scale));

  const raw = pegSpots(board);
  const scalePegSpot = ({ id }: PegSpecification): [string, ScalePegSpotResult] => [
    id,
    { x: raw[id].x * scale, z: raw[id].z * scale },
  ];
  const spots: Record<string, Spot> = Object.fromEntries(map(board.pegs, scalePegSpot));
  const outOf = (id: string) =>
    layout === "row" ? new THREE.Vector3(0, 0, 1) : new THREE.Vector3(spots[id].x, 0, spots[id].z).normalize();
  const postGeometry = new THREE.CylinderGeometry(0.06 * scale, 0.08 * scale, PEG_TOP * scale, 8);
  const postMaterial = makeRisoMaterial({ color: WOOD, halftone: 0.3 });
  const capGeometry = new THREE.ConeGeometry(0.11 * scale, 0.22 * scale, 8);
  const createPeg = (pegSpecification: PegSpecification, index: number) => {
    const { id } = pegSpecification;
    const peg = new THREE.Group();
    peg.position.set(spots[id].x, 0, spots[id].z);
    const post = shadowed(new THREE.Mesh(postGeometry, postMaterial));
    post.position.y = (PEG_TOP * scale) / 2;
    const capMaterial = makeRisoMaterial({ color: soga, halftone: 0.2, emissive: gold, emissiveIntensity: 0 });
    const cap = shadowed(new THREE.Mesh(capGeometry, capMaterial));
    cap.position.y = PEG_TOP * scale + 0.1 * scale;
    const mark = makeMarker(nila, 0.34 * Math.max(scale, 0.8));
    const glow = makeMarker(gold, 0.26 * Math.max(scale, 0.8));
    mark.visible = false;
    glow.visible = false;
    const name = label(pegSpecification.label ?? id, {
      color: ink,
      background: paper,
      border: inkSoft,
      size: labelSize,
    });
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
    return { id, peg, cap, capMaterial, mark, glow };
  };

  const pegs = map(board.pegs, createPeg);

  const strand: StrandState = { group: new THREE.Group(), key: "", materials: [] };
  group.add(strand.group);

  /** Rebuilds the threads only when the list (or its look) changed. */
  const setThreads = (items: ThreadItem[]) => {
    const key = join(map(items, writeThreadKey), ";");
    if (key === strand.key) return;
    strand.key = key;
    dropObject(strand.group);
    strand.group = new THREE.Group();
    const makeThreadThreadItem = (threadItem: ThreadItem) => {
      const [x, y] = pairOf(threadItem.key);
      return makeThread(
        spots[x],
        spots[y],
        isLoop(threadItem.key),
        outOf(x),
        threadItem.look,
        PEG_TOP * scale + 0.02,
        scale
      );
    };
    const built = map(items, makeThreadThreadItem);
    const addThreadGroup = ({ group }: Thread) => strand.group.add(group);
    built.forEach(addThreadGroup);
    strand.materials = map(built, "material");
    // New threads rise from the board.
    strand.group.scale.y = 0.05;
    group.add(strand.group);
  };

  const setMarks = (ids: string[]) => {
    const setMarkVisible = ({ mark, id }: SetMarkVisibleInput) => (mark.visible = includes(ids, id));
    return pegs.forEach(setMarkVisible);
  };
  const setGlow = (ids: string[] | null) => {
    const lightPeg = ({ id, glow, capMaterial }: LightPegInput) => {
      const isOn = !!ids && includes(ids, id);
      glow.visible = isOn;
      capMaterial.emissiveIntensity = isOn ? 0.8 : 0;
    };
    return pegs.forEach(lightPeg);
  };

  const tick = (elapsed: number) => {
    const setPositionY = ({ cap, glow }: SetPositionYInput, index: number) =>
      (cap.position.y =
        PEG_TOP * scale + 0.1 * scale + (glow.visible ? 0.08 + Math.sin(elapsed * 4 + index) * 0.04 : 0));
    pegs.forEach(setPositionY);
    strand.group.scale.y += (1 - strand.group.scale.y) * 0.12;
    const pulseMaterial = (material: THREE.MeshStandardMaterial) => {
      if (material.emissiveIntensity > 0) material.emissiveIntensity = 0.4 + Math.sin(elapsed * 5) * 0.2;
    };
    // The latest power on the cloth shimmers.
    strand.materials.forEach(pulseMaterial);
  };

  /** Spot of a peg in the board's frame. */
  const spotOf = (id: string) => spots[id];
  return { group, setThreads, setMarks, setGlow, tick, spotOf, threads: () => strand.group };
}

export type Pegboard = ReturnType<typeof makePegboard>;
