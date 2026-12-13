import * as THREE from "three";
import { makeBlock, makeMarker, pickable } from "../engine";
import type { GamePalette } from "../engine";
import type { Look } from "./look";
import { dropObject, hitBox, label, retext } from "./sprites";

/**
 * An offering stone: an andesite block with a coloured cap and its carved
 * name above. It glides to wherever the session says it belongs, lifts and
 * bobs while held, and can carry a small tag telling how it compares with the
 * stone in hand (▼ lower, ▲ higher, = tied, ∥ incomparable), beside the name on phones.
 */

const ANDESITE = "#8e8a82";

export interface StoneView {
  id: string;
  group: THREE.Group;
  /** Where the stone should rest (site frame). */
  home: THREE.Vector3;
  setHeld: (on: boolean) => void;
  setTag: (text: string | null) => void;
  tick: (dt: number, elapsed: number) => void;
}

export function makeStone(id: string, text: string, color: string, palette: GamePalette, view: Look): StoneView {
  const group = pickable(new THREE.Group(), { stone: id });
  const body = new THREE.Group();
  const block = makeBlock(0.5, 0.3, 0.5, { color: ANDESITE, halftone: 0.45 }, 0.07);
  const cap = makeBlock(0.38, 0.06, 0.38, { color, halftone: 0.25 }, 0.04);
  cap.position.y = 0.34;
  body.add(block, cap);
  body.scale.setScalar(view.grid.body);
  const nameLook = { color: palette.ink, background: palette.paper, border: color, size: view.text(0.3) };
  const name = label(text, nameLook);
  name.position.y = view.grid.labelY;
  const ring = makeMarker(palette.nila, 0.4);
  ring.visible = false;
  ring.scale.setScalar(view.grid.body);
  const b = view.grid.body;
  group.add(body, name, ring, hitBox(0.72 * b, 1.05 * b, 0.72 * b));

  const home = new THREE.Vector3();
  const look = { held: false, tag: null as THREE.Sprite | null, tagText: "" };

  const setTag = (tagText: string | null) => {
    if ((tagText ?? "") === look.tagText) return;
    look.tagText = tagText ?? "";
    // Phones have no room above the name: the sign joins it ("a ▼").
    if (view.portrait) return retext(name, tagText ? `${text} ${tagText}` : text, nameLook);
    if (look.tag) dropObject(look.tag);
    look.tag = null;
    if (!tagText) return;
    const tag = label(tagText, { color: palette.paper, background: palette.ink, size: view.text(0.24) });
    tag.position.y = view.grid.tagY;
    look.tag = tag;
    group.add(tag);
  };

  return {
    id,
    group,
    home,
    setHeld: (on) => {
      look.held = on;
      ring.visible = on;
    },
    setTag,
    tick: (dt, elapsed) => {
      const k = 1 - Math.exp(-dt * 9);
      const lift = look.held ? 0.32 + Math.sin(elapsed * 4) * 0.05 : 0;
      group.position.x += (home.x - group.position.x) * k;
      group.position.z += (home.z - group.position.z) * k;
      group.position.y += (home.y + lift - group.position.y) * k;
      ring.position.y = 0.03 - lift;
      body.rotation.y = look.held ? Math.sin(elapsed * 2.2) * 0.25 : body.rotation.y * (1 - k);
    },
  };
}
