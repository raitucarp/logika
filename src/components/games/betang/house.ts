import * as THREE from "three";
import { clamp, map, range } from "lodash-es";
import type { GamePalette } from "../engine";
import { makeDoorKit, type Slot } from "./door-kit";
import { HOUSE } from "./layout";
import type { Plan } from "./plan";
import { doorText, member } from "./rules";
import type { LabelCache } from "./sprites";
import type { Target } from "./types";

/**
 * The endless row of bilik doors. A fixed set of door slots is recycled as
 * the row scrolls (the scroll is the door Tingang faces), so the betang
 * never ends in either direction. Invited doors are red with a gold carving
 * and a dark name plaque; other doors are plain wood with a plain number.
 * Called doors swing open and their lamp is lit.
 */

export function createDoors(plan: Plan, palette: GamePalette, cache: LabelCache) {
  const { dx } = plan;
  const reach = Math.ceil(plan.doors / 2) + 3;
  const group = new THREE.Group();
  const kit = makeDoorKit(plan, palette);
  const { mats, looks } = kit;
  const slots: Slot[] = map(range(-reach, reach + 1), (k) => {
    const slot = kit.makeSlot(k);
    group.add(slot.group);
    return slot;
  });

  const life = { scroll: 0, target: null as Target | null, called: new Set<number>(), hot: null as number | null };
  const edge = (plan.doors - 1) / 2;
  /** The hovered door's plaque grows a little. */
  const grow = (s: Slot) => s.tag.userData.base && s.tag.scale.copy(s.tag.userData.base as THREE.Vector3).multiplyScalar(s.door === life.hot ? 1.15 : 1);

  const refresh = (s: Slot) => {
    if (s.door === null) return;
    const invited = !!life.target && member(life.target, s.door);
    const look = `${invited ? "invited" : "plain"}`;
    if (look !== s.look || s.tag.userData.door !== s.door) {
      cache.apply(s.tag, doorText(s.door), look, invited ? looks.invited : looks.plain);
      s.tag.userData.door = s.door;
      s.look = look;
    }
    s.panel.material = invited ? mats.invited : mats.plain;
    s.motif.visible = invited;
    const open = life.called.has(s.door);
    s.lamp.material = open ? mats.lampOn : mats.lampOff;
    s.hinge.userData.open = open ? -1.25 : 0;
  };

  /** Puts every slot at its door for the current scroll. */
  const layout = () => {
    const base = Math.round(life.scroll);
    slots.forEach((s, i) => {
      const door = base + i - reach;
      const x = (door - life.scroll) * dx;
      s.group.position.x = x;
      if (door !== s.door) {
        s.door = door;
        refresh(s);
      }
      s.tag.material.opacity = clamp(1 - (Math.abs(x) / dx - edge) * 0.5, 0.15, 1);
      grow(s);
    });
  };

  layout();

  return {
    group,
    slots,
    /** The door a picked slot shows. */
    doorOf: (k: number) => slots[k + reach]?.door ?? null,
    scrollTo: (s: number) => {
      life.scroll = s;
      layout();
    },
    scroll: () => life.scroll,
    hot: (door: number | null) => {
      life.hot = door;
      slots.forEach(grow);
    },
    setTarget: (target: Target | null) => {
      life.target = target;
      slots.forEach(refresh);
    },
    setCalled: (called: Set<number>) => {
      life.called = called;
      slots.forEach(refresh);
    },
    /** Site position of a door (at lamp height), if it is on a slot now. */
    doorPos: (door: number) => new THREE.Vector3((door - life.scroll) * dx, HOUSE.floor + HOUSE.door * 0.8, 0.3),
    tick: (dt: number) =>
      slots.forEach((s) => {
        const want = (s.hinge.userData.open as number | undefined) ?? 0;
        s.hinge.rotation.y += (want - s.hinge.rotation.y) * (1 - Math.exp(-dt * 9));
      }),
    dispose: kit.dispose,
  };
}

export type Doors = ReturnType<typeof createDoors>;
