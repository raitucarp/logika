import { constant, forEach, indexOf } from "lodash-es";
import { match } from "ts-pattern";
import type { Grid, Members } from "./count-math";
import type { LaneRig, RibbonRig } from "./count-lane-scene";
import type * as THREE from "three";

interface House {
  flagScale: number;
  flag: THREE.Group;
  lantern: THREE.MeshStandardMaterial;
  wall: THREE.MeshStandardMaterial;
}

export interface LaneView {
  readonly grid: Grid;
  /** The list nobody holds (Bang Jali's scroll). */
  readonly bar: Members;
  readonly picked: number | null;
  /** Doors knocked so far (0 … n), in lane order. */
  readonly visited: number;
  /** Bang Jali's last walk: a new id starts it; he knocks its doors one after another. */
  readonly tour: { id: number; doors: number[] } | null;
}

/** Seconds per door on a walk, how far beside the door Bang Jali stands, and how fast he and the props settle. */
const LEG = 1.7;
const BESIDE = 0.3;
const EASE = 0.06;

const near = (first: number, second: number) => Math.abs(first - second) < 0.05;

/** The door Bang Jali heads for now (null: home by Mpok Romlah) and how many legs of the walk have begun. */
function targetOf(view: LaneView, elapsed: number) {
  if (!view.tour) return { door: view.visited > 0 ? view.visited - 1 : null, leg: Number.POSITIVE_INFINITY };
  const leg = Math.floor(elapsed / LEG);
  return { door: view.tour.doors[Math.min(leg, view.tour.doors.length - 1)] ?? null, leg };
}

/**
 * One frame: Bang Jali walks to the door he is knocking (his tag shows once he stands there), a house's
 * umbul-umbul rises once he has knocked it if it is on his list, lanterns glow on houses on their own list,
 * ribbons show each list (the picked house's in front), and the hovered or picked house lights up.
 */
export function stepLane(rig: LaneRig | null, view: LaneView, elapsed: number, hovered: number | null) {
  if (!rig) return;
  if (view.tour && view.tour.id !== rig.lastTour) {
    rig.lastTour = view.tour.id;
    rig.startAt = elapsed;
  }
  const { door, leg } = targetOf(view, elapsed - rig.startAt);
  const goalX = door === null ? rig.homeX : rig.houses[door].x + BESIDE;
  rig.jaliX += (goalX - rig.jaliX) * EASE;
  const hasArrived = near(goalX, rig.jaliX);
  rig.jali.position.x = rig.jaliX;
  rig.jali.position.y = hasArrived ? 0 : Math.abs(Math.sin(elapsed * 11)) * 0.025;
  const setTagVisible = (tag: THREE.Sprite, index: number) => {
    tag.visible = hasArrived && door === index;
  };
  forEach(rig.tags, setTagVisible);
  const animateHouse = (house: House, index: number) => {
    const step = view.tour ? indexOf(view.tour.doors, index) : -1;
    const isKnocked =
      index < view.visited && (step < 0 || step < leg || (step === leg && hasArrived && door === index));
    house.flagScale += ((isKnocked && view.bar[index] ? 1 : 0) - house.flagScale) * 0.1;
    house.flag.scale.y = Math.max(0.001, house.flagScale);
    const isSelfListed = view.grid[index]?.[index] ?? false;
    house.lantern.emissiveIntensity += ((isSelfListed ? 2.4 : 0) - house.lantern.emissiveIntensity) * 0.12;
    house.lantern.color.setHex(isSelfListed ? 0xd9543a : 0x6b5a50);
    const isPicked = view.picked === index;
    const glow = match({ isPicked, isHovered: hovered === index })
      .with({ isPicked: true }, constant(0.45))
      .with({ isHovered: true }, constant(0.3))
      .otherwise(constant(0));
    house.wall.emissive.setHex(isPicked ? 0xc08a2e : 0x8a6a2a);
    house.wall.emissiveIntensity = glow;
  };

  forEach(rig.houses, animateHouse);
  const fadeRibbon = ({ from, to, material, mesh }: RibbonRig) => {
    const isOn = view.grid[from]?.[to] ?? false;
    const goal = match({ isOn, picked: view.picked })
      .with({ isOn: false }, constant(0))
      .with({ picked: null }, constant(0.85))
      .with({ picked: from }, constant(1))
      .otherwise(constant(0.15));
    material.opacity += (goal - material.opacity) * 0.15;
    mesh.visible = material.opacity > 0.02;
  };

  forEach(rig.ribbons, fadeRibbon);
}
