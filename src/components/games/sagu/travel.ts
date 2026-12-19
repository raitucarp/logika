import * as THREE from "three";
import { map, reduce, tail } from "lodash-es";
import { floatText } from "../engine";
import type { Flow } from "./flow";
import { makeItem } from "./items";
import { SIZE } from "./layout";
import { endPath, legPoints, legSeconds, startPoint, stationPath } from "./paths";
import { applyStation, inDomain } from "./rules";
import { dropObject, label, retext } from "./sprites";
import { itemText } from "./text";

/**
 * Batches on the walkways. A batch walks from the start to each station of
 * its line in turn; a station works one batch at a time (the others wait in
 * front of it). A batch outside a station's daerah asal jams there and
 * sinks; one that gets through walks on to the house or to the pot of its
 * value. Each walk and each work step takes a calm, fixed-ish time.
 */

export const WORK_SECONDS = 1.1;

export interface Carried {
  readonly from: string;
  readonly value: string | null;
  readonly jam: string | null;
  /** The value that reached the jammed station. */
  readonly at: string;
}

interface BoxState {
  value: string;
  jam: string | null;
}

export function createTravel(flow: Flow) {
  const { scene, tween, labels, stations, stage, world } = flow;
  const { plan } = scene;
  const queues: Record<string, Promise<void>> = {};

  /** Runs `work` when the station is free, holding it meanwhile. */
  const turn = async (id: string, work: () => Promise<void>) => {
    const previous = queues[id] ?? Promise.resolve();
    const gate: { open: () => void } = { open: () => undefined };
    const done = new Promise<void>((resolve) => (gate.open = resolve));
    queues[id] = previous.then(() => done);
    await previous;
    await work();
    gate.open();
  };

  const makeToken = (value: string) => {
    const group = new THREE.Group();
    const opts = { color: stage.palette.ink, background: stage.palette.paper, border: stage.palette.gold, size: SIZE.item * plan.k };
    const tag = label(itemText(labels, value), opts);
    tag.position.y = 0.75;
    group.add(makeItem(scene.lookOf(value)), tag);
    const restyle = (v: string) => {
      dropObject(group.children[0]);
      group.add(makeItem(scene.lookOf(v)));
      retext(tag, itemText(labels, v), opts);
    };
    return { group, restyle };
  };

  const walk = async ({ position }: THREE.Object3D, pts: THREE.Vector3[]) => {
    const seconds = legSeconds(pts);
    const total = reduce(tail(pts), (s, point, index) => s + point.distanceTo(pts[index]), 0) || 1;
    await reduce(tail(pts), (previous: Promise<void>, point, index) => previous.then(() => tween.to(position, { x: point.x, y: point.y, z: point.z }, (seconds * point.distanceTo(pts[index])) / total)), Promise.resolve());
  };

  /** Carries one batch along a line; `potOf` names the pot its final value lands in (null: the house). */
  const carry = async (x: string, route: string[], delay: number, potOf: (v: string) => string | null): Promise<Carried> => {
    const token = makeToken(x);
    token.group.position.copy(startPoint(plan)).setY(0.02);
    scene.tokens.add(token.group);
    await tween.wait(delay);
    const start = [new THREE.Vector3(startPoint(plan).x, 0.02, 0), startPoint(plan)];
    const result = await reduce(
      route,
      async (accP: Promise<{ readonly value: string; readonly jam: string | null; readonly path: THREE.Vector3[] }>, id) => {
        const acc = await accP;
        if (acc.jam) return acc;
        const path = stationPath(plan, id);
        await walk(token.group, legPoints(acc.path, path));
        const station = stations[id];
        const box: BoxState = { value: acc.value, jam: null };
        await turn(id, async () => {
          scene.stations[id]?.bump();
          if (!station || !inDomain(station, acc.value)) {
            box.jam = id;
            return;
          }
          scene.stations[id]?.setBusy(true);
          await tween.wait(WORK_SECONDS);
          scene.stations[id]?.setBusy(false);
          box.value = applyStation(station, acc.value) ?? acc.value;
          token.restyle(box.value);
        });
        return { value: box.value, jam: box.jam, path };
      },
      Promise.resolve({ value: x, jam: null, path: start })
    );
    if (result.jam) {
      floatText(stage, world(token.group.position.clone().setY(1.3)), labels.floatJam, stage.palette.soga);
      await tween.to(token.group.position, { y: -0.9 }, 0.8);
      dropObject(token.group);
      return { from: x, value: null, jam: result.jam, at: result.value };
    }
    await walk(token.group, legPoints(result.path, endPath(plan, potOf(result.value))));
    await tween.wait(0.25);
    dropObject(token.group);
    return { from: x, value: result.value, jam: null, at: result.value };
  };

  /** Carries every batch of an order, a little apart. */
  const carryAll = (xs: string[], route: string[], potOf: (v: string) => string | null) =>
    Promise.all(map(xs, (x, index) => carry(x, route, index * 0.7, potOf)));

  return { carry, carryAll };
}

export type Travel = ReturnType<typeof createTravel>;
