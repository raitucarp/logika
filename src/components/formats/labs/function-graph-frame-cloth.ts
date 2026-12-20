import * as THREE from "three";
import { flatMap, forEach, map } from "lodash-es";
import type { FunctionGraphMember } from "@/data/schema/function-graphs-lab";
import { makeLabelSprite } from "./three-label";
import { CELL, HEM, moriTexture } from "./function-graph-frame-texture";
/** Height of the lowest row's centre above the floor of the frame. */
export const BASE_Y = 0.95;

export interface CellRig {
  readonly key: string;
  readonly x: string;
  readonly y: string;
  readonly hit: THREE.Mesh;
  readonly dot: THREE.Mesh;
  /** Eased dot size 0 → 1. */
  dotScale: number;
}

export interface ColumnRig {
  readonly x: string;
  readonly tag: THREE.Mesh;
  readonly material: THREE.MeshStandardMaterial;
  /** Eased tag size 0 → 1 (shown only in the light test). */
  tagScale: number;
}

export interface ClothRig {
  readonly cells: CellRig[];
  readonly columns: ColumnRig[];
  readonly clothMaterial: THREE.MeshStandardMaterial;
  readonly waxMaterial: THREE.MeshStandardMaterial;
  readonly width: number;
}

export const cellX = (columns: number, index: number) => (index - (columns - 1) / 2) * CELL;
export const cellY = (index: number) => BASE_Y + index * CELL;

/** The cloth hanging in the frame: a cell (pick target) and a hidden wax dot for every pair ⟨x, y⟩, plus a tag under each column. */
export function buildCloth(
  root: THREE.Group,
  domain: FunctionGraphMember[],
  codomain: FunctionGraphMember[]
): ClothRig {
  const otherColumns = domain.length;
  const rows = codomain.length;
  const width = otherColumns * CELL + HEM * 2;
  const height = rows * CELL + HEM * 2;
  const clothMaterial = new THREE.MeshStandardMaterial({
    map: moriTexture(otherColumns, rows),
    roughness: 0.92,
    side: THREE.DoubleSide,
    emissive: 0xffe2a8,
    emissiveIntensity: 0,
  });
  const cloth = new THREE.Mesh(new THREE.PlaneGeometry(width, height, 12, 12), clothMaterial);
  cloth.position.set(0, BASE_Y - CELL / 2 - HEM + height / 2, 0);
  root.add(cloth);

  const waxMaterial = new THREE.MeshStandardMaterial({
    color: 0x9a5b22,
    roughness: 0.35,
    emissive: 0xffb347,
    emissiveIntensity: 0,
  });
  const hitMaterial = new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false });
  const hitGeometry = new THREE.PlaneGeometry(CELL * 0.94, CELL * 0.94);
  const dotGeometry = new THREE.CylinderGeometry(0.11, 0.12, 0.04, 24);
  const createCell = ({ id }: FunctionGraphMember, index: number) => {
    const createClothCell = (member: FunctionGraphMember, otherIndex: number) => {
      const key = `${id}>${member.id}`;
      const hit = new THREE.Mesh(hitGeometry, hitMaterial);
      hit.position.set(cellX(otherColumns, index), cellY(otherIndex), 0.02);
      hit.userData.key = key;
      const dot = new THREE.Mesh(dotGeometry, waxMaterial);
      dot.rotation.x = Math.PI / 2;
      dot.position.set(cellX(otherColumns, index), cellY(otherIndex), 0.025);
      dot.scale.setScalar(0.001);
      root.add(hit, dot);
      return { key, x: id, y: member.id, hit, dot, dotScale: 0 };
    };
    return map(codomain, createClothCell);
  };
  const cells = flatMap(domain, createCell);

  const tagGeometry = new THREE.BoxGeometry(CELL * 0.7, 0.12, 0.12);
  const createColumn = ({ id }: FunctionGraphMember, index: number) => {
    const material = new THREE.MeshStandardMaterial({
      color: 0x2bb3a3,
      roughness: 0.4,
      emissive: 0x2bb3a3,
      emissiveIntensity: 0.5,
    });
    const tag = new THREE.Mesh(tagGeometry, material);
    tag.position.set(cellX(otherColumns, index), BASE_Y - CELL / 2 - HEM - 0.22, 0.08);
    tag.scale.setScalar(0.001);
    const label = makeLabelSprite(id, "#1f5c6e");
    label.scale.set(0.5, 0.25, 1);
    label.position.set(cellX(otherColumns, index), BASE_Y - CELL / 2 - HEM - 0.48, 0.1);
    root.add(tag, label);
    return { x: id, tag, material, tagScale: 0 };
  };
  const columns = map(domain, createColumn);
  const addRowLabel = ({ id }: FunctionGraphMember, index: number) => {
    const label = makeLabelSprite(id, "#7a4a2a");
    label.scale.set(0.5, 0.25, 1);
    label.position.set(-width / 2 - 0.34, cellY(index), 0.05);
    root.add(label);
  };
  forEach(codomain, addRowLabel);
  return { cells, columns, clothMaterial, waxMaterial, width };
}
