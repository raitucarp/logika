import { filter, find, join } from "lodash-es";
import { match } from "ts-pattern";
import type { TreesKonigConfiguration } from "@/data/schema/trees-lab";
import { fillTemplate } from "./order-poset-math";
import { sequenceOf, type KonigKnot } from "./tree-konig-math";

export type KonigMode = "konig" | "fan";

export interface KonigWalk {
  readonly mode: KonigMode;
  readonly steps: number;
  /** The child the player picked that turned out to be a dead end (or the fan chain picked), if any. */
  readonly dead: string | null;
  readonly tip: string;
  readonly knots: KonigKnot[];
}

/** A knot written as its birth-order address, e.g. ⟨2, 1⟩; the root is ⟨⟩. */
export const sequenceText = (id: string) => `⟨${join(sequenceOf(id), ", ")}⟩`;

/** A descendant count as words: the number, or the JSON word for "endless". */
export const countText = (knotCount: number, endless: string) =>
  Number.isFinite(knotCount) ? String(knotCount) : endless;

/** Long tag (buttons) and short mark (3D) of a choosable child. */
export const childTag = ({ finiteTag, infiniteTag }: TreesKonigConfiguration, { descendants }: KonigKnot) =>
  Number.isFinite(descendants) ? fillTemplate(finiteTag, { n: String(descendants) }) : infiniteTag;
export const childMark = ({ infiniteMark }: TreesKonigConfiguration, { descendants }: KonigKnot) =>
  Number.isFinite(descendants) ? String(descendants) : infiniteMark;

export interface KonigStatus {
  readonly text: string;
  readonly tone: "idle" | "holds" | "breaks";
}

/** What the card says under the banyan, given where the walk stands. */
export function konigStatus(configuration: TreesKonigConfiguration, walk: KonigWalk): KonigStatus {
  const deadKnot = walk.dead === null ? undefined : find(walk.knots, { id: walk.dead });
  const count = (knot: KonigKnot | undefined) => countText(knot?.descendants ?? 0, configuration.infiniteCount);
  const choices = filter(walk.knots, "isChoice").length;
  const whenFanAndDeadEnd = () => ({
    text: fillTemplate(configuration.fanBranchNote, {
      n: countText((deadKnot?.descendants ?? 0) + 1, configuration.infiniteCount),
    }),
    tone: "breaks" as const,
  });
  const whenFan = () => ({ text: configuration.fanPrompt, tone: "idle" as const });
  const whenDeadEnd = () => ({
    text: fillTemplate(configuration.deadEndNote, { x: sequenceText(deadKnot?.id ?? ""), n: count(deadKnot) }),
    tone: "breaks" as const,
  });
  const whenFarEnough = () => ({
    text: fillTemplate(configuration.milestoneNote, { n: String(walk.steps) }),
    tone: "holds" as const,
  });
  const whenMoved = () => ({
    text: fillTemplate(configuration.extendedNote, { x: sequenceText(walk.tip) }),
    tone: "idle" as const,
  });
  const otherwiseChoosing = () => ({
    text: fillTemplate(configuration.choosePrompt, { x: sequenceText(walk.tip), k: String(choices) }),
    tone: "idle" as const,
  });
  return match({
    mode: walk.mode,
    isDeadEnd: deadKnot !== undefined,
    isFarEnough: walk.steps >= configuration.milestoneSteps,
    hasMoved: walk.steps > 0,
  })
    .with({ mode: "fan", isDeadEnd: true }, whenFanAndDeadEnd)
    .with({ mode: "fan" }, whenFan)
    .with({ isDeadEnd: true }, whenDeadEnd)
    .with({ isFarEnough: true }, whenFarEnough)
    .with({ hasMoved: true }, whenMoved)
    .otherwise(otherwiseChoosing);
}
