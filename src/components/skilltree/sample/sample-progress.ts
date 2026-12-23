/**
 * A made-up reader halfway through the first part, so every ink can be judged on the sample even by a visitor who
 * has not studied yet. It never touches stored progress.
 */
import { constant, flatMap, fromPairs, map, values } from "lodash-es";
import { match } from "ts-pattern";
import type { NodeStatus } from "@/lib/curriculum/mastery";
import type { OwnershipById } from "@/lib/skills/skill-tree";
import type { SkillOwnership } from "@/lib/skills/skill-types";
import type { NearLayout, PlacedSeal } from "./sample-layout-types";

const SAMPLE_STATUS: Readonly<Record<string, NodeStatus>> = {
  "sfr.set": "dikuasai",
  "sfr.rel": "dipahami",
  "sfr.fun": "dijejak",
  "sfr.arith": "siap",
  "sfr.siz": "jalan-pintas",
  "mth.prf": "dipahami",
  "mth.ind": "dijejak",
  "his.bio": "dipahami",
  "his.set": "siap",
  "pl.syn": "dijejak",
  "pl.prf": "siap",
};
const UNTOUCHED: NodeStatus = "belum-siap";

/** The made-up reader's status for a chapter. */
export const sampleStatusOf = (chapterId: string): NodeStatus => SAMPLE_STATUS[chapterId] ?? UNTOUCHED;

/** How far up its chapter's tree a skill sits, from 0 at the foot to 1 at the top. */
const heightIn = ({ size }: NearLayout, { y }: PlacedSeal) => 1 - y / size.height;

interface InkedHeights {
  /** Skills below this share of the tree are owned. */
  readonly owned: number;
  /** Skills below this share, and above the owned ones, are being built. */
  readonly building: number;
}

const HEIGHTS_BY_STATUS: Partial<Record<NodeStatus, InkedHeights>> = {
  dikuasai: { owned: 2, building: 2 },
  dipahami: { owned: 0.62, building: 0.8 },
  dijejak: { owned: 0.3, building: 0.46 },
  "jalan-pintas": { owned: 0, building: 0.34 },
};
const NOTHING_INKED: InkedHeights = { owned: 0, building: 0 };

const isBelow = (limit: number) => (height: number) => height < limit;

/** Skills owned from the foot of each chapter's tree up to a height that follows the chapter's status. */
export const sampleOwnershipOf = (nearLayouts: Readonly<Record<string, NearLayout>>): OwnershipById => {
  const ownershipOfChapter = (near: NearLayout) => {
    const { owned, building } = HEIGHTS_BY_STATUS[sampleStatusOf(near.chapterId)] ?? NOTHING_INKED;
    const pairWithOwnership = (seal: PlacedSeal): [string, SkillOwnership] => {
      const ownership = match(heightIn(near, seal))
        .returnType<SkillOwnership>()
        .when(isBelow(owned), constant("dimiliki"))
        .when(isBelow(building), constant("dibangun"))
        .otherwise(constant("belum-disentuh"));
      return [seal.skill.id, ownership];
    };
    return map(near.seals, pairWithOwnership);
  };
  return fromPairs(flatMap(values(nearLayouts), ownershipOfChapter));
};
