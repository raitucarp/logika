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
  id: string;
  group: THREE.Group;
  home: THREE.Vector3;
}

export function makeSeedTray(seeds: { id: string; text: string }[], palette: GamePalette, ui: number, look: TrayLook) {
  const group = new THREE.Group();
  const { block } = look;
  const tray = makeBlock(block.w, 0.08, block.d, { color: TRAY, halftone: 0.5, hasGrid: true }, 0.08);
  tray.position.set(block.x, -0.02, block.z);
  group.add(tray);
  const podMat = makeRisoMaterial({ color: palette.clay, halftone: 0.35 });
  const leafMat = makeRisoMaterial({ color: palette.sage, halftone: 0.3 });
  const views = map(seeds, (s, i): SeedView => {
    const g = pickable(new THREE.Group(), { seed: s.id });
    const pod = shadowed(new THREE.Mesh(POD, podMat));
    pod.position.y = 0.15;
    const sprout = shadowed(new THREE.Mesh(SPROUT, leafMat));
    sprout.position.set(0.04, 0.38, 0);
    sprout.rotation.z = -0.3;
    const name = label(s.text, { color: palette.ink, background: palette.paper, border: palette.clay, size: TEXT.knot * ui });
    // Tall trays put the name beside the pod, its left end just right of the pod.
    name.position.set(look.side ? 0.24 + name.scale.x / 2 : 0, look.nameY, 0);
    // The hit volume hugs the pod; the name pill is a click target of its own.
    const hit = hitBall(0.28);
    hit.position.y = 0.2;
    g.add(pod, sprout, name, hit);
    const home = look.at(i);
    g.position.copy(home);
    group.add(g);
    return { id: s.id, group: g, home };
  });
  const ring = makeMarker(palette.nila, 0.36);
  ring.visible = false;
  group.add(ring);
  const st = { held: null as string | null };

  /** Grafted seeds leave the tray for good (detached, so nothing stale can be picked); the held one rises with a ring. */
  const sync = (held: string | null, gone: string[]) => {
    st.held = held;
    views.filter((v) => gone.includes(v.id) && v.group.parent).forEach((v) => v.group.removeFromParent());
    const h = views.find((v) => v.id === held);
    ring.visible = !!h;
    if (h) ring.position.set(h.home.x, 0.04, h.home.z);
  };

  const tick = (dt: number, elapsed: number) =>
    views.forEach((v) => {
      const lift = v.id === st.held ? 0.3 + Math.sin(elapsed * 4) * 0.05 : 0;
      v.group.position.y += (v.home.y + lift - v.group.position.y) * (1 - Math.exp(-dt * 9));
    });

  return { group, views, sync, tick };
}

export type SeedTray = ReturnType<typeof makeSeedTray>;
