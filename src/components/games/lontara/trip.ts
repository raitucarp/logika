import * as THREE from "three";
import { compact, map } from "lodash-es";
import { floatText, makeRisoMaterial } from "../engine";
import type { IsoStage } from "../engine";
import { fCurve, gCurve } from "./cord";
import type { RoundInfo } from "./round";
import type { Scene } from "./scene";
import type { Dict, Labels } from "./types";
import { addAll } from "@/lib/three-add";

/**
 * The test made visible: a bead leaves every sign (or spelling), runs down
 * its f ribbon (or along its g thread), then back along the other line. A
 * sign that comes home hops; a bead that lands somewhere else (or finds no
 * entry) stops with a red mark. Left trips (g(f(x)) = x) run before right
 * trips (f(g(y)) = y) when a letter asks for both.
 */

type Curve = THREE.Curve<THREE.Vector3>;

interface Traveller {
  legs: Curve[];
  /** Where it should land (for the hop or the red mark). */
  land: () => void;
}

const LEG = 0.5;
const STAGGER = 0.14;

export function createTrips(stage: IsoStage, scene: Scene, labels: Labels, alive: () => boolean) {
  const { palette } = stage;
  const pos = (kind: "sign" | "card", id: string | undefined) => (id ? (kind === "sign" ? scene.signPos(id) : scene.cardPos(id)) : null);
  const markWrong = (p: THREE.Vector3 | null) => {
    if (!p) return;
    floatText(stage, scene.site.localToWorld(p.clone().setY(1.3)), labels.floatWrong, palette.soga);
  };

  const leftTravellers = (info: RoundInfo, g: Dict): Traveller[] =>
    map(info.table.signs, (x) => {
      const y = info.table.f[x];
      const z = g[y];
      const [px, py, pz] = [pos("sign", x), pos("card", y), pos("sign", z)];
      const legs = compact([px && py ? fCurve(px, py) : null, py && pz ? gCurve(py, pz) : null]);
      return { legs, land: () => (z === x ? scene.layer.signs.get(x)?.hop() : markWrong(pz ?? py)) };
    });

  const rightTravellers = (info: RoundInfo, g: Dict): Traveller[] =>
    map(info.table.spellings, (y) => {
      const x = g[y];
      const w = x ? info.table.f[x] : undefined;
      const [py, px, pw] = [pos("card", y), pos("sign", x), pos("card", w)];
      const legs = compact([py && px ? gCurve(py, px) : null, px && pw ? fCurve(px, pw) : null]);
      return { legs, land: () => (w === y ? scene.layer.signs.get(x ?? "")?.hop() : markWrong(pw ?? px ?? py)) };
    });

  /** Runs every traveller (staggered) and resolves when the last one lands. */
  const run = (travellers: Traveller[]) =>
    new Promise<void>((resolve) => {
      const geo = new THREE.SphereGeometry(0.1, 12, 10);
      const mat = makeRisoMaterial({ color: palette.gold, halftone: 0.15, roughness: 0.3 });
      const beads = map(travellers, () => new THREE.Mesh(geo, mat));
      beads.forEach((b) => (b.visible = false));
      addAll(scene.site, ...beads);
      const landed = new Set<number>();
      const clock = { t: 0 };
      const finish = () => {
        stop();
        beads.forEach((b) => b.removeFromParent());
        geo.dispose();
        mat.dispose();
        resolve();
      };
      const stop = stage.onFrame((dt) => {
        if (!alive()) return finish();
        clock.t += dt;
        travellers.forEach((tr, i) => {
          const local = clock.t - i * STAGGER;
          const total = tr.legs.length * LEG;
          const bead = beads[i];
          bead.visible = local > 0 && local < total && tr.legs.length > 0;
          if (local >= total && !landed.has(i)) {
            landed.add(i);
            tr.land();
          }
          if (!bead.visible) return;
          const leg = Math.min(tr.legs.length - 1, Math.floor(local / LEG));
          const u = Math.min(1, (local - leg * LEG) / LEG);
          bead.position.copy(tr.legs[leg].getPoint(u));
        });
        if (landed.size === travellers.length) finish();
      });
    });

  /** Plays the trips the letter asks for. */
  const play = async (info: RoundInfo, g: Dict) => {
    const kind = info.demand.kind;
    if (kind !== "kanan") await run(leftTravellers(info, g));
    if (kind !== "kiri" && alive()) await run(rightTravellers(info, g));
  };

  return { play };
}

export type Trips = ReturnType<typeof createTrips>;
