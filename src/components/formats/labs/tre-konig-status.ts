import { filter, find, join } from "lodash-es";
import { match } from "ts-pattern";
import type { TreesKonigConfig } from "@/data/schema/trees-lab";
import { fillTemplate } from "./ord-poset-math";
import { sequenceOf, type KonigKnot } from "./tre-konig-math";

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
export const seqText = (id: string) => `⟨${join(sequenceOf(id), ", ")}⟩`;

/** A descendant count as words: the number, or the JSON word for "endless". */
export const countText = (n: number, endless: string) => (Number.isFinite(n) ? String(n) : endless);

/** Long tag (buttons) and short mark (3D) of a choosable child. */
export const childTag = ({ finiteTag, infiniteTag }: TreesKonigConfig, { descendants }: KonigKnot) =>
  Number.isFinite(descendants) ? fillTemplate(finiteTag, { n: String(descendants) }) : infiniteTag;
export const childMark = ({ infiniteMark }: TreesKonigConfig, { descendants }: KonigKnot) =>
  Number.isFinite(descendants) ? String(descendants) : infiniteMark;

export interface KonigStatus {
  readonly text: string;
  readonly tone: "idle" | "holds" | "breaks";
}

/** What the card says under the banyan, given where the walk stands. */
export function konigStatus(config: TreesKonigConfig, walk: KonigWalk): KonigStatus {
  const deadKnot = walk.dead === null ? undefined : find(walk.knots, { id: walk.dead });
  const count = (k: KonigKnot | undefined) => countText(k?.descendants ?? 0, config.infiniteCount);
  const choices = filter(walk.knots, "isChoice").length;
  return match({ mode: walk.mode, isDeadEnd: deadKnot !== undefined, isFarEnough: walk.steps >= config.milestoneSteps, hasMoved: walk.steps > 0 })
    .with({ mode: "fan", isDeadEnd: true }, () => ({
      text: fillTemplate(config.fanBranchNote, { n: countText((deadKnot?.descendants ?? 0) + 1, config.infiniteCount) }),
      tone: "breaks" as const,
    }))
    .with({ mode: "fan" }, () => ({ text: config.fanPrompt, tone: "idle" as const }))
    .with({ isDeadEnd: true }, () => ({
      text: fillTemplate(config.deadEndNote, { x: seqText(deadKnot?.id ?? ""), n: count(deadKnot) }),
      tone: "breaks" as const,
    }))
    .with({ isFarEnough: true }, () => ({ text: fillTemplate(config.milestoneNote, { n: String(walk.steps) }), tone: "holds" as const }))
    .with({ hasMoved: true }, () => ({ text: fillTemplate(config.extendedNote, { x: seqText(walk.tip) }), tone: "idle" as const }))
    .otherwise(() => ({ text: fillTemplate(config.choosePrompt, { x: seqText(walk.tip), k: String(choices) }), tone: "idle" as const }));
}
