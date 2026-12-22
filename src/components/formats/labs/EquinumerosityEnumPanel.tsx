"use client";

import { PiProhibitBold } from "react-icons/pi";
import { difference, find, map } from "lodash-es";
import type { EquinumerosityTraysConfiguration } from "@/data/schema/equinumerosity-lab";
import { match, P } from "ts-pattern";
import { RichMathText } from "@/components/RichMathText";
import { BUTTON_TYPE } from "@/components/ui/attributes";
import { LabAction } from "./LabAction";
import { RichLine } from "./RichLine";
import { fill } from "./inverse-math-text";
import { ids, missedBy, nameIn, pushList } from "./equinumerosity-tray-math";
import { targets } from "./equinumerosity-links";
import type { EquinumerosityTraysBench } from "./use-equinumerosity-trays";
import { Verdicts } from "./equinumerosity-panel-parts";
import { lab } from "./lab.styles";
import { equinumerosity } from "./EquinumerosityLabs.styles";
import type { EquinumerosityEnumPreset } from "@/data/schema/equinumerosity-lab-trays";
import { EnumTable, EQUINUMEROSITY_ENUM_PANEL } from "./equinumerosity-enum-panel-parts";

interface WhenWithForgotInput {
  forgot: string;
}

interface WhenWithMissInput {
  miss: string;
}

interface EquinumerosityEnumPanelProps {
  readonly configuration: EquinumerosityTraysConfiguration;
  readonly bench: EquinumerosityTraysBench;
}

/**
 * Enumerability carries over: a list e(1), e(2), … of the diners, pushed through f, is the list f(e(1)),
 * f(e(2)), … of the plates; every plate shows up because f is surjective. And an empty tray forces an empty one.
 */
export function EquinumerosityEnumPanel({ configuration, bench }: EquinumerosityEnumPanelProps) {
  const { firstLinks, enumId, isEmptyCase } = bench.state;
  const preset = find(configuration.enumPresets, { id: enumId }) ?? configuration.enumPresets[0];
  const values = preset?.values ?? [];
  const pushed = pushList(values, firstLinks);
  const missed = missedBy(pushed, configuration.plates);
  const pushedTex = `$${configuration.tex.pushedEnumeration}$`;
  const gaps: { forgot?: string; miss?: string } = {
    forgot: difference(ids(configuration.diners), values)[0],
    miss: missed[0],
  };
  const whenWithForgot = ({ forgot: dinerId }: WhenWithForgotInput) => ({
    isOk: false,
    text: fill(configuration.enumNotOntoLine, {
      a: nameIn(configuration.diners, dinerId),
      b: nameIn(configuration.plates, targets(firstLinks, dinerId)[0]),
    }),
  });
  const whenWithMiss = ({ miss }: WhenWithMissInput) => ({
    isOk: false,
    text: fill(configuration.enumMissLine, { fe: pushedTex, b: nameIn(configuration.plates, miss) }),
  });
  const otherwiseVerdict = () => ({ isOk: true, text: fill(configuration.enumCoversLine, { fe: pushedTex }) });
  const verdict = match(gaps)
    .with({ forgot: P.string }, whenWithForgot)
    .with({ miss: P.string }, whenWithMiss)
    .otherwise(otherwiseVerdict);
  const renderPresetButton = ({ id, label }: EquinumerosityEnumPreset) => {
    const pickPreset = () => bench.pickEnum(id);
    const presetButtonClassName = lab.toggle({ active: !isEmptyCase && id === preset?.id, outlined: true });
    return (
      <button key={id} type={BUTTON_TYPE} onClick={pickPreset} className={presetButtonClassName}>
        <RichMathText text={label} />
      </button>
    );
  };

  const presetButtons = map(configuration.enumPresets, renderPresetButton);
  const presetNoteText = preset?.note ?? "";
  const enumBody = isEmptyCase ? (
    <RichLine className={EQUINUMEROSITY_ENUM_PANEL.okVerdict.className} text={configuration.emptyLine} />
  ) : (
    <>
      <RichLine className={equinumerosity.note()} text={presetNoteText} />
      <EnumTable configuration={configuration} values={values} pushed={pushed} />
      <Verdicts items={[verdict]} />
    </>
  );
  const emptyButtonClassName = lab.toggle({ active: isEmptyCase, outlined: true });
  return (
    <div className={equinumerosity.panel()}>
      <div className={equinumerosity.row()}>
        {presetButtons}
        <LabAction
          icon={PiProhibitBold}
          label={configuration.emptyLabel}
          onClick={bench.toggleEmpty}
          className={emptyButtonClassName}
        />
      </div>
      {enumBody}
      <RichLine className={equinumerosity.note()} text={configuration.reverseLine} />
    </div>
  );
}
