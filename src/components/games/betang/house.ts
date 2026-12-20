import * as THREE from "three";
import { clamp, map, range } from "lodash-es";
import { baseScaleOf } from "../engine";
import type { GamePalette } from "../engine";
import { makeDoorKit, type Slot } from "./door-kit";
import { HOUSE } from "./layout";
import type { Plan } from "./plan";
import { doorText, member } from "./rules";
import type { LabelCache } from "./sprites";
import type { Target } from "./types";

interface DoorsLife {
  scroll: number;
  target: Target | null;
  called: Set<number>;
  hot: number | null;
}

/**
 * The endless row of bilik doors. A fixed set of door slots is recycled as
 * the row scrolls (the scroll is the door Tingang faces), so the betang
 * never ends in either direction. Invited doors are red with a gold carving
 * and a dark name plaque; other doors are plain wood with a plain number.
 * Called doors swing open and their lamp is lit.
 */

export function createDoors(plan: Plan, palette: GamePalette, cache: LabelCache) {
  const { deltaX, doors } = plan;
  const reach = Math.ceil(doors / 2) + 3;
  const group = new THREE.Group();
  const kit = makeDoorKit(plan, palette);
  const { materials, looks } = kit;
  const createSlot = (index: number) => {
    const slot = kit.makeSlot(index);
    group.add(slot.group);
    return slot;
  };
  const slots: Slot[] = map(range(-reach, reach + 1), createSlot);

  const life: DoorsLife = { scroll: 0, target: null, called: new Set<number>(), hot: null };
  const edge = (doors - 1) / 2;
  /** The hovered door's plaque grows a little. */
  const grow = ({ tag, door }: Slot) =>
    tag.userData.base && tag.scale.copy(baseScaleOf(tag)).multiplyScalar(door === life.hot ? 1.15 : 1);

  const refresh = (slot: Slot) => {
    const { tag, panel, motif, lamp, hinge } = slot;
    if (slot.door === null) return;
    const isInvited = !!life.target && member(life.target, slot.door);
    const look = `${isInvited ? "invited" : "plain"}`;
    if (look !== slot.look || tag.userData.door !== slot.door) {
      cache.apply(tag, doorText(slot.door), look, isInvited ? looks.invited : looks.plain);
      tag.userData.door = slot.door;
      slot.look = look;
    }
    panel.material = isInvited ? materials.invited : materials.plain;
    motif.visible = isInvited;
    const isOpen = life.called.has(slot.door);
    lamp.material = isOpen ? materials.lampOn : materials.lampOff;
    hinge.userData.open = isOpen ? -1.25 : 0;
  };

  /** Puts every slot at its door for the current scroll. */
  const layout = () => {
    const base = Math.round(life.scroll);
    const placeDoorSlot = (slot: Slot, index: number) => {
      const { group, tag } = slot;
      const door = base + index - reach;
      const x = (door - life.scroll) * deltaX;
      group.position.x = x;
      if (door !== slot.door) {
        slot.door = door;
        refresh(slot);
      }
      tag.material.opacity = clamp(1 - (Math.abs(x) / deltaX - edge) * 0.5, 0.15, 1);
      grow(slot);
    };
    slots.forEach(placeDoorSlot);
  };

  layout();

  return {
    group,
    slots,
    /** The door a picked slot shows. */
    doorOf: (slotOffset: number) => slots[slotOffset + reach]?.door ?? null,
    scrollTo: (scrollPosition: number) => {
      life.scroll = scrollPosition;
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
    doorPosition: (door: number) =>
      new THREE.Vector3((door - life.scroll) * deltaX, HOUSE.floor + HOUSE.door * 0.8, 0.3),
    tick: (deltaSeconds: number) => {
      const swingDoorHinge = ({ hinge }: Slot) => {
        const want: number = hinge.userData.open ?? 0;
        hinge.rotation.y += (want - hinge.rotation.y) * (1 - Math.exp(-deltaSeconds * 9));
      };
      return slots.forEach(swingDoorHinge);
    },
    dispose: kit.dispose,
  };
}

export type Doors = ReturnType<typeof createDoors>;
