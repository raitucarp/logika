import { includes, some } from "lodash-es";
import { match } from "ts-pattern";
import type { HeadLook } from "./houses";
import type { PlaqueLook } from "./plaques";
import { trapOf } from "./rules";
import type { SlipLook } from "./rows";
import type { Option, SessionState } from "./state";
import { tagOf } from "./text";
import type { Labels, Spec, Step } from "./types";

/** How each piece of the square should look for a session state: slips, plaques and the tags over the columns. */
export function createLooks(spec: Spec, labels: Labels) {
  const { tags } = spec;
  const tagAt = (x: number) => tagOf(tags, x);

  const flashed = (state: SessionState, row: number, col: number): SlipLook | null => {
    const { flash } = state;
    if (!flash || !some(flash.cells, ([a, b]) => a === row && b === col)) return null;
    return flash.tone === "good" ? "same" : "differ";
  };
  /** The row being tried or claimed, whose differences from Ā are shown. */
  const focus = ({ isUnmasked, claim }: SessionState, { kind }: Step) => (kind === "coba" || (kind === "tuding" && isUnmasked) ? claim : null);
  const valueLook = (isV: boolean | null, c: number): [SlipLook, string] =>
    match(isV)
      .returnType<["ghost" | "out" | "same" | "unknown" | "in" | "differ", string]>()
      .when(() => isV === null, () => ["unknown", labels.cellUnknown])
      .when(() => isV, () => ["in", tagAt(c)])
      .otherwise(() => ["out", labels.cellOut]);

  const plaqueLook = (state: SessionState, step: Step, option: Option, m: number): PlaqueLook => {
    if (includes(state.tried, m)) return "bad";
    if (state.flash && includes(state.flash.plaques, m)) return state.flash.tone;
    if (state.hover?.plaque === m && !state.isDone) return "hot";
    return match([step, option] as const)
      .with([{ kind: "tebak" }, { kind: "clue" }], ([x, c]) => (x.clues?.[c.i]?.sealed && !includes(state.opened, c.i) ? "sealed" : "plain"))
      .with([{ kind: "hitung" }, { kind: "card" }], ([, c]) => match(state)
        .returnType<"plain" | "dim" | "glow">()
        .when(() => includes(state.handed, c.i), () => "dim")
        .when(() => state.phase === "sisa", () => "glow")
        .otherwise(() => "plain"))
      .with([{ kind: "jebak" }, { kind: "card" }], ([x, c]) =>
        match(state)
          .returnType<"good" | "plain" | "glow">()
          .when(() => includes(state.fed, c.i) && state.phase === "d", () => "good")
          .when(() => state.phase === "kembar" && c.i === trapOf(tags.length, x.give).di, () => "glow")
          .otherwise(() => "plain")
      )
      .otherwise((): PlaqueLook => "plain");
  };

  const headLook = ({ claim, isUnmasked }: SessionState, j: number, hot: number | null): HeadLook =>
    match(j)
      .returnType<HeadLook>()
      .when(() => claim === j, () => isUnmasked ? "unmasked" : "claim")
      .when(() => hot === j, () => "hot")
      .otherwise(() => "plain");

  return { tagAt, flashed, focus, valueLook, plaqueLook, headLook };
}
