"use client";

import React, { useCallback } from "react";
import * as THREE from "three";
import { flatMap, forEach } from "lodash-es";
import { ThreeStageCanvas, type ThreeStageContext } from "@/components/three/ThreeStageCanvas";
import { makeLabelSprite } from "./three-label";
import { lab } from "./lab.styles";

/** Both vessels share one colour while their sets are equal, and part ways when they differ. */
const EQUAL_LOOK = { color: 0x49b6c6, labelColor: "#1f5c6e" };
const DIFFERENT_LOOK_A = { color: 0xf06449, labelColor: "#b83b2a" };
const DIFFERENT_LOOK_B = { color: 0xebc163, labelColor: "#b58124" };

const ITEM_COLORS: Record<string, number> = {
  "1": 0xf06449,
  "2": 0xebc163,
  "3": 0x49b6c6,
  "4": 0x60a5fa,
  "5": 0xc084fc,
  "6": 0xf472b6,
};

function populateVessel(
  group: THREE.Group,
  items: string[],
  otherItems: string[],
  centerX: number,
  angleOffset: number,
  sphereGeo: THREE.BufferGeometry,
  getName: (id: string) => string,
) {
  const nodes = items.map((id, i) => {
    const ang = (i / Math.max(1, items.length)) * Math.PI * 2 + angleOffset;
    const p = new THREE.Vector3(centerX + Math.cos(ang) * 0.92, -0.08 + i * 0.32, Math.sin(ang) * 0.92);
    const isMatched = otherItems.includes(id);
    const mesh = new THREE.Mesh(
      sphereGeo,
      new THREE.MeshStandardMaterial({ color: ITEM_COLORS[id] ?? 0xffffff, emissive: isMatched ? 0x000000 : 0x7f1d1d, roughness: 0.25 }),
    );
    mesh.position.copy(p);

    const sp = makeLabelSprite(getName(id), isMatched ? "#1e293b" : "#991b1b", "#ffffff");
    sp.position.set(p.x, p.y + 0.48, p.z);
    sp.scale.set(1.15, 0.52, 1);
    return { id, p, mesh, sp };
  });
  forEach(
    flatMap(nodes, ({ mesh, sp }) => [mesh, sp]),
    (obj) => group.add(obj),
  );
  return new Map(nodes.map(({ id, p }) => [id, p] as const));
}

const EXTENSIONALITY3_D_VESSELS = {
  stage: { height: 300, fov: 40, backgroundColor: "#101724", cameraPosition: [0, 2.0, 7.4] },
  floatingCaption: { className: lab.stageCaption({ floating: true }) },
} as const;

export function Extensionality3DVessels({
  uniqueA,
  uniqueB,
  getName,
  vesselPrefix,
  caption,
}: {
  readonly uniqueA: string[];
  readonly uniqueB: string[];
  readonly getName: (id: string) => string;
  readonly vesselPrefix: string;
  readonly caption: string;
}) {
  const handleSetup = useCallback(
    ({ scene, root }: ThreeStageContext) => {
      const grid = new THREE.GridHelper(16, 28, 0x1f5c6e, 0x182334);
      grid.position.y = -1.45;
      scene.add(grid, new THREE.AmbientLight(0xffffff, 0.85));
      const light = new THREE.DirectionalLight(0xfff4e0, 1.3);
      light.position.set(4, 7, 5);
      scene.add(light);

      const isEqual = uniqueA.length === uniqueB.length && uniqueA.every((x) => uniqueB.includes(x));
      const vesselGeo = new THREE.CylinderGeometry(1.45, 1.25, 1.4, 36, 1, true);
      const addVessel = (x: number, color: number, title: string, lblBg: string) => {
        const m = new THREE.Mesh(
          vesselGeo,
          new THREE.MeshStandardMaterial({ color, transparent: true, opacity: 0.24, side: THREE.DoubleSide, roughness: 0.2 }),
        );
        m.position.set(x, -0.35, 0);
        root.add(m);
        const lbl = makeLabelSprite(title, lblBg, "#ffffff");
        lbl.position.set(x, -1.25, 0.4);
        lbl.scale.set(1.5, 0.65, 1);
        root.add(lbl);
      };
      const lookA = isEqual ? EQUAL_LOOK : DIFFERENT_LOOK_A;
      const lookB = isEqual ? EQUAL_LOOK : DIFFERENT_LOOK_B;
      addVessel(-2.05, lookA.color, `${vesselPrefix} A`, lookA.labelColor);
      addVessel(2.05, lookB.color, `${vesselPrefix} B`, lookB.labelColor);

      const sphereGeo = new THREE.OctahedronGeometry(0.26, 2);
      const posA = populateVessel(root, uniqueA, uniqueB, -2.1, 0.35, sphereGeo, getName);
      const posB = populateVessel(root, uniqueB, uniqueA, 2.1, 1.05, sphereGeo, getName);

      const bridges = flatMap(uniqueA, (id) => {
        const p1 = posA.get(id);
        const p2 = posB.get(id);
        if (!p1 || !p2) return [];
        const mid = new THREE.Vector3(0, Math.max(p1.y, p2.y) + 1.05, (p1.z + p2.z) * 0.5);
        const curve = new THREE.QuadraticBezierCurve3(p1, mid, p2);
        return [
          new THREE.Line(
            new THREE.BufferGeometry().setFromPoints(curve.getPoints(24)),
            new THREE.LineBasicMaterial({ color: isEqual ? 0x49b6c6 : 0xebc163, transparent: true, opacity: 0.85 }),
          ),
        ];
      });
      forEach(bridges, (line) => root.add(line));
    },
    [uniqueA, uniqueB, getName, vesselPrefix],
  );

  const handleFrame = useCallback(({ root }: ThreeStageContext, elapsed: number) => {
    root.rotation.y = Math.sin(elapsed * 0.5) * 0.22;
  }, []);

  return (
    <div className={lab.stageFrame()}>
      <ThreeStageCanvas
        {...EXTENSIONALITY3_D_VESSELS.stage}
        deps={[uniqueA, uniqueB, getName, vesselPrefix]}
        onSetup={handleSetup}
        onFrame={handleFrame}
      />
      <div {...EXTENSIONALITY3_D_VESSELS.floatingCaption}>{caption}</div>
    </div>
  );
}
