import * as THREE from "three";
import { constant, filter, find, findIndex, map, reject } from "lodash-es";
import { P, match } from "ts-pattern";
import { burst } from "../engine";
import { aerialPath, twigPath } from "./board-paths";
import { cutVerdict, excess, isTree, linksOf, parentsOf, type CutKind, type Link } from "./rules-prune";
import { kept, type Context, type Phase, type Target } from "./state";
import { fill, nameOf, wrap } from "./text";
import { rootOf, type Tree } from "./tree";
import type { KnotSpecification } from "./types";
import type { TwigView } from "./twigs";
import type { WhenKnotTappedInput, WhenTwigTappedInput } from "./phase-prune-types";

/**
 * Prune phase: the old hariara has grown wild. Aerial roots reach the soil
 * (a second root), twigs fuse into knots that already have a parent, and
 * some loop back down. Cut twigs until one root feeds every knot through
 * exactly one parent each; a cut that leaves a knot without a way down to
 * the root is refused and costs a blessing.
 */
export function prunePhase(
  context: Context,
  knots: KnotSpecification[],
  tree: Tree,
  position: Record<string, THREE.Vector3>
): Phase {
  const { labels, scene, state, penalize, stage, toast, finish, changed } = context;
  const { board } = scene;
  const ids = map(knots, "id");
  const root = rootOf(tree);
  const wild = linksOf(knots);
  const createInitialPruning = () => ({ links: wild, cuts: 0 });
  const otherState = kept(state, "prune", createInitialPruning);
  const name = (id: string | null) => (id === null ? labels.soil : nameOf(tree, id));

  /** Twig shapes follow the twig's place among all the wild links, so a rebuilt banyan looks the same. */
  const pathOf = (link: Link, index = findIndex(wild, { key: link.key })) => {
    const whenSoil = () => (link.to === root ? twigPath(null, position[link.to]) : aerialPath(position[link.to]));
    const whenMain = () => twigPath(position[link.from ?? root], position[link.to]);
    const otherwiseCurvedTwig = () =>
      twigPath(position[link.from ?? root], position[link.to], index % 2 ? 0.55 : -0.55);
    return match({ soil: link.from === null, isMain: link.from === tree.parent[link.to] })
      .with({ soil: true }, whenSoil)
      .with({ isMain: true }, whenMain)
      .otherwise(otherwiseCurvedTwig);
  };

  const goodText = (kind: CutKind) =>
    match(kind)
      .with("ground", constant(labels.cutGround))
      .with("loop", constant(labels.cutLoop))
      .otherwise(constant(labels.cutFused));

  const badText = (kind: CutKind) =>
    match(kind)
      .with("trunk", constant(labels.whyTrunk))
      .with("second", constant(labels.whySecond))
      .with("cycle", constant(labels.whyCycle))
      .otherwise(constant(labels.whyOrphan));

  const cut = (key: string) => {
    const currentCutVerdict = cutVerdict(otherState.links, ids, key);
    const variables = { x: name(currentCutVerdict.knot), y: name(currentCutVerdict.via), r: name(root) };
    if (!currentCutVerdict.isOk) return penalize(fill(badText(currentCutVerdict.kind), variables));
    const link = find(otherState.links, { key });
    otherState.links = reject(otherState.links, { key });
    otherState.cuts += 1;
    void board.removeTwig(key, "cut");
    if (link) burst(stage, scene.site.localToWorld(position[link.to].clone()), stage.palette.gold, 8);
    toast(fill(goodText(currentCutVerdict.kind), variables), "good");
    if (isTree(otherState.links, ids)) {
      state.tree = { ...tree, parent: parentsOf(otherState.links, ids) };
      toast(labels.pruneDone, "good");
      return finish();
    }
    changed();
  };

  const draw = () => {
    const addKnotId = (id: string) => board.addKnot(id, name(id), position[id]);
    ids.forEach(addKnotId);
    const addTwigLink = (link: Link) => board.addTwig(link.key, pathOf(link), true);
    otherState.links.forEach(addTwigLink);
  };

  const knotNote = (id: string) => {
    const nameLink = ({ from }: Link) => name(from);
    const from = map(filter(otherState.links, { to: id }), nameLink);
    return fill(from.length === 1 ? labels.noteHangsOne : labels.noteHangsMany, {
      x: name(id),
      list: from.join(labels.listJoin),
      n: from.length,
    });
  };

  const twigNote = (key: string) => {
    const link = find(otherState.links, { key });
    return link
      ? fill(link.from === null ? labels.noteRootTwig : labels.noteTwig, { x: name(link.from), y: name(link.to) })
      : null;
  };

  return {
    enter: () => {
      draw();
      toast(labels.pruneIntro, "info");
    },
    resume: draw,
    tap: (target: Target | null) => {
      if (state.isBusy || state.isDone) return;
      const whenTwigTapped = ({ twig }: WhenTwigTappedInput) => cut(twig);
      const whenKnotTapped = ({ knot }: WhenKnotTappedInput) => toast(knotNote(knot), "info");
      match(target ?? {})
        .with({ twig: P.string }, whenTwigTapped)
        .with({ knot: P.string }, whenKnotTapped)
        .otherwise(constant(undefined));
    },
    note: (target) => {
      const whenTwigHovered = ({ twig }: WhenTwigTappedInput) => twigNote(twig);
      const whenKnotHovered = ({ knot }: WhenKnotTappedInput) => knotNote(knot);
      return match(target)
        .with({ twig: P.string }, whenTwigHovered)
        .with({ knot: P.string }, whenKnotHovered)
        .otherwise(constant(null));
    },
    key: () => false,
    hud: () => [
      { label: labels.hudCuts, value: String(otherState.cuts) },
      { label: labels.hudWild, value: String(excess(otherState.links, ids)), tone: "warn" },
    ],
    panel: () => ({
      title: labels.panelPrune,
      lines: [...wrap(labels.pruneHelp), fill(labels.pruneLeft, { n: excess(otherState.links, ids) })],
      buttons: [],
    }),
    synchronize: () => {
      const setHotTwig = ({ setHot }: TwigView, key: string) => setHot(state.hover?.twig === key);
      return board.twigs.forEach(setHotTwig);
    },
    ring: ({ knot }) => (knot && position[knot] ? { at: position[knot], size: 1 } : null),
  };
}
