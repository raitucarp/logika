import { map, take } from "lodash-es";
import { match } from "ts-pattern";
import { fill, listOf, nameOf, wrap } from "./text";
import { ancestorsOf, sortedNames, type Tree } from "./tree";
import type { Labels } from "./types";

/** What a seed card says (its parent, or every ancestor), and the papan roster of the grow phase. */
export function growText(labels: Labels, tree: Tree, cards: "parent" | "ancestors") {
  const { parent } = tree;
  const name = (id: string | null | undefined) => nameOf(tree, id);

  const card = (id: string): string[] =>
    match({ cards, isRoot: parent[id] === null })
      .with({ isRoot: true }, () => wrap(cards === "parent" ? labels.cardRoot : labels.cardNoAncestors))
      .with({ cards: "parent" }, () => wrap(fill(labels.cardParent, { y: name(parent[id]) })))
      .otherwise(() => wrap(fill(labels.cardAncestors, { list: listOf(tree, sortedNames(tree, ancestorsOf(tree, id)), labels.listJoin) })));

  /** One short card line per seed (ticked once planted). */
  const cardLine = (id: string) =>
    match({ cards, isRoot: parent[id] === null })
      .with({ isRoot: true }, () => fill(labels.rosterRoot, { x: name(id) }))
      .with({ cards: "parent" }, () => fill(labels.rosterParent, { x: name(id), y: name(parent[id]) }))
      .otherwise(() => fill(labels.rosterAncestors, { x: name(id), n: ancestorsOf(tree, id).length }));

  /** The roster on a papan of `rows` lines: every seed, or (a long tray) only what is left. */
  const roster = (seeds: string[], grown: string[], rows: number) => {
    if (seeds.length <= rows) return map(seeds, (id) => (grown.includes(id) ? fill(labels.rosterDone, { line: cardLine(id) }) : cardLine(id)));
    const rest = seeds.filter((seed) => !grown.includes(seed));
    return rest.length <= rows ? map(rest, cardLine) : [...map(take(rest, rows - 1), cardLine), fill(labels.rosterMore, { n: rest.length - rows + 1 })];
  };

  return { card, roster };
}
