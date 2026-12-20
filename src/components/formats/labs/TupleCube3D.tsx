"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { flatMap, join, map, range } from "lodash-es";
import { ThreeStageCanvas, type ThreeStageContext } from "@/components/three/ThreeStageCanvas";
import { makeLabelSprite } from "./three-label";
import { attachOrbitPick, createOrbitState } from "./three-orbit-pick";
import { LAB_LOOKS } from "./lab-looks";
import { lab } from "./lab.styles";
import { addAll } from "@/lib/three-add";
import type { ListNodeObjectsInput, TupleCube3DProps } from "./tuple-cube-3d-types";

const SPACING = 1.45;
/** Node colour follows the FIRST letter of the word: the first coordinate picks the "slab". */
const FIRST_COLORS = [0xf06449, 0x14b8a6, 0xe0a930];
const FIRST_HEX = ["#c2412b", "#0f766e", "#a8781c"];

/** First coordinate → x, second → z, third → y; missing coordinates sit on the centre plane. */
function coordinates(word: string[], alphabet: string[]) {
  const off = (alphabet.length - 1) / 2;
  const at = (index: number) => ((word[index] === undefined ? off : alphabet.indexOf(word[index])) - off) * SPACING;
  return new THREE.Vector3(at(0), at(2), at(1));
}

/** Lattice edges: join each word to the neighbour whose letter at one position is the next letter. */
function latticeEdges(words: string[][], alphabet: string[]) {
  const createLatticeEdge = (word: string[]) => {
    const linkNextLetter = (position: number) => {
      const nextIndex = alphabet.indexOf(word[position]) + 1;
      if (nextIndex >= alphabet.length) return [];
      const advanceLetter = (letter: string, index: number) => (index === position ? alphabet[nextIndex] : letter);
      const neighbour = map(word, advanceLetter);
      return [[coordinates(word, alphabet), coordinates(neighbour, alphabet)]];
    };
    return flatMap(range(word.length), linkNextLetter);
  };
  return flatMap(words, createLatticeEdge);
}

const TUPLE_CUBE_3D_STAGE = { height: 340, fieldOfView: 42, backgroundColor: "#131c29" } as const;

const listNodeObjects = ({ mesh, sprite }: ListNodeObjectsInput) => [mesh, sprite];
const readKey = ({ userData: { wordKey } }: THREE.Object3D) => (typeof wordKey === "string" ? wordKey : null);

export function TupleCube3D({ words, alphabet, activeKey, hint, inspectPrefix, onSelect }: TupleCube3DProps) {
  const orbitRef = useRef(createOrbitState());
  const [hoveredKey, setHoveredKey] = useState<string | null>(null);
  const onSelectRef = useRef(onSelect);
  const setOnSelectRefCurrent = () => {
    onSelectRef.current = onSelect;
  };
  useEffect(setOnSelectRefCurrent, [onSelect]);

  const handleSetup = useCallback(
    ({ scene, camera, root, canvasElement }: ThreeStageContext) => {
      scene.add(new THREE.HemisphereLight(0xfff4e0, 0x1b2433, 0.9));
      const key = new THREE.DirectionalLight(0xffebd0, 1.6);
      key.position.set(4, 7, 5);
      const rim = new THREE.DirectionalLight(0x7fd8e8, 0.7);
      rim.position.set(-5, 3, -4);
      scene.add(key, rim);

      const lineMaterial = new THREE.LineBasicMaterial({ color: 0x64748b, transparent: true, opacity: 0.55 });
      const createLine = ([firstVector, secondVector]: THREE.Vector3[]) =>
        new THREE.Line(new THREE.BufferGeometry().setFromPoints([firstVector, secondVector]), lineMaterial);
      addAll(root, ...map(latticeEdges(words, alphabet), createLine));

      const nodeGeometry = new THREE.SphereGeometry(0.24, 28, 28);
      const createNode = (word: string[]) => {
        const wordKey = join(word, "");
        const isActive = wordKey === activeKey;
        const colorIndex = alphabet.indexOf(word[0]) % FIRST_COLORS.length;
        const mesh = new THREE.Mesh(
          nodeGeometry,
          new THREE.MeshPhysicalMaterial({
            color: FIRST_COLORS[colorIndex],
            roughness: 0.28,
            clearcoat: 0.9,
            emissive: isActive ? 0x7c4a12 : 0x000000,
            emissiveIntensity: isActive ? 0.8 : 0,
          })
        );
        const position = coordinates(word, alphabet);
        mesh.position.copy(position);
        mesh.userData.wordKey = wordKey;
        if (isActive) mesh.scale.setScalar(1.45);
        const sprite = makeLabelSprite(wordKey, isActive ? "#b45309" : FIRST_HEX[colorIndex], "#ffffff");
        sprite.scale.set(0.82, 0.41, 1);
        sprite.position.set(position.x, position.y + 0.44, position.z);
        return { mesh, sprite };
      };
      const nodes = map(words, createNode);
      addAll(root, ...flatMap(nodes, listNodeObjects));
      const onPick = (pickedKey: string) => onSelectRef.current(pickedKey);

      return attachOrbitPick<string>({
        canvasElement,
        camera,
        targets: map(nodes, "mesh"),
        state: orbitRef.current,
        readKey: readKey,
        onHover: setHoveredKey,
        onPick: onPick,
      });
    },
    [words, alphabet, activeKey]
  );

  const handleFrame = useCallback(({ root }: ThreeStageContext) => {
    const orbit = orbitRef.current;
    if (!orbit.drag.active) orbit.rotation.y += 0.003;
    root.rotation.set(orbit.rotation.x, orbit.rotation.y, 0);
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
        {...TUPLE_CUBE_3D_STAGE}
        cameraPosition={stageCameraPosition}
        dependencies={[words, alphabet, activeKey]}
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
