import * as THREE from "three";
import type { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import type { InteractivePartSpec, SharedPBRPack } from "./types";

interface LoopOptions {
  scene: THREE.Scene;
  camera: THREE.PerspectiveCamera;
  renderer: THREE.WebGLRenderer;
  controls: OrbitControls;
  root: THREE.Group;
  parts: InteractivePartSpec[];
  pbr: SharedPBRPack;
  burst: { geo: THREE.BufferGeometry; mat: THREE.PointsMaterial; vel: THREE.Vector3[]; count: number };
  checkedRef: React.MutableRefObject<number[]>;
  autoSpinRef: React.MutableRefObject<boolean>;
  getDragged: () => InteractivePartSpec | null;
  getHovered: () => InteractivePartSpec | null;
}

export function startAssemblyLoop(opts: LoopOptions) {
  const { scene, camera, renderer, controls, root, parts, pbr, burst } = opts;
  let rafId = 0;
  let elapsed = 0;
  let burstLife = 0;

  function triggerBurst(origin: THREE.Vector3) {
    burstLife = 1.0;
    const arr = burst.geo.attributes.position.array as Float32Array;
    for (let i = 0; i < burst.count; i++) {
      arr[i * 3] = origin.x;
      arr[i * 3 + 1] = origin.y + 0.2;
      arr[i * 3 + 2] = origin.z;
      const a = Math.random() * Math.PI * 2;
      const sp = 0.04 + Math.random() * 0.07;
      burst.vel[i].set(Math.cos(a) * sp, 0.05 + Math.random() * 0.08, Math.sin(a) * sp);
    }
    burst.geo.attributes.position.needsUpdate = true;
  }

  function animate() {
    rafId = requestAnimationFrame(animate);
    elapsed += 0.016;
    pbr.jadeWaterPBR.bumpMap.offset.x = Math.sin(elapsed * 0.25) * 0.03;
    pbr.amberWaterPBR.bumpMap.offset.y = Math.cos(elapsed * 0.25) * 0.03;
    pbr.tealWaterPBR.bumpMap.offset.x = -Math.sin(elapsed * 0.25) * 0.03;

    const dragged = opts.getDragged();
    const hovered = opts.getHovered();

    for (const p of parts) {
      const done = opts.checkedRef.current.includes(p.stepNumber);
      if (dragged !== p) {
        const tgt = done ? p.assembledPos : p.explodedPos;
        const bob = !done ? Math.sin(elapsed * 1.6 + p.stepNumber) * 0.045 : 0;
        p.group.position.x += (tgt.x - p.group.position.x) * 0.12;
        p.group.position.y += (tgt.y + bob - p.group.position.y) * 0.12;
        p.group.position.z += (tgt.z - p.group.position.z) * 0.12;
      }
      if (p.socketRing) {
        const mat = p.socketRing.material as THREE.MeshBasicMaterial;
        const targetOp = !done && (dragged === p || hovered === p) ? 0.55 + Math.sin(elapsed * 6) * 0.25 : 0;
        mat.opacity += (targetOp - mat.opacity) * 0.15;
        p.socketRing.rotation.z = elapsed * 0.6;
      }
    }

    if (burstLife > 0) {
      burstLife = Math.max(0, burstLife - 0.03);
      burst.mat.opacity = burstLife;
      const arr = burst.geo.attributes.position.array as Float32Array;
      for (let i = 0; i < burst.count; i++) {
        arr[i * 3] += burst.vel[i].x;
        arr[i * 3 + 1] += burst.vel[i].y;
        arr[i * 3 + 2] += burst.vel[i].z;
        burst.vel[i].y -= 0.003;
      }
      burst.geo.attributes.position.needsUpdate = true;
    }

    if (opts.autoSpinRef.current && !dragged) root.rotation.y += 0.003;
    controls.update();
    renderer.render(scene, camera);
  }
  animate();

  return {
    triggerBurst,
    stop: () => cancelAnimationFrame(rafId),
  };
}
