import * as THREE from "three";
import { makeBlock, makeMarker, makeRisoMaterial, pickable, shadowed } from "../engine";
import type { GamePalette } from "../engine";
import { mirrorMaterial } from "./hall";
import { makePlaque, type Plaque, type Status } from "./plaque";
import type { CabinetSpec } from "./types";

/**
 * A carved mirror cabinet: wooden body with mirror doors on both visible
 * faces, a coloured crown, its plaque (rule plate, live contents line and
 * name badge, see `plaque.ts`), an optional padlock (fixed contents), and
 * the "mirror ring" that shows the cabinet holds itself.
 */

export const CROWN_Y = 1.42;
const WOOD = "#8a5a36";

export type { Status };

export interface CabinetView {
  id: string;
  group: THREE.Group;
  plaque: Plaque;
  ring: THREE.Mesh;
  /** Shows or hides the cabinet together with its plate (which may hang in the portrait table). */
  setShown: (on: boolean) => void;
  setLine: (text: string) => void;
  setStatus: (s: Status) => void;
  setSelected: (on: boolean) => void;
  tick: (elapsed: number, index: number) => void;
}

export function makeCabinet(spec: CabinetSpec, color: string, palette: GamePalette): CabinetView {
  const group = pickable(new THREE.Group(), { cab: spec.id });
  const locked = !spec.rule;
  const base = makeBlock(0.88, 0.12, 0.88, { color: palette.ink, halftone: 0.4 }, 0.06);
  const body = makeBlock(0.78, 1.16, 0.78, { color: WOOD, halftone: 0.35 }, 0.05);
  body.position.y = 0.12;
  const crown = makeBlock(0.92, 0.13, 0.92, { color, halftone: 0.25 }, 0.05);
  crown.position.y = 1.27;
  const mirror = mirrorMaterial(palette, locked);
  const door = new THREE.PlaneGeometry(0.56, 0.84);
  const front = new THREE.Mesh(door, mirror);
  front.position.set(0, 0.72, 0.395);
  const side = new THREE.Mesh(door, mirror);
  side.position.set(0.395, 0.72, 0);
  side.rotation.y = Math.PI / 2;
  group.add(base, body, crown, front, side);

  if (locked) {
    const lock = shadowed(new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.12, 0.05), makeRisoMaterial({ color: palette.gold, metalness: 0.4 })));
    const shackle = new THREE.Mesh(new THREE.TorusGeometry(0.045, 0.014, 6, 16, Math.PI), lock.material);
    lock.position.set(0, 0.62, 0.42);
    shackle.position.set(0, 0.68, 0.42);
    group.add(lock, shackle);
  }

  const ring = new THREE.Mesh(
    new THREE.TorusGeometry(0.6, 0.045, 8, 48),
    makeRisoMaterial({ color, emissive: color, emissiveIntensity: 0.55, halftone: 0.1 })
  );
  ring.rotation.x = Math.PI / 2;
  ring.position.y = CROWN_Y + 0.08;
  ring.visible = false;

  const marker = makeMarker(palette.gold, 0.62);
  marker.visible = false;
  marker.raycast = () => undefined;
  const plaque = makePlaque(spec, color, palette);
  group.add(ring, plaque.group, plaque.badge, marker);

  const tone: Record<Status, string> = { none: palette.inkSoft, ok: palette.sage, bad: palette.soga };
  const status = { now: "none" as Status };
  const lamp = mirror.emissive.clone();
  return {
    id: spec.id,
    group,
    plaque,
    ring,
    setShown: (on) => {
      group.visible = on;
      plaque.group.visible = on;
    },
    setLine: plaque.setLine,
    setStatus: (s) => {
      if (s === status.now) return;
      status.now = s;
      mirror.emissive.set(s === "none" ? lamp : tone[s]);
      plaque.setStatus(s);
    },
    setSelected: (on) => {
      marker.visible = on;
      plaque.setSelected(on);
    },
    tick: (elapsed, index) => {
      ring.rotation.z = elapsed * 0.8 + index;
      ring.position.y = CROWN_Y + 0.08 + Math.sin(elapsed * 2.2 + index) * 0.03;
    },
  };
}
