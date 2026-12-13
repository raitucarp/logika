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
  scale: number;
  /** Pegs and threads answer the pointer (workbench). */
  interactive: boolean;
  labelSize: number;
  /** Every other name of a row board stands behind its peg (crowded small boards). */
  stagger?: boolean;
}

export interface ThreadItem {
  key: string;
  look: ThreadLook;
}

export function makePegboard(board: BoardSpec, palette: GamePalette, o: PegboardOpts) {
  const group = new THREE.Group();
  const s = o.scale;
  const size = boardSize(board);
  const trim = makeBlock(size.w * s + 0.22, 0.12, size.d * s + 0.22, { color: palette.ink, halftone: 0.3 }, 0.1);
  trim.position.y = -0.3;
  const top = makeBlock(size.w * s, 0.16, size.d * s, { color: PINE, halftone: 0.3 }, 0.08);
  top.position.y = -0.18;
  const bands = map([-1, 1], (side) => {
    const band = makeBlock(size.w * s * 0.92, 0.02, 0.08, { color: palette.soga, halftone: 0.2 }, 0.02);
    band.position.set(0, -0.02, (side * size.d * s) / 2.25);
    return band;
  });
  group.add(trim, top, ...bands);

  const raw = pegSpots(board);
  const spots: Record<string, Spot> = Object.fromEntries(map(board.pegs, (p) => [p.id, { x: raw[p.id].x * s, z: raw[p.id].z * s }]));
  const outOf = (id: string) => (board.layout === "row" ? new THREE.Vector3(0, 0, 1) : new THREE.Vector3(spots[id].x, 0, spots[id].z).normalize());
  const postGeo = new THREE.CylinderGeometry(0.06 * s, 0.08 * s, PEG_TOP * s, 8);
  const postMat = makeRisoMaterial({ color: WOOD, halftone: 0.3 });
  const capGeo = new THREE.ConeGeometry(0.11 * s, 0.22 * s, 8);

  const pegs = map(board.pegs, (p, i) => {
    const peg = new THREE.Group();
    peg.position.set(spots[p.id].x, 0, spots[p.id].z);
    const post = shadowed(new THREE.Mesh(postGeo, postMat));
    post.position.y = (PEG_TOP * s) / 2;
    const capMat = makeRisoMaterial({ color: palette.soga, halftone: 0.2, emissive: palette.gold, emissiveIntensity: 0 });
    const cap = shadowed(new THREE.Mesh(capGeo, capMat));
    cap.position.y = PEG_TOP * s + 0.1 * s;
    const mark = makeMarker(palette.nila, 0.34 * Math.max(s, 0.8));
    const glow = makeMarker(palette.gold, 0.26 * Math.max(s, 0.8));
    mark.visible = false;
    glow.visible = false;
    const name = label(p.label ?? p.id, { color: palette.ink, background: palette.paper, border: palette.inkSoft, size: o.labelSize });
    const out = outOf(p.id).multiplyScalar(board.layout === "row" ? 0.62 * s : 0.5 * s);
    const back = o.stagger && board.layout === "row" && i % 2 === 1;
    name.position.set(out.x, 0.32 * s + (back ? 0.45 : 0), back ? -out.z : out.z);
    peg.add(post, cap, mark, glow, name);
    if (o.interactive) {
      pickable(peg, { peg: p.id });
      pickable(name, { peg: p.id });
      peg.add(hitBox(0.62, 0.8, 0.62));
    }
    group.add(peg);
    return { id: p.id, peg, cap, capMat, mark, glow };
  });

  const strand = { group: new THREE.Group(), key: "", mats: [] as THREE.MeshStandardMaterial[] };
  group.add(strand.group);

  /** Rebuilds the threads only when the list (or its look) changed. */
  const setThreads = (items: ThreadItem[]) => {
    const key = join(map(items, (t) => `${t.key}:${t.look.color}:${t.look.bold ? 1 : 0}`), ";");
    if (key === strand.key) return;
    strand.key = key;
    dropObject(strand.group);
    strand.group = new THREE.Group();
    const built = map(items, (t) => {
      const [x, y] = pairOf(t.key);
      return makeThread(spots[x], spots[y], isLoop(t.key), outOf(x), t.look, PEG_TOP * s + 0.02, s);
    });
    built.forEach((b) => strand.group.add(b.group));
    strand.mats = map(built, "mat");
    // New threads rise from the board.
    strand.group.scale.y = 0.05;
    group.add(strand.group);
  };

  const setMarks = (ids: string[]) => pegs.forEach((p) => (p.mark.visible = includes(ids, p.id)));
  const setGlow = (ids: string[] | null) =>
    pegs.forEach((p) => {
      const on = !!ids && includes(ids, p.id);
      p.glow.visible = on;
      p.capMat.emissiveIntensity = on ? 0.8 : 0;
    });

  const tick = (elapsed: number) => {
    pegs.forEach((p, i) => (p.cap.position.y = PEG_TOP * s + 0.1 * s + (p.glow.visible ? 0.08 + Math.sin(elapsed * 4 + i) * 0.04 : 0)));
    strand.group.scale.y += (1 - strand.group.scale.y) * 0.12;
    // The latest power on the cloth shimmers.
    strand.mats.forEach((m) => {
      if (m.emissiveIntensity > 0) m.emissiveIntensity = 0.4 + Math.sin(elapsed * 5) * 0.2;
    });
  };

  /** Spot of a peg in the board's frame. */
  const spotOf = (id: string) => spots[id];
  return { group, setThreads, setMarks, setGlow, tick, spotOf, threads: () => strand.group };
}

export type Pegboard = ReturnType<typeof makePegboard>;
