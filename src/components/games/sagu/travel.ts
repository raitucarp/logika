import * as THREE from "three";
import { map, reduce, tail } from "lodash-es";
import { floatText } from "../engine";
import type { Flow } from "./flow";
import { makeItem } from "./items";
import { SIZE } from "./layout";
import { endPath, legPoints, legSeconds, startPoint, stationPath } from "./paths";
import { applyStation, inDomain } from "./stations";
import { dropObject, label, retext } from "./sprites";
import { itemText } from "./text";

type Resolve = (value: void | PromiseLike<void>) => void;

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

type WorkFunction = () => Promise<void>;

type PotOfFunction = (output: string) => string | null;

interface PendingAccumulator {
  readonly value: string;
  readonly jam: string | null;
  readonly path: THREE.Vector3[];
}

export function createTravel(flow: Flow) {
  const { scene, tween, labels, stations, stage, world } = flow;
  const { plan } = scene;
  const queues: Record<string, Promise<void>> = {};

  /** Runs `work` when the station is free, holding it meanwhile. */
  const turn = async (id: string, work: WorkFunction) => {
    const previous = queues[id] ?? Promise.resolve();
    const gate: { open: () => void } = { open: () => undefined };
    const holdGate = (resolve: Resolve) => (gate.open = resolve);
    const done = new Promise<void>(holdGate);
    const waitUntilDone = () => done;
    queues[id] = previous.then(waitUntilDone);
    await previous;
    await work();
    gate.open();
  };

  const makeToken = (value: string) => {
    const group = new THREE.Group();
    const options = {
      color: stage.palette.ink,
      background: stage.palette.paper,
      border: stage.palette.gold,
      size: SIZE.item * plan.textScale,
    };
    const tag = label(itemText(labels, value), options);
    tag.position.y = 0.75;
    group.add(makeItem(scene.lookOf(value)), tag);
    const restyle = (itemId: string) => {
      dropObject(group.children[0]);
      group.add(makeItem(scene.lookOf(itemId)));
      retext(tag, itemText(labels, itemId), options);
    };
    return { group, restyle };
  };

  const walk = async ({ position }: THREE.Object3D, points: THREE.Vector3[]) => {
    const seconds = legSeconds(points);
    const accumulateDistance = (total: number, point: THREE.Vector3, index: number) =>
      total + point.distanceTo(points[index]);
    const total = reduce(tail(points), accumulateDistance, 0) || 1;
    const accumulateSteps = (previous: Promise<void>, point: THREE.Vector3, index: number) => {
      const walkToPoint = () =>
        tween.to(position, { x: point.x, y: point.y, z: point.z }, (seconds * point.distanceTo(points[index])) / total);
      return previous.then(walkToPoint);
    };
    await reduce(tail(points), accumulateSteps, Promise.resolve());
  };

  /** Carries one batch along a line; `potOf` names the pot its final value lands in (null: the house). */
  const carry = async (x: string, route: string[], delay: number, potOf: PotOfFunction): Promise<Carried> => {
    const token = makeToken(x);
    token.group.position.copy(startPoint(plan)).setY(0.02);
    scene.tokens.add(token.group);
    await tween.wait(delay);
    const start = [new THREE.Vector3(startPoint(plan).x, 0.02, 0), startPoint(plan)];
    const accumulateJourney = async (pendingAccumulator: Promise<PendingAccumulator>, id: string) => {
      const accumulator = await pendingAccumulator;
      if (accumulator.jam) return accumulator;
      const path = stationPath(plan, id);
      await walk(token.group, legPoints(accumulator.path, path));
      const station = stations[id];
      const box: BoxState = { value: accumulator.value, jam: null };
      const workAtStation = async () => {
        scene.stations[id]?.bump();
        if (!station || !inDomain(station, accumulator.value)) {
          box.jam = id;
          return;
        }
        scene.stations[id]?.setBusy(true);
        await tween.wait(WORK_SECONDS);
        scene.stations[id]?.setBusy(false);
        box.value = applyStation(station, accumulator.value) ?? accumulator.value;
        token.restyle(box.value);
      };
      await turn(id, workAtStation);
      return { value: box.value, jam: box.jam, path };
    };
    const result = await reduce(route, accumulateJourney, Promise.resolve({ value: x, jam: null, path: start }));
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
  const carryAll = (xValues: string[], route: string[], potOf: PotOfFunction) => {
    const carryBatch = (x: string, index: number) => carry(x, route, index * 0.7, potOf);
    return Promise.all(map(xValues, carryBatch));
  };

  return { carry, carryAll };
}

export type Travel = ReturnType<typeof createTravel>;
