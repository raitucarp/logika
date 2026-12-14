import { forEach, indexOf } from "lodash-es";
import type { Grid, Members } from "./cnt-math";
import type { LaneRig } from "./cnt-lane-scene";

export interface LaneView {
  grid: Grid;
  /** The list nobody holds (Bang Jali's scroll). */
  bar: Members;
  picked: number | null;
  /** Doors knocked so far (0 … n), in lane order. */
  visited: number;
  /** Bang Jali's last walk: a new id starts it; he knocks its doors one after another. */
  tour: { id: number; doors: number[] } | null;
}

/** Seconds per door on a walk, how far beside the door Bang Jali stands, and how fast he and the props settle. */
const LEG = 1.7;
const BESIDE = 0.3;
const EASE = 0.06;

const near = (a: number, b: number) => Math.abs(a - b) < 0.05;

/** The door Bang Jali heads for now (null: home by Mpok Romlah) and how many legs of the walk have begun. */
function targetOf(view: LaneView, t: number) {
  if (!view.tour) return { door: view.visited > 0 ? view.visited - 1 : null, leg: Number.POSITIVE_INFINITY };
  const leg = Math.floor(t / LEG);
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
  const arrived = near(goalX, rig.jaliX);
  rig.jali.position.x = rig.jaliX;
  rig.jali.position.y = arrived ? 0 : Math.abs(Math.sin(elapsed * 11)) * 0.025;
  forEach(rig.tags, (tag, i) => {
    tag.visible = arrived && door === i;
  });

  forEach(rig.houses, (h, i) => {
    const step = view.tour ? indexOf(view.tour.doors, i) : -1;
    const knocked = i < view.visited && (step < 0 || step < leg || (step === leg && arrived && door === i));
    h.s += ((knocked && view.bar[i] ? 1 : 0) - h.s) * 0.1;
    h.flag.scale.y = Math.max(0.001, h.s);
    const self = view.grid[i]?.[i] ?? false;
    h.lantern.emissiveIntensity += ((self ? 2.4 : 0) - h.lantern.emissiveIntensity) * 0.12;
    h.lantern.color.setHex(self ? 0xd9543a : 0x6b5a50);
    const glow = view.picked === i ? 0.45 : hovered === i ? 0.3 : 0;
    h.wall.emissive.setHex(view.picked === i ? 0xc08a2e : 0x8a6a2a);
    h.wall.emissiveIntensity = glow;
  });

  forEach(rig.ribbons, (r) => {
    const on = view.grid[r.from]?.[r.to] ?? false;
    const goal = !on ? 0 : view.picked === null ? 0.85 : view.picked === r.from ? 1 : 0.15;
    r.mat.opacity += (goal - r.mat.opacity) * 0.15;
    r.mesh.visible = r.mat.opacity > 0.02;
  });
}
