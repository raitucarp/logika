import * as THREE from "three";
import { compact, map } from "lodash-es";
import { floatText, makeRisoMaterial } from "../engine";
import type { IsometricStage } from "../engine";
import { forwardCurve, backwardCurve } from "./cord";
import type { RoundInformation } from "./round";
import type { Scene } from "./scene";
import type { Dictionary, Labels } from "./types";
import { addAll } from "@/lib/three-add";
import type { AliveFunction, PositionKind, Resolve, Traveller } from "./trip-types";

const LEG = 0.5;
const STAGGER = 0.14;

const setBeadVisible = (bead: THREE.Mesh<THREE.SphereGeometry, THREE.MeshStandardMaterial>) => (bead.visible = false);
const removeFromParentForFinish = (bead: THREE.Mesh<THREE.SphereGeometry, THREE.MeshStandardMaterial>) =>
  bead.removeFromParent();

export function createTrips(stage: IsometricStage, scene: Scene, labels: Labels, alive: AliveFunction) {
  const { signPosition, cardPosition, site, layer } = scene;
  const { palette, onFrame } = stage;
  const position = (kind: PositionKind, id: string | undefined) => {
    if (!id) return null;
    return kind === "sign" ? signPosition(id) : cardPosition(id);
  };
  const markWrong = (point: THREE.Vector3 | null) => {
    if (!point) return;
    floatText(stage, site.localToWorld(point.clone().setY(1.3)), labels.floatWrong, palette.soga);
  };

  const leftTravellers = ({ table }: RoundInformation, dictionary: Dictionary): Traveller[] => {
    const createLeftTraveller = (sign: string) => {
      const y = table.spellingOf[sign];
      const z = dictionary[y];
      const [pixels, spellingPosition, returnPosition] = [
        position("sign", sign),
        position("card", y),
        position("sign", z),
      ];
      const legs = compact([
        pixels && spellingPosition ? forwardCurve(pixels, spellingPosition) : null,
        spellingPosition && returnPosition ? backwardCurve(spellingPosition, returnPosition) : null,
      ]);
      return {
        legs,
        land: () => (z === sign ? layer.signs.get(sign)?.hop() : markWrong(returnPosition ?? spellingPosition)),
      };
    };
    return map(table.signs, createLeftTraveller);
  };

  const rightTravellers = ({ table }: RoundInformation, dictionary: Dictionary): Traveller[] => {
    const createRightTraveller = (spelling: string) => {
      const x = dictionary[spelling];
      const returnSpelling = x ? table.spellingOf[x] : undefined;
      const [spellingPosition, pixels, returnPosition] = [
        position("card", spelling),
        position("sign", x),
        position("card", returnSpelling),
      ];
      const legs = compact([
        spellingPosition && pixels ? backwardCurve(spellingPosition, pixels) : null,
        pixels && returnPosition ? forwardCurve(pixels, returnPosition) : null,
      ]);
      return {
        legs,
        land: () =>
          returnSpelling === spelling
            ? layer.signs.get(x ?? "")?.hop()
            : markWrong(returnPosition ?? pixels ?? spellingPosition),
      };
    };
    return map(table.spellings, createRightTraveller);
  };

  /** Runs every traveller (staggered) and resolves when the last one lands. */
  const run = (travellers: Traveller[]) => {
    const animateTrip = (resolve: Resolve) => {
      const geometry = new THREE.SphereGeometry(0.1, 12, 10);
      const material = makeRisoMaterial({ color: palette.gold, halftone: 0.15, roughness: 0.3 });
      const createBead = () => new THREE.Mesh(geometry, material);
      const beads = map(travellers, createBead);
      beads.forEach(setBeadVisible);
      addAll(site, ...beads);
      const landed = new Set<number>();
      const clock = { time: 0 };
      const finish = () => {
        stop();
        beads.forEach(removeFromParentForFinish);
        geometry.dispose();
        material.dispose();
        resolve();
      };
      const advanceTripFrame = (deltaSeconds: number) => {
        if (!alive()) return finish();
        clock.time += deltaSeconds;
        const moveTraveler = ({ legs, land }: Traveller, index: number) => {
          const local = clock.time - index * STAGGER;
          const total = legs.length * LEG;
          const bead = beads[index];
          bead.visible = local > 0 && local < total && legs.length > 0;
          if (local >= total && !landed.has(index)) {
            landed.add(index);
            land();
          }
          if (!bead.visible) return;
          const leg = Math.min(legs.length - 1, Math.floor(local / LEG));
          const legProgress = Math.min(1, (local - leg * LEG) / LEG);
          bead.position.copy(legs[leg].getPoint(legProgress));
        };
        travellers.forEach(moveTraveler);
        if (landed.size === travellers.length) finish();
      };
      const stop = onFrame(advanceTripFrame);
    };
    return new Promise<void>(animateTrip);
  };

  /** Plays the trips the letter asks for. */
  const play = async (information: RoundInformation, dictionary: Dictionary) => {
    const { kind } = information.demand;
    if (kind !== "kanan") await run(leftTravellers(information, dictionary));
    if (kind !== "kiri" && alive()) await run(rightTravellers(information, dictionary));
  };

  return { play };
}

export type Trips = ReturnType<typeof createTrips>;
