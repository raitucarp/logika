"use client";

import React from "react";
import { PiUserPlusBold, PiCopyBold } from "react-icons/pi";
import { includes, map, uniqBy } from "lodash-es";
import { match, P } from "ts-pattern";
import type { EquinumerosityTraysConfiguration } from "@/data/schema/equinumerosity-lab";
import { RichMathText } from "@/components/RichMathText";
import { BUTTON_TYPE } from "@/components/ui/attributes";
import { RichLine } from "./RichLine";
import { EquinumerosityTrayDiagram } from "./EquinumerosityTrayDiagram";
import { type TrayColumn } from "./equinumerosity-tray-types";
import { nameIn, secondTray, unionOf } from "./equinumerosity-tray-math";
import { fill } from "./inverse-math-text";
import type { EquinumerosityTraysBench } from "./use-equinumerosity-trays";
import { LAB_LOOKS } from "./lab-looks";
import { lab } from "./lab.styles";
import { equinumerosity } from "./EquinumerosityLabs.styles";

interface WhenDinerDoubledInput {
  doubled: [string, ...string[]];
}

interface WhenSharedInput {
  shared: [{ to: string; from: string; from2: string }, ...{ to: string; from: string; from2: string }[]];
}

interface EquinumerosityUnionPanelProps {
  readonly configuration: EquinumerosityTraysConfiguration;
  readonly bench: EquinumerosityTraysBench;
}

/**
 * Two berugaq merged into one feast: A ≈ C by f and B ≈ D by g, with A ∩ B = C ∩ D = ∅, give A ∪ B ≈ C ∪ D by
 * laying both sets of cords at once. Let a diner sit at both trays, or a plate serve both, and the union breaks.
 */
export function EquinumerosityUnionPanel({ configuration, bench }: EquinumerosityUnionPanelProps) {
  const words = configuration.union;
  const { hasSharedDiner, hasSharedPlate } = bench.state;
  const first = {
    dinerIds: map(configuration.diners, "id"),
    plateIds: map(configuration.bowls, "id"),
    links: words.first,
  };
  const second = secondTray(words.diners, words.plates, words.second, {
    diner: hasSharedDiner ? words.sharedDiner : null,
    plate: hasSharedPlate ? words.sharedPlate : null,
  });
  const { left, right, links, report } = unionOf(first, second);
  const allDiners = uniqBy([...configuration.diners, ...words.diners], "id");
  const allPlates = uniqBy([...configuration.bowls, ...words.plates], "id");
  const marked = [hasSharedDiner ? words.sharedDiner : "", hasSharedPlate ? words.sharedPlate : ""];
  const item = (pool: typeof allDiners) => (id: string) => ({
    id,
    text: nameIn(pool, id),
    isMarked: includes(marked, id),
  });
  const whenDinerDoubled = ({ doubled }: WhenDinerDoubledInput) => ({
    isOk: false,
    text: fill(words.dinerClashLine, { a: nameIn(allDiners, doubled[0]) }),
  });
  const whenShared = ({ shared }: WhenSharedInput) => ({
    isOk: false,
    text: fill(words.plateClashLine, {
      b: nameIn(allPlates, shared[0].to),
      a: nameIn(allDiners, shared[0].from),
      a2: nameIn(allDiners, shared[0].from2),
    }),
  });
  const otherwiseVerdict = () => ({ isOk: report.isBijective, text: words.disjointLine });
  const verdict = match(report)
    .with({ doubled: [P.string, ...P.array()] }, whenDinerDoubled)
    .with({ shared: [P._, ...P.array()] }, whenShared)
    .otherwise(otherwiseVerdict);

  const unionColumns: TrayColumn[] = [
    { caption: words.captions.left, kind: "diner", items: map(left, item(allDiners)) },
    { caption: words.captions.right, kind: "bowl", items: map(right, item(allPlates)) },
  ];
  const unionArrows = [{ from: 0, to: 1, links, report }];
  const dinerButtonClassName = lab.toggle({ active: hasSharedDiner, outlined: true });
  const plateButtonClassName = lab.toggle({ active: hasSharedPlate, outlined: true });
  return (
    <div className={equinumerosity.panel()}>
      <div className={equinumerosity.row()}>
        <button type={BUTTON_TYPE} onClick={bench.toggleSharedDiner} className={dinerButtonClassName}>
          <PiUserPlusBold className={LAB_LOOKS.leadingIcon} />
          <RichMathText text={words.sharedDinerLabel} />
        </button>
        <button type={BUTTON_TYPE} onClick={bench.toggleSharedPlate} className={plateButtonClassName}>
          <PiCopyBold className={LAB_LOOKS.leadingIcon} />
          <RichMathText text={words.sharedPlateLabel} />
        </button>
      </div>
      <EquinumerosityTrayDiagram columns={unionColumns} arrows={unionArrows} />
      <RichLine className={equinumerosity.verdict({ ok: verdict.isOk })} text={verdict.text} />
    </div>
  );
}
