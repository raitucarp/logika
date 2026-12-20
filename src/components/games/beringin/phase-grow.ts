import * as THREE from "three";
import { P, match } from "ts-pattern";
import { growText } from "./grow-text";
import { kept, type Context, type Phase, type Target } from "./state";
import { nameOf } from "./text";
import { rootOf, sortedNames, type Tree } from "./tree";
import { constant } from "lodash-es";
import { createGrafting, type GrowthProgress } from "./grafting";

interface WhenSeedTappedInput {
  seed: string;
}

interface WhenKnotTappedInput {
  knot: string;
}

const createInitialGrowth = () => ({ grown: [], held: null });
const isSeedDigit = (x: string) => /^[1-9]$/.test(x);

/**
 * Grow phase: the tarombo is grafted seed by seed. A seed planted in the
 * soil becomes the root (only one may: the least element); every other seed
 * must be grafted onto exactly its parent, the knot right below it with no
 * one in between. Wrong growth withers and costs a blessing.
 */
export function growPhase(context: Context, tree: Tree, position: Record<string, THREE.Vector3>): Phase {
  const { ids, parent } = tree;
  const { labels, scene, state, specification, stage, toast, finish, penalize, changed } = context;
  const { board } = scene;
  const cards = specification.grow?.cards ?? "parent";
  const otherState = kept<GrowthProgress>(state, "grow", createInitialGrowth);
  /** Tray order: by name, so the tray never gives the generations away. */
  const seeds = sortedNames(tree, ids);
  const name = (id: string | null | undefined) => nameOf(tree, id);
  const root = rootOf(tree);
  const { card, roster } = growText(labels, tree, cards);
  const { lineNote, draw, graft, hold } = createGrafting({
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
  });

  const tap = (target: Target | null) => {
    if (state.isBusy || state.isDone) return;
    const whenSeedTapped = ({ seed }: WhenSeedTappedInput) => hold(seed);
    const whenKnotTapped = ({ knot }: WhenKnotTappedInput) =>
      otherState.held ? graft(otherState.held, knot) : toast(lineNote(knot), "info");
    const whenSoilTapped = () => (otherState.held ? graft(otherState.held, null) : toast(labels.noteSoil, "info"));
    const otherwiseReleaseSeed = () => {
      otherState.held = null;
      changed();
    };
    match(target ?? {})
      .with({ seed: P.string }, whenSeedTapped)
      .with({ knot: P.string }, whenKnotTapped)
      .with({ soil: true }, whenSoilTapped)
      .otherwise(otherwiseReleaseSeed);
  };

  const left = () => {
    const isUngrownSeed = (seed: string) => !otherState.grown.includes(seed);
    return seeds.filter(isUngrownSeed);
  };

  return {
    enter: () => {
      board.showSoil(labels.soilSign, position[root].x);
      toast(cards === "parent" ? labels.growIntro : labels.growIntroAncestors, "info");
    },
    resume: () => {
      otherState.grown.forEach(draw);
      board.showSoil(labels.soilSign, position[root].x);
    },
    tap,
    note: (target) => {
      const whenSeedHovered = ({ seed }: WhenSeedTappedInput) => `${name(seed)}: ${card(seed).join(" ")}`;
      return match(target)
        .with({ seed: P.string }, whenSeedHovered)
        .with({ soil: true }, constant(labels.noteSoil))
        .otherwise(constant(null));
    },
    key: (pressedKey) => {
      const whenSeedDigit = (x: string) => {
        const seedId = left()[Number(x) - 1];
        if (seedId) hold(seedId);
        return true;
      };
      const whenEscape = () => (tap(null), true);
      return match(pressedKey).when(isSeedDigit, whenSeedDigit).with("Escape", whenEscape).otherwise(constant(false));
    },
    hud: () => [
      { label: labels.hudSeeds, value: `${otherState.grown.length}/${seeds.length}` },
      {
        label: labels.hudHold,
        value: otherState.held ? name(otherState.held) : labels.none,
        tone: otherState.held ? "good" : "default",
      },
    ],
    panel: () => ({
      title: labels.panelGrow,
      lines: otherState.held
        ? [name(otherState.held), ...card(otherState.held)]
        : roster(seeds, otherState.grown, scene.plan.roster),
      buttons: [],
    }),
    synchronize: () => scene.seeds?.synchronize(otherState.held, otherState.grown),
    ring: (target) => {
      const whenSeedMarked = ({ seed }: WhenSeedTappedInput) => ({
        at: scene.plan.tray.at(seeds.indexOf(seed)).setY(0.3),
        size: 1,
      });
      const whenKnotMarked = ({ knot }: WhenKnotTappedInput) =>
        position[knot] ? { at: position[knot], size: 1 } : null;
      const whenSoilMarked = () => ({ at: new THREE.Vector3(position[root].x, 0.3, 0), size: 1.6 });
      return match(target)
        .with({ seed: P.string }, whenSeedMarked)
        .with({ knot: P.string }, whenKnotMarked)
        .with({ soil: true }, whenSoilMarked)
        .otherwise(constant(null));
    },
  };
}
