import * as THREE from "three";
import { match } from "ts-pattern";
import { burst, EASE, makeRisoMaterial, shadowed } from "../engine";
import type { IsometricStage, Tweener } from "../engine";
import type { FishKind } from "./types";
import { dropObject } from "./sprites";
import { driver } from "./driver";

/** Fish of the bay: each kind has its own body proportions and colour, then leaps into the boat. */

interface Look {
  readonly color: string;
  readonly belly: string;
  readonly body: [number, number, number];
}

const whenKerapu = (): Look => ({ color: "#a2553a", belly: "#e0b48a", body: [0.24, 0.14, 0.12] });
const whenTongkol = (): Look => ({ color: "#2f4f78", belly: "#c9d3dc", body: [0.3, 0.11, 0.1] });
const whenKakap = (): Look => ({ color: "#c4423a", belly: "#f0c2a8", body: [0.24, 0.16, 0.09] });
const whenBandeng = (): Look => ({ color: "#9fb0b8", belly: "#eef1f2", body: [0.3, 0.09, 0.08] });
const whenCakalang = (): Look => ({ color: "#26405e", belly: "#d8dde3", body: [0.27, 0.12, 0.11] });
const whenTenggiri = (): Look => ({ color: "#6f879b", belly: "#e3e8ec", body: [0.34, 0.09, 0.08] });

const lookOf = (kind: FishKind) =>
  match(kind)
    .returnType<Look>()
    .with("kerapu", whenKerapu)
    .with("tongkol", whenTongkol)
    .with("kakap", whenKakap)
    .with("bandeng", whenBandeng)
    .with("cakalang", whenCakalang)
    .with("tenggiri", whenTenggiri)
    .exhaustive();

export function makeFish(kind: FishKind) {
  const look = lookOf(kind);
  const group = new THREE.Group();
  const body = new THREE.Mesh(
    new THREE.SphereGeometry(1, 16, 12),
    makeRisoMaterial({ color: look.color, halftone: 0.3 })
  );
  body.scale.set(...look.body);
  const belly = new THREE.Mesh(
    new THREE.SphereGeometry(1, 12, 8),
    makeRisoMaterial({ color: look.belly, halftone: 0.2 })
  );
  belly.scale.set(look.body[0] * 0.8, look.body[1] * 0.6, look.body[2] * 0.85);
  belly.position.y = -look.body[1] * 0.35;
  const tailGeometry = new THREE.ConeGeometry(look.body[1] * 0.9, look.body[0] * 0.6, 4);
  tailGeometry.rotateZ(Math.PI / 2);
  const tail = new THREE.Mesh(tailGeometry, makeRisoMaterial({ color: look.color, halftone: 0.3 }));
  tail.position.x = -look.body[0] * 1.15;
  const eye = new THREE.Mesh(new THREE.SphereGeometry(0.025, 8, 6), makeRisoMaterial({ color: "#181c26" }));
  eye.position.set(look.body[0] * 0.6, look.body[1] * 0.3, look.body[2] * 0.75);
  group.add(body, belly, tail, eye);
  return shadowed(group);
}

/** A caught fish rises from its crossing, arcs into the boat and vanishes. */
export async function leapIntoBoat(
  stage: IsometricStage,
  tween: Tweener,
  kind: FishKind,
  from: THREE.Vector3,
  boat: THREE.Object3D,
  delay = 0
) {
  const { wait, to } = tween;
  const { root, palette } = stage;
  await wait(delay);
  const fish = makeFish(kind);
  fish.position.copy(from).setY(from.y + 0.1);
  root.add(fish);
  burst(stage, from.clone().setY(from.y + 0.2), palette.gold, 12);
  if (from.y < -0.5) await to(fish.position, { y: 0.1 }, 0.25 + -from.y * 0.08, EASE.inOutCubic);
  const start = fish.position.clone();
  const end = boat.position.clone().setY(0.35);
  fish.rotation.y = Math.atan2(-(end.z - start.z), end.x - start.x);
  const moveAlongArc = (progress: number) => {
    fish.position.lerpVectors(start, end, progress);
    fish.position.y += Math.sin(progress * Math.PI) * 0.9;
    fish.rotation.z = Math.cos(progress * Math.PI) * 0.9;
  };
  await to(driver(moveAlongArc), { t: 1 }, 0.55, EASE.linear);
  await to(fish.scale, { x: 0.01, y: 0.01, z: 0.01 }, 0.15);
  dropObject(fish);
}
