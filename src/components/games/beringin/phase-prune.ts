import * as THREE from "three";
import { filter, find, findIndex, map, reject } from "lodash-es";
import { P, match } from "ts-pattern";
import { burst } from "../engine";
import { aerialPath, twigPath } from "./board";
import { cutVerdict, excess, isTree, linksOf, parentsOf, type CutKind, type Link } from "./rules-prune";
import { kept, type Ctx, type Phase, type Target } from "./state";
import { fill, nameOf, wrap } from "./text";
import { rootOf, type Tree } from "./tree";
import type { KnotSpec } from "./types";

/**
 * Prune phase: the old hariara has grown wild. Aerial roots reach the soil
 * (a second root), twigs fuse into knots that already have a parent, and
 * some loop back down. Cut twigs until one root feeds every knot through
 * exactly one parent each; a cut that leaves a knot without a way down to
 * the root is refused and costs a blessing.
 */
export function prunePhase(ctx: Ctx, knots: KnotSpec[], tree: Tree, pos: Record<string, THREE.Vector3>): Phase {
  const { labels, scene, state } = ctx;
  const board = scene.board;
  const ids = map(knots, "id");
  const root = rootOf(tree);
  const wild = linksOf(knots);
  const st = kept(state, "prune", () => ({ links: wild, cuts: 0 }));
  const name = (id: string | null) => (id === null ? labels.soil : nameOf(tree, id));

  /** Twig shapes follow the twig's place among all the wild links, so a rebuilt banyan looks the same. */
  const pathOf = (l: Link, i = findIndex(wild, { key: l.key })) =>
    match({ soil: l.from === null, main: l.from === tree.parent[l.to] })
      .with({ soil: true }, () => (l.to === root ? twigPath(null, pos[l.to]) : aerialPath(pos[l.to])))
      .with({ main: true }, () => twigPath(pos[l.from ?? root], pos[l.to]))
      .otherwise(() => twigPath(pos[l.from ?? root], pos[l.to], i % 2 ? 0.55 : -0.55));

  const goodText = (kind: CutKind) =>
    match(kind)
      .with("ground", () => labels.cutGround)
      .with("loop", () => labels.cutLoop)
      .otherwise(() => labels.cutFused);

  const badText = (kind: CutKind) =>
    match(kind)
      .with("trunk", () => labels.whyTrunk)
      .with("second", () => labels.whySecond)
      .with("cycle", () => labels.whyCycle)
      .otherwise(() => labels.whyOrphan);

  const cut = (key: string) => {
    const v = cutVerdict(st.links, ids, key);
    const vars = { x: name(v.knot), y: name(v.via), r: name(root) };
    if (!v.ok) return ctx.penalize(fill(badText(v.kind), vars));
    const link = find(st.links, { key });
    st.links = reject(st.links, { key });
    st.cuts += 1;
    void board.removeTwig(key, "cut");
    if (link) burst(ctx.stage, scene.site.localToWorld(pos[link.to].clone()), ctx.stage.palette.gold, 8);
    ctx.toast(fill(goodText(v.kind), vars), "good");
    if (isTree(st.links, ids)) {
      state.tree = { ...tree, parent: parentsOf(st.links, ids) };
      ctx.toast(labels.pruneDone, "good");
      return ctx.finish();
    }
    ctx.changed();
  };

  const draw = () => {
    ids.forEach((id) => board.addKnot(id, name(id), pos[id]));
    st.links.forEach((l) => board.addTwig(l.key, pathOf(l), true));
  };

  const knotNote = (id: string) => {
    const from = map(filter(st.links, { to: id }), (l) => name(l.from));
    return fill(from.length === 1 ? labels.noteHangsOne : labels.noteHangsMany, { x: name(id), list: from.join(labels.listJoin), n: from.length });
  };

  const twigNote = (key: string) => {
    const l = find(st.links, { key });
    return l ? fill(l.from === null ? labels.noteRootTwig : labels.noteTwig, { x: name(l.from), y: name(l.to) }) : null;
  };

  return {
    enter: () => {
      draw();
      ctx.toast(labels.pruneIntro, "info");
    },
    resume: draw,
    tap: (t: Target | null) => {
      if (state.busy || state.done) return;
      match(t ?? {})
        .with({ twig: P.string }, ({ twig }) => cut(twig))
        .with({ knot: P.string }, ({ knot }) => ctx.toast(knotNote(knot), "info"))
        .otherwise(() => undefined);
    },
    note: (t) =>
      match(t)
        .with({ twig: P.string }, ({ twig }) => twigNote(twig))
        .with({ knot: P.string }, ({ knot }) => knotNote(knot))
        .otherwise(() => null),
    key: () => false,
    hud: () => [
      { label: labels.hudCuts, value: String(st.cuts) },
      { label: labels.hudWild, value: String(excess(st.links, ids)), tone: "warn" },
    ],
    panel: () => ({ title: labels.panelPrune, lines: [...wrap(labels.pruneHelp), fill(labels.pruneLeft, { n: excess(st.links, ids) })], buttons: [] }),
    sync: () => board.twigs.forEach((tw, key) => tw.setHot(state.hover?.twig === key)),
    ring: (t) => (t.knot && pos[t.knot] ? { at: pos[t.knot], size: 1 } : null),
  };
}
