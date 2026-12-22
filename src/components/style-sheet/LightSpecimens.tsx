import React from "react";
import { Float, Icosahedron, MeshTransmissionMaterial, Sphere } from "@react-three/drei";
import { DALUANG_MATERIALS } from "@/components/daluang/materials";
import * as Scene from "@/components/ui/Scene";
import type { Position } from "./Pedestal";
import { CASTS_SHADOW } from "@/components/daluang/shadows";

const GLASS_ARGUMENTS: [number, number, number] = [0.55, 64, 48];
const GLASS_POSITION: Position = [0, 0.6, 0];
const GLASS_SAMPLES = 6;
const ENERGY_ARGUMENTS: [number, number] = [0.36, 3];
const ENERGY_POSITION: Position = [0, 0.9, 0];
/** The core hovers and turns slowly, alive but calm. */
const ENERGY_DRIFT = { speed: 1.4, rotationIntensity: 0.6, floatIntensity: 0.5 } as const;

/** A clear glass orb that bends what lies behind it. */
export const GlassSpecimen = () => (
  <Sphere args={GLASS_ARGUMENTS} position={GLASS_POSITION} {...CASTS_SHADOW}>
    <MeshTransmissionMaterial {...DALUANG_MATERIALS.glass} samples={GLASS_SAMPLES} />
  </Sphere>
);

/** A floating core of energy, one of the few things in a scene allowed to glow. */
export const EnergySpecimen = () => (
  <Float {...ENERGY_DRIFT}>
    <Icosahedron args={ENERGY_ARGUMENTS} position={ENERGY_POSITION}>
      <Scene.StandardMaterial {...DALUANG_MATERIALS.energy} />
    </Icosahedron>
  </Float>
);
