import * as THREE from "three";
import { map } from "lodash-es";
import { match } from "ts-pattern";
import { makeBlock, makeRisoMaterial, pickable, shadowed } from "../engine";
import type { GamePalette } from "../engine";
import { DECK_Y, SIZE, SY, SZ, type Plan } from "./plan";
import { hitBox, scaledLabel } from "./sprites";
import type { BoatSpec } from "./types";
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

function hullGeometry(length: number, half: number, depth: number) {
  const shape = new THREE.Shape();
  shape.moveTo(-length / 2, 0);
  shape.quadraticCurveTo(0, -2 * half, length / 2, 0);
  shape.quadraticCurveTo(0, 2 * half, -length / 2, 0);
  const geometry = new THREE.ExtrudeGeometry(shape, { depth, bevelEnabled: false, curveSegments: 18 });
  geometry.rotateX(-Math.PI / 2);
  return geometry;
}

function sailGeometry(width: number, height: number) {
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.Float32BufferAttribute([0, 0.12, 0, 0, height, 0, width, 0.08, 0, 0, height, 0, width * 0.88, height * 0.9, 0, width, 0.08, 0], 3));
  geometry.computeVertexNormals();
  return geometry;
}

export function makeBoat(boat: BoatSpec, texts: string[], plan: Plan, palette: GamePalette) {
  const { paper, inkSoft, paperDeep, gold, sage, clay } = palette;
  const { cx1, zBoat, signSy, cellAt, yLabel, dx, t, rows, dz } = plan;
  const { more } = boat;
  const n = texts.length;
  const { len, spread, mast: m, sail: sl } = plan.hull;
  const ink = palette[boat.hull];
  const group = new THREE.Group();
  group.position.set(cx1, 0, zBoat);
  const body = new THREE.Group();
  const hull = shadowed(new THREE.Mesh(hullGeometry(len, 0.3 + spread, DECK_Y - 0.06), makeRisoMaterial({ color: paper, halftone: 0.35 })));
  hull.position.y = 0.04;
  const band = shadowed(new THREE.Mesh(hullGeometry(len * 0.96, 0.31 + spread, 0.06), makeRisoMaterial({ color: ink, halftone: 0.3 })));
  band.position.y = DECK_Y - 0.05;
  const bamboo = makeRisoMaterial({ color: BAMBOO, halftone: 0.3 });
  const floats = map([1, -1], (e) => {
    const mesh = shadowed(new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, len * 0.82, 8), bamboo));
    mesh.rotation.z = Math.PI / 2;
    mesh.position.set(0, 0.06, e * (0.66 + spread));
    return mesh;
  });
  const beams = map([-0.28, 0.22], (fx) => {
    const mesh = shadowed(new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 1.42 + 2 * spread, 6), bamboo));
    mesh.rotation.x = Math.PI / 2;
    mesh.position.set(fx * len, DECK_Y + 0.02, 0);
    return mesh;
  });
  const mast = shadowed(new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.05, m.h, 8), makeRisoMaterial({ color: WOOD, halftone: 0.3 })));
  mast.position.set(m.x, DECK_Y + m.h / 2, m.z);
  const sailMat = makeRisoMaterial({ color: paper, halftone: 0.15, transparent: true, opacity: 0.8 });
  sailMat.side = THREE.DoubleSide;
  const sail = new THREE.Mesh(sailGeometry(sl.w, sl.h), sailMat);
  sail.position.set(m.x, DECK_Y + 0.25, sl.z);
  const stripe = new THREE.Mesh(new THREE.PlaneGeometry(sl.w * 0.85, 0.1), makeRisoMaterial({ color: ink, halftone: 0.2 }));
  stripe.material.side = THREE.DoubleSide;
  stripe.position.set(sl.w * 0.44, sl.h * 0.42, 0.01);
  addAll(sail, stripe);
  addAll(body, hull, band, ...floats, ...beams, mast, sail);

  const style = { color: palette.ink, background: paper, border: ink, size: SIZE.sign };
  const name = scaledLabel(boat.name, style, plan.k);
  name.position.set(plan.hull.signX(name.scale.x), (signSy + SZ * zBoat) / SY, 0);

  const crateMat = (isGhost: boolean) => makeRisoMaterial({ color: isGhost ? inkSoft : paperDeep, halftone: 0.35, transparent: isGhost, opacity: isGhost ? 0.35 : 1 });
  const crates = map(texts, (text, index) => {
    const isGhost = (more === "both" && index === 0) || (!!more && index === n - 1);
    const at = cellAt(index, n);
    const cell = new THREE.Group();
    cell.position.set(at.x, 0, at.z);
    const crate = makeBlock(0.36, 0.26, 0.36, { color: paperDeep, halftone: 0.35 }, 0.04);
    crate.material = crateMat(isGhost);
    crate.position.y = DECK_Y;
    const tag = scaledLabel(text, { color: isGhost ? inkSoft : palette.ink, background: paper, border: isGhost ? paperDeep : ink, size: SIZE.text }, plan.k);
    tag.position.y = yLabel;
    addAll(cell, crate, tag);
    if (!isGhost) pickable(cell, { cargo: more === "both" ? index - 1 : index }).add(hitBox(dx - 0.04, yLabel + t / 2 / SY, rows > 1 ? dz - 0.04 : 0.7));
    return { cell, crate, isGhost, mat: crate.material, look: "plain" };
  });
  addAll(group, body, name, ...map(crates, "cell"));

  const setLook = (cargo: number, look: CrateLook) => {
    const crate = crates[more === "both" ? cargo + 1 : cargo];
    if (!crate || crate.isGhost || crate.look === look) return;
    crate.look = look;
    crate.mat.color.set(match(look)
      .with("used", () => gold)
      .with("lit", () => sage)
      .with("hot", () => clay)
      .otherwise(() => paperDeep));
  };

  const tick = (elapsed: number) => {
    body.rotation.z = Math.sin(elapsed * 0.9) * 0.006;
    sail.rotation.y = Math.sin(elapsed * 0.7) * 0.06;
    crates.forEach(({ crate, look }, index) => (crate.position.y = DECK_Y + (look === "hot" || look === "lit" ? 0.06 + Math.sin(elapsed * 6 + index) * 0.02 : 0)));
  };

  return { group, setLook, tick, len };
}

export type Boat = ReturnType<typeof makeBoat>;
