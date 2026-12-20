"use client";

import React from "react";
import { UserRoundPlus, CopyPlus } from "lucide-react";
import { includes, map, uniqBy } from "lodash-es";
import { match, P } from "ts-pattern";
import type { EquTraysConfig } from "@/data/schema/equinumerosity-lab";
import { RichMathText } from "@/components/RichMathText";
import { BUTTON_TYPE } from "@/components/ui/attributes";
import { RichLine } from "./RichLine";
import { EquTrayDiagram, type TrayColumn } from "./EquTrayDiagram";
import { nameIn, secondTray, unionOf } from "./equ-tray-math";
import { fill } from "./inv-math";
import type { EquTraysBench } from "./use-equ-trays";
import { LAB_LOOKS } from "./lab-looks";
import { lab } from "./lab.styles";
import { equ } from "./EquinumerosityLabs.styles";

/**
 * Two berugaq merged into one feast: A ≈ C by f and B ≈ D by g, with A ∩ B = C ∩ D = ∅, give A ∪ B ≈ C ∪ D by
 * laying both sets of cords at once. Let a diner sit at both trays, or a plate serve both, and the union breaks.
 */
export function EquUnionPanel({ config: c, bench }: { readonly config: EquTraysConfig; readonly bench: EquTraysBench }) {
  const u = c.union;
  const { hasSharedDiner, hasSharedPlate } = bench.state;
  const first = { dinerIds: map(c.diners, "id"), plateIds: map(c.bowls, "id"), links: u.first };
  const second = secondTray(u.diners, u.plates, u.second, {
    diner: hasSharedDiner ? u.sharedDiner : null,
    plate: hasSharedPlate ? u.sharedPlate : null,
  });
  const { left, right, links, report } = unionOf(first, second);
  const allDiners = uniqBy([...c.diners, ...u.diners], "id");
  const allPlates = uniqBy([...c.bowls, ...u.plates], "id");
  const marked = [hasSharedDiner ? u.sharedDiner : "", hasSharedPlate ? u.sharedPlate : ""];
  const item = (pool: typeof allDiners) => (id: string) => ({ id, text: nameIn(pool, id), isMarked: includes(marked, id) });
  const verdict = match(report)
    .with({ doubled: [P.string, ...P.array()] }, ({ doubled }) => ({
      isOk: false,
      text: fill(u.dinerClashLine, { a: nameIn(allDiners, doubled[0]) }),
    }))
    .with({ shared: [P._, ...P.array()] }, ({ shared }) => ({
      isOk: false,
      text: fill(u.plateClashLine, {
        b: nameIn(allPlates, shared[0].to),
        a: nameIn(allDiners, shared[0].from),
        a2: nameIn(allDiners, shared[0].from2),
      }),
    }))
    .otherwise(() => ({ isOk: report.isBijective, text: u.disjointLine }));

  const unionColumns: TrayColumn[] = [
    { caption: u.captions.left, kind: "diner", items: map(left, item(allDiners)) },
    { caption: u.captions.right, kind: "bowl", items: map(right, item(allPlates)) },
  ];
  const unionArrows = [{ from: 0, to: 1, links, report }];
  const dinerButtonClassName = lab.toggle({ active: hasSharedDiner, outlined: true });
  const plateButtonClassName = lab.toggle({ active: hasSharedPlate, outlined: true });
  return (
    <div className={equ.panel()}>
      <div className={equ.row()}>
        <button type={BUTTON_TYPE} onClick={bench.toggleSharedDiner} className={dinerButtonClassName}>
          <UserRoundPlus className={LAB_LOOKS.leadingIcon} />
          <RichMathText text={u.sharedDinerLabel} />
        </button>
        <button type={BUTTON_TYPE} onClick={bench.toggleSharedPlate} className={plateButtonClassName}>
          <CopyPlus className={LAB_LOOKS.leadingIcon} />
          <RichMathText text={u.sharedPlateLabel} />
        </button>
      </div>
      <EquTrayDiagram columns={unionColumns} arrows={unionArrows} />
      <RichLine className={equ.verdict({ ok: verdict.isOk })} text={verdict.text} />
    </div>
  );
}
