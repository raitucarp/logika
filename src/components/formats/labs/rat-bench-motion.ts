import { forEach } from "lodash-es";
import { match } from "ts-pattern";
import type { BenchRig } from "./rat-bench-scene";

/** What the bench shows this frame: grouped or not, the clicked glass, and the glass under the pointer. */
export interface BenchView {
  readonly isSorted: boolean;
  readonly picked: number | null;
  readonly hovered: number | null;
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
    const to = view.isSorted ? spot.tray : spot.home;
    g.group.position.x = ease(g.group.position.x, to.x);
    g.group.position.z = ease(g.group.position.z, to.z);
    const isInClass = pickedKey !== null && spot.key === pickedKey;
    const isHovered = view.hovered === i;
    const glowGoal = match({ isInClass, isHovered })
      .with({ isInClass: true }, () => 1)
      .with({ isHovered: true }, () => 0.7)
      .otherwise(() => 0);
    g.glow = ease(g.glow, glowGoal);
    g.ring.material.opacity = g.glow * (view.picked === i ? 1 : 0.75);
    g.body.scale.setScalar(ease(g.body.scale.x, isHovered ? 1.08 : 1));
    g.tea.emissiveIntensity = 0.12 + (isInClass ? 0.14 + 0.06 * Math.sin(elapsed * 4) : 0);
  });

  forEach(rig.trays, (t) => {
    t.shown = ease(t.shown, view.isSorted ? 1 : 0);
    t.group.visible = t.shown > 0.02;
    t.label.visible = t.shown > 0.6;
    forEach(t.mats, (m) => {
      m.opacity = t.shown;
    });
  });
}
