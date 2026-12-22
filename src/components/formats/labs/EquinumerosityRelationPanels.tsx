"use client";

import { PiArrowsLeftRightBold, PiArrowCounterClockwiseBold } from "react-icons/pi";
import { BUTTON_TYPE, ICON_SIZES } from "@/components/ui/attributes";
import { LabAction } from "./LabAction";
import { EquinumerosityTrayDiagram } from "./EquinumerosityTrayDiagram";
import { EquinumerosityMapPickers } from "./EquinumerosityMapPickers";
import { identityLinks, judgeTrays, reverseLinks } from "./equinumerosity-tray-math";
import { reverseVerdict, trayVerdict } from "./equinumerosity-tray-verdict";
import { LAB_BUTTONS } from "./lab-looks";
import { equinumerosity } from "./EquinumerosityLabs.styles";
import { column, PanelProps, Verdicts } from "./equinumerosity-panel-parts";

/** Reflexivity: Id_A lays every diner against himself, a bijection A → A. */
export function EquinumerosityReflexivePanel({ configuration }: PanelProps) {
  const id = identityLinks(configuration.diners);
  const verdict = trayVerdict(
    configuration,
    judgeTrays(configuration.diners, configuration.diners, id),
    configuration.tex.id,
    configuration.diners,
    configuration.diners
  );
  const identityTray = {
    columns: [
      column(configuration.captions.firstSet, "diner", configuration.diners),
      column(configuration.captions.firstSet, "diner", configuration.diners),
    ],
    arrows: [{ from: 0, to: 1, links: id }],
  } as const;
  return (
    <div className={equinumerosity.panel()}>
      <EquinumerosityTrayDiagram {...identityTray} />
      <Verdicts items={[verdict]} />
    </div>
  );
}

/** Symmetry: set f, then turn every cord around; f⁻¹ is a bijection again exactly when f was one. */
export function EquinumerositySymmetricPanel({ configuration, bench }: PanelProps) {
  const { firstLinks, isFlipped } = bench.state;
  const back = reverseLinks(firstLinks);
  const verdict = isFlipped
    ? reverseVerdict(
        configuration,
        judgeTrays(configuration.plates, configuration.diners, back),
        back,
        configuration.tex.firstInverse,
        configuration.plates,
        configuration.diners
      )
    : trayVerdict(
        configuration,
        judgeTrays(configuration.diners, configuration.plates, firstLinks),
        configuration.tex.firstFunction,
        configuration.diners,
        configuration.plates
      );
  const flipLabel = isFlipped ? configuration.unflipLabel : configuration.flipLabel;
  const flipArrows = [
    isFlipped
      ? { from: 1, to: 0, links: back, report: judgeTrays(configuration.plates, configuration.diners, back) }
      : {
          from: 0,
          to: 1,
          links: firstLinks,
          report: judgeTrays(configuration.diners, configuration.plates, firstLinks),
        },
  ];
  const forthPickersTitle = `$${configuration.tex.firstFunction}$`;
  const flippedTrayColumns = [
    column(configuration.captions.firstSet, "diner", configuration.diners),
    column(configuration.captions.secondSet, "plate", configuration.plates),
  ] as const;
  return (
    <div className={equinumerosity.panel()}>
      <EquinumerosityMapPickers
        title={forthPickersTitle}
        from={configuration.diners}
        to={configuration.plates}
        links={firstLinks}
        label={configuration.pickerLabel}
        onPick={bench.setFirstLink}
      />
      <div className={equinumerosity.row()}>
        <LabAction
          icon={PiArrowsLeftRightBold}
          label={flipLabel}
          onClick={bench.toggleFlip}
          className={LAB_BUTTONS.main}
        />
        <button type={BUTTON_TYPE} onClick={bench.resetMaps} className={LAB_BUTTONS.outlined}>
          <PiArrowCounterClockwiseBold className={ICON_SIZES.sm} />
        </button>
      </div>
      <EquinumerosityTrayDiagram columns={flippedTrayColumns} arrows={flipArrows} />
      <Verdicts items={[verdict]} />
    </div>
  );
}
