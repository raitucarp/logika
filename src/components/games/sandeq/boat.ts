import * as THREE from "three";
import { map } from "lodash-es";
import { makeBlock, makeRisoMaterial, pickable, shadowed } from "../engine";
import type { GamePalette } from "../engine";
import { DECK_Y, SIZE, SY, SZ, type Plan } from "./plan";
import { hitBox, scaledLabel } from "./sprites";
import type { BoatSpec, HullInk } from "./types";
import { addAll } from "@/lib/three-add";

/**
 * A sandeq pulled up on the sand: a slender white hull with a band in the
 * boat's colour, bamboo outriggers on both sides joined by two cross beams,
 * a mast at the stern with its sail reaching over the deck behind the cargo,
 * and the cargo crates in a row on the deck, each with its label. Faded crates
 * marked "…" stand where the boat's set goes on without end. The boat's name
 * floats over the crates, clear of the mast.
 */

const BAMBOO = "#c9a45c";
const WOOD = "#7a4a2a";
export type CrateLook = "plain" | "hot" | "used" | "lit";

function hullGeometry(len: number, half: number, depth: number) {
  const shape = new THREE.Shape();
  shape.moveTo(-len / 2, 0);
  shape.quadraticCurveTo(0, -2 * half, len / 2, 0);
  shape.quadraticCurveTo(0, 2 * half, -len / 2, 0);
  const geo = new THREE.ExtrudeGeometry(shape, { depth, bevelEnabled: false, curveSegments: 18 });
  geo.rotateX(-Math.PI / 2);
  return geo;
}

function sailGeometry(w: number, h: number) {
  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.Float32BufferAttribute([0, 0.12, 0, 0, h, 0, w, 0.08, 0, 0, h, 0, w * 0.88, h * 0.9, 0, w, 0.08, 0], 3));
  geo.computeVertexNormals();
  return geo;
}

export function makeBoat(boat: BoatSpec, texts: string[], plan: Plan, palette: GamePalette) {
  const n = texts.length;
  const { len, spread, mast: m, sail: sl } = plan.hull;
  const ink = palette[boat.hull as HullInk];
  const group = new THREE.Group();
  group.position.set(plan.cx1, 0, plan.zBoat);
  const body = new THREE.Group();
  const hull = shadowed(new THREE.Mesh(hullGeometry(len, 0.3 + spread, DECK_Y - 0.06), makeRisoMaterial({ color: palette.paper, halftone: 0.35 })));
  hull.position.y = 0.04;
  const band = shadowed(new THREE.Mesh(hullGeometry(len * 0.96, 0.31 + spread, 0.06), makeRisoMaterial({ color: ink, halftone: 0.3 })));
  band.position.y = DECK_Y - 0.05;
  const bamboo = makeRisoMaterial({ color: BAMBOO, halftone: 0.3 });
  const floats = map([1, -1], (e) => {
    const f = shadowed(new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, len * 0.82, 8), bamboo));
    f.rotation.z = Math.PI / 2;
    f.position.set(0, 0.06, e * (0.66 + spread));
    return f;
  });
  const beams = map([-0.28, 0.22], (fx) => {
    const b = shadowed(new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 1.42 + 2 * spread, 6), bamboo));
    b.rotation.x = Math.PI / 2;
    b.position.set(fx * len, DECK_Y + 0.02, 0);
    return b;
  });
  const mast = shadowed(new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.05, m.h, 8), makeRisoMaterial({ color: WOOD, halftone: 0.3 })));
  mast.position.set(m.x, DECK_Y + m.h / 2, m.z);
  const sailMat = makeRisoMaterial({ color: palette.paper, halftone: 0.15, transparent: true, opacity: 0.8 });
  sailMat.side = THREE.DoubleSide;
  const sail = new THREE.Mesh(sailGeometry(sl.w, sl.h), sailMat);
  sail.position.set(m.x, DECK_Y + 0.25, sl.z);
  const stripe = new THREE.Mesh(new THREE.PlaneGeometry(sl.w * 0.85, 0.1), makeRisoMaterial({ color: ink, halftone: 0.2 }));
  (stripe.material as THREE.MeshStandardMaterial).side = THREE.DoubleSide;
  stripe.position.set(sl.w * 0.44, sl.h * 0.42, 0.01);
  addAll(sail, stripe);
  addAll(body, hull, band, ...floats, ...beams, mast, sail);

  const style = { color: palette.ink, background: palette.paper, border: ink, size: SIZE.sign };
  const name = scaledLabel(boat.name, style, plan.k);
  name.position.set(plan.hull.signX(name.scale.x), (plan.signSy + SZ * plan.zBoat) / SY, 0);

  const crateMat = (ghost: boolean) => makeRisoMaterial({ color: ghost ? palette.inkSoft : palette.paperDeep, halftone: 0.35, transparent: ghost, opacity: ghost ? 0.35 : 1 });
  const crates = map(texts, (text, i) => {
    const ghost = (boat.more === "both" && i === 0) || (!!boat.more && i === n - 1);
    const at = plan.cellAt(i, n);
    const cell = new THREE.Group();
    cell.position.set(at.x, 0, at.z);
    const crate = makeBlock(0.36, 0.26, 0.36, { color: palette.paperDeep, halftone: 0.35 }, 0.04);
    crate.material = crateMat(ghost);
    crate.position.y = DECK_Y;
    const tag = scaledLabel(text, { color: ghost ? palette.inkSoft : palette.ink, background: palette.paper, border: ghost ? palette.paperDeep : ink, size: SIZE.text }, plan.k);
    tag.position.y = plan.yLabel;
    addAll(cell, crate, tag);
    if (!ghost) pickable(cell, { cargo: boat.more === "both" ? i - 1 : i }).add(hitBox(plan.dx - 0.04, plan.yLabel + plan.t / 2 / SY, plan.rows > 1 ? plan.dz - 0.04 : 0.7));
    return { cell, crate, ghost, mat: crate.material as THREE.MeshStandardMaterial, look: "plain" as CrateLook };
  });
  addAll(group, body, name, ...map(crates, "cell"));

  const setLook = (cargo: number, look: CrateLook) => {
    const c = crates[boat.more === "both" ? cargo + 1 : cargo];
    if (!c || c.ghost || c.look === look) return;
    c.look = look;
    c.mat.color.set(look === "used" ? palette.gold : look === "lit" ? palette.sage : look === "hot" ? palette.clay : palette.paperDeep);
  };

  const tick = (elapsed: number) => {
    body.rotation.z = Math.sin(elapsed * 0.9) * 0.006;
    sail.rotation.y = Math.sin(elapsed * 0.7) * 0.06;
    crates.forEach((c, i) => (c.crate.position.y = DECK_Y + (c.look === "hot" || c.look === "lit" ? 0.06 + Math.sin(elapsed * 6 + i) * 0.02 : 0)));
  };

  return { group, setLook, tick, len };
}

export type Boat = ReturnType<typeof makeBoat>;
