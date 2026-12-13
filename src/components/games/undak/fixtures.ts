import * as THREE from "three";
import { map } from "lodash-es";
import { makeBlock, makeFigure, makeRisoMaterial, pickable, shadowed } from "../engine";
import type { GamePalette } from "../engine";
import type { Look } from "./look";
import { BODY, K } from "./portrait";
import { hitBox, label, retext } from "./sprites";

/**
 * The gong of impossibility (right of the punden) and the elder who brings
 * each round (left, by the lontar). On phones both are drawn smaller, in a
 * row under the yard, with their signs just above them.
 */

const WOOD = "#8a5a36";

/** Body scale, sign height and click volume of a fixture whose landscape sign stands at `signY`. */
function fixtureLook(look: Look, signY: number, w: number, h: number, d: number) {
  const plan = look.plan;
  if (!plan) return { body: 1, signY, hit: hitBox(w, h, d) };
  return { body: BODY, signY: plan.signY, hit: hitBox(w * BODY, plan.signY + (plan.size / 2) / K, 0.3) };
}

export function makeGong(sign: string, palette: GamePalette, look: Look) {
  const group = pickable(new THREE.Group(), { action: "gong" });
  const fit = fixtureLook(look, 1.75, 1.3, 1.9, 0.6);
  const rig = new THREE.Group();
  rig.scale.setScalar(fit.body);
  const postGeo = new THREE.CylinderGeometry(0.05, 0.06, 1.35, 6);
  const postMat = makeRisoMaterial({ color: WOOD });
  const posts = map([-0.5, 0.5], (x) => {
    const p = shadowed(new THREE.Mesh(postGeo, postMat));
    p.position.set(x, 0.675, 0);
    return p;
  });
  const bar = makeBlock(1.18, 0.1, 0.12, { color: palette.soga, halftone: 0.3 }, 0.03);
  bar.position.y = 1.3;
  const disk = new THREE.Group();
  const plate = shadowed(new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.36, 0.05, 28), makeRisoMaterial({ color: palette.gold, metalness: 0.45, halftone: 0.2 })));
  plate.rotation.x = Math.PI / 2;
  const boss = shadowed(new THREE.Mesh(new THREE.SphereGeometry(0.1, 14, 10), makeRisoMaterial({ color: palette.gold, metalness: 0.5 })));
  boss.position.z = 0.04;
  disk.add(plate, boss);
  disk.position.y = 0.8;
  const base = makeBlock(1.25, 0.08, 0.4, { color: palette.ink, halftone: 0.4 }, 0.03);
  const tag = label(sign, { color: palette.paper, background: palette.soga, border: palette.ink, size: look.text(0.26) });
  tag.position.y = fit.signY;
  rig.add(base, bar, disk, ...posts);
  group.add(rig, tag, fit.hit);

  const swing = { t: 9 };
  return {
    group,
    strike: () => (swing.t = 0),
    tick: (dt: number) => {
      swing.t += dt;
      disk.rotation.x = Math.sin(swing.t * 14) * 0.35 * Math.exp(-swing.t * 3);
    },
  };
}

export function makeElder(palette: GamePalette, look: Look) {
  const group = pickable(new THREE.Group(), { elder: true });
  const fit = fixtureLook(look, 1.35, 0.7, 1.5, 0.7);
  const rig = new THREE.Group();
  rig.scale.setScalar(fit.body);
  const mat = makeBlock(0.7, 0.05, 0.55, { color: palette.soga, halftone: 0.35 }, 0.03);
  const figure = makeFigure(palette.nila, palette.gold);
  figure.position.y = 0.05;
  const opts = { color: palette.paper, background: palette.nila, border: palette.ink, size: look.text(0.24) };
  const tag = label(" ", opts);
  tag.position.y = fit.signY;
  rig.add(mat, figure);
  group.add(rig, tag, fit.hit);
  const seen = { text: "" };
  return {
    group,
    figure,
    setSign: (text: string) => {
      if (text === seen.text) return;
      seen.text = text;
      retext(tag, text, opts);
    },
  };
}
