"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { flatMap, join, map, range } from "lodash-es";
import { ThreeStageCanvas, type ThreeStageContext } from "@/components/three/ThreeStageCanvas";
import { makeLabelSprite } from "./three-label";
import { attachOrbitPick, createOrbitState } from "./three-orbit-pick";
import { LAB_LOOKS } from "./lab-looks";
import { lab } from "./lab.styles";
import { addAll } from "@/lib/three-add";

const SPACING = 1.45;
/** Node colour follows the FIRST letter of the word: the first coordinate picks the "slab". */
const FIRST_COLORS = [0xf06449, 0x14b8a6, 0xe0a930];
const FIRST_HEX = ["#c2412b", "#0f766e", "#a8781c"];

interface TupleCube3DProps {
  readonly words: string[][];
  readonly alphabet: string[];
  readonly activeKey: string;
  readonly hint: string;
  readonly inspectPrefix: string;
  readonly onSelect: (key: string) => void;
}

/** First coordinate → x, second → z, third → y; missing coordinates sit on the centre plane. */
function coords(word: string[], alphabet: string[]) {
  const off = (alphabet.length - 1) / 2;
  const at = (i: number) => ((word[i] === undefined ? off : alphabet.indexOf(word[i])) - off) * SPACING;
  return new THREE.Vector3(at(0), at(2), at(1));
}

/** Lattice edges: join each word to the neighbour whose letter at one position is the next letter. */
function latticeEdges(words: string[][], alphabet: string[]) {
  return flatMap(words, (w) =>
    flatMap(range(w.length), (pos) => {
      const nextIdx = alphabet.indexOf(w[pos]) + 1;
      if (nextIdx >= alphabet.length) return [];
      const neighbour = map(w, (c, i) => (i === pos ? alphabet[nextIdx] : c));
      return [[coords(w, alphabet), coords(neighbour, alphabet)]];
    }),
  );
}

const TUPLE_CUBE3_D_STAGE = { height: 340, fov: 42, backgroundColor: "#131c29" } as const;

export function TupleCube3D({ words, alphabet, activeKey, hint, inspectPrefix, onSelect }: TupleCube3DProps) {
  const orbitRef = useRef(createOrbitState());
  const [hoveredKey, setHoveredKey] = useState<string | null>(null);
  const onSelectRef = useRef(onSelect);
  useEffect(() => {
    onSelectRef.current = onSelect;
  }, [onSelect]);

  const handleSetup = useCallback(
    ({ scene, camera, root, domElement }: ThreeStageContext) => {
      scene.add(new THREE.HemisphereLight(0xfff4e0, 0x1b2433, 0.9));
      const key = new THREE.DirectionalLight(0xffebd0, 1.6);
      key.position.set(4, 7, 5);
      const rim = new THREE.DirectionalLight(0x7fd8e8, 0.7);
      rim.position.set(-5, 3, -4);
      scene.add(key, rim);

      const lineMat = new THREE.LineBasicMaterial({ color: 0x64748b, transparent: true, opacity: 0.55 });
      addAll(
        root,
        ...map(latticeEdges(words, alphabet), ([a, b]) => new THREE.Line(new THREE.BufferGeometry().setFromPoints([a, b]), lineMat)),
      );

      const nodeGeo = new THREE.SphereGeometry(0.24, 28, 28);
      const nodes = map(words, (w) => {
        const wordKey = join(w, "");
        const isActive = wordKey === activeKey;
        const colorIdx = alphabet.indexOf(w[0]) % FIRST_COLORS.length;
        const mesh = new THREE.Mesh(
          nodeGeo,
          new THREE.MeshPhysicalMaterial({
            color: FIRST_COLORS[colorIdx],
            roughness: 0.28,
            clearcoat: 0.9,
            emissive: isActive ? 0x7c4a12 : 0x000000,
            emissiveIntensity: isActive ? 0.8 : 0,
          }),
        );
        const pos = coords(w, alphabet);
        mesh.position.copy(pos);
        mesh.userData.wordKey = wordKey;
        if (isActive) mesh.scale.setScalar(1.45);
        const sprite = makeLabelSprite(wordKey, isActive ? "#b45309" : FIRST_HEX[colorIdx], "#ffffff");
        sprite.scale.set(0.82, 0.41, 1);
        sprite.position.set(pos.x, pos.y + 0.44, pos.z);
        return { mesh, sprite };
      });
      addAll(root, ...flatMap(nodes, ({ mesh, sprite }) => [mesh, sprite]));

      return attachOrbitPick<string>({
        domElement,
        camera,
        targets: map(nodes, "mesh"),
        state: orbitRef.current,
        readKey: ({ userData: { wordKey } }) => (typeof wordKey === "string" ? wordKey : null),
        onHover: setHoveredKey,
        onPick: (k) => onSelectRef.current(k),
      });
    },
    [words, alphabet, activeKey],
  );

  const handleFrame = useCallback(({ root }: ThreeStageContext) => {
    const orbit = orbitRef.current;
    if (!orbit.drag.active) orbit.rot.y += 0.003;
    root.rotation.set(orbit.rot.x, orbit.rot.y, 0);
  }, []);

  const hoverCaption =
    hoveredKey !== null ? (
      <span className={LAB_LOOKS.stageTag}>
        {inspectPrefix} {hoveredKey}
      </span>
    ) : null;
  const stageCameraPosition = [0, 1.2 + alphabet.length * 0.15, 4.4 + alphabet.length * 0.95] as const;
  return (
    <div className={lab.stageFrame()}>
      <ThreeStageCanvas
        {...TUPLE_CUBE3_D_STAGE}
        cameraPosition={stageCameraPosition}
        deps={[words, alphabet, activeKey]}
        onSetup={handleSetup}
        onFrame={handleFrame}
      />
      <div className={lab.stageOverlay()}>
        <span className={lab.stageCaption()}>{hint}</span>
        {hoverCaption}
      </div>
    </div>
  );
}
