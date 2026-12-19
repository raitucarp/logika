import { match, P } from "ts-pattern";
import type { EquItem, EquLink, EquTraysConfig } from "@/data/schema/equinumerosity-lab";
import { fill } from "./inv-math";
import { targets, type MatchReport } from "./equ-math";
import { nameIn } from "./equ-tray-math";

export interface TrayVerdict {
  readonly isOk: boolean;
  readonly text: string;
}

/** What a map between two trays is: a bijection, or the first thing that stops it (with names). Slot `{{map}}`: its inline name. */
export function trayVerdict(c: EquTraysConfig, r: MatchReport, mapTex: string, left: EquItem[], right: EquItem[]): TrayVerdict {
  const a = (id: string) => nameIn(left, id);
  const b = (id: string) => nameIn(right, id);
  const map = `$${mapTex}$`;
  const one = [P.string, ...P.array()] as const;
  return match(r)
    .with({ isBijective: true }, () => ({ isOk: true, text: fill(c.bijectionLine, { map }) }))
    .with({ missing: one }, { doubled: one }, () => ({ isOk: false, text: fill(c.notFunctionLine, { map, a: a(r.missing[0] ?? r.doubled[0]) }) }))
    .with({ shared: [P._, ...P.array()] }, ({ shared }) => ({
      isOk: false,
      text: fill(c.notInjectiveLine, { map, b: b(shared[0].to), a: a(shared[0].from), a2: a(shared[0].from2) }),
    }))
    .otherwise(() => ({ isOk: false, text: fill(c.notSurjectiveLine, { map, b: b(r.idle[0] ?? "") }) }));
}

/**
 * The reversed cords of f, read as a map from plates back to diners: a bijection again, or a plate that points
 * to two diners, or a plate that points to nobody. `reversed` are the cords B → A, `r` their report.
 */
export function reverseVerdict(c: EquTraysConfig, r: MatchReport, reversed: EquLink[], mapTex: string, plates: EquItem[], diners: EquItem[]): TrayVerdict {
  const clash = r.doubled[0];
  const [x, y] = clash ? targets(reversed, clash) : [];
  return match(r)
    .with({ isBijective: true }, () => ({ isOk: true, text: fill(c.bijectionLine, { map: `$${mapTex}$` }) }))
    .with({ doubled: [P.string, ...P.array()] }, () => ({
      isOk: false,
      text: fill(c.reverseClashLine, { b: nameIn(plates, clash), a: nameIn(diners, x), a2: nameIn(diners, y) }),
    }))
    .otherwise(() => ({ isOk: false, text: fill(c.reverseEmptyLine, { b: nameIn(plates, r.missing[0] ?? "") }) }));
}
