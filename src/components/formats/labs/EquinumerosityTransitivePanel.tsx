"use client";

import { PiLinkSimpleHorizontalBold, PiArrowCounterClockwiseBold } from "react-icons/pi";
import { BUTTON_TYPE, ICON_SIZES } from "@/components/ui/attributes";
import { LabAction } from "./LabAction";
import { EquinumerosityTrayDiagram } from "./EquinumerosityTrayDiagram";
import { EquinumerosityMapPickers } from "./EquinumerosityMapPickers";
import { composeLinks, judgeTrays } from "./equinumerosity-tray-math";
import { trayVerdict } from "./equinumerosity-tray-verdict";
import { LAB_BUTTONS } from "./lab-looks";
import { equinumerosity } from "./EquinumerosityLabs.styles";
import { column, PanelProps, Verdicts } from "./equinumerosity-panel-parts";

/** Transitivity: f lays plates by diners, g lays bowls by plates; chained, g ∘ f lays a bowl by every diner. */
export function EquinumerosityTransitivePanel({ configuration, bench }: PanelProps) {
  const { firstLinks, secondLinks, isComposed } = bench.state;
  const composedFunction = composeLinks(firstLinks, secondLinks);
  const firstVerdict = trayVerdict(
    configuration,
    judgeTrays(configuration.diners, configuration.plates, firstLinks),
    configuration.tex.firstFunction,
    configuration.diners,
    configuration.plates
  );
  const secondVerdict = trayVerdict(
    configuration,
    judgeTrays(configuration.plates, configuration.bowls, secondLinks),
    configuration.tex.secondFunction,
    configuration.plates,
    configuration.bowls
  );
  const composedVerdict = trayVerdict(
    configuration,
    judgeTrays(configuration.diners, configuration.bowls, composedFunction),
    configuration.tex.composite,
    configuration.diners,
    configuration.bowls
  );
  const firstColumn = column(configuration.captions.firstSet, "diner", configuration.diners);
  const secondColumn = column(configuration.captions.secondSet, "plate", configuration.plates);
  const otherColumn = column(configuration.captions.thirdSet, "bowl", configuration.bowls);
  const composeLabel = isComposed ? configuration.splitLabel : configuration.composeLabel;
  const composeColumns = isComposed ? [firstColumn, otherColumn] : [firstColumn, secondColumn, otherColumn];
  const composeArrows = isComposed
    ? [
        {
          from: 0,
          to: 1,
          links: composedFunction,
          report: judgeTrays(configuration.diners, configuration.bowls, composedFunction),
        },
      ]
    : [
        {
          from: 0,
          to: 1,
          links: firstLinks,
          report: judgeTrays(configuration.diners, configuration.plates, firstLinks),
        },
        {
          from: 1,
          to: 2,
          links: secondLinks,
          report: judgeTrays(configuration.plates, configuration.bowls, secondLinks),
        },
      ];
  const composeItems = isComposed ? [firstVerdict, secondVerdict, composedVerdict] : [firstVerdict, secondVerdict];
  const firstPickersTitle = `$${configuration.tex.firstFunction}$`;
  const secondPickersTitle = `$${configuration.tex.secondFunction}$`;
  return (
    <div className={equinumerosity.panel()}>
      <EquinumerosityMapPickers
        title={firstPickersTitle}
        from={configuration.diners}
        to={configuration.plates}
        links={firstLinks}
        label={configuration.pickerLabel}
        onPick={bench.setFirstLink}
      />
      <EquinumerosityMapPickers
        title={secondPickersTitle}
        from={configuration.plates}
        to={configuration.bowls}
        links={secondLinks}
        label={configuration.pickerLabel}
        onPick={bench.setSecondLink}
      />
      <div className={equinumerosity.row()}>
        <LabAction
          icon={PiLinkSimpleHorizontalBold}
          label={composeLabel}
          onClick={bench.toggleCompose}
          className={LAB_BUTTONS.main}
        />
        <button type={BUTTON_TYPE} onClick={bench.resetMaps} className={LAB_BUTTONS.outlined}>
          <PiArrowCounterClockwiseBold className={ICON_SIZES.sm} />
        </button>
      </div>
      <EquinumerosityTrayDiagram columns={composeColumns} arrows={composeArrows} />
      <Verdicts items={composeItems} />
    </div>
  );
}
