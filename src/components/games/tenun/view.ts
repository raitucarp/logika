import * as THREE from "three";
import { constant, find, includes, map } from "lodash-es";
import { P, match } from "ts-pattern";
import type { GamePalette } from "../engine";
import type { OrderInformation } from "./order";
import type { ThreadItem } from "./pegboard-types";
import { isLoop } from "./rules";
import type { Scene } from "./scene";
import type { SessionState, Target } from "./state";
import { benchText } from "./text";
import { markedSetText, fill } from "./peg-text";
import type { Work } from "./work-types";
import type { Labels, SpoolSpecification } from "./types";
import type { Piece } from "./stations";

interface WhenWithToolInput {
  tool: number;
}

interface WhenWithSpoolInput {
  spool: string;
}

/**
 * Keeps the workshop in step with the session state: the threads on the
 * bench (spool inks while only ∪ and ∖ were used, gold for crafted threads,
 * white for Id loops, the latest power glowing), the pegs of A and the lit
 * pegs of a sorotan, the bench and A signs, and the hover marker.
 */

/** Ink of every bench thread. */
function threadItems(information: OrderInformation, work: Work, palette: GamePalette): ThreadItem[] {
  const { gold, paper } = palette;
  const { set, relation, isPure, chains, exponent, current } = work;
  const { specification, isClosure } = information;
  if (set) return [];
  const spoolInk = (pairKey: string) => {
    const isSpoolWithPair = ({ id }: SpoolSpecification) => includes(information.spools[id]?.relation ?? [], pairKey);
    const spool = find(information.board.spools, isSpoolWithPair);
    return spool ? palette[spool.ink] : gold;
  };
  const base = information.spools[specification.start ?? ""];
  const createThreadItem = (key: string): ThreadItem => {
    const whenClosure = () => {
      const isInBaseRelation = () => base && includes(base.relation, key);
      const whenInBaseRelation = () => palette[base.ink];
      const isUnchainedLoop = () => isLoop(key) && !(key in chains);
      return match(key)
        .when(isInBaseRelation, whenInBaseRelation)
        .when(isUnchainedLoop, constant(paper))
        .otherwise(constant(gold));
    };
    const whenPure = () => spoolInk(key);
    const color = match({ isClosure, isPure })
      .with({ isClosure: true }, whenClosure)
      .with({ isPure: true }, whenPure)
      .otherwise(constant(gold));
    return { key, look: { color, isBold: isClosure && exponent > 1 && includes(current, key), pick: { thread: key } } };
  };
  return map(relation, createThreadItem);
}

type InformationFunction = () => OrderInformation;

export function createView(labels: Labels, scene: Scene, palette: GamePalette, information: InformationFunction) {
  const { antar, urai, setSigns } = scene;
  const where = (target: Target): THREE.Vector3 | null => {
    const { peg } = target;
    const spot = peg ? scene.bench()?.spotOf(peg) : undefined;
    const whenWithPeg = () => (spot ? new THREE.Vector3(spot.x, 0.02, spot.z) : null);
    const whenWithTool = ({ tool }: WhenWithToolInput) => scene.layer.stations[tool]?.group.position.clone() ?? null;
    const whenWithSpool = ({ spool }: WhenWithSpoolInput) =>
      scene.layer.spools.get(spool)?.group.position.clone() ?? null;
    const whenAntar = () => antar.group.position.clone();
    const whenUrai = () => urai.group.position.clone();
    return match(target)
      .with({ peg: P.string }, whenWithPeg)
      .with({ tool: P.number }, whenWithTool)
      .with({ spool: P.string }, whenWithSpool)
      .with({ action: "antar" }, whenAntar)
      .with({ action: "urai" }, whenUrai)
      .otherwise(constant(null));
  };

  const synchronizeHover = (state: SessionState) => {
    const { hover } = state;
    const point = hover && !state.isDone ? where(hover) : null;
    scene.hover.visible = !!point;
    if (point) scene.hover.position.set(point.x, point.y + 0.03, point.z);
    scene.hover.scale.setScalar(hover?.peg ? 0.9 : 1.5);
    const setHotStation = ({ setHot }: Piece, index: number) => setHot(hover?.tool === index);
    scene.layer.stations.forEach(setHotStation);
    const setHotSpool = ({ setHot }: Piece, id: string) => setHot(hover?.spool === id);
    scene.layer.spools.forEach(setHotSpool);
    antar.setHot(hover?.action === "antar");
    urai.setHot(hover?.action === "urai");
  };

  const synchronize = (state: SessionState) => {
    const order = information();
    const bench = scene.bench();
    bench?.setThreads(threadItems(order, state.work, palette));
    bench?.setMarks(order.isUsingMarkedSet ? state.marked : []);
    bench?.setGlow(state.work.set);
    setSigns(
      benchText(order, labels, state.work),
      order.isUsingMarkedSet ? fill(labels.markedSign, { a: markedSetText(order, state.marked) }) : null
    );
    synchronizeHover(state);
  };

  return { synchronize };
}

export type View = ReturnType<typeof createView>;
