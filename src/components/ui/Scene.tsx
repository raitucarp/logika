import React from "react";
import type { ThreeElements } from "@react-three/fiber";

/**
 * React Three Fiber building blocks that pass every property through unchanged, so scenes outside
 * src/components/ui compose named parts. Import the module whole: <Scene.Group>, <Scene.StandardMaterial>, ...
 */

type GroupProps = ThreeElements["group"];
/** Objects that move and turn together. */
export const Group = (props: GroupProps) => <group {...props} />;

type MeshProps = ThreeElements["mesh"];
export const Mesh = (props: MeshProps) => <mesh {...props} />;

type StandardMaterialProps = ThreeElements["meshStandardMaterial"];
/** A surface with colour, roughness and metalness. */
export const StandardMaterial = (props: StandardMaterialProps) => <meshStandardMaterial {...props} />;

type PhysicalMaterialProps = ThreeElements["meshPhysicalMaterial"];
/** A surface that also knows sheen, clear coat and light passing through. */
export const PhysicalMaterial = (props: PhysicalMaterialProps) => <meshPhysicalMaterial {...props} />;

type PrimitiveProps = ThreeElements["primitive"];
/** An object made outside React (a post-processing effect, a loaded model) placed into the scene as it is. */
export const Primitive = (props: PrimitiveProps) => <primitive {...props} />;
