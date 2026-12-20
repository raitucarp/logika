import type { TreesKonigConfiguration } from "@/data/schema/trees-lab";
import { BUTTON_TYPE } from "@/components/ui/attributes";
import { LabelledRow } from "./LabelledRow";
import { type KonigMode } from "./tree-konig-status";
import { LAB_BUTTONS } from "./lab-looks";
import { lab } from "./lab.styles";
import { prop } from "./PropertiesLabs.styles";

interface ModeTabsProps {
  readonly chooseMode: (next: KonigMode) => void;
  readonly mode: KonigMode;
  readonly configuration: TreesKonigConfiguration;
}

/** Kőnig's argument, or the fan that has no endless path. */
export function ModeTabs({ chooseMode, mode, configuration }: ModeTabsProps) {
  const reset = () => chooseMode(mode);
  const chooseKonig = () => chooseMode("konig");
  const chooseFan = () => chooseMode("fan");
  const konigButtonClassName = lab.segmentItem({ active: mode === "konig" });
  const fanButtonClassName = lab.segmentItem({ active: mode === "fan" });
  return (
    <LabelledRow className={prop.row()} label={configuration.modesLabel}>
      <div className={lab.segment()}>
        <button type={BUTTON_TYPE} onClick={chooseKonig} className={konigButtonClassName}>
          {configuration.konigLabel}
        </button>
        <button type={BUTTON_TYPE} onClick={chooseFan} className={fanButtonClassName}>
          {configuration.fanLabel}
        </button>
      </div>
      <button type={BUTTON_TYPE} onClick={reset} className={LAB_BUTTONS.outlined}>
        {configuration.resetLabel}
      </button>
    </LabelledRow>
  );
}
