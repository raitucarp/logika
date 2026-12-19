import { burst } from "../engine";
import { filter, flatMap, map } from "lodash-es";
import { P, match } from "ts-pattern";
import { twigPath } from "./board";
import { addressTree, addrLabel, addrOf, budsOf, idOf, minTwigs, prefixes, useful } from "./rules-address";
import { kept, type Ctx, type Phase, type Target } from "./state";
import { fill } from "./text";
import type { SproutSpec } from "./types";

/**
 * Sprout phase on an address tree ({0,1}* or ℕ*): every grown knot shows
 * its successors s0, s1 (or s1, s2, s3, …) as pale buds. The young banyan
 * must carry Ompung's orders, and since a twig only grows from a grown knot
 * the result is closed under ⊑. Twigs toward no order are wasted.
 */
export function sproutPhase(context: Ctx, sp: SproutSpec): Phase {
  const { orders, depth, budget, names } = sp;
  const { labels, scene, state, stage, toast, finish, lose, changed } = context;
  const { board } = scene;
  const st = kept(state, "sprout", () => ({ grown: [""], used: 0 }));
  const at = (addr: string) => scene.plan.addrAt(addr);
  const lab = (addr: string) => addrLabel(sp.base, addr);
  const done = () => orders.every((order) => st.grown.includes(order));

  /** "…" above the deepest knots, and (ℕ*) right of the third successor: growth never ends. */
  const dots = () =>
    flatMap(st.grown, (a) => [
      ...(a.length >= depth ? [scene.plan.dotAt(a, false)] : []),
      ...(sp.base === "nat" && a.length < depth ? [scene.plan.dotAt(a, true)] : []),
    ]);

  const refreshBuds = () => {
    board.setGhosts(map(budsOf(sp.base, depth, st.grown), (b) => ({ id: idOf(b), text: lab(b), at: at(b) })));
    board.setDots(dots());
    state.tree = addressTree(sp.base, st.grown);
  };

  /** A grown knot with its twig down to its parent (the root's goes into the soil). */
  const draw = (addr: string) => {
    board.addKnot(idOf(addr), lab(addr), at(addr));
    board.addTwig(addr ? `${idOf(addr.slice(0, -1))}>${idOf(addr)}` : `~>${idOf("")}`, twigPath(addr ? at(addr.slice(0, -1)) : null, at(addr)));
  };

  const grow = (addr: string) => {
    const parent = addr.slice(0, -1);
    st.grown = [...st.grown, addr];
    st.used += 1;
    draw(addr);
    refreshBuds();
    const vars = { s: lab(addr), p: lab(parent) };
    if (useful(orders, addr)) {
      burst(stage, scene.site.localToWorld(at(addr)), stage.palette.sage, 10);
      toast(fill(orders.includes(addr) ? labels.sproutOrder : labels.sproutOk, vars), "good");
    } else context.waste(fill(labels.sproutWaste, vars));
    if (done()) {
      toast(labels.sproutDone, "good");
      board.setGhosts([]);
      return finish();
    }
    if (st.used >= budget) lose(labels.loseBudget);
    changed();
  };

  const knotNote = (id: string) => fill(labels.noteAddress, { s: lab(addrOf(id)), line: map(prefixes(addrOf(id)), lab).join(" ⊑ ") });

  const tap = (target: Target | null) => {
    if (state.isBusy || state.isDone) return;
    match(target ?? {})
      .with({ ghost: P.string }, ({ ghost }) => grow(addrOf(ghost)))
      .with({ knot: P.string }, ({ knot }) => toast(knotNote(knot), "info"))
      .otherwise(() => undefined);
  };

  const orderLine = (o: string) => `${lab(o)}${names?.[o] ? ` · ${names[o]}` : ""}${st.grown.includes(o) ? " ✓" : ""}`;

  return {
    resume: () => {
      st.grown.forEach(draw);
      refreshBuds();
    },
    enter: () => {
      draw("");
      refreshBuds();
      toast(fill(sp.base === "binary" ? labels.sproutIntroBinary : labels.sproutIntroNat, { n: budget }), "info");
    },
    tap,
    note: (target) =>
      match(target)
        .with({ ghost: P.string }, ({ ghost }) => fill(labels.noteBud, { s: lab(addrOf(ghost)), p: lab(addrOf(ghost).slice(0, -1)) }))
        .with({ knot: P.string }, ({ knot }) => knotNote(knot))
        .otherwise(() => null),
    key: () => false,
    hud: () => [
      { label: labels.hudTwigs, value: `${st.used}/${budget}`, tone: budget - st.used <= 1 ? "warn" : "default" },
      { label: labels.hudOrders, value: `${filter(orders, (order) => st.grown.includes(order)).length}/${orders.length}` },
    ],
    panel: () => ({
      title: labels.panelSprout,
      lines: [...map(orders, orderLine), fill(labels.sproutLeft, { n: budget - st.used, min: minTwigs(orders) })],
      buttons: [],
    }),
    sync: () => board.ghosts.forEach(({ setHot }, id) => setHot(state.hover?.ghost === id)),
    ring: (target) =>
      match(target)
        .with({ ghost: P.string }, ({ ghost }) => ({ at: at(addrOf(ghost)), size: 0.9 }))
        .with({ knot: P.string }, ({ knot }) => ({ at: at(addrOf(knot)), size: 0.9 }))
        .otherwise(() => null),
  };
}
