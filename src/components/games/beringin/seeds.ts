import * as THREE from "three";
import { map } from "lodash-es";
import { makeBlock, makeMarker, makeRisoMaterial, pickable, shadowed } from "../engine";
import type { GamePalette } from "../engine";
import { TEXT } from "./layout";
import type { TrayLook } from "./look";
import { hitBall, label } from "./sprites";

/**
 * The seed tray in front of the banyan: one sprouting seed per person still
 * to graft, with the name above it. The seed in hand lifts and bobs; a seed
 * whose twig withered glides back to its place.
 */

const POD = new THREE.SphereGeometry(0.17, 14, 10);
const SPROUT = new THREE.ConeGeometry(0.06, 0.22, 6);
const TRAY = "#c2a271";

export interface SeedView {
  readonly id: string;
  readonly group: THREE.Group;
  readonly home: THREE.Vector3;
}

interface SeedTrayState {
  held: string | null;
}

export function makeSeedTray(seeds: { readonly id: string; readonly text: string }[], palette: GamePalette, ui: number, look: TrayLook) {
  const { clay, sage, ink, paper, nila } = palette;
  const group = new THREE.Group();
  const { block, isSide, nameY, at } = look;
  const tray = makeBlock(block.w, 0.08, block.d, { color: TRAY, halftone: 0.5, hasGrid: true }, 0.08);
  tray.position.set(block.x, -0.02, block.z);
  group.add(tray);
  const podMat = makeRisoMaterial({ color: clay, halftone: 0.35 });
  const leafMat = makeRisoMaterial({ color: sage, halftone: 0.3 });
  const views = map(seeds, ({ id, text }, index): SeedView => {
    const otherGroup = pickable(new THREE.Group(), { seed: id });
    const pod = shadowed(new THREE.Mesh(POD, podMat));
    pod.position.y = 0.15;
    const sprout = shadowed(new THREE.Mesh(SPROUT, leafMat));
    sprout.position.set(0.04, 0.38, 0);
    sprout.rotation.z = -0.3;
    const name = label(text, { color: ink, background: paper, border: clay, size: TEXT.knot * ui });
    // Tall trays put the name beside the pod, its left end just right of the pod.
    name.position.set(isSide ? 0.24 + name.scale.x / 2 : 0, nameY, 0);
    // The hit volume hugs the pod; the name pill is a click target of its own.
    const hit = hitBall(0.28);
    hit.position.y = 0.2;
    otherGroup.add(pod, sprout, name, hit);
    const home = at(index);
    otherGroup.position.copy(home);
    group.add(otherGroup);
    return { id, group: otherGroup, home };
  });
  const ring = makeMarker(nila, 0.36);
  ring.visible = false;
  group.add(ring);
  const st: SeedTrayState = { held: null };

  /** Grafted seeds leave the tray for good (detached, so nothing stale can be picked); the held one rises with a ring. */
  const sync = (held: string | null, gone: string[]) => {
    st.held = held;
    views.filter(({ id, group }) => gone.includes(id) && group.parent).forEach(({ group }) => group.removeFromParent());
    const view = views.find(({ id }) => id === held);
    ring.visible = !!view;
    if (view) ring.position.set(view.home.x, 0.04, view.home.z);
  };

  const tick = (deltaSeconds: number, elapsed: number) =>
    views.forEach(({ id, group, home }) => {
      const lift = id === st.held ? 0.3 + Math.sin(elapsed * 4) * 0.05 : 0;
      group.position.y += (home.y + lift - group.position.y) * (1 - Math.exp(-deltaSeconds * 9));
    });

  return { group, views, sync, tick };
}

export type SeedTray = ReturnType<typeof makeSeedTray>;
