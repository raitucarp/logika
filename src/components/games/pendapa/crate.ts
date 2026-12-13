import * as THREE from "three";
import { compact, map } from "lodash-es";
import { makeBlock, makeRisoMaterial, makeTextSprite, pickable, shadowed } from "../engine";
import type { GamePalette } from "../engine";
import { sized } from "./signs";
import { FACE, TEXT } from "./layout";
import { disposeSprite, hitMaterial, makeObjectToken } from "./tokens";
import type { ObjectSpec } from "./types";

/**
 * The box on the packing mat: a low wooden crate holding a small basket and
 * a big basket (the inner sets). It shows a box being packed, or a box that
 * arrived through the gate, with its set written above it and its paper tag.
 */

export type BasketId = "small" | "big";
const WEAVE = "#b88a4e";

function basket(id: BasketId, radius: number, x: number) {
  const group = pickable(new THREE.Group(), { basket: id });
  const weave = makeRisoMaterial({ color: WEAVE, halftone: 0.5 });
  weave.side = THREE.DoubleSide;
  const wall = shadowed(new THREE.Mesh(new THREE.CylinderGeometry(radius, radius * 0.8, 0.2, 18, 1, true), weave));
  wall.position.y = 0.1;
  const rim = new THREE.Mesh(new THREE.TorusGeometry(radius, 0.025, 6, 24), makeRisoMaterial({ color: "#7a5230" }));
  rim.rotation.x = Math.PI / 2;
  rim.position.y = 0.2;
  const hit = new THREE.Mesh(new THREE.CylinderGeometry(radius + 0.12, radius + 0.12, 0.9, 12), hitMaterial());
  hit.position.y = 0.4;
  const content = new THREE.Group();
  content.position.y = 0.05;
  group.add(wall, rim, hit, content);
  group.position.set(x, 0.1, 0);
  return { group, content };
}

/** The current text scale, and whether the layout is the portrait one. */
interface Look {
  ui: number;
  spots: { portrait: boolean };
}

/**
 * The crate (the layout moves the group onto the mat). On portrait phones the two
 * names in the big basket sit side by side and the written set hangs lower, so
 * the label keeps clear of the gong or the chest behind the crate.
 */
export function makeCrate(objects: ObjectSpec[], palette: GamePalette, look: Look) {
  const ui = () => look.ui;
  const flat = () => look.spots.portrait;
  // On phones the crate's small print is written as large as the other names.
  const fine = () => (flat() ? TEXT.small : TEXT.tiny);
  const group = new THREE.Group();
  group.rotation.y = FACE;
  const floor = makeBlock(2.3, 0.1, 1.2, { color: "#9c6b3f", halftone: 0.4 }, 0.06);
  const small = basket("small", 0.34, -0.62);
  const big = basket("big", 0.52, 0.5);
  group.add(floor, small.group, big.group);
  const sprites = { label: null as THREE.Sprite | null, tag: null as THREE.Sprite | null };
  const byId = (id: string) => objects.find((o) => o.id === id);

  const clear = (content: THREE.Group) =>
    [...content.children].forEach((c) => {
      c.removeFromParent();
      c.traverse((o) => o instanceof THREE.Sprite && disposeSprite(o));
    });

  const fillBasket = (content: THREE.Group, ids: string[], spread: number) => {
    clear(content);
    compact(map(ids, byId)).forEach((obj, i, all) => {
      const t = makeObjectToken(obj, palette, ui(), 0.85, 0.5 + (flat() ? 0 : i * 0.42 * ui()), fine());
      t.group.position.x = all.length > 1 ? (i - 0.5) * spread : 0;
      content.add(t.group);
    });
  };

  const sprite = (slot: "label" | "tag", text: string | null, y: number, z: number, bg: string) => {
    const old = sprites[slot];
    if (old) {
      old.removeFromParent();
      disposeSprite(old);
    }
    sprites[slot] = null;
    if (!text) return;
    const base = slot === "label" ? TEXT.sign : fine();
    const s = sized(makeTextSprite(text, { color: palette.ink, background: bg, border: palette.ink, size: base * ui() }), base);
    s.position.set(0, y, z);
    s.material.depthTest = false;
    s.renderOrder = 9;
    group.add(s);
    sprites[slot] = s;
  };

  const shown = { key: "" };
  return {
    group,
    baskets: [small.group, big.group],
    /** Shows contents (ids per basket), the written set and an optional tag. */
    show: (smallIds: string[], bigIds: string[], label: string, tag: string | null) => {
      group.visible = true;
      const key = JSON.stringify([smallIds, bigIds, label, tag, ui(), flat()]);
      if (key === shown.key) return;
      shown.key = key;
      fillBasket(small.content, smallIds, 0);
      fillBasket(big.content, bigIds, flat() ? 0.8 : 0.42 * ui());
      sprite("label", label, flat() ? 1.3 : 1.0 + 0.62 * ui(), 0, palette.paper);
      sprite("tag", tag, 0.3, 0.6, palette.paperDeep);
    },
    hide: () => {
      group.visible = false;
    },
  };
}

export type CrateView = ReturnType<typeof makeCrate>;
