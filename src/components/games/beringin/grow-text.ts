import { map, take } from "lodash-es";
import { match } from "ts-pattern";
import { fill, listOf, nameOf, wrap } from "./text";
import { ancestorsOf, sortedNames, type Tree } from "./tree";
import type { Labels } from "./types";

type Cards = "parent" | "ancestors";

/** What a seed card says (its parent, or every ancestor), and the papan roster of the grow phase. */
export function growText(labels: Labels, tree: Tree, cards: Cards) {
  const { parent } = tree;
  const name = (id: string | null | undefined) => nameOf(tree, id);

  const card = (id: string): string[] => {
    const whenRootCard = () => wrap(cards === "parent" ? labels.cardRoot : labels.cardNoAncestors);
    const whenParentCard = () => wrap(fill(labels.cardParent, { y: name(parent[id]) }));
    const otherwiseAncestorsCard = () =>
      wrap(
        fill(labels.cardAncestors, { list: listOf(tree, sortedNames(tree, ancestorsOf(tree, id)), labels.listJoin) })
      );
    return match({ cards, isRoot: parent[id] === null })
      .with({ isRoot: true }, whenRootCard)
      .with({ cards: "parent" }, whenParentCard)
      .otherwise(otherwiseAncestorsCard);
  };

  /** One short card line per seed (ticked once planted). */
  const cardLine = (id: string) => {
    const whenRootLine = () => fill(labels.rosterRoot, { x: name(id) });
    const whenParentLine = () => fill(labels.rosterParent, { x: name(id), y: name(parent[id]) });
    const otherwiseAncestorsLine = () => fill(labels.rosterAncestors, { x: name(id), n: ancestorsOf(tree, id).length });
    return match({ cards, isRoot: parent[id] === null })
      .with({ isRoot: true }, whenRootLine)
      .with({ cards: "parent" }, whenParentLine)
      .otherwise(otherwiseAncestorsLine);
  };

  /** The roster on a papan of `rows` lines: every seed, or (a long tray) only what is left. */
  const roster = (seeds: string[], grown: string[], rows: number) => {
    if (seeds.length <= rows) {
      const writeRosterLine = (id: string) =>
        grown.includes(id) ? fill(labels.rosterDone, { line: cardLine(id) }) : cardLine(id);
      return map(seeds, writeRosterLine);
    }
    const isUngrownSeed = (seed: string) => !grown.includes(seed);
    const rest = seeds.filter(isUngrownSeed);
    return rest.length <= rows
      ? map(rest, cardLine)
      : [...map(take(rest, rows - 1), cardLine), fill(labels.rosterMore, { n: rest.length - rows + 1 })];
  };

  return { card, roster };
}
