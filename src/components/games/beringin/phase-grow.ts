import * as THREE from "three";
import { burst } from "../engine";
import { P, match } from "ts-pattern";
import { twigPath } from "./board";
import { growText } from "./grow-text";
import { graftVerdict } from "./rules";
import { kept, type Ctx, type Phase, type Target } from "./state";
import { fill, listOf, nameOf } from "./text";
import { ancestorsOf, between, rootOf, sortedNames, type Tree } from "./tree";

/**
 * Grow phase: the tarombo is grafted seed by seed. A seed planted in the
 * soil becomes the root (only one may: the least element); every other seed
 * must be grafted onto exactly its parent, the knot right below it with no
 * one in between. Wrong growth withers and costs a blessing.
 */
export function growPhase(context: Ctx, tree: Tree, position: Record<string, THREE.Vector3>): Phase {
  const { ids, parent } = tree;
  const { labels, scene, state, spec, stage, toast, finish, penalize, changed } = context;
  const { board } = scene;
  const cards = spec.grow?.cards ?? "parent";
  const st = kept<{ grown: string[]; held: string | null }>(state, "grow", () => ({ grown: [], held: null }));
  /** Tray order: by name, so the tray never gives the generations away. */
  const seeds = sortedNames(tree, ids);
  const name = (id: string | null | undefined) => nameOf(tree, id);
  const root = rootOf(tree);
  const { card, roster } = growText(labels, tree, cards);

  const lineNote = (id: string) =>
    fill(id === root ? labels.noteRootLine : labels.noteLine, { x: name(id), line: listOf(tree, [...ancestorsOf(tree, id)].reverse(), " < ") });

  const why = (verdict: string, seed: string, target: string | null) =>
    fill(
      match(verdict)
        .with("secondRoot", () => labels.whySecondRoot)
        .with("notRoot", () => (cards === "parent" ? labels.whyNotRootParent : labels.whyNotRoot))
        .with("skip", () => labels.whySkip)
        .otherwise(() => labels.whyStranger),
      { x: name(seed), y: name(target), z: name(target ? between(tree, target, seed) : null), r: name(root) }
    );

  /** A grown seed on the banyan, with its twig down to its parent (or the soil). */
  const draw = (seed: string) => {
    const target = parent[seed];
    board.addKnot(seed, name(seed), position[seed]);
    board.addTwig(`${target ?? "~"}>${seed}`, twigPath(target ? position[target] : null, position[seed]));
  };

  const grow = (seed: string, target: string | null) => {
    const at = position[seed];
    st.grown = [...st.grown, seed];
    draw(seed);
    burst(stage, scene.site.localToWorld(at.clone()), stage.palette.sage, 10);
    if (st.grown.length < seeds.length) return toast(fill(target ? labels.graftOk : labels.rootOk, { x: name(seed), y: name(target) }), "good");
    toast(labels.growDone, "good");
    board.showSoil(null);
    finish();
  };

  const graft = (seed: string, target: string | null) => {
    const verdict = graftVerdict(tree, st.grown.includes(root), seed, target);
    st.held = null;
    if (verdict === "ok" || verdict === "root") grow(seed, target);
    else {
      const from = target ? position[target] : new THREE.Vector3(position[root].x + 0.6, 0, 0.1);
      void board.wither([from.clone().setY(from.y + 0.1), from.clone().add(new THREE.Vector3(0.7, 1.0, 0)), { radius: 0.06 }]);
      penalize(why(verdict, seed, target));
    }
    changed();
  };

  const hold = (seed: string) => {
    if (st.grown.includes(seed)) return; // planted seeds are on the tree, never in hand again
    st.held = st.held === seed ? null : seed;
    if (st.held) toast(fill(labels.hold, { x: name(seed) }), "info");
    changed();
  };

  const tap = (target: Target | null) => {
    if (state.isBusy || state.isDone) return;
    match(target ?? {})
      .with({ seed: P.string }, ({ seed }) => hold(seed))
      .with({ knot: P.string }, ({ knot }) => (st.held ? graft(st.held, knot) : toast(lineNote(knot), "info")))
      .with({ soil: true }, () => (st.held ? graft(st.held, null) : toast(labels.noteSoil, "info")))
      .otherwise(() => {
        st.held = null;
        changed();
      });
  };

  const left = () => seeds.filter((seed) => !st.grown.includes(seed));

  return {
    enter: () => {
      board.showSoil(labels.soilSign, position[root].x);
      toast(cards === "parent" ? labels.growIntro : labels.growIntroAncestors, "info");
    },
    resume: () => {
      st.grown.forEach(draw);
      board.showSoil(labels.soilSign, position[root].x);
    },
    tap,
    note: (target) =>
      match(target)
        .with({ seed: P.string }, ({ seed }) => `${name(seed)}: ${card(seed).join(" ")}`)
        .with({ soil: true }, () => labels.noteSoil)
        .otherwise(() => null),
    key: (k) =>
      match(k)
        .when((x) => /^[1-9]$/.test(x), (x) => {
          const s = left()[Number(x) - 1];
          if (s) hold(s);
          return true;
        })
        .with("Escape", () => (tap(null), true))
        .otherwise(() => false),
    hud: () => [
      { label: labels.hudSeeds, value: `${st.grown.length}/${seeds.length}` },
      { label: labels.hudHold, value: st.held ? name(st.held) : labels.none, tone: st.held ? "good" : "default" },
    ],
    panel: () => ({
      title: labels.panelGrow,
      lines: st.held ? [name(st.held), ...card(st.held)] : roster(seeds, st.grown, scene.plan.roster),
      buttons: [],
    }),
    sync: () => scene.seeds?.sync(st.held, st.grown),
    ring: (target) =>
      match(target)
        .with({ seed: P.string }, ({ seed }) => ({ at: scene.plan.tray.at(seeds.indexOf(seed)).setY(0.3), size: 1 }))
        .with({ knot: P.string }, ({ knot }) => (position[knot] ? { at: position[knot], size: 1 } : null))
        .with({ soil: true }, () => ({ at: new THREE.Vector3(position[root].x, 0.3, 0), size: 1.6 }))
        .otherwise(() => null),
  };
}
