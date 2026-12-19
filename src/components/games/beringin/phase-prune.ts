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
export function prunePhase(context: Ctx, knots: KnotSpec[], tree: Tree, position: Record<string, THREE.Vector3>): Phase {
  const { labels, scene, state, penalize, stage, toast, finish, changed } = context;
  const { board } = scene;
  const ids = map(knots, "id");
  const root = rootOf(tree);
  const wild = linksOf(knots);
  const st = kept(state, "prune", () => ({ links: wild, cuts: 0 }));
  const name = (id: string | null) => (id === null ? labels.soil : nameOf(tree, id));

  /** Twig shapes follow the twig's place among all the wild links, so a rebuilt banyan looks the same. */
  const pathOf = (link: Link, index = findIndex(wild, { key: link.key })) =>
    match({ soil: link.from === null, isMain: link.from === tree.parent[link.to] })
      .with({ soil: true }, () => (link.to === root ? twigPath(null, position[link.to]) : aerialPath(position[link.to])))
      .with({ isMain: true }, () => twigPath(position[link.from ?? root], position[link.to]))
      .otherwise(() => twigPath(position[link.from ?? root], position[link.to], index % 2 ? 0.55 : -0.55));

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
    const currentCutVerdict = cutVerdict(st.links, ids, key);
    const vars = { x: name(currentCutVerdict.knot), y: name(currentCutVerdict.via), r: name(root) };
    if (!currentCutVerdict.isOk) return penalize(fill(badText(currentCutVerdict.kind), vars));
    const link = find(st.links, { key });
    st.links = reject(st.links, { key });
    st.cuts += 1;
    void board.removeTwig(key, "cut");
    if (link) burst(stage, scene.site.localToWorld(position[link.to].clone()), stage.palette.gold, 8);
    toast(fill(goodText(currentCutVerdict.kind), vars), "good");
    if (isTree(st.links, ids)) {
      state.tree = { ...tree, parent: parentsOf(st.links, ids) };
      toast(labels.pruneDone, "good");
      return finish();
    }
    changed();
  };

  const draw = () => {
    ids.forEach((id) => board.addKnot(id, name(id), position[id]));
    st.links.forEach((link) => board.addTwig(link.key, pathOf(link), true));
  };

  const knotNote = (id: string) => {
    const from = map(filter(st.links, { to: id }), ({ from }) => name(from));
    return fill(from.length === 1 ? labels.noteHangsOne : labels.noteHangsMany, { x: name(id), list: from.join(labels.listJoin), n: from.length });
  };

  const twigNote = (key: string) => {
    const link = find(st.links, { key });
    return link ? fill(link.from === null ? labels.noteRootTwig : labels.noteTwig, { x: name(link.from), y: name(link.to) }) : null;
  };

  return {
    enter: () => {
      draw();
      toast(labels.pruneIntro, "info");
    },
    resume: draw,
    tap: (target: Target | null) => {
      if (state.isBusy || state.isDone) return;
      match(target ?? {})
        .with({ twig: P.string }, ({ twig }) => cut(twig))
        .with({ knot: P.string }, ({ knot }) => toast(knotNote(knot), "info"))
        .otherwise(() => undefined);
    },
    note: (target) =>
      match(target)
        .with({ twig: P.string }, ({ twig }) => twigNote(twig))
        .with({ knot: P.string }, ({ knot }) => knotNote(knot))
        .otherwise(() => null),
    key: () => false,
    hud: () => [
      { label: labels.hudCuts, value: String(st.cuts) },
      { label: labels.hudWild, value: String(excess(st.links, ids)), tone: "warn" },
    ],
    panel: () => ({ title: labels.panelPrune, lines: [...wrap(labels.pruneHelp), fill(labels.pruneLeft, { n: excess(st.links, ids) })], buttons: [] }),
    sync: () => board.twigs.forEach(({ setHot }, key) => setHot(state.hover?.twig === key)),
    ring: ({ knot }) => (knot && position[knot] ? { at: position[knot], size: 1 } : null),
  };
}
