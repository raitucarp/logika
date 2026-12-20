import { match, P } from "ts-pattern";
import type {
  EquinumerosityItem,
  EquinumerosityLink,
  EquinumerosityTraysConfiguration,
} from "@/data/schema/equinumerosity-lab";
import { fill } from "./inverse-math-text";
import { targets, type MatchReport } from "./equinumerosity-links";
import { nameIn } from "./equinumerosity-tray-math";

interface WhenSharedInput {
  shared: [{ to: string; from: string; from2: string }, ...{ to: string; from: string; from2: string }[]];
}

export interface TrayVerdict {
  readonly isOk: boolean;
  readonly text: string;
}

/** What a map between two trays is: a bijection, or the first thing that stops it (with names). Slot `{{map}}`: its inline name. */
export function trayVerdict(
  configuration: EquinumerosityTraysConfiguration,
  report: MatchReport,
  mapTex: string,
  left: EquinumerosityItem[],
  right: EquinumerosityItem[]
): TrayVerdict {
  const first = (id: string) => nameIn(left, id);
  const second = (id: string) => nameIn(right, id);
  const map = `$${mapTex}$`;
  const one = [P.string, ...P.array()] as const;
  const whenBijective = () => ({ isOk: true, text: fill(configuration.bijectionLine, { map }) });
  const whenMissingOneOrDoubledOne = () => ({
    isOk: false,
    text: fill(configuration.notFunctionLine, { map, a: first(report.missing[0] ?? report.doubled[0]) }),
  });
  const whenShared = ({ shared }: WhenSharedInput) => ({
    isOk: false,
    text: fill(configuration.notInjectiveLine, {
      map,
      b: second(shared[0].to),
      a: first(shared[0].from),
      a2: first(shared[0].from2),
    }),
  });
  const otherwiseNotSurjective = () => ({
    isOk: false,
    text: fill(configuration.notSurjectiveLine, { map, b: second(report.idle[0] ?? "") }),
  });
  return match(report)
    .with({ isBijective: true }, whenBijective)
    .with({ missing: one }, { doubled: one }, whenMissingOneOrDoubledOne)
    .with({ shared: [P._, ...P.array()] }, whenShared)
    .otherwise(otherwiseNotSurjective);
}

/**
 * The reversed cords of f, read as a map from plates back to diners: a bijection again, or a plate that points
 * to two diners, or a plate that points to nobody. `reversed` are the cords B → A, `r` their report.
 */
export function reverseVerdict(
  configuration: EquinumerosityTraysConfiguration,
  report: MatchReport,
  reversed: EquinumerosityLink[],
  mapTex: string,
  plates: EquinumerosityItem[],
  diners: EquinumerosityItem[]
): TrayVerdict {
  const clash = report.doubled[0];
  const [x, y] = clash ? targets(reversed, clash) : [];
  const whenReverseBijective = () => ({ isOk: true, text: fill(configuration.bijectionLine, { map: `$${mapTex}$` }) });
  const whenReverseClash = () => ({
    isOk: false,
    text: fill(configuration.reverseClashLine, {
      b: nameIn(plates, clash),
      a: nameIn(diners, x),
      a2: nameIn(diners, y),
    }),
  });
  const otherwiseReverseEmpty = () => ({
    isOk: false,
    text: fill(configuration.reverseEmptyLine, { b: nameIn(plates, report.missing[0] ?? "") }),
  });
  return match(report)
    .with({ isBijective: true }, whenReverseBijective)
    .with({ doubled: [P.string, ...P.array()] }, whenReverseClash)
    .otherwise(otherwiseReverseEmpty);
}
