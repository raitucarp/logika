import { constant, includes, some } from "lodash-es";
import { match } from "ts-pattern";
import type { HeadLook } from "./houses";
import type { PlaqueLook } from "./plaques";
import { trapOf } from "./rules-subsets";
import type { SlipLook } from "./rows";
import type { Option, SessionState } from "./state";
import { tagOf } from "./text";
import type { Labels, Specification, Step, TebakStep, HitungStep, JebakStep } from "./types";

interface WhenTebakAndClueInput {
  readonly kind: "clue";
  readonly index: number;
}

interface WhenHitungAndCardInput {
  readonly kind: "card";
  readonly index: number;
}

/** How each piece of the square should look for a session state: slips, plaques and the tags over the columns. */
export function createLooks(specification: Specification, labels: Labels) {
  const { tags } = specification;
  const tagAt = (x: number) => tagOf(tags, x);

  const flashed = (state: SessionState, row: number, column: number): SlipLook | null => {
    const { flash } = state;
    const isFirstOfRowAndSecondOfColumn = ([first, second]: [number, number]) => first === row && second === column;
    if (!flash || !some(flash.cells, isFirstOfRowAndSecondOfColumn)) return null;
    return flash.tone === "good" ? "same" : "differ";
  };
  /** The row being tried or claimed, whose differences from Ā are shown. */
  const focus = ({ isUnmasked, claim }: SessionState, { kind }: Step) =>
    kind === "coba" || (kind === "tuding" && isUnmasked) ? claim : null;
  const valueLook = (isMember: boolean | null, column: number): [SlipLook, string] => {
    const whenMissingIsMember = (): ["unknown", string] => ["unknown", labels.cellUnknown];
    const whenMember = (): ["in", string] => ["in", tagAt(column)];
    const otherwiseCellOut = (): ["out", string] => ["out", labels.cellOut];
    return match(isMember)
      .returnType<["ghost" | "out" | "same" | "unknown" | "in" | "differ", string]>()
      .when(constant(isMember === null), whenMissingIsMember)
      .when(constant(isMember), whenMember)
      .otherwise(otherwiseCellOut);
  };

  const plaqueLook = (state: SessionState, step: Step, option: Option, plaqueIndex: number): PlaqueLook => {
    if (includes(state.tried, plaqueIndex)) return "bad";
    if (state.flash && includes(state.flash.plaques, plaqueIndex)) return state.flash.tone;
    if (state.hover?.plaque === plaqueIndex && !state.isDone) return "hot";
    const whenTebakAndClue = ([x, clueOption]: readonly [TebakStep, WhenTebakAndClueInput]) =>
      x.clues?.[clueOption.index]?.sealed && !includes(state.opened, clueOption.index) ? "sealed" : "plain";
    const whenHitungAndCard = ([, cardOption]: readonly [HitungStep, WhenHitungAndCardInput]) => {
      const isInHanded = () => includes(state.handed, cardOption.index);
      return match(state)
        .returnType<"plain" | "dim" | "glow">()
        .when(isInHanded, constant("dim"))
        .when(constant(state.phase === "sisa"), constant("glow"))
        .otherwise(constant("plain"));
    };
    const whenJebakAndCard = ([x, cardOption]: readonly [JebakStep, WhenHitungAndCardInput]) => {
      const isCardFedToDiagonal = () => includes(state.fed, cardOption.index) && state.phase === "d";
      const isTrapCard = () => state.phase === "kembar" && cardOption.index === trapOf(tags.length, x.give).di;
      return match(state)
        .returnType<"good" | "plain" | "glow">()
        .when(isCardFedToDiagonal, constant("good"))
        .when(isTrapCard, constant("glow"))
        .otherwise(constant("plain"));
    };
    return match([step, option] as const)
      .with([{ kind: "tebak" }, { kind: "clue" }], whenTebakAndClue)
      .with([{ kind: "hitung" }, { kind: "card" }], whenHitungAndCard)
      .with([{ kind: "jebak" }, { kind: "card" }], whenJebakAndCard)
      .otherwise(constant("plain"));
  };

  const headLook = ({ claim, isUnmasked }: SessionState, index: number, hot: number | null): HeadLook => {
    const whenClaimOfIndex = () => (isUnmasked ? "unmasked" : "claim");
    return match(index)
      .returnType<HeadLook>()
      .when(constant(claim === index), whenClaimOfIndex)
      .when(constant(hot === index), constant("hot"))
      .otherwise(constant("plain"));
  };

  return { tagAt, flashed, focus, valueLook, plaqueLook, headLook };
}
