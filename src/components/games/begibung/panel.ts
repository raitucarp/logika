import * as THREE from "three";
import { map } from "lodash-es";
import { makeBlock, makeMarker, pickable } from "../engine";
import type { GamePalette } from "../engine";
import type { ButtonId, KeyId, PanelPlan, Piece } from "./panel-plan";
import { SIZE, SZ } from "./plan";
import { hitBox, label, retext, scaleText } from "./sprites";
import type { RuleWords } from "./types";
import { addAll } from "@/lib/three-add";

/**
 * The panel on the mat in front of the rows: rule cards (lontar-like
 * leaves with the rule written on them), the keypad of carved wooden keys
 * and the buttons. Every piece presses down when clicked and lifts when
 * hovered; a crossed card shows a big ✗; the Hitung button glows while
 * Amaq Jamil offers to count.
 */

type Look = "plain" | "on" | "crossed" | "off";

function piece<Id>(p: Piece<Id>, data: Record<string, unknown>, color: string, texts: { text: string; size: number; ink: string }[], k: number) {
  const group = pickable(new THREE.Group(), data);
  group.position.set(p.x, 0, p.z);
  const cap = makeBlock(p.w - 0.06, 0.14, p.d - 0.06, { color, halftone: 0.3 }, 0.05);
  const heights = map(texts, (t) => t.size * k);
  const sep = texts.length > 1 ? (heights[0] + heights[1]) / 2 + 0.06 : 0;
  const sprites = map(texts, (t, i) => {
    const s = label(t.text, { color: t.ink, size: t.size });
    s.position.set(0, 0.2, texts.length > 1 ? (i === 0 ? -sep / 2 : sep / 2) / SZ : 0);
    return s;
  });
  group.add(cap, ...sprites, hitBox(p.w, 0.5, p.d));
  const life = { press: 9, hot: false };
  return {
    group,
    cap,
    sprites,
    press: () => (life.press = 0),
    setHot: (on: boolean) => (life.hot = on),
    setColor: (c: string) => (cap.material as THREE.MeshStandardMaterial).color.set(c),
    tick: (dt: number) => {
      life.press += dt;
      const y = -Math.sin(Math.min(life.press * 12, Math.PI)) * 0.07 + (life.hot ? 0.04 : 0);
      cap.position.y += (y - cap.position.y) * (1 - Math.exp(-dt * 18));
    },
  };
}

export function makePanel(plan: PanelPlan, k: number, palette: GamePalette, words: { cards: RuleWords[]; button: (id: ButtonId) => string; cross: string }) {
  const group = new THREE.Group();
  const cards = map(plan.cards, (p) => {
    const w = words.cards[p.id];
    const texts = [{ text: w.sign, size: SIZE.card, ink: palette.ink }, ...(w.sub ? [{ text: w.sub, size: SIZE.sub, ink: palette.inkSoft }] : [])];
    const c = piece(p, { card: p.id }, "#efdca8", texts, k);
    const cross = label(words.cross, { color: palette.soga, size: SIZE.card * 2 });
    cross.position.y = 0.3;
    cross.visible = false;
    c.group.add(cross);
    return { ...c, setLook: (look: Look) => {
      cross.visible = look === "crossed";
      c.setColor(look === "on" ? palette.gold : look === "crossed" ? "#b9ab90" : "#efdca8");
    } };
  });
  const keys = map(plan.keys, (p) => {
    const action = p.id === "a" || p.id === "b";
    const color = p.id === "disp" ? palette.paper : action ? palette.nila : "#c9a46a";
    const ink = action ? palette.paper : palette.ink;
    const c = piece(p, p.id === "disp" ? {} : { key: p.id }, color, [{ text: " ", size: SIZE.key, ink }], k);
    if (p.id === "disp") c.group.userData.pick = false;
    const shown = { text: "" };
    return { id: p.id, ...c, setText: (t: string) => {
      if (t === shown.text) return;
      shown.text = t;
      retext(c.sprites[0], t, { color: ink, size: SIZE.key });
    } };
  });
  const buttons = map(plan.buttons, (p) => {
    const color = p.id === "count" ? palette.clay : p.id === "serve" ? palette.sage : palette.nila;
    const c = piece(p, { button: p.id }, color, [{ text: words.button(p.id), size: SIZE.button, ink: palette.paper }], k);
    const glow = makeMarker(palette.gold, Math.max(p.w, p.d) * 0.62);
    glow.visible = false;
    c.group.add(glow);
    return { id: p.id, ...c, setGlow: (on: boolean) => (glow.visible = on) };
  });
  addAll(group, ...map(cards, "group"), ...map(keys, "group"), ...map(buttons, "group"));
  scaleText(group, k);
  const key = (id: KeyId) => keys.find((x) => x.id === id);
  const button = (id: ButtonId) => buttons.find((x) => x.id === id);
  const tick = (dt: number) => [...cards, ...keys, ...buttons].forEach((p) => p.tick(dt));
  return { group, cards, keys, buttons, key, button, tick };
}

export type Panel = ReturnType<typeof makePanel>;
export type { Look as CardLook };
