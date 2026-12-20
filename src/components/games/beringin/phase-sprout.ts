import { burst } from "../engine";
import { constant, filter, flatMap, map } from "lodash-es";
import { P, match } from "ts-pattern";
import { twigPath } from "./board-paths";
import { addressTree, addressLabel, addressOf, budsOf, idOf, minTwigs, prefixes, useful } from "./rules-address";
import { kept, type Context, type Phase, type Target } from "./state";
import { fill } from "./text";
import type { SproutSpecification } from "./types";
import type { GhostView } from "./knots";
import type { WhenBudTappedInput, WhenKnotTappedInput } from "./phase-sprout-types";

const createInitialSprouting = () => ({ grown: [""], used: 0 });

/**
 * Sprout phase on an address tree ({0,1}* or ℕ*): every grown knot shows
 * its successors s0, s1 (or s1, s2, s3, …) as pale buds. The young banyan
 * must carry Ompung's orders, and since a twig only grows from a grown knot
 * the result is closed under ⊑. Twigs toward no order are wasted.
 */
export function sproutPhase(context: Context, sprout: SproutSpecification): Phase {
  const { orders, depth, budget, names } = sprout;
  const { labels, scene, state, stage, toast, finish, lose, changed } = context;
  const { board } = scene;
  const otherState = kept(state, "sprout", createInitialSprouting);
  const at = (address: string) => scene.plan.addressAt(address);
  const lab = (address: string) => addressLabel(sprout.base, address);
  const done = () => {
    const isInGrown = (order: string) => otherState.grown.includes(order);
    return orders.every(isInGrown);
  };

  /** "…" above the deepest knots, and (ℕ*) right of the third successor: growth never ends. */
  const dots = () => {
    const listGrowthDots = (address: string) => [
      ...(address.length >= depth ? [scene.plan.dotAt(address, false)] : []),
      ...(sprout.base === "nat" && address.length < depth ? [scene.plan.dotAt(address, true)] : []),
    ];
    return flatMap(otherState.grown, listGrowthDots);
  };

  const refreshBuds = () => {
    const createGhostBud = (address: string) => ({ id: idOf(address), text: lab(address), at: at(address) });
    board.setGhosts(map(budsOf(sprout.base, depth, otherState.grown), createGhostBud));
    board.setDots(dots());
    state.tree = addressTree(sprout.base, otherState.grown);
  };

  /** A grown knot with its twig down to its parent (the root's goes into the soil). */
  const draw = (address: string) => {
    board.addKnot(idOf(address), lab(address), at(address));
    board.addTwig(
      address ? `${idOf(address.slice(0, -1))}>${idOf(address)}` : `~>${idOf("")}`,
      twigPath(address ? at(address.slice(0, -1)) : null, at(address))
    );
  };

  const grow = (address: string) => {
    const parent = address.slice(0, -1);
    otherState.grown = [...otherState.grown, address];
    otherState.used += 1;
    draw(address);
    refreshBuds();
    const variables = { s: lab(address), p: lab(parent) };
    if (useful(orders, address)) {
      burst(stage, scene.site.localToWorld(at(address)), stage.palette.sage, 10);
      toast(fill(orders.includes(address) ? labels.sproutOrder : labels.sproutOk, variables), "good");
    } else context.waste(fill(labels.sproutWaste, variables));
    if (done()) {
      toast(labels.sproutDone, "good");
      board.setGhosts([]);
      return finish();
    }
    if (otherState.used >= budget) lose(labels.loseBudget);
    changed();
  };

  const knotNote = (id: string) =>
    fill(labels.noteAddress, { s: lab(addressOf(id)), line: map(prefixes(addressOf(id)), lab).join(" ⊑ ") });

  const tap = (target: Target | null) => {
    if (state.isBusy || state.isDone) return;
    const whenBudTapped = ({ ghost }: WhenBudTappedInput) => grow(addressOf(ghost));
    const whenKnotTapped = ({ knot }: WhenKnotTappedInput) => toast(knotNote(knot), "info");
    match(target ?? {})
      .with({ ghost: P.string }, whenBudTapped)
      .with({ knot: P.string }, whenKnotTapped)
      .otherwise(constant(undefined));
  };

  const orderLine = (address: string) =>
    `${lab(address)}${names?.[address] ? ` · ${names[address]}` : ""}${otherState.grown.includes(address) ? " ✓" : ""}`;

  return {
    resume: () => {
      otherState.grown.forEach(draw);
      refreshBuds();
    },
    enter: () => {
      draw("");
      refreshBuds();
      toast(fill(sprout.base === "binary" ? labels.sproutIntroBinary : labels.sproutIntroNat, { n: budget }), "info");
    },
    tap,
    note: (target) => {
      const whenBudHovered = ({ ghost }: WhenBudTappedInput) =>
        fill(labels.noteBud, { s: lab(addressOf(ghost)), p: lab(addressOf(ghost).slice(0, -1)) });
      const whenKnotHovered = ({ knot }: WhenKnotTappedInput) => knotNote(knot);
      return match(target)
        .with({ ghost: P.string }, whenBudHovered)
        .with({ knot: P.string }, whenKnotHovered)
        .otherwise(constant(null));
    },
    key: () => false,
    hud: () => {
      const isInGrown = (order: string) => otherState.grown.includes(order);
      return [
        {
          label: labels.hudTwigs,
          value: `${otherState.used}/${budget}`,
          tone: budget - otherState.used <= 1 ? "warn" : "default",
        },
        { label: labels.hudOrders, value: `${filter(orders, isInGrown).length}/${orders.length}` },
      ];
    },
    panel: () => ({
      title: labels.panelSprout,
      lines: [
        ...map(orders, orderLine),
        fill(labels.sproutLeft, { n: budget - otherState.used, min: minTwigs(orders) }),
      ],
      buttons: [],
    }),
    synchronize: () => {
      const setHotGhost = ({ setHot }: GhostView, id: string) => setHot(state.hover?.ghost === id);
      return board.ghosts.forEach(setHotGhost);
    },
    ring: (target) => {
      const whenBudMarked = ({ ghost }: WhenBudTappedInput) => ({ at: at(addressOf(ghost)), size: 0.9 });
      const whenKnotMarked = ({ knot }: WhenKnotTappedInput) => ({ at: at(addressOf(knot)), size: 0.9 });
      return match(target)
        .with({ ghost: P.string }, whenBudMarked)
        .with({ knot: P.string }, whenKnotMarked)
        .otherwise(constant(null));
    },
  };
}
