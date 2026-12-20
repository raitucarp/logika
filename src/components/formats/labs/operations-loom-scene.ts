import * as THREE from "three";
import { forEach, map, times } from "lodash-es";
import type { OperationsMember } from "@/data/schema/operations-lab";
import { makeLabelSprite } from "./three-label";
import { TIE_HEIGHT, type TieLevel } from "./operations-loom-ropes";

interface UpdateMatrixWorldInput {
  hit: THREE.Mesh<THREE.CylinderGeometry, THREE.MeshStandardMaterial>;
}

const RING = 1.55;
const POST_HEIGHT = 1.62;

export interface PostRig {
  readonly id: string;
  readonly base: THREE.Vector3;
  readonly hit: THREE.Mesh;
  readonly haloMaterial: THREE.MeshBasicMaterial;
}

function addLights(scene: THREE.Scene) {
  scene.add(new THREE.HemisphereLight(0xfff1dc, 0x2a1c14, 0.95));
  const lamp = new THREE.DirectionalLight(0xffdcae, 1.9);
  lamp.position.set(3, 7, 5);
  const rim = new THREE.DirectionalLight(0x9fd8d0, 0.55);
  rim.position.set(-5, 3, -4);
  scene.add(lamp, rim);
}

const createRim = (radius: number) => {
  const ring = new THREE.Mesh(
    new THREE.TorusGeometry(radius, 0.012, 6, 64),
    new THREE.MeshStandardMaterial({ color: 0x9c7a44, roughness: 0.8 })
  );
  ring.rotation.x = Math.PI / 2;
  ring.position.y = 0.028;
  return ring;
};

/** The round teak bench of the workshop, topped with a woven pandan mat. */
function makeBench() {
  const group = new THREE.Group();
  const teak = new THREE.MeshStandardMaterial({ color: 0x7a4a2a, roughness: 0.6 });
  const top = new THREE.Mesh(new THREE.CylinderGeometry(2.45, 2.55, 0.22, 56), teak);
  top.position.y = -0.11;
  top.receiveShadow = true;
  const material = new THREE.Mesh(
    new THREE.CylinderGeometry(2.2, 2.2, 0.025, 56),
    new THREE.MeshStandardMaterial({ color: 0xcfb27a, roughness: 0.9 })
  );
  material.position.y = 0.012;
  const rims = map([0.7, 1.25, 1.9], createRim);
  group.add(top, material, ...rims);
  return group;
}

/** A turned teak post with two carved bands (where R and S tie on) and a brass cap; the shaft is the pick target. */
function makePost(id: string, name: string) {
  const group = new THREE.Group();
  const wood = new THREE.MeshStandardMaterial({ color: 0x8a5a34, roughness: 0.55 });
  const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.095, POST_HEIGHT, 20), wood);
  shaft.position.y = POST_HEIGHT / 2;
  shaft.castShadow = true;
  shaft.userData.postId = id;
  const band = (level: TieLevel, color: number) => {
    const mesh = new THREE.Mesh(
      new THREE.TorusGeometry(0.095, 0.02, 8, 24),
      new THREE.MeshStandardMaterial({ color, roughness: 0.5 })
    );
    mesh.rotation.x = Math.PI / 2;
    mesh.position.y = TIE_HEIGHT[level];
    return mesh;
  };
  const cap = new THREE.Mesh(
    new THREE.SphereGeometry(0.11, 18, 12),
    new THREE.MeshStandardMaterial({ color: 0xd9b45a, roughness: 0.3, metalness: 0.75 })
  );
  cap.position.y = POST_HEIGHT + 0.04;
  const haloMaterial = new THREE.MeshBasicMaterial({
    color: 0xffffff,
    transparent: true,
    opacity: 0,
    depthWrite: false,
  });
  const halo = new THREE.Mesh(new THREE.RingGeometry(0.16, 0.26, 32), haloMaterial);
  halo.rotation.x = -Math.PI / 2;
  halo.position.y = 0.035;
  const tag = makeLabelSprite(name, "#3a2516", "#f6ead2");
  tag.scale.set(0.78, 0.39, 1);
  tag.position.y = POST_HEIGHT + 0.42;
  group.add(shaft, band("r", 0xc8352b), band("s", 0x24211f), band("gold", 0xe6be5c), cap, halo, tag);
  return { group, shaft, haloMaterial };
}

const updateMatrixWorldForBuildLoomScene = ({ hit }: UpdateMatrixWorldInput) => {
  hit.updateMatrixWorld();
};

/** Builds the workshop: lights, the bench, and one post per member on a ring. */
export function buildLoomScene(scene: THREE.Scene, root: THREE.Group, members: OperationsMember[]): PostRig[] {
  addLights(scene);
  root.add(makeBench());
  const length = members.length;
  const placePost = (index: number) => {
    const angle = Math.PI * 0.75 - (index * 2 * Math.PI) / length;
    const base = new THREE.Vector3(Math.cos(angle) * RING, 0, -Math.sin(angle) * RING);
    const { group, shaft, haloMaterial } = makePost(members[index].id, members[index].name);
    group.position.copy(base);
    root.add(group);
    return { id: members[index].id, base, hit: shaft, haloMaterial };
  };
  const posts = times(length, placePost);
  forEach(posts, updateMatrixWorldForBuildLoomScene);
  return posts;
}

/** The point on a post where a rope of the given level ties on. */
export const tiePoint = ({ base }: PostRig, level: TieLevel) => base.clone().setY(TIE_HEIGHT[level]);
