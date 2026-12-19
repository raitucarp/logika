import { find, forEach, join } from "lodash-es";
import { OPEN } from "./pai-cabinet-props";
import type { CabinetRig } from "./pai-cabinet-scene";
import { layoutCompartments, layoutLabels } from "./pai-cabinet-labels";

export interface CabinetView {
  /** Key `n:m` of the open drawer, or null. */
  readonly open: string | null;
  /** Drawers opened before (their code slips stay readable). */
  readonly seen: Set<string>;
  readonly shouldShowAll: boolean;
  /** ℕ³ mode: the open drawer shows its inner compartments and their codes g(g(n, m), k). */
  readonly isTriple: boolean;
  /** The chosen compartment k. */
  readonly k: number;
  /** Codes of the compartments of the open drawer. */
  readonly compCodes: number[];
}

const EASE = 0.12;
const CHOSEN = "#c9821a";
const PLAIN = "#1f5c6e";

/** Moves the compartment tags and leaders into the open drawer and repaints them when the drawer, the codes or k change. */
function syncCompartments(rig: CabinetRig, view: CabinetView) {
  const sig = `${view.open}|${view.isTriple}|${view.k}|${join(view.compCodes, ",")}`;
  if (sig === rig.compSig) return;
  rig.compSig = sig;
  const host = view.open === null ? undefined : find(rig.drawers, { key: view.open });
  forEach(rig.compTags, (t, k) => {
    t.sprite.removeFromParent();
    rig.leaders[k].removeFromParent();
    if (!host || !view.isTriple) return;
    t.paint(String(view.compCodes[k] ?? ""), k === view.k ? CHOSEN : PLAIN);
    host.group.add(t.sprite, rig.leaders[k]);
  });
}

/** One frame: labels follow the stage size, drawers ease in and out, slips show for drawers already opened, the open drawer glows. */
export function stepCabinet(rig: CabinetRig | null, view: CabinetView, elapsed: number) {
  if (!rig) return;
  syncCompartments(rig, view);
  layoutLabels(rig);
  forEach(rig.drawers, (d) => {
    const isOpen = view.open === d.key;
    d.s += ((isOpen ? 1 : 0) - d.s) * EASE;
    d.group.position.z = rig.frontZ + d.s * OPEN;
    d.tag.sprite.visible = view.shouldShowAll || isOpen || view.seen.has(d.key);
    d.frontMat.emissiveIntensity = isOpen ? 0.18 + 0.08 * Math.sin(elapsed * 3) : 0;
    d.herbs.visible = !(isOpen && view.isTriple);
    d.dividers.visible = isOpen && view.isTriple;
  });
  const host = view.open === null ? undefined : find(rig.drawers, { key: view.open });
  const isShown = Boolean(host && view.isTriple && host.s > 0.6);
  if (host && isShown) layoutCompartments(rig, host);
  forEach(rig.compTags, ({ sprite }, k) => {
    sprite.visible = isShown;
    rig.leaders[k].visible = isShown;
  });
}
