import * as THREE from "three";
import { times } from "lodash-es";
import { makeRisoMaterial, shadowed } from "../engine";
import type { GamePalette } from "../engine";
import { addAll } from "@/lib/three-add";
import type { Shape, Tone, Track } from "./picture-base";
import type { Plan } from "./plan";
import { toNum } from "./rat";

/**
 * The beads on the strings: one bead per turn and tuning, its height the
 * pitch heard at that turn. Each tuning has its own shape and colour (round,
 * diamond, cube, cone down, cone up), so shape alone tells them apart. A
 * thin gold bar between the first two tunings on each string is the beat
 * that two strings make together: their difference at that turn.
 */

const MAX_TRACKS = 4;

const GEOS: Record<Shape, THREE.BufferGeometry> = {
  ball: new THREE.SphereGeometry(0.11, 16, 12),
  gem: new THREE.OctahedronGeometry(0.14),
  box: new THREE.BoxGeometry(0.17, 0.17, 0.17),
  down: new THREE.ConeGeometry(0.13, 0.24, 14).rotateX(Math.PI),
  up: new THREE.ConeGeometry(0.13, 0.24, 14),
};

export const toneColor = (palette: GamePalette, tone: Tone) => palette[tone];

export function makeBeads(plan: Plan, palette: GamePalette) {
  const { soga, gold } = palette;
  const { W, xs, dx } = plan;
  const group = new THREE.Group();
  const mats = times(MAX_TRACKS, () => makeRisoMaterial({ color: soga, halftone: 0.25, roughness: 0.5 }));
  const beads = times(MAX_TRACKS, (t) =>
    times(W, (n) => {
      const mesh = shadowed(new THREE.Mesh(GEOS.ball, mats[t]), true, false);
      mesh.position.set(xs(n), 0, 0.12);
      mesh.visible = false;
      return { mesh, value: 0 };
    })
  );
  const beatMat = new THREE.MeshBasicMaterial({ color: gold });
  const beats = times(W, (n) => {
    const mesh = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 1, 6), beatMat);
    mesh.position.set(xs(n), 0, 0.1);
    mesh.visible = false;
    return mesh;
  });
  addAll(group, ...beads.flat().map(({ mesh }) => mesh), ...beats);
  const life = { tracks: 0, isBeating: false };

  const setTracks = (tracks: Track[], isBeatingOn: boolean) => {
    life.tracks = Math.min(tracks.length, MAX_TRACKS);
    life.isBeating = isBeatingOn && tracks.length >= 2;
    beads.forEach((row, t) => {
      const track = tracks[t];
      if (track) mats[t].color.set(toneColor(palette, track.tone));
      row.forEach((entry, index) => {
        const { mesh } = entry;
        const value = track?.values[index] ?? null;
        mesh.visible = !!value;
        if (!track || !value) return;
        mesh.geometry = GEOS[track.shape];
        entry.value = toNum(value);
        const spread = tracks.length >= 3 ? (t - (tracks.length - 1) / 2) * Math.min(0.12, dx / 5) : 0;
        mesh.position.x = xs(index) + spread;
      });
    });
    beats.forEach((beat, index) => (beat.visible = life.isBeating && beads[0][index].mesh.visible && beads[1][index].mesh.visible));
  };

  /** Follows the (animated) window; beads outside it rest on the rail and fade. */
  const place = (yOf: (v: number) => number, inside: (v: number) => boolean, elapsed: number) => {
    beads.forEach((row) =>
      row.forEach((entry, index) => {
        const { mesh } = entry;
        if (!mesh.visible) return;
        mesh.position.y = yOf(entry.value);
        mesh.scale.setScalar((inside(entry.value) ? 1 : 0.6) * (1 + 0.06 * Math.sin(elapsed * 3 + index)));
      })
    );
    beats.forEach((beat, index) => {
      const { position, scale } = beat;
      if (!beat.visible) return;
      const y0 = yOf(beads[0][index].value);
      const y1 = yOf(beads[1][index].value);
      position.y = (y0 + y1) / 2;
      scale.y = Math.max(0.001, Math.abs(y1 - y0));
    });
  };

  return { group, setTracks, place };
}

export type Beads = ReturnType<typeof makeBeads>;
