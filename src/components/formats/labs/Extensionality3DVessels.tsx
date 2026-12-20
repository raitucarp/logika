"use client";

import { useCallback } from "react";
import * as THREE from "three";
import { flatMap, forEach } from "lodash-es";
import { ThreeStageCanvas, type ThreeStageContext } from "@/components/three/ThreeStageCanvas";
import { makeLabelSprite } from "./three-label";
import { lab } from "./lab.styles";
import { populateVessel } from "./extensionality3d-vessels-parts";

/** Both vessels share one colour while their sets are equal, and part ways when they differ. */
const EQUAL_LOOK = { color: 0x49b6c6, labelColor: "#1f5c6e" };
const FIRST_DIFFERENT_LOOK = { color: 0xf06449, labelColor: "#b83b2a" };
const SECOND_DIFFERENT_LOOK = { color: 0xebc163, labelColor: "#b58124" };

const EXTENSIONALITY_3D_VESSELS = {
  stage: { height: 300, fieldOfView: 40, backgroundColor: "#101724", cameraPosition: [0, 2.0, 7.4] },
  floatingCaption: { className: lab.stageCaption({ floating: true }) },
} as const;

interface Extensionality3DVesselsProps {
  readonly firstMembers: string[];
  readonly secondMembers: string[];
  readonly getName: (id: string) => string;
  readonly vesselPrefix: string;
  readonly caption: string;
}

export function Extensionality3DVessels({
  firstMembers,
  secondMembers,
  getName,
  vesselPrefix,
  caption,
}: Extensionality3DVesselsProps) {
  const handleSetup = useCallback(
    ({ scene, root }: ThreeStageContext) => {
      const grid = new THREE.GridHelper(16, 28, 0x1f5c6e, 0x182334);
      grid.position.y = -1.45;
      scene.add(grid, new THREE.AmbientLight(0xffffff, 0.85));
      const light = new THREE.DirectionalLight(0xfff4e0, 1.3);
      light.position.set(4, 7, 5);
      scene.add(light);
      const isInSecondMembers = (x: string) => secondMembers.includes(x);

      const isEqual = firstMembers.length === secondMembers.length && firstMembers.every(isInSecondMembers);
      const vesselGeometry = new THREE.CylinderGeometry(1.45, 1.25, 1.4, 36, 1, true);
      const addVessel = (x: number, color: number, title: string, labelBackground: string) => {
        const mesh = new THREE.Mesh(
          vesselGeometry,
          new THREE.MeshStandardMaterial({
            color,
            transparent: true,
            opacity: 0.24,
            side: THREE.DoubleSide,
            roughness: 0.2,
          })
        );
        mesh.position.set(x, -0.35, 0);
        root.add(mesh);
        const label = makeLabelSprite(title, labelBackground, "#ffffff");
        label.position.set(x, -1.25, 0.4);
        label.scale.set(1.5, 0.65, 1);
        root.add(label);
      };
      const firstLook = isEqual ? EQUAL_LOOK : FIRST_DIFFERENT_LOOK;
      const secondLook = isEqual ? EQUAL_LOOK : SECOND_DIFFERENT_LOOK;
      addVessel(-2.05, firstLook.color, `${vesselPrefix} A`, firstLook.labelColor);
      addVessel(2.05, secondLook.color, `${vesselPrefix} B`, secondLook.labelColor);

      const sphereGeometry = new THREE.OctahedronGeometry(0.26, 2);
      const firstPositions = populateVessel(root, firstMembers, secondMembers, -2.1, 0.35, sphereGeometry, getName);
      const secondPositions = populateVessel(root, secondMembers, firstMembers, 2.1, 1.05, sphereGeometry, getName);
      const createBridge = (id: string) => {
        const firstPoint = firstPositions.get(id);
        const secondPoint = secondPositions.get(id);
        if (!firstPoint || !secondPoint) return [];
        const mid = new THREE.Vector3(
          0,
          Math.max(firstPoint.y, secondPoint.y) + 1.05,
          (firstPoint.z + secondPoint.z) * 0.5
        );
        const curve = new THREE.QuadraticBezierCurve3(firstPoint, mid, secondPoint);
        return [
          new THREE.Line(
            new THREE.BufferGeometry().setFromPoints(curve.getPoints(24)),
            new THREE.LineBasicMaterial({ color: isEqual ? 0x49b6c6 : 0xebc163, transparent: true, opacity: 0.85 })
          ),
        ];
      };

      const bridges = flatMap(firstMembers, createBridge);
      const addRoot = (line: THREE.Line<THREE.BufferGeometry, THREE.LineBasicMaterial>) => root.add(line);
      forEach(bridges, addRoot);
    },
    [firstMembers, secondMembers, getName, vesselPrefix]
  );

  const handleFrame = useCallback(({ root }: ThreeStageContext, elapsed: number) => {
    root.rotation.y = Math.sin(elapsed * 0.5) * 0.22;
  }, []);

  return (
    <div className={lab.stageFrame()}>
      <ThreeStageCanvas
        {...EXTENSIONALITY_3D_VESSELS.stage}
        dependencies={[firstMembers, secondMembers, getName, vesselPrefix]}
        onSetup={handleSetup}
        onFrame={handleFrame}
      />
      <div {...EXTENSIONALITY_3D_VESSELS.floatingCaption}>{caption}</div>
    </div>
  );
}
