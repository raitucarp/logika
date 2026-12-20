import { constant } from "lodash-es";
import { match } from "ts-pattern";
import type { Corner, Region } from "./rules";

interface WhenBareInput {
  corner: Corner;
}

interface OtherwiseKindInput {
  kind: "out" | "overlap" | "single";
}

/** What a pointer (or the keyboard cursor) points at. */
export interface Target {
  readonly plaque?: string;
  /** The floor quarter under the pointer (laying) and the piece under it (cutting). */
  readonly corner?: Corner;
  readonly region?: Region;
  readonly floor?: boolean;
  readonly panel?: boolean;
  readonly mark?: string;
  readonly beam?: number;
}

const otherwiseKind = ({ kind }: OtherwiseKindInput) => kind;

/** A region as one comparable word (a bare corner keeps its corner). */
const regionKey = (region: Region | undefined) => {
  const whenBare = ({ corner }: WhenBareInput) => `bare${corner}`;
  return match(region).with(undefined, constant("")).with({ kind: "bare" }, whenBare).otherwise(otherwiseKind);
};

export const sameTarget = (target: Target | null, otherTarget: Target | null) =>
  !!target &&
  !!otherTarget &&
  target.plaque === otherTarget.plaque &&
  target.corner === otherTarget.corner &&
  target.floor === otherTarget.floor &&
  target.panel === otherTarget.panel &&
  target.mark === otherTarget.mark &&
  regionKey(target.region) === regionKey(otherTarget.region) &&
  (target.beam === undefined) === (otherTarget.beam === undefined);
