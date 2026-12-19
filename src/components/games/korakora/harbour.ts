import * as THREE from "three";
import { map, range } from "lodash-es";
import { makeBlock, makeMarker, makeRisoMaterial, pickable } from "../engine";
import type { GamePalette } from "../engine";
import { hullOf, jettyOf, SIZE, type Plan } from "./plan";
import { hitBox, label, retext } from "./sprites";
import type { Isle } from "./types";

/**
 * The berths of one island: a stone quay along the shore and, for each
 * visible slot, a plank jetty whose length is the berth's length (a boat
 * fits when it is no longer than the jetty), and the
 * berth's name on a sign (Ternate: a tall board on the quay; Tidore: a low
 * board in front of the quay). Ghost slots show a faded jetty and "…".
 */

const PLANK = "#b48a5a";
const STONE = "#8d8478";
export type BerthLook = "plain" | "fit" | "nofit" | "ghost";

/** Where a boat of length `size` lies when moored at a slot: bow at the quay. */
export const mooredZ = (isle: Isle, plan: Plan, size: number) =>
  isle === "a" ? 0.05 + hullOf(size) / 2 : plan.quayB - 0.05 - hullOf(size) / 2;

function makeSlot(isle: Isle, i: number, plan: Plan, palette: GamePalette) {
  const group = new THREE.Group();
  const dir = isle === "a" ? 1 : -1;
  const quay = isle === "a" ? 0 : plan.quayB;
  group.position.x = plan.slotX(i);
  const deck = makeBlock(0.2, 0.06, 1, { color: PLANK, halftone: 0.35 }, 0.02);
  deck.position.set(0.42, 0.04, quay + dir * 0.5);
  const sign = isle === "a" ? plan.signA : plan.signB;
  const post = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, sign.y, 6), makeRisoMaterial({ color: "#5a3a22", halftone: 0.4 }));
  post.position.set(0, sign.y / 2, sign.z);
  const style = { color: palette.ink, background: palette.paperDeep, border: isle === "a" ? palette.soga : palette.nila, size: SIZE.label };
  const name = label(" ", style);
  name.position.set(0, sign.y, sign.z);
  name.scale.multiplyScalar(plan.k);
  name.userData.k = plan.k;
  const ring = makeMarker(palette.gold, 0.4);
  ring.visible = false;
  const hit = hitBox(plan.dx - 0.12, isle === "a" ? Math.max(1.1, sign.y + 0.35) : Math.max(0.7, sign.y + 0.2), Math.abs(sign.z - quay) + jettyOf(3) + 0.3);
  hit.position.z = (sign.z + quay + dir * jettyOf(3)) / 2;
  const holder = pickable(new THREE.Group(), { berth: { isle, id: "" } });
  holder.add(hit);
  group.add(deck, post, name, ring, holder);
  const shown = { text: "", look: "plain" as BerthLook };
  const deckMat = deck.material as THREE.MeshStandardMaterial;

  const setBerth = (id: string | null, text: string, len: number, look: BerthLook) => {
    group.visible = id !== null || look === "ghost";
    holder.userData.berth = { isle, id: id ?? "" };
    holder.visible = id !== null;
    const L = jettyOf(len);
    deck.scale.z = L;
    deck.position.z = quay + (dir * L) / 2;
    ring.position.set(0, 0.04, mooredZ(isle, plan, 2));
    if (text !== shown.text) {
      shown.text = text;
      retext(name, text, style);
    }
    shown.look = look;
    deckMat.transparent = look === "ghost";
    deckMat.opacity = look === "ghost" ? 0.35 : 1;
    deckMat.color.set(look === "fit" ? palette.sage : look === "nofit" ? palette.inkSoft : PLANK);
    name.material.opacity = look === "ghost" ? 0.45 : 1;
  };

  const setRing = (color: string | null) => {
    ring.visible = color !== null;
    if (color) (ring.material as THREE.ShaderMaterial).uniforms?.uColor?.value.set(color);
  };

  return { group, setBerth, setRing };
}

export type BerthSlot = ReturnType<typeof makeSlot>;

export function makeHarbour(isle: Isle, plan: Plan, palette: GamePalette) {
  const group = new THREE.Group();
  const slots = map(range(plan.W), (i) => makeSlot(isle, i, plan, palette));
  const quay = makeBlock(plan.W * plan.dx + 1.2, 0.3, 0.5, { color: STONE, halftone: 0.4, hasGrid: true, gridColor: "#6f675c" }, 0.05);
  quay.position.set(0, -0.12, isle === "a" ? -0.25 : plan.quayB + 0.25);
  group.add(quay, ...map(slots, "group"));
  return { group, slots };
}

export type Harbour = ReturnType<typeof makeHarbour>;
