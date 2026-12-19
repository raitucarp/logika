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
  readonly legs: Curve[];
  /** Where it should land (for the hop or the red mark). */
  readonly land: () => void;
}

const LEG = 0.5;
const STAGGER = 0.14;

export function createTrips(stage: IsoStage, scene: Scene, labels: Labels, alive: () => boolean) {
  const { signPos, cardPos, site, layer } = scene;
  const { palette, onFrame } = stage;
  const position = (kind: "sign" | "card", id: string | undefined) => {
    if (!id) return null;
    return kind === "sign" ? signPos(id) : cardPos(id);
  };
  const markWrong = (point: THREE.Vector3 | null) => {
    if (!point) return;
    floatText(stage, site.localToWorld(point.clone().setY(1.3)), labels.floatWrong, palette.soga);
  };

  const leftTravellers = ({ table }: RoundInfo, dict: Dict): Traveller[] =>
    map(table.signs, (sign) => {
      const y = table.f[sign];
      const z = dict[y];
      const [px, py, pz] = [position("sign", sign), position("card", y), position("sign", z)];
      const legs = compact([px && py ? fCurve(px, py) : null, py && pz ? gCurve(py, pz) : null]);
      return { legs, land: () => (z === sign ? layer.signs.get(sign)?.hop() : markWrong(pz ?? py)) };
    });

  const rightTravellers = ({ table }: RoundInfo, dict: Dict): Traveller[] =>
    map(table.spellings, (spelling) => {
      const x = dict[spelling];
      const w = x ? table.f[x] : undefined;
      const [py, px, pw] = [position("card", spelling), position("sign", x), position("card", w)];
      const legs = compact([py && px ? gCurve(py, px) : null, px && pw ? fCurve(px, pw) : null]);
      return { legs, land: () => (w === spelling ? layer.signs.get(x ?? "")?.hop() : markWrong(pw ?? px ?? py)) };
    });

  /** Runs every traveller (staggered) and resolves when the last one lands. */
  const run = (travellers: Traveller[]) =>
    new Promise<void>((resolve) => {
      const geometry = new THREE.SphereGeometry(0.1, 12, 10);
      const material = makeRisoMaterial({ color: palette.gold, halftone: 0.15, roughness: 0.3 });
      const beads = map(travellers, () => new THREE.Mesh(geometry, material));
      beads.forEach((bead) => (bead.visible = false));
      addAll(site, ...beads);
      const landed = new Set<number>();
      const clock = { t: 0 };
      const finish = () => {
        stop();
        beads.forEach((bead) => bead.removeFromParent());
        geometry.dispose();
        material.dispose();
        resolve();
      };
      const stop = onFrame((deltaSeconds) => {
        if (!alive()) return finish();
        clock.t += deltaSeconds;
        travellers.forEach(({ legs, land }, index) => {
          const local = clock.t - index * STAGGER;
          const total = legs.length * LEG;
          const bead = beads[index];
          bead.visible = local > 0 && local < total && legs.length > 0;
          if (local >= total && !landed.has(index)) {
            landed.add(index);
            land();
          }
          if (!bead.visible) return;
          const leg = Math.min(legs.length - 1, Math.floor(local / LEG));
          const u = Math.min(1, (local - leg * LEG) / LEG);
          bead.position.copy(legs[leg].getPoint(u));
        });
        if (landed.size === travellers.length) finish();
      });
    });

  /** Plays the trips the letter asks for. */
  const play = async (info: RoundInfo, dict: Dict) => {
    const { kind } = info.demand;
    if (kind !== "kanan") await run(leftTravellers(info, dict));
    if (kind !== "kiri" && alive()) await run(rightTravellers(info, dict));
  };

  return { play };
}

export type Trips = ReturnType<typeof createTrips>;
