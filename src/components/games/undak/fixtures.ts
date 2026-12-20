import * as THREE from "three";
import { map } from "lodash-es";
import { makeBlock, makeFigure, makeRisoMaterial, pickable, shadowed } from "../engine";
import type { GamePalette } from "../engine";
import type { Look } from "./look";
import { BODY, HEIGHT_FACTOR } from "./punden";
import { hitBox, label, retext } from "./sprites";

/**
 * The gong of impossibility and the elder who brings each round, placed by
 * the composition, each with its sign just above it.
 */

const WOOD = "#8a5a36";

/** Body scale, sign height and click volume of a fixture `w` wide. */
function fixtureLook(look: Look, width: number) {
  const { plan } = look;
  return { body: BODY, signY: plan.signY, hit: hitBox(width * BODY, plan.signY + plan.size / 2 / HEIGHT_FACTOR, 0.3) };
}

export function makeGong(sign: string, palette: GamePalette, look: Look) {
  const { soga, gold, ink, paper } = palette;
  const group = pickable(new THREE.Group(), { action: "gong" });
  const fit = fixtureLook(look, 1.3);
  const rig = new THREE.Group();
  rig.scale.setScalar(fit.body);
  const postGeometry = new THREE.CylinderGeometry(0.05, 0.06, 1.35, 6);
  const postMaterial = makeRisoMaterial({ color: WOOD });
  const createMesh = (x: number) => {
    const mesh = shadowed(new THREE.Mesh(postGeometry, postMaterial));
    mesh.position.set(x, 0.675, 0);
    return mesh;
  };
  const posts = map([-0.5, 0.5], createMesh);
  const bar = makeBlock(1.18, 0.1, 0.12, { color: soga, halftone: 0.3 }, 0.03);
  bar.position.y = 1.3;
  const disk = new THREE.Group();
  const plate = shadowed(
    new THREE.Mesh(
      new THREE.CylinderGeometry(0.36, 0.36, 0.05, 28),
      makeRisoMaterial({ color: gold, metalness: 0.45, halftone: 0.2 })
    )
  );
  plate.rotation.x = Math.PI / 2;
  const boss = shadowed(
    new THREE.Mesh(new THREE.SphereGeometry(0.1, 14, 10), makeRisoMaterial({ color: gold, metalness: 0.5 }))
  );
  boss.position.z = 0.04;
  disk.add(plate, boss);
  disk.position.y = 0.8;
  const base = makeBlock(1.25, 0.08, 0.4, { color: ink, halftone: 0.4 }, 0.03);
  const tag = label(sign, { color: paper, background: soga, border: ink, size: look.plan.size });
  tag.position.y = fit.signY;
  rig.add(base, bar, disk, ...posts);
  group.add(rig, tag, fit.hit);

  const swing = { age: 9 };
  return {
    group,
    strike: () => (swing.age = 0),
    tick: (deltaSeconds: number) => {
      swing.age += deltaSeconds;
      disk.rotation.x = Math.sin(swing.age * 14) * 0.35 * Math.exp(-swing.age * 3);
    },
  };
}

export function makeElder(palette: GamePalette, look: Look) {
  const { soga, nila, gold, paper, ink } = palette;
  const group = pickable(new THREE.Group(), { elder: true });
  const fit = fixtureLook(look, 0.7);
  const rig = new THREE.Group();
  rig.scale.setScalar(fit.body);
  const material = makeBlock(0.7, 0.05, 0.55, { color: soga, halftone: 0.35 }, 0.03);
  const figure = makeFigure(nila, gold);
  figure.position.y = 0.05;
  const options = { color: paper, background: nila, border: ink, size: look.plan.size };
  const tag = label(" ", options);
  tag.position.y = fit.signY;
  rig.add(material, figure);
  group.add(rig, tag, fit.hit);
  const seen = { text: "" };
  return {
    group,
    figure,
    setSign: (text: string) => {
      if (text === seen.text) return;
      seen.text = text;
      retext(tag, text, options);
    },
  };
}
