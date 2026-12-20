import * as THREE from "three";
import { makeMarker, pickable } from "../engine";
import type { GamePalette } from "../engine";
import { type Plan } from "./plan";
import { CANNON_Z, SIZE } from "./plan-sizes";
import { hitBox, label, retext } from "./sprites";
import { makeBarrel, makeCradle } from "./cannon-body";

/** The faded cannon after the last one: the row goes on. */
export function makeGhost(palette: GamePalette, plan: Plan, dots: string) {
  const { slotX, numberY, cannonScale } = plan;
  const group = new THREE.Group();
  group.position.set(slotX(plan.cannonCount), 0, CANNON_Z);
  const sign = label(dots, { color: palette.ink, size: SIZE.number * 1.4 });
  sign.position.y = numberY;
  const body = new THREE.Group().add(makeBarrel(palette, true), ...makeCradle(true));
  body.scale.setScalar(cannonScale);
  group.add(body, sign);
  return group;
}

export function makeCannon(index: number, plan: Plan, palette: GamePalette) {
  const { ink, paper, gold, nila, soga } = palette;
  const { slotX, numberY, valueY, imanZ, cannonScale, deltaX } = plan;
  const group = pickable(new THREE.Group(), { cannon: index });
  group.position.set(slotX(index), 0, CANNON_Z);
  const barrel = makeBarrel(palette, false);
  const flash = new THREE.Mesh(
    new THREE.SphereGeometry(0.22, 12, 10),
    new THREE.MeshBasicMaterial({ color: "#ffd36b", transparent: true })
  );
  flash.position.set(0, 0, -0.72);
  flash.visible = false;
  barrel.add(flash);
  const numberStyle = { color: ink, background: paper, border: gold, size: SIZE.number };
  const hotStyle = { color: paper, background: nila, border: ink, size: SIZE.number };
  const valueStyle = { color: paper, background: ink, border: gold, size: SIZE.value };
  const number = label(" ", numberStyle);
  number.position.y = numberY;
  const value = label(" ", valueStyle);
  value.position.y = valueY;
  value.visible = false;
  const hint = makeMarker(gold, 0.34);
  const bad = makeMarker(soga, 0.46);
  const placeFloorRing = (ring: THREE.Mesh<THREE.RingGeometry, THREE.ShaderMaterial>) => {
    // At the breech, on the floor in front of Iman's path.
    const { position, scale } = ring;
    position.z = imanZ - CANNON_Z - 0.42 * cannonScale;
    scale.setScalar(cannonScale);
    ring.visible = false;
  };
  [hint, bad].forEach(placeFloorRing);
  const body = new THREE.Group().add(barrel, ...makeCradle(false));
  body.scale.setScalar(cannonScale);
  group.add(body, number, value, hint, bad, hitBox(deltaX - 0.1, 1.3 * cannonScale, 1.6 * cannonScale));
  const shown = { number: "", isHot: false, value: "" };
  const life = { kick: 9, bad: 0 };

  const setNumber = (text: string, isHot: boolean) => {
    if (text === shown.number && isHot === shown.isHot) return;
    Object.assign(shown, { number: text, isHot });
    retext(number, text, isHot ? hotStyle : numberStyle);
  };

  return {
    group,
    setNumber,
    setValue: (text: string | null) => {
      value.visible = text !== null;
      if (text === null || text === shown.value) return;
      shown.value = text;
      retext(value, text, valueStyle);
    },
    setHint: (isOn: boolean) => (hint.visible = isOn),
    markBad: () => (life.bad = 1.6),
    fire: () => (life.kick = 0),
    /** World position of the muzzle and the direction it points (for smoke rings). */
    muzzle: () => {
      const at = flash.getWorldPosition(new THREE.Vector3());
      const back = barrel.localToWorld(new THREE.Vector3(0, 0, 0.5));
      return { at, direction: at.clone().sub(back).normalize() };
    },
    tick: (deltaSeconds: number, pulse: number) => {
      life.kick += deltaSeconds;
      life.bad = Math.max(0, life.bad - deltaSeconds);
      bad.visible = life.bad > 0;
      const recoil = Math.exp(-life.kick * 7);
      barrel.position.z = 0.18 * recoil * Math.min(1, life.kick * 30);
      flash.visible = life.kick < 0.22;
      flash.scale.setScalar(1 + life.kick * 6);
      flash.material.opacity = Math.max(0, 1 - life.kick / 0.22);
      const base: THREE.Vector3 | undefined = number.userData.base;
      const scale = typeof number.userData.k === "number" ? number.userData.k : 1;
      if (base) number.scale.copy(base).multiplyScalar(scale * (1 + 0.18 * pulse * (shown.isHot ? 1 : 0)));
    },
  };
}

export type Cannon = ReturnType<typeof makeCannon>;
