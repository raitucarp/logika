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
  const group = new THREE.Group();
  const mats = times(MAX_TRACKS, () => makeRisoMaterial({ color: palette.soga, halftone: 0.25, roughness: 0.5 }));
  const beads = times(MAX_TRACKS, (t) =>
    times(plan.W, (n) => {
      const m = shadowed(new THREE.Mesh(GEOS.ball, mats[t]), true, false);
      m.position.set(plan.xs(n), 0, 0.12);
      m.visible = false;
      return { mesh: m, value: 0 };
    })
  );
  const beatMat = new THREE.MeshBasicMaterial({ color: palette.gold });
  const beats = times(plan.W, (n) => {
    const b = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 1, 6), beatMat);
    b.position.set(plan.xs(n), 0, 0.1);
    b.visible = false;
    return b;
  });
  addAll(group, ...beads.flat().map((b) => b.mesh), ...beats);
  const life = { tracks: 0, beats: false };

  const setTracks = (tracks: Track[], beatsOn: boolean) => {
    life.tracks = Math.min(tracks.length, MAX_TRACKS);
    life.beats = beatsOn && tracks.length >= 2;
    beads.forEach((row, t) => {
      const tr = tracks[t];
      if (tr) mats[t].color.set(toneColor(palette, tr.tone));
      row.forEach((b, n) => {
        const v = tr?.values[n] ?? null;
        b.mesh.visible = !!v;
        if (!tr || !v) return;
        b.mesh.geometry = GEOS[tr.shape];
        b.value = toNum(v);
        const spread = tracks.length >= 3 ? (t - (tracks.length - 1) / 2) * Math.min(0.12, plan.dx / 5) : 0;
        b.mesh.position.x = plan.xs(n) + spread;
      });
    });
    beats.forEach((b, n) => (b.visible = life.beats && beads[0][n].mesh.visible && beads[1][n].mesh.visible));
  };

  /** Follows the (animated) window; beads outside it rest on the rail and fade. */
  const place = (yOf: (v: number) => number, inside: (v: number) => boolean, elapsed: number) => {
    beads.forEach((row) =>
      row.forEach((b, n) => {
        if (!b.mesh.visible) return;
        b.mesh.position.y = yOf(b.value);
        b.mesh.scale.setScalar((inside(b.value) ? 1 : 0.6) * (1 + 0.06 * Math.sin(elapsed * 3 + n)));
      })
    );
    beats.forEach((b, n) => {
      if (!b.visible) return;
      const y0 = yOf(beads[0][n].value);
      const y1 = yOf(beads[1][n].value);
      b.position.y = (y0 + y1) / 2;
      b.scale.y = Math.max(0.001, Math.abs(y1 - y0));
    });
  };

  return { group, setTracks, place };
}

export type Beads = ReturnType<typeof makeBeads>;
