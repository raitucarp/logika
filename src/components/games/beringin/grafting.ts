import * as THREE from "three";
import { burst } from "../engine";
import { match } from "ts-pattern";
import { twigPath } from "./board-paths";
import { graftVerdict } from "./rules";
import type { Context } from "./state";
import { fill, listOf } from "./text";
import { ancestorsOf, between, type Tree } from "./tree";
import { constant } from "lodash-es";

/** The seeds grown so far and the seed in hand. */
export interface GrowthProgress {
  grown: string[];
  held: string | null;
}

export interface GraftingContext {
  root: string;
  labels: Context["labels"];
  name: (id: string | null | undefined) => string;
  tree: Tree;
  cards: "parent" | "ancestors";
  parent: Tree["parent"];
  board: Context["scene"]["board"];
  position: Record<string, THREE.Vector3>;
  otherState: GrowthProgress;
  stage: Context["stage"];
  scene: Context["scene"];
  seeds: string[];
  toast: Context["toast"];
  finish: Context["finish"];
  penalize: Context["penalize"];
  changed: Context["changed"];
}

export const createGrafting = ({
  root,
  labels,
  name,
  tree,
  cards,
  parent,
  board,
  position,
  otherState,
  stage,
  scene,
  seeds,
  toast,
  finish,
  penalize,
  changed,
}: GraftingContext) => {
  const lineNote = (id: string) =>
    fill(id === root ? labels.noteRootLine : labels.noteLine, {
      x: name(id),
      line: listOf(tree, [...ancestorsOf(tree, id)].reverse(), " < "),
    });

  const why = (verdict: string, seed: string, target: string | null) => {
    const whenNotRoot = () => (cards === "parent" ? labels.whyNotRootParent : labels.whyNotRoot);
    return fill(
      match(verdict)
        .with("secondRoot", constant(labels.whySecondRoot))
        .with("notRoot", whenNotRoot)
        .with("skip", constant(labels.whySkip))
        .otherwise(constant(labels.whyStranger)),
      { x: name(seed), y: name(target), z: name(target ? between(tree, target, seed) : null), r: name(root) }
    );
  };

  /** A grown seed on the banyan, with its twig down to its parent (or the soil). */
  const draw = (seed: string) => {
    const target = parent[seed];
    board.addKnot(seed, name(seed), position[seed]);
    board.addTwig(`${target ?? "~"}>${seed}`, twigPath(target ? position[target] : null, position[seed]));
  };

  const grow = (seed: string, target: string | null) => {
    const at = position[seed];
    otherState.grown = [...otherState.grown, seed];
    draw(seed);
    burst(stage, scene.site.localToWorld(at.clone()), stage.palette.sage, 10);
    if (otherState.grown.length < seeds.length)
      return toast(fill(target ? labels.graftOk : labels.rootOk, { x: name(seed), y: name(target) }), "good");
    toast(labels.growDone, "good");
    board.showSoil(null);
    finish();
  };

  const graft = (seed: string, target: string | null) => {
    const verdict = graftVerdict(tree, otherState.grown.includes(root), seed, target);
    otherState.held = null;
    if (verdict === "ok" || verdict === "root") grow(seed, target);
    else {
      const from = target ? position[target] : new THREE.Vector3(position[root].x + 0.6, 0, 0.1);
      void board.wither([
        from.clone().setY(from.y + 0.1),
        from.clone().add(new THREE.Vector3(0.7, 1.0, 0)),
        { radius: 0.06 },
      ]);
      penalize(why(verdict, seed, target));
    }
    changed();
  };

  const hold = (seed: string) => {
    if (otherState.grown.includes(seed)) return; // planted seeds are on the tree, never in hand again
    otherState.held = otherState.held === seed ? null : seed;
    if (otherState.held) toast(fill(labels.hold, { x: name(seed) }), "info");
    changed();
  };

  return { lineNote, draw, graft, hold };
};
