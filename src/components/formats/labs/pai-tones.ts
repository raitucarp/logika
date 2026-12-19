import { match } from "ts-pattern";
import type { PaiDrawer } from "@/data/schema/pairing-lab";
import type { PaiTone } from "./PaiDrawerGrid";
import { zigzag } from "./pai-math";

const same = ({ n, m }: PaiDrawer, b: PaiDrawer) => n === b.n && m === b.m;

/** Encoding: the chosen drawer, the drawers counted so far along the zig-zag, and the chosen drawer's aisle. */
export const encodeTone = (target: PaiDrawer, count: number) => (p: PaiDrawer): PaiTone => {
  const code = zigzag(p);
  const d = target.n + target.m;
  return match({ isTarget: same(p, target), code })
    .with({ isTarget: true }, (): PaiTone => (code === count - 1 ? "current" : "target"))
    .when(() => code === count - 1, () => "current" as const)
    .when(() => code < count, () => "counted" as const)
    .when(() => p.n === 0 && p.m === d, () => "head" as const)
    .when(() => p.n + p.m === d, () => "aisle" as const)
    .otherwise(() => "idle" as const);
};

/** Encoding shows the number of a counted drawer, of the chosen one and of its aisle head (unless all are shown). */
export const encodeLabel = (target: PaiDrawer, count: number, shouldShowAll: boolean) => (p: PaiDrawer) => {
  const code = zigzag(p);
  const d = target.n + target.m;
  const isShown = shouldShowAll || code < count || same(p, target) || (p.n === 0 && p.m === d);
  return isShown ? String(code) : null;
};

/** Decoding: the drawer found, the head of its aisle, and the rest of the aisle. */
export const decodeTone = (found: PaiDrawer) => (p: PaiDrawer): PaiTone => {
  const d = found.n + found.m;
  return match(p)
    .when((q) => same(q, found), () => "target" as const)
    .when(({ n, m }) => n === 0 && m === d, () => "head" as const)
    .when(({ n, m }) => n + m === d, () => "aisle" as const)
    .otherwise(() => "idle" as const);
};

/** Decoding always shows row 0 (the triangular numbers) and the drawer found. */
export const decodeLabel = (found: PaiDrawer, shouldShowAll: boolean) => (p: PaiDrawer) =>
  shouldShowAll || p.n === 0 || same(p, found) ? String(zigzag(p)) : null;
