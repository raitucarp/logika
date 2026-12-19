import * as THREE from "three";
import { map } from "lodash-es";
import { makeMarker, makeRisoMaterial, pickable, shadowed } from "../engine";
import type { GamePalette } from "../engine";
import { CANNON_Z, SIZE, type Plan } from "./plan";
import { hitBox, label, retext } from "./sprites";

/**
 * One meriam karbit: a hollowed log lying on two cross-logs, its muzzle
 * raised toward the river, wrapped in painted rattan bands. The number
 * stands above it (and, in some rounds, the value f(n) above that). A gold
 * ring at the breech marks a cannon that should fire (tutorial); a red
 * ring marks a mistake. Firing kicks the barrel back and flashes the muzzle.
 */

const LOG = "#7b4a2b";
const MOUTH = "#2a1a12";
const BAND_COLORS = ({ gold, soga, nila }: GamePalette) => [gold, soga, nila];
export const TILT = 0.22;

function makeBarrel(palette: GamePalette, isGhost: boolean) {
  const barrel = new THREE.Group();
  barrel.position.y = 0.44;
  barrel.rotation.x = TILT;
  const opts = (color: string) => makeRisoMaterial({ color, halftone: 0.35, transparent: isGhost, opacity: isGhost ? 0.3 : 1 });
  const log = new THREE.Mesh(new THREE.CylinderGeometry(0.25, 0.28, 1.2, 14), opts(LOG));
  log.rotation.x = Math.PI / 2;
  const bands = map(BAND_COLORS(palette), (color, index) => {
    const band = new THREE.Mesh(new THREE.TorusGeometry(0.275, 0.035, 6, 20), opts(color));
    band.position.z = -0.45 + index * 0.42;
    return band;
  });
  const mouth = new THREE.Mesh(new THREE.CircleGeometry(0.19, 16), opts(MOUTH));
  mouth.position.z = -0.61;
  mouth.rotation.y = Math.PI;
  barrel.add(log, mouth, ...bands);
  return shadowed(barrel);
}

function makeCradle(isCurrentlyGhost: boolean) {
  const material = makeRisoMaterial({ color: "#5e3a22", halftone: 0.4, transparent: isCurrentlyGhost, opacity: isCurrentlyGhost ? 0.3 : 1 });
  return map([0.32, -0.36], (z) => {
    const cross = shadowed(new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, 0.75, 8), material));
    cross.rotation.z = Math.PI / 2;
    cross.position.set(0, z > 0 ? 0.1 : 0.22, z);
    return cross;
  });
}

/** The faded cannon after the last one: the row goes on. */
export function makeGhost(palette: GamePalette, plan: Plan, dots: string) {
  const { slotX, numY, cg } = plan;
  const group = new THREE.Group();
  group.position.set(slotX(plan.w), 0, CANNON_Z);
  const sign = label(dots, { color: palette.ink, size: SIZE.num * 1.4 });
  sign.position.y = numY;
  const body = new THREE.Group().add(makeBarrel(palette, true), ...makeCradle(true));
  body.scale.setScalar(cg);
  group.add(body, sign);
  return group;
}

export function makeCannon(index: number, plan: Plan, palette: GamePalette) {
  const { ink, paper, gold, nila, soga } = palette;
  const { slotX, numY, valY, imanZ, cg, dx } = plan;
  const group = pickable(new THREE.Group(), { cannon: index });
  group.position.set(slotX(index), 0, CANNON_Z);
  const barrel = makeBarrel(palette, false);
  const flash = new THREE.Mesh(new THREE.SphereGeometry(0.22, 12, 10), new THREE.MeshBasicMaterial({ color: "#ffd36b", transparent: true }));
  flash.position.set(0, 0, -0.72);
  flash.visible = false;
  barrel.add(flash);
  const numStyle = { color: ink, background: paper, border: gold, size: SIZE.num };
  const hotStyle = { color: paper, background: nila, border: ink, size: SIZE.num };
  const valStyle = { color: paper, background: ink, border: gold, size: SIZE.val };
  const num = label(" ", numStyle);
  num.position.y = numY;
  const val = label(" ", valStyle);
  val.position.y = valY;
  val.visible = false;
  const hint = makeMarker(gold, 0.34);
  const bad = makeMarker(soga, 0.46);
  [hint, bad].forEach((ring) => {
    // At the breech, on the floor in front of Iman's path.
    const { position, scale } = ring;
    position.z = imanZ - CANNON_Z - 0.42 * cg;
    scale.setScalar(cg);
    ring.visible = false;
  });
  const body = new THREE.Group().add(barrel, ...makeCradle(false));
  body.scale.setScalar(cg);
  group.add(body, num, val, hint, bad, hitBox(dx - 0.1, 1.3 * cg, 1.6 * cg));
  const shown = { num: "", isHot: false, val: "" };
  const life = { kick: 9, bad: 0 };

  const setNumber = (text: string, isHot: boolean) => {
    if (text === shown.num && isHot === shown.isHot) return;
    Object.assign(shown, { num: text, isHot });
    retext(num, text, isHot ? hotStyle : numStyle);
  };

  return {
    group,
    setNumber,
    setValue: (text: string | null) => {
      val.visible = text !== null;
      if (text === null || text === shown.val) return;
      shown.val = text;
      retext(val, text, valStyle);
    },
    setHint: (isOn: boolean) => (hint.visible = isOn),
    markBad: () => (life.bad = 1.6),
    fire: () => (life.kick = 0),
    /** World position of the muzzle and the direction it points (for smoke rings). */
    muzzle: () => {
      const at = flash.getWorldPosition(new THREE.Vector3());
      const back = barrel.localToWorld(new THREE.Vector3(0, 0, 0.5));
      return { at, dir: at.clone().sub(back).normalize() };
    },
    tick: (deltaSeconds: number, pulse: number) => {
      life.kick += deltaSeconds;
      life.bad = Math.max(0, life.bad - deltaSeconds);
      bad.visible = life.bad > 0;
      const k = Math.exp(-life.kick * 7);
      barrel.position.z = 0.18 * k * Math.min(1, life.kick * 30);
      flash.visible = life.kick < 0.22;
      flash.scale.setScalar(1 + life.kick * 6);
      flash.material.opacity = Math.max(0, 1 - life.kick / 0.22);
      const base: THREE.Vector3 | undefined = num.userData.base;
      const scale = typeof num.userData.k === "number" ? num.userData.k : 1;
      if (base) num.scale.copy(base).multiplyScalar(scale * (1 + 0.18 * pulse * (shown.isHot ? 1 : 0)));
    },
  };
}

export type Cannon = ReturnType<typeof makeCannon>;
