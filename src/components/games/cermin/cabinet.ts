import * as THREE from "three";
import { makeBlock, makeMarker, makeRisoMaterial, pickable, shadowed } from "../engine";
import type { GamePalette } from "../engine";
import { mirrorMaterial } from "./hall";
import { makePlaque, type Plaque } from "./plaque";
import { type Status } from "./plaque-types";
import type { CabinetSpecification } from "./types";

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
  readonly id: string;
  readonly group: THREE.Group;
  readonly plaque: Plaque;
  readonly ring: THREE.Mesh;
  /** Shows or hides the cabinet together with its plate (which may hang in the portrait table). */
  readonly setShown: (isOn: boolean) => void;
  readonly setLine: (text: string) => void;
  readonly setStatus: (status: Status) => void;
  readonly setSelected: (isOn: boolean) => void;
  readonly tick: (elapsed: number, index: number) => void;
}

interface StatusState {
  now: Status;
}

export function makeCabinet(specification: CabinetSpecification, color: string, palette: GamePalette): CabinetView {
  const { ink, gold, inkSoft, sage, soga } = palette;
  const { id, rule } = specification;
  const group = pickable(new THREE.Group(), { cab: id });
  const isLocked = !rule;
  const base = makeBlock(0.88, 0.12, 0.88, { color: ink, halftone: 0.4 }, 0.06);
  const body = makeBlock(0.78, 1.16, 0.78, { color: WOOD, halftone: 0.35 }, 0.05);
  body.position.y = 0.12;
  const crown = makeBlock(0.92, 0.13, 0.92, { color, halftone: 0.25 }, 0.05);
  crown.position.y = 1.27;
  const mirror = mirrorMaterial(palette, isLocked);
  const door = new THREE.PlaneGeometry(0.56, 0.84);
  const front = new THREE.Mesh(door, mirror);
  front.position.set(0, 0.72, 0.395);
  const side = new THREE.Mesh(door, mirror);
  side.position.set(0.395, 0.72, 0);
  side.rotation.y = Math.PI / 2;
  group.add(base, body, crown, front, side);

  if (isLocked) {
    const lock = shadowed(
      new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.12, 0.05), makeRisoMaterial({ color: gold, metalness: 0.4 }))
    );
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

  const marker = makeMarker(gold, 0.62);
  marker.visible = false;
  marker.raycast = () => undefined;
  const plaque = makePlaque(specification, color, palette);
  group.add(ring, plaque.group, plaque.badge, marker);

  const tone: Record<Status, string> = { none: inkSoft, ok: sage, bad: soga };
  const status: StatusState = { now: "none" };
  const lamp = mirror.emissive.clone();
  return {
    id,
    group,
    plaque,
    ring,
    setShown: (isOn) => {
      group.visible = isOn;
      plaque.group.visible = isOn;
    },
    setLine: plaque.setLine,
    setStatus: (otherStatus) => {
      if (otherStatus === status.now) return;
      status.now = otherStatus;
      mirror.emissive.set(otherStatus === "none" ? lamp : tone[otherStatus]);
      plaque.setStatus(otherStatus);
    },
    setSelected: (isOn) => {
      marker.visible = isOn;
      plaque.setSelected(isOn);
    },
    tick: (elapsed, index) => {
      ring.rotation.z = elapsed * 0.8 + index;
      ring.position.y = CROWN_Y + 0.08 + Math.sin(elapsed * 2.2 + index) * 0.03;
    },
  };
}
