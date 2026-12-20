import type { Labels, Slip } from "./types";

/** Turns slips and numbers into in-world Unicode text and KaTeX for toasts. */

/** Fills `{key}` placeholders; unknown keys (and KaTeX groups) are left untouched. */
export const fill = (template: string, variables: Record<string, string | number>) => {
  const fillPlaceholder = (whole: string, key: string) => (key in variables ? String(variables[key]) : whole);
  return template.replace(/\{(\w+)\}/g, fillPlaceholder);
};

/** A slip on a sign: ⟨2,4⟩. */
export const slipText = ({ slipText }: Labels, slip: Slip) => fill(slipText, { a: slip[0], b: slip[1] });

/** A slip inside KaTeX: \langle 2, 4 \rangle. */
export const slipTex = ({ slipTex }: Labels, slip: Slip) => fill(slipTex, { a: slip[0], b: slip[1] });

/** The KaTeX names of two slips and their sums a + d and c + b, for the templates. */
export function pairVariables(labels: Labels, slip: Slip, otherSlip: Slip) {
  return {
    p: slipTex(labels, slip),
    q: slipTex(labels, otherSlip),
    a: slip[0],
    b: slip[1],
    c: otherSlip[0],
    d: otherSlip[1],
    ad: slip[0] + otherSlip[1],
    cb: otherSlip[0] + slip[1],
    bc: slip[1] + otherSlip[0],
  };
}
