import * as THREE from "three";
import { times } from "lodash-es";
import { makeRisoMaterial, shadowed } from "../engine";
import type { GamePalette } from "../engine";
import { addAll } from "@/lib/three-add";
import type { Shape, Tone, Track } from "./picture-base";
import type { Plan } from "./plan";
import { toNumber } from "./rational";

interface ReadMeshInput {
  mesh: THREE.Mesh<THREE.BufferGeometry, THREE.MeshStandardMaterial>;
}

interface RefreshTrackInput {
  mesh: THREE.Mesh<THREE.BufferGeometry, THREE.MeshStandardMaterial>;
  value: number;
}

/**
 * The beads on the strings: one bead per turn and tuning, its height the
 * pitch heard at that turn. Each tuning has its own shape and colour (round,
 * diamond, cube, cone down, cone up), so shape alone tells them apart. A
 * thin gold bar between the first two tunings on each string is the beat
 * that two strings make together: their difference at that turn.
 */

const MAX_TRACKS = 4;

const GEOMETRIES: Record<Shape, THREE.BufferGeometry> = {
  ball: new THREE.SphereGeometry(0.11, 16, 12),
  gem: new THREE.OctahedronGeometry(0.14),
  box: new THREE.BoxGeometry(0.17, 0.17, 0.17),
  down: new THREE.ConeGeometry(0.13, 0.24, 14).rotateX(Math.PI),
  up: new THREE.ConeGeometry(0.13, 0.24, 14),
};

export const toneColor = (palette: GamePalette, tone: Tone) => palette[tone];

const readMesh = ({ mesh }: ReadMeshInput) => mesh;

type YOfFunction = (pitch: number) => number;

type InsideFunction = (pitch: number) => boolean;

export function makeBeads(plan: Plan, palette: GamePalette) {
  const { soga, gold } = palette;
  const { stringCount, stringPositions, deltaX } = plan;
  const group = new THREE.Group();
  const createMaterial = () => makeRisoMaterial({ color: soga, halftone: 0.25, roughness: 0.5 });
  const materials = times(MAX_TRACKS, createMaterial);
  const createBead = (index: number) => {
    const createHiddenBead = (otherIndex: number) => {
      const mesh = shadowed(new THREE.Mesh(GEOMETRIES.ball, materials[index]), true, false);
      mesh.position.set(stringPositions(otherIndex), 0, 0.12);
      mesh.visible = false;
      return { mesh, value: 0 };
    };
    return times(stringCount, createHiddenBead);
  };
  const beads = times(MAX_TRACKS, createBead);
  const beatMaterial = new THREE.MeshBasicMaterial({ color: gold });
  const createBeat = (index: number) => {
    const mesh = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 1, 6), beatMaterial);
    mesh.position.set(stringPositions(index), 0, 0.1);
    mesh.visible = false;
    return mesh;
  };
  const beats = times(stringCount, createBeat);
  addAll(group, ...beads.flat().map(readMesh), ...beats);
  const life = { tracks: 0, isBeating: false };

  const setTracks = (tracks: Track[], isBeatingOn: boolean) => {
    life.tracks = Math.min(tracks.length, MAX_TRACKS);
    life.isBeating = isBeatingOn && tracks.length >= 2;
    const refreshTrack = (row: RefreshTrackInput[], otherIndex: number) => {
      const track = tracks[otherIndex];
      if (track) materials[otherIndex].color.set(toneColor(palette, track.tone));
      const refreshBead = (entry: RefreshTrackInput, index: number) => {
        const { mesh } = entry;
        const value = track?.values[index] ?? null;
        mesh.visible = !!value;
        if (!track || !value) return;
        mesh.geometry = GEOMETRIES[track.shape];
        entry.value = toNumber(value);
        const spread = tracks.length >= 3 ? (otherIndex - (tracks.length - 1) / 2) * Math.min(0.12, deltaX / 5) : 0;
        mesh.position.x = stringPositions(index) + spread;
      };
      row.forEach(refreshBead);
    };
    beads.forEach(refreshTrack);
    const setBeatVisible = (beat: THREE.Mesh<THREE.CylinderGeometry, THREE.MeshBasicMaterial>, index: number) =>
      (beat.visible = life.isBeating && beads[0][index].mesh.visible && beads[1][index].mesh.visible);
    beats.forEach(setBeatVisible);
  };

  /** Follows the (animated) window; beads outside it rest on the rail and fade. */
  const place = (yOf: YOfFunction, inside: InsideFunction, elapsed: number) => {
    const placeBeadRow = (row: RefreshTrackInput[]) => {
      const placeBead = (entry: RefreshTrackInput, index: number) => {
        const { mesh } = entry;
        if (!mesh.visible) return;
        mesh.position.y = yOf(entry.value);
        mesh.scale.setScalar((inside(entry.value) ? 1 : 0.6) * (1 + 0.06 * Math.sin(elapsed * 3 + index)));
      };
      return row.forEach(placeBead);
    };
    beads.forEach(placeBeadRow);
    const stretchBeat = (beat: THREE.Mesh<THREE.CylinderGeometry, THREE.MeshBasicMaterial>, index: number) => {
      const { position, scale } = beat;
      if (!beat.visible) return;
      const y0 = yOf(beads[0][index].value);
      const y1 = yOf(beads[1][index].value);
      position.y = (y0 + y1) / 2;
      scale.y = Math.max(0.001, Math.abs(y1 - y0));
    };
    beats.forEach(stretchBeat);
  };

  return { group, setTracks, place };
}

export type Beads = ReturnType<typeof makeBeads>;
