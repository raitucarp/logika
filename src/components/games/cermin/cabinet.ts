import * as THREE from "three";
import { makeBlock, makeMarker, makeRisoMaterial, makeTextSprite, pickable, shadowed } from "../engine";
import type { GamePalette } from "../engine";
import { mirrorMaterial } from "./hall";
import type { CabinetSpec } from "./types";

/**
 * A carved mirror cabinet: wooden body with mirror doors on both visible
 * faces, a coloured crown, a plaque with its rule (name included), a live
 * line with its current contents, an optional padlock (fixed contents), and
 * the "mirror ring" that shows the cabinet holds itself.
 */

export const CROWN_Y = 1.42;
const WOOD = "#8a5a36";
const SIGN_Y = 2.02;
const LINE_Y = 1.74;
const SIGN_SIZE = 0.24;
const LINE_SIZE = 0.2;

export type Status = "none" | "ok" | "bad";

export interface CabinetView {
  id: string;
  group: THREE.Group;
  sign: THREE.Sprite;
  ring: THREE.Mesh;
  setLine: (text: string) => void;
  setStatus: (s: Status) => void;
  setSelected: (on: boolean) => void;
  tick: (elapsed: number, index: number) => void;
}

const disposeSprite = (s: THREE.Sprite) => {
  s.material.map?.dispose();
  s.material.dispose();
};

export function makeCabinet(spec: CabinetSpec, color: string, palette: GamePalette, ui = 1): CabinetView {
  const group = pickable(new THREE.Group(), { cab: spec.id });
  const locked = !spec.rule;
  const base = makeBlock(0.88, 0.12, 0.88, { color: palette.ink, halftone: 0.4 }, 0.06);
  const body = makeBlock(0.78, 1.16, 0.78, { color: WOOD, halftone: 0.35 }, 0.05);
  body.position.y = 0.12;
  const crown = makeBlock(0.92, 0.13, 0.92, { color, halftone: 0.25 }, 0.05);
  crown.position.y = 1.27;
  const mirror = mirrorMaterial(palette, locked);
  const door = new THREE.PlaneGeometry(0.56, 0.84);
  const front = new THREE.Mesh(door, mirror);
  front.position.set(0, 0.72, 0.395);
  const side = new THREE.Mesh(door, mirror);
  side.position.set(0.395, 0.72, 0);
  side.rotation.y = Math.PI / 2;
  group.add(base, body, crown, front, side);

  if (locked) {
    const lock = shadowed(new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.12, 0.05), makeRisoMaterial({ color: palette.gold, metalness: 0.4 })));
    const shackle = new THREE.Mesh(new THREE.TorusGeometry(0.045, 0.014, 6, 16, Math.PI), lock.material);
    lock.position.set(0, 0.62, 0.42);
    shackle.position.set(0, 0.68, 0.42);
    group.add(lock, shackle);
  }

  const ring = new THREE.Mesh(
    new THREE.TorusGeometry(0.6, 0.045, 8, 48),
    makeRisoMaterial({ color, emissive: color, emissiveIntensity: 0.55, halftone: 0.1 })
  );
  ring.rotation.x = Math.PI / 2;
  ring.position.y = CROWN_Y + 0.08;
  ring.visible = false;

  const sign = pickable(
    makeTextSprite(spec.sign, { color: palette.ink, background: palette.paper, border: color, size: SIGN_SIZE * ui }),
    { sign: spec.id }
  );
  sign.position.y = locked ? LINE_Y + 0.06 : SIGN_Y;
  sign.material.depthTest = false;
  sign.renderOrder = 8;
  sign.userData.base = sign.scale.clone();

  const marker = makeMarker(palette.gold, 0.62);
  marker.visible = false;
  marker.raycast = () => undefined;
  group.add(ring, sign, marker);

  const tone: Record<Status, string> = { none: palette.inkSoft, ok: palette.sage, bad: palette.soga };
  const line = { sprite: null as THREE.Sprite | null, text: "", status: "none" as Status };
  const drawLine = () => {
    if (line.sprite) {
      line.sprite.removeFromParent();
      disposeSprite(line.sprite);
    }
    const border = tone[line.status];
    const sprite = pickable(makeTextSprite(line.text, { color: palette.ink, background: palette.paperDeep, border, size: LINE_SIZE * ui }), { sign: spec.id });
    sprite.position.y = LINE_Y;
    sprite.material.depthTest = false;
    sprite.renderOrder = 7;
    group.add(sprite);
    line.sprite = sprite;
  };

  const lamp = mirror.emissive.clone();
  return {
    id: spec.id,
    group,
    sign,
    ring,
    setLine: (text) => {
      if (locked || text === line.text) return;
      line.text = text;
      drawLine();
    },
    setStatus: (s) => {
      if (s === line.status) return;
      line.status = s;
      mirror.emissive.set(s === "none" ? lamp : tone[s]);
      if (!locked && line.text) drawLine();
    },
    setSelected: (on) => {
      marker.visible = on;
      sign.scale.copy(sign.userData.base as THREE.Vector3).multiplyScalar(on ? 1.15 : 1);
    },
    tick: (elapsed, index) => {
      ring.rotation.z = elapsed * 0.8 + index;
      ring.position.y = CROWN_Y + 0.08 + Math.sin(elapsed * 2.2 + index) * 0.03;
    },
  };
}
