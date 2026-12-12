import * as THREE from "three";
import { map, take } from "lodash-es";
import { burst } from "../engine";
import { P, match } from "ts-pattern";
import { twigPath } from "./board";
import { graftVerdict } from "./rules";
import type { Ctx, Phase, Target } from "./state";
import { fill, listOf, nameOf, wrap } from "./text";
import { seedSpot } from "./layout";
import { ancestorsOf, between, rootOf, sortedNames, type Tree } from "./tree";

/**
 * Grow phase: the tarombo is grafted seed by seed. A seed planted in the
 * soil becomes the root (only one may: the least element); every other seed
 * must be grafted onto exactly its parent, the knot right below it with no
 * one in between. Wrong growth withers and costs a blessing.
 */
/** Card lines the papan has room for. */
const ROSTER = 6;

export function growPhase(ctx: Ctx, tree: Tree, pos: Record<string, THREE.Vector3>): Phase {
  const { labels, scene, state, spec } = ctx;
  const board = scene.board;
  const cards = spec.grow?.cards ?? "parent";
  const st = { grown: [] as string[], held: null as string | null };
  /** Tray order: by name, so the tray never gives the generations away. */
  const seeds = sortedNames(tree, tree.ids);
  const name = (id: string | null | undefined) => nameOf(tree, id);
  const root = rootOf(tree);

  const card = (id: string): string[] =>
    match({ cards, isRoot: tree.parent[id] === null })
      .with({ isRoot: true }, () => wrap(cards === "parent" ? labels.cardRoot : labels.cardNoAncestors))
      .with({ cards: "parent" }, () => wrap(fill(labels.cardParent, { y: name(tree.parent[id]) })))
      .otherwise(() => wrap(fill(labels.cardAncestors, { list: listOf(tree, sortedNames(tree, ancestorsOf(tree, id)), labels.listJoin) })));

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

  const grow = (seed: string, target: string | null) => {
    const at = pos[seed];
    st.grown = [...st.grown, seed];
    board.addKnot(seed, name(seed), at);
    board.addTwig(`${target ?? "~"}>${seed}`, twigPath(target ? pos[target] : null, at));
    burst(ctx.stage, scene.site.localToWorld(at.clone()), ctx.stage.palette.sage, 10);
    if (st.grown.length < seeds.length) return ctx.toast(fill(target ? labels.graftOk : labels.rootOk, { x: name(seed), y: name(target) }), "good");
    ctx.toast(labels.growDone, "good");
    board.showSoil(null);
    ctx.finish();
  };

  const graft = (seed: string, target: string | null) => {
    const verdict = graftVerdict(tree, st.grown.includes(root), seed, target);
    st.held = null;
    if (verdict === "ok" || verdict === "root") grow(seed, target);
    else {
      const from = target ? pos[target] : new THREE.Vector3(pos[root].x + 0.6, 0, 0.1);
      void board.wither([from.clone().setY(from.y + 0.1), from.clone().add(new THREE.Vector3(0.7, 1.0, 0)), { radius: 0.06 }]);
      ctx.penalize(why(verdict, seed, target));
    }
    ctx.changed();
  };

  const hold = (seed: string) => {
    if (st.grown.includes(seed)) return; // planted seeds are on the tree, never in hand again
    st.held = st.held === seed ? null : seed;
    if (st.held) ctx.toast(fill(labels.hold, { x: name(seed) }), "info");
    ctx.changed();
  };

  const tap = (t: Target | null) => {
    if (state.busy || state.done) return;
    match(t ?? {})
      .with({ seed: P.string }, ({ seed }) => hold(seed))
      .with({ knot: P.string }, ({ knot }) => (st.held ? graft(st.held, knot) : ctx.toast(lineNote(knot), "info")))
      .with({ soil: true }, () => (st.held ? graft(st.held, null) : ctx.toast(labels.noteSoil, "info")))
      .otherwise(() => {
        st.held = null;
        ctx.changed();
      });
  };

  const left = () => seeds.filter((s) => !st.grown.includes(s));

  /** One short card line per seed (ticked once planted); a long tray lists only what is left. */
  const cardLine = (id: string) =>
    match({ cards, isRoot: tree.parent[id] === null })
      .with({ isRoot: true }, () => fill(labels.rosterRoot, { x: name(id) }))
      .with({ cards: "parent" }, () => fill(labels.rosterParent, { x: name(id), y: name(tree.parent[id]) }))
      .otherwise(() => fill(labels.rosterAncestors, { x: name(id), n: ancestorsOf(tree, id).length }));
  const roster = () => {
    if (seeds.length <= ROSTER) return map(seeds, (id) => (st.grown.includes(id) ? fill(labels.rosterDone, { line: cardLine(id) }) : cardLine(id)));
    const rest = left();
    return rest.length <= ROSTER ? map(rest, cardLine) : [...map(take(rest, ROSTER - 1), cardLine), fill(labels.rosterMore, { n: rest.length - ROSTER + 1 })];
  };

  return {
    enter: () => {
      board.showSoil(labels.soilSign, pos[root].x);
      ctx.toast(cards === "parent" ? labels.growIntro : labels.growIntroAncestors, "info");
    },
    tap,
    note: (t) =>
      match(t)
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
      lines: st.held ? [name(st.held), ...card(st.held)] : roster(),
      buttons: [],
    }),
    sync: () => scene.seeds?.sync(st.held, st.grown),
    ring: (t) =>
      match(t)
        .with({ seed: P.string }, ({ seed }) => ({ at: seedSpot(seeds.indexOf(seed), seeds.length).setY(0.3), size: 1 }))
        .with({ knot: P.string }, ({ knot }) => (pos[knot] ? { at: pos[knot], size: 1 } : null))
        .with({ soil: true }, () => ({ at: new THREE.Vector3(pos[root].x, 0.3, 0), size: 1.6 }))
        .otherwise(() => null),
  };
}
