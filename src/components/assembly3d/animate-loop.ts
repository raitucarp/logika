import type * as THREE from "three";
import { forEach, times } from "lodash-es";
import type { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import type { BurstEffect, InteractivePartSpecification, SharedSurfacePack } from "./types";

/** The scene and the live state the loop draws from. */
export interface SceneLoopOptions {
  readonly scene: THREE.Scene;
  readonly camera: THREE.PerspectiveCamera;
  readonly renderer: THREE.WebGLRenderer;
  readonly controls: OrbitControls;
  readonly root: THREE.Group;
  readonly parts: readonly InteractivePartSpecification[];
  readonly surface: SharedSurfacePack;
  readonly burst: BurstEffect;
  readonly checkedRef: React.RefObject<readonly number[]>;
  readonly autoSpinRef: React.RefObject<boolean>;
}

interface LoopOptions extends SceneLoopOptions {
  readonly getDragged: () => InteractivePartSpecification | null;
  readonly getHovered: () => InteractivePartSpecification | null;
}

/** Seconds the scene clock advances per frame. */
const FRAME_SECONDS = 0.016;
const BURST_FADE_PER_FRAME = 0.03;
const BURST_GRAVITY = 0.003;

/** Every basin's surface drifts a little, each its own way. */
function rippleWater(
  {
    jadeWaterPBR: jadeWaterSurface,
    amberWaterPBR: amberWaterSurface,
    tealWaterPBR: tealWaterSurface,
  }: SharedSurfacePack,
  elapsed: number
) {
  jadeWaterSurface.bumpMap.offset.x = Math.sin(elapsed * 0.25) * 0.03;
  amberWaterSurface.bumpMap.offset.y = Math.cos(elapsed * 0.25) * 0.03;
  tealWaterSurface.bumpMap.offset.x = -Math.sin(elapsed * 0.25) * 0.03;
}

/** Eases a part towards its home: the socket once assembled, its floating spot until then. */
function glideToHome(part: InteractivePartSpecification, isAssembled: boolean, elapsed: number) {
  const { group, assembledPosition, explodedPosition, stepNumber } = part;
  const { position } = group;
  const target = isAssembled ? assembledPosition : explodedPosition;
  const bob = isAssembled ? 0 : Math.sin(elapsed * 1.6 + stepNumber) * 0.045;
  position.x += (target.x - position.x) * 0.12;
  position.y += (target.y + bob - position.y) * 0.12;
  position.z += (target.z - position.z) * 0.12;
}

/** The ring round a socket turns, and pulses while its part is wanted there. */
function pulseSocket({ socketRing }: InteractivePartSpecification, isWanted: boolean, elapsed: number) {
  if (!socketRing) return;
  const { material, rotation } = socketRing;
  const targetOpacity = isWanted ? 0.55 + Math.sin(elapsed * 6) * 0.25 : 0;
  material.opacity += (targetOpacity - material.opacity) * 0.15;
  rotation.z = elapsed * 0.6;
}

function scatterBurst({ geometry, velocities, particleCount }: BurstEffect, origin: THREE.Vector3) {
  const { position } = geometry.attributes;
  const launchParticle = (particleIndex: number) => {
    position.setXYZ(particleIndex, origin.x, origin.y + 0.2, origin.z);
    const angle = Math.random() * Math.PI * 2;
    const speed = 0.04 + Math.random() * 0.07;
    velocities[particleIndex].set(Math.cos(angle) * speed, 0.05 + Math.random() * 0.08, Math.sin(angle) * speed);
  };
  times(particleCount, launchParticle);
  position.needsUpdate = true;
}

function advanceBurst({ geometry, velocities, particleCount }: BurstEffect) {
  const { position } = geometry.attributes;
  const advanceParticle = (particleIndex: number) => {
    const velocity = velocities[particleIndex];
    const nextX = position.getX(particleIndex) + velocity.x;
    const nextY = position.getY(particleIndex) + velocity.y;
    const nextZ = position.getZ(particleIndex) + velocity.z;
    position.setXYZ(particleIndex, nextX, nextY, nextZ);
    velocity.y -= BURST_GRAVITY;
  };
  times(particleCount, advanceParticle);
  position.needsUpdate = true;
}

export function startAssemblyLoop(options: LoopOptions) {
  const { scene, camera, renderer, controls, root, parts, surface, burst } = options;
  const { checkedRef, autoSpinRef, getDragged, getHovered } = options;
  const loopState = { frameId: 0, elapsed: 0, burstLife: 0 };

  const triggerBurst = (origin: THREE.Vector3) => {
    loopState.burstLife = 1;
    scatterBurst(burst, origin);
  };

  const animate = () => {
    loopState.frameId = requestAnimationFrame(animate);
    loopState.elapsed += FRAME_SECONDS;
    const { elapsed, burstLife } = loopState;
    rippleWater(surface, elapsed);

    const draggedPart = getDragged();
    const hoveredPart = getHovered();
    const { current: checkedSteps } = checkedRef;
    const animatePart = (part: InteractivePartSpecification) => {
      const isAssembled = checkedSteps.includes(part.stepNumber);
      const isDragged = draggedPart === part;
      const isWanted = !isAssembled && (isDragged || hoveredPart === part);
      if (!isDragged) glideToHome(part, isAssembled, elapsed);
      pulseSocket(part, isWanted, elapsed);
    };
    forEach(parts, animatePart);

    if (burstLife > 0) {
      const nextBurstLife = Math.max(0, burstLife - BURST_FADE_PER_FRAME);
      loopState.burstLife = nextBurstLife;
      burst.material.opacity = nextBurstLife;
      advanceBurst(burst);
    }

    if (autoSpinRef.current && !draggedPart) root.rotation.y += 0.003;
    controls.update();
    renderer.render(scene, camera);
  };
  animate();

  const stop = () => cancelAnimationFrame(loopState.frameId);
  return { triggerBurst, stop };
}
