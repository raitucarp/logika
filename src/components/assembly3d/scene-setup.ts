import * as THREE from "three";
import { flatMap } from "lodash-es";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { disposeSceneResources, type DisposableTexturePack } from "@/components/three/dispose-three";
import type { InteractivePartSpec, PartRegistrar, SharedPBRPack } from "./types";

const PART_SPEC_KEY = "partSpec";

export function createStudioScene(
  el: HTMLDivElement,
  checkedRef: React.MutableRefObject<number[]>
) {
  const getSize = () => ({ w: Math.max(280, el.clientWidth || 740), h: 420 });
  const { w, h } = getSize();

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(34, w / h, 0.1, 100);
  camera.position.set(5.2, 4.4, 5.8);
  camera.lookAt(0, 0.25, 0);

  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
  renderer.setSize(w, h);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.12;
  renderer.domElement.style.cssText = "width:100%;height:420px;display:block;touch-action:none;";
  el.innerHTML = "";
  el.appendChild(renderer.domElement);

  const pmrem = new THREE.PMREMGenerator(renderer);
  const envTex = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environment = envTex;
  scene.environmentIntensity = 0.48;

  scene.add(new THREE.HemisphereLight(0xfff4e0, 0x3b2c20, 0.42));
  const key = new THREE.DirectionalLight(0xffebd0, 2.75);
  key.position.set(6.5, 11, 5.5);
  key.castShadow = true;
  key.shadow.mapSize.set(2048, 2048);
  key.shadow.camera.near = 1;
  key.shadow.camera.far = 25;
  Object.assign(key.shadow.camera, { left: -4.5, right: 4.5, top: 4.5, bottom: -4.5 });
  key.shadow.bias = -0.0004;
  key.shadow.radius = 3.5;
  scene.add(key);

  const rim = new THREE.DirectionalLight(0x7fd8e8, 1.15);
  rim.position.set(-7, 5, -6);
  scene.add(rim);

  const warmBounce = new THREE.PointLight(0xf6b95b, 1.1, 10);
  warmBounce.position.set(0, 1.8, 2.5);
  scene.add(warmBounce);

  const shadowFloor = new THREE.Mesh(
    new THREE.PlaneGeometry(20, 20),
    new THREE.ShadowMaterial({ opacity: 0.28 })
  );
  shadowFloor.rotation.x = -Math.PI / 2;
  shadowFloor.position.y = -0.96;
  shadowFloor.receiveShadow = true;
  scene.add(shadowFloor);

  const controls = new OrbitControls(camera, renderer.domElement);
  controls.enableDamping = true;
  controls.dampingFactor = 0.07;
  controls.minDistance = 4.4;
  controls.maxDistance = 12.5;
  controls.maxPolarAngle = Math.PI / 2.1;
  controls.target.set(0, 0.25, 0);

  const root = new THREE.Group();
  scene.add(root);

  const registerPart: PartRegistrar = (stepNumber, label, group, assembledPos, explodedPos, socketRadius = 1.0) => {
    const box = new THREE.Box3().setFromObject(group);
    const size = box.getSize(new THREE.Vector3());
    const handlePin = new THREE.Mesh(
      new THREE.SphereGeometry(0.095, 16, 14),
      new THREE.MeshStandardMaterial({ color: 0xe8be58, roughness: 0.22, metalness: 0.82 })
    );
    handlePin.position.set(
      Math.min(Math.max(size.x * 0.42, 0.32), socketRadius * 0.88),
      Math.max(box.max.y + 0.06, 0.22),
      0.14
    );
    handlePin.userData.isPartHandle = true;
    group.add(handlePin);

    group.userData.stepNumber = stepNumber;
    group.traverse((obj) => {
      obj.userData.stepNumber = stepNumber;
    });
    group.position.copy(checkedRef.current.includes(stepNumber) ? assembledPos : explodedPos);
    root.add(group);

    const ring = new THREE.Mesh(
      new THREE.RingGeometry(socketRadius * 0.78, socketRadius, 40),
      new THREE.MeshBasicMaterial({ color: 0xf7c95c, transparent: true, opacity: 0, side: THREE.DoubleSide })
    );
    ring.rotation.x = -Math.PI / 2;
    ring.position.set(assembledPos.x, assembledPos.y + 0.04, assembledPos.z);
    root.add(ring);
    const spec: InteractivePartSpec = { stepNumber, label, group, assembledPos, explodedPos, socketRadius, socketRing: ring };
    group.userData[PART_SPEC_KEY] = spec;
  };

  /** Registered parts in registration order, derived from the scene graph instead of a mutable list. */
  const collectParts = (): InteractivePartSpec[] =>
    flatMap(root.children, (child) => {
      const spec = child.userData[PART_SPEC_KEY] as InteractivePartSpec | undefined;
      return spec ? [spec] : [];
    });

  const burstCount = 36;
  const burstGeo = new THREE.BufferGeometry();
  burstGeo.setAttribute("position", new THREE.BufferAttribute(new Float32Array(burstCount * 3), 3));
  const burstVel = Array.from({ length: burstCount }, () => new THREE.Vector3());
  const burstMat = new THREE.PointsMaterial({ color: 0xffd56b, size: 0.13, transparent: true, opacity: 0 });
  root.add(new THREE.Points(burstGeo, burstMat));

  return {
    scene, camera, renderer, controls, root, collectParts, registerPart, getSize,
    burst: { geo: burstGeo, mat: burstMat, vel: burstVel, count: burstCount },
    dispose: (pbr?: SharedPBRPack) => {
      controls.dispose();
      disposeSceneResources(scene, pbr as unknown as DisposableTexturePack);
      envTex.dispose();
      pmrem.dispose();
      renderer.dispose();
    },
  };
}
