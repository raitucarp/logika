import * as THREE from "three";
import { makeBlock, makeRisoMaterial, pickable, shadowed } from "../engine";
import type { GamePalette } from "../engine";
import { hullOf, LABEL_Y, SIZE } from "./plan";
import { hitBox, label, retext } from "./sprites";
import type { Isle } from "./types";

/**
 * A kora-kora: a long, low wooden hull with high carved prows, bamboo
 * outrigger floats on both sides, a bench of paddlers (longer boats carry more)
 * and its island's flag: a pennant for Ternate, a square banner for Tidore
 * (shape, not only colour). Its name floats above it. The boat glides toward
 * the target pose the view gives it, bobbing on the strait.
 */

const WOOD = "#6e3b1f";
const BAMBOO = "#c9a45c";
const CREW = "#2b2622";

export type BoatLook = "idle" | "active" | "selected" | "bad" | "dim";

function flagGeometry(isle: Isle) {
  const shape = new THREE.Shape();
  shape.moveTo(0, 0);
  if (isle === "a") {
    shape.lineTo(0.34, -0.09);
    shape.lineTo(0, -0.18);
  } else {
    shape.lineTo(0.26, 0);
    shape.lineTo(0.26, -0.2);
    shape.lineTo(0, -0.2);
  }
  return new THREE.ShapeGeometry(shape);
}

export function makeBoat(isle: Isle, id: string, size: number, palette: GamePalette, k: number) {
  const len = hullOf(size);
  const dir = isle === "a" ? 1 : -1;
  const group = pickable(new THREE.Group(), { boat: { isle, id }, pickFirst: true });
  const body = new THREE.Group();
  const colour = isle === "a" ? palette.soga : palette.nila;
  const hull = makeBlock(0.28, 0.14, len, { color: WOOD, halftone: 0.4 }, 0.1);
  hull.position.y = -0.05;
  const band = makeBlock(0.3, 0.04, len * 0.9, { color: colour, halftone: 0.3 }, 0.02);
  band.position.y = 0.08;
  const prowGeo = new THREE.CylinderGeometry(0.02, 0.04, 0.42, 6);
  const prowMat = makeRisoMaterial({ color: WOOD, halftone: 0.4 });
  const prows = [1, -1].map((e) => {
    const p = new THREE.Mesh(prowGeo, prowMat);
    p.position.set(0, 0.2, (e * len) / 2);
    p.rotation.x = e * 0.5;
    return p;
  });
  const bamboo = makeRisoMaterial({ color: BAMBOO, halftone: 0.3 });
  const floats = [1, -1].map((e) => {
    const f = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, len * 0.75, 6), bamboo);
    f.rotation.x = Math.PI / 2;
    f.position.set(e * 0.25, 0.02, 0);
    return f;
  });
  const crew = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.14, len * 0.55), makeRisoMaterial({ color: CREW, halftone: 0.3 }));
  crew.position.y = 0.17;
  const flag = new THREE.Mesh(flagGeometry(isle), makeRisoMaterial({ color: colour, halftone: 0.2, emissive: colour, emissiveIntensity: 0.15 }));
  (flag.material as THREE.MeshStandardMaterial).side = THREE.DoubleSide;
  // The flag flies from the top of the stern prow.
  flag.position.set(0, 0.42, (-dir * len) / 2 - dir * 0.1);
  flag.rotation.y = (dir * Math.PI) / 2;
  body.add(hull, band, ...prows, ...floats, crew, flag);
  shadowed(body);
  const style = { color: palette.ink, background: palette.paper, border: colour, size: SIZE.label };
  const name = label(" ", style);
  name.position.y = LABEL_Y;
  name.scale.multiplyScalar(k);
  name.userData.k = k;
  group.add(body, name, hitBox(0.7, 1.0, len + 0.3));
  const life = { text: "", look: "idle" as BoatLook, seed: Math.random() * 6 };

  const setText = (text: string) => {
    if (text === life.text) return;
    life.text = text;
    retext(name, text, style);
  };

  const setLook = (look: BoatLook) => {
    if (look === life.look) return;
    life.look = look;
    const band3 = band.material as THREE.MeshStandardMaterial;
    band3.color.set(look === "bad" ? palette.soga : look === "selected" ? palette.gold : colour);
    const fade = look === "dim" ? 0.55 : 1;
    name.material.opacity = fade;
  };

  /** Bob on the water; a selected boat rides higher. */
  const pose = (elapsed: number) => {
    const lift = life.look === "selected" ? 0.12 + Math.sin(elapsed * 5) * 0.04 : 0;
    body.position.y = Math.sin(elapsed * 1.6 + life.seed) * 0.025 + lift;
    body.rotation.z = Math.sin(elapsed * 1.1 + life.seed) * 0.03;
  };

  return { group, isle, id, len, setText, setLook, pose };
}

export type Boat = ReturnType<typeof makeBoat>;
