import { forEach } from "lodash-es";
import type { BenchRig } from "./rat-bench-scene";

/** What the bench shows this frame: grouped or not, the clicked glass, and the glass under the pointer. */
export interface BenchView {
  sorted: boolean;
  picked: number | null;
  hovered: number | null;
}

const EASE = 0.14;
const ease = (from: number, to: number) => from + (to - from) * EASE;

/**
 * One frame of the bench: glasses glide between the bench rows and their trays, trays fade in when grouped,
 * the glasses of the clicked glass's class get a gold ring, and the hovered glass lifts a little.
 */
export function stepBench(rig: BenchRig | null, view: BenchView, elapsed: number) {
  if (!rig) return;
  const pickedKey = view.picked === null ? null : rig.layout.spots[view.picked]?.key;

  forEach(rig.glasses, (g, i) => {
    const spot = rig.layout.spots[i];
    const to = view.sorted ? spot.tray : spot.home;
    g.group.position.x = ease(g.group.position.x, to.x);
    g.group.position.z = ease(g.group.position.z, to.z);
    const inClass = pickedKey !== null && spot.key === pickedKey;
    const hovered = view.hovered === i;
    g.glow = ease(g.glow, inClass ? 1 : hovered ? 0.7 : 0);
    (g.ring.material as { opacity: number }).opacity = g.glow * (view.picked === i ? 1 : 0.75);
    g.body.scale.setScalar(ease(g.body.scale.x, hovered ? 1.08 : 1));
    g.tea.emissiveIntensity = 0.12 + (inClass ? 0.14 + 0.06 * Math.sin(elapsed * 4) : 0);
  });

  forEach(rig.trays, (t) => {
    t.shown = ease(t.shown, view.sorted ? 1 : 0);
    t.group.visible = t.shown > 0.02;
    t.label.visible = t.shown > 0.6;
    forEach(t.mats, (m) => {
      m.opacity = t.shown;
    });
  });
}
