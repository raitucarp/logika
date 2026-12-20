import * as THREE from "three";
import { type StraitSide } from "./schroeder-bernstein-strait-layout";
import { makeScreenLabel } from "./zig-three-fit";
import type { StraitBerthSpot } from "./schroeder-bernstein-strait-layout";
import type { CreateIslandLabelInput } from "./schroeder-bernstein-strait-scene-types";

export const LABEL_BACKGROUND = { ternate: "#8a2f22", tidore: "#1f5c4e", mist: "#6c7280", island: "#3b2414" };

export const other = (side: StraitSide): StraitSide => (side === "ternate" ? "tidore" : "ternate");

export const pointAt = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);

export const isNotBeyond = ({ isBeyond }: StraitBerthSpot) => !isBeyond;

export const createIslandLabel = ({ text, at }: CreateIslandLabelInput) => {
  const label = makeScreenLabel(text, LABEL_BACKGROUND.island);
  label.position.copy(at);
  return label;
};
