import * as THREE from "three";
import { makeBlock, makeMarker, pickable } from "../engine";
import type { GamePalette } from "../engine";
import type { Look } from "./look";
import { STONE_HIT } from "./punden";
import { hitBox, label, retext } from "./sprites";

/**
 * An offering stone: an andesite block with a coloured cap and its carved
 * name above. It glides to wherever the session says it belongs, lifts and
 * bobs while held, and its name can carry a sign telling how it compares with
 * the stone in hand (▼ lower, ▲ higher, = tied, ∥ incomparable, ✕ clash).
 */

const ANDESITE = "#8e8a82";

export interface StoneView {
  readonly id: string;
  readonly group: THREE.Group;
  /** Where the stone should rest (site frame). */
  readonly home: THREE.Vector3;
  readonly setHeld: (isOn: boolean) => void;
  readonly setTag: (text: string | null) => void;
  readonly tick: (deltaSeconds: number, elapsed: number) => void;
}

export function makeStone(id: string, text: string, color: string, palette: GamePalette, view: Look): StoneView {
  const { plan } = view;
  const { ink, paper, nila } = palette;
  const group = pickable(new THREE.Group(), { stone: id });
  const body = new THREE.Group();
  const block = makeBlock(0.5, 0.3, 0.5, { color: ANDESITE, halftone: 0.45 }, 0.07);
  const cap = makeBlock(0.38, 0.06, 0.38, { color, halftone: 0.25 }, 0.04);
  cap.position.y = 0.34;
  body.add(block, cap);
  body.scale.setScalar(plan.grid.body);
  const nameLook = { color: ink, background: paper, border: color, size: plan.size };
  const name = label(text, nameLook);
  name.position.y = plan.grid.labelY;
  const ring = makeMarker(nila, 0.4);
  ring.visible = false;
  ring.scale.setScalar(plan.grid.body);
  const otherBody = plan.grid.body;
  group.add(
    body,
    name,
    ring,
    hitBox(STONE_HIT.width * otherBody, STONE_HIT.height * otherBody, STONE_HIT.depth * otherBody)
  );

  const home = new THREE.Vector3();
  const look = { isHeld: false, tagText: "" };

  /** The comparison sign joins the name ("a ▼"): there is no room above it. */
  const setTag = (tagText: string | null) => {
    if ((tagText ?? "") === look.tagText) return;
    look.tagText = tagText ?? "";
    retext(name, tagText ? `${text} ${tagText}` : text, nameLook);
  };

  return {
    id,
    group,
    home,
    setHeld: (isOn) => {
      look.isHeld = isOn;
      ring.visible = isOn;
    },
    setTag,
    tick: (deltaSeconds, elapsed) => {
      const easing = 1 - Math.exp(-deltaSeconds * 9);
      const lift = look.isHeld ? 0.32 + Math.sin(elapsed * 4) * 0.05 : 0;
      group.position.x += (home.x - group.position.x) * easing;
      group.position.z += (home.z - group.position.z) * easing;
      group.position.y += (home.y + lift - group.position.y) * easing;
      ring.position.y = 0.03 - lift;
      body.rotation.y = look.isHeld ? Math.sin(elapsed * 2.2) * 0.25 : body.rotation.y * (1 - easing);
    },
  };
}
