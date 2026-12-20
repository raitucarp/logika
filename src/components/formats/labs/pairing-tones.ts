import { match } from "ts-pattern";
import type { PairingDrawer } from "@/data/schema/pairing-lab";
import type { PairingTone } from "./PairingDrawerGrid";
import { zigzag } from "./pairing-math";
import { constant } from "lodash-es";

const same = ({ first, second }: PairingDrawer, drawer: PairingDrawer) =>
  first === drawer.first && second === drawer.second;

const whenCurrentDrawer = () => "current" as const;
const whenCodeBelowCount = () => "counted" as const;
const whenFirstOfZeroAndSecondOfAisle = () => "head" as const;
const whenOnAisle = () => "aisle" as const;
const otherwiseIdle = () => "idle" as const;

/** Encoding: the chosen drawer, the drawers counted so far along the zig-zag, and the chosen drawer's aisle. */
export const encodeTone =
  (target: PairingDrawer, count: number) =>
  (drawer: PairingDrawer): PairingTone => {
    const code = zigzag(drawer);
    const aisle = target.first + target.second;
    const whenTarget = (): PairingTone => (code === count - 1 ? "current" : "target");
    return match({ isTarget: same(drawer, target), code })
      .with({ isTarget: true }, whenTarget)
      .when(constant(code === count - 1), whenCurrentDrawer)
      .when(constant(code < count), whenCodeBelowCount)
      .when(constant(drawer.first === 0 && drawer.second === aisle), whenFirstOfZeroAndSecondOfAisle)
      .when(constant(drawer.first + drawer.second === aisle), whenOnAisle)
      .otherwise(otherwiseIdle);
  };

/** Encoding shows the number of a counted drawer, of the chosen one and of its aisle head (unless all are shown). */
export const encodeLabel =
  (target: PairingDrawer, count: number, shouldShowAll: boolean) => (drawer: PairingDrawer) => {
    const code = zigzag(drawer);
    const aisle = target.first + target.second;
    const isShown =
      shouldShowAll || code < count || same(drawer, target) || (drawer.first === 0 && drawer.second === aisle);
    return isShown ? String(code) : null;
  };

const whenFoundDrawer = () => "target" as const;

/** Decoding: the drawer found, the head of its aisle, and the rest of the aisle. */
export const decodeTone =
  (found: PairingDrawer) =>
  (drawer: PairingDrawer): PairingTone => {
    const aisle = found.first + found.second;
    const isFoundDrawer = (drawer: PairingDrawer) => same(drawer, found);
    const isFirstOfZeroAndSecondOfAisle = ({ first, second }: PairingDrawer) => first === 0 && second === aisle;
    const isOnFoundAisle = ({ first, second }: PairingDrawer) => first + second === aisle;
    return match(drawer)
      .when(isFoundDrawer, whenFoundDrawer)
      .when(isFirstOfZeroAndSecondOfAisle, whenFirstOfZeroAndSecondOfAisle)
      .when(isOnFoundAisle, whenOnAisle)
      .otherwise(otherwiseIdle);
  };

/** Decoding always shows row 0 (the triangular numbers) and the drawer found. */
export const decodeLabel = (found: PairingDrawer, shouldShowAll: boolean) => (drawer: PairingDrawer) =>
  shouldShowAll || drawer.first === 0 || same(drawer, found) ? String(zigzag(drawer)) : null;
