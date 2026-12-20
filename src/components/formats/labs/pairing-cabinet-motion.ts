import { find, forEach, join } from "lodash-es";
import { OPEN } from "./pairing-cabinet-props";
import type { CabinetRig, DrawerRig } from "./pairing-cabinet-scene";
import { layoutCompartments, layoutLabels } from "./pairing-cabinet-labels";
import type { PairingTag } from "./pairing-cabinet-tag";

export interface CabinetView {
  /** Key `n:m` of the open drawer, or null. */
  readonly open: string | null;
  /** Drawers opened before (their code slips stay readable). */
  readonly seen: Set<string>;
  readonly shouldShowAll: boolean;
  /** ℕ³ mode: the open drawer shows its inner compartments and their codes g(g(n, m), k). */
  readonly isTriple: boolean;
  /** The chosen compartment k. */
  readonly compartment: number;
  /** Codes of the compartments of the open drawer. */
  readonly compartmentCodes: number[];
}

const EASE = 0.12;
const CHOSEN = "#c9821a";
const PLAIN = "#1f5c6e";

/** Moves the compartment tags and leaders into the open drawer and repaints them when the drawer, the codes or k change. */
function synchronizeCompartments(rig: CabinetRig, view: CabinetView) {
  const signature = `${view.open}|${view.isTriple}|${view.compartment}|${join(view.compartmentCodes, ",")}`;
  if (signature === rig.compartmentSignature) return;
  rig.compartmentSignature = signature;
  const host = view.open === null ? undefined : find(rig.drawers, { key: view.open });
  const repaintCompartmentTag = (tag: PairingTag, index: number) => {
    tag.sprite.removeFromParent();
    rig.leaders[index].removeFromParent();
    if (!host || !view.isTriple) return;
    tag.paint(String(view.compartmentCodes[index] ?? ""), index === view.compartment ? CHOSEN : PLAIN);
    host.group.add(tag.sprite, rig.leaders[index]);
  };
  forEach(rig.compartmentTags, repaintCompartmentTag);
}

/** One frame: labels follow the stage size, drawers ease in and out, slips show for drawers already opened, the open drawer glows. */
export function stepCabinet(rig: CabinetRig | null, view: CabinetView, elapsed: number) {
  if (!rig) return;
  synchronizeCompartments(rig, view);
  layoutLabels(rig);
  const animateDrawer = (drawer: DrawerRig) => {
    const isOpen = view.open === drawer.key;
    drawer.openness += ((isOpen ? 1 : 0) - drawer.openness) * EASE;
    drawer.group.position.z = rig.frontZ + drawer.openness * OPEN;
    drawer.tag.sprite.visible = view.shouldShowAll || isOpen || view.seen.has(drawer.key);
    drawer.frontMaterial.emissiveIntensity = isOpen ? 0.18 + 0.08 * Math.sin(elapsed * 3) : 0;
    drawer.herbs.visible = !(isOpen && view.isTriple);
    drawer.dividers.visible = isOpen && view.isTriple;
  };
  forEach(rig.drawers, animateDrawer);
  const host = view.open === null ? undefined : find(rig.drawers, { key: view.open });
  const isShown = Boolean(host && view.isTriple && host.openness > 0.6);
  if (host && isShown) layoutCompartments(rig, host);
  const showCompartmentTag = ({ sprite }: PairingTag, index: number) => {
    sprite.visible = isShown;
    rig.leaders[index].visible = isShown;
  };
  forEach(rig.compartmentTags, showCompartmentTag);
}
