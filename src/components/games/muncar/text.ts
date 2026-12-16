import type { Labels, Slip } from "./types";

/** Turns slips and numbers into in-world Unicode text and KaTeX for toasts. */

/** Fills `{key}` placeholders; unknown keys (and KaTeX groups) are left untouched. */
export const fill = (template: string, vars: Record<string, string | number>) =>
  template.replace(/\{(\w+)\}/g, (whole, key: string) => (key in vars ? String(vars[key]) : whole));

/** A slip on a sign: ⟨2,4⟩. */
export const slipText = (labels: Labels, s: Slip) => fill(labels.slipText, { a: s[0], b: s[1] });

/** A slip inside KaTeX: \langle 2, 4 \rangle. */
export const slipTex = (labels: Labels, s: Slip) => fill(labels.slipTex, { a: s[0], b: s[1] });

/** The KaTeX names of two slips and their sums a + d and c + b, for the templates. */
export function pairVars(labels: Labels, p: Slip, q: Slip) {
  return {
    p: slipTex(labels, p),
    q: slipTex(labels, q),
    a: p[0],
    b: p[1],
    c: q[0],
    d: q[1],
    ad: p[0] + q[1],
    cb: q[0] + p[1],
    bc: p[1] + q[0],
  };
}
