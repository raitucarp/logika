import { PiAnchorBold, PiSailboatBold } from "react-icons/pi";
import type { SchroederBernsteinStraitConfiguration } from "@/data/schema/schroder-lab";
import { LabAction } from "./LabAction";
import { useSchroederBernsteinStrait } from "./use-schroeder-bernstein-strait";
import { lab } from "./lab.styles";
import { schroederBernstein } from "./SchroderLabs.styles";
import type { StraitBoatPlan } from "./schroeder-bernstein-strait-layout";

export const SCHROEDER_BERNSTEIN_STRAIT_3D_CARD = {
  goldStep: { className: schroederBernstein.step({ tone: "gold" }) },
  okVerdict: { className: schroederBernstein.verdict({ ok: true }) },
  startTernateSwatch: { className: schroederBernstein.swatch({ kind: "startTernate" }) },
  startTidoreSwatch: { className: schroederBernstein.swatch({ kind: "startTidore" }) },
  emptySwatch: { className: schroederBernstein.swatch({ kind: "empty" }) },
  endlessSwatch: { className: schroederBernstein.swatch({ kind: "endless" }) },
} as const;

interface SailButtonsProps {
  readonly configuration: SchroederBernsteinStraitConfiguration;
  readonly strait: ReturnType<typeof useSchroederBernsteinStrait>;
}

/** Let the boats cross, or call them home. */
export function SailButtons({ configuration, strait }: SailButtonsProps) {
  return (
    <div className={schroederBernstein.row()}>
      <LabAction
        icon={PiSailboatBold}
        label={configuration.sailLabel}
        onClick={strait.sail}
        disabled={strait.hasSailed}
        className={lab.toggle({ active: !strait.hasSailed })}
      />
      <LabAction
        icon={PiAnchorBold}
        label={configuration.homeLabel}
        onClick={strait.home}
        disabled={!strait.hasSailed}
      />
    </div>
  );
}

export const checkBeyond = ({ target }: StraitBoatPlan) => target.isBeyond;

export const writeCrossing = ({ name, target }: StraitBoatPlan) => `${name} → ${target.name}`;
