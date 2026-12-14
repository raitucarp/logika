"use client";

import React from "react";
import { UserRoundPlus, CopyPlus } from "lucide-react";
import { includes, map, uniqBy } from "lodash-es";
import { match, P } from "ts-pattern";
import type { EquTraysConfig } from "@/data/schema/equinumerosity-lab";
import { RichMathText } from "@/components/RichMathText";
import { EquTrayDiagram } from "./EquTrayDiagram";
import { nameIn, secondTray, unionOf } from "./equ-tray-math";
import { fill } from "./inv-math";
import type { EquTraysBench } from "./use-equ-trays";
import { lab } from "./lab.styles";
import { equ } from "./EquinumerosityLabs.styles";

/**
 * Two berugaq merged into one feast: A ≈ C by f and B ≈ D by g, with A ∩ B = C ∩ D = ∅, give A ∪ B ≈ C ∪ D by
 * laying both sets of cords at once. Let a diner sit at both trays, or a plate serve both, and the union breaks.
 */
export function EquUnionPanel({ config: c, bench }: { config: EquTraysConfig; bench: EquTraysBench }) {
  const u = c.union;
  const { sharedDiner, sharedPlate } = bench.state;
  const first = { dinerIds: map(c.diners, "id"), plateIds: map(c.bowls, "id"), links: u.first };
  const second = secondTray(u.diners, u.plates, u.second, { diner: sharedDiner ? u.sharedDiner : null, plate: sharedPlate ? u.sharedPlate : null });
  const { left, right, links, report } = unionOf(first, second);
  const allDiners = uniqBy([...c.diners, ...u.diners], "id");
  const allPlates = uniqBy([...c.bowls, ...u.plates], "id");
  const marked = [sharedDiner ? u.sharedDiner : "", sharedPlate ? u.sharedPlate : ""];
  const item = (pool: typeof allDiners) => (id: string) => ({ id, text: nameIn(pool, id), mark: includes(marked, id) });
  const verdict = match(report)
    .with({ doubled: [P.string, ...P.array()] }, ({ doubled }) => ({ ok: false, text: fill(u.dinerClashLine, { a: nameIn(allDiners, doubled[0]) }) }))
    .with({ shared: [P._, ...P.array()] }, ({ shared }) => ({
      ok: false,
      text: fill(u.plateClashLine, { b: nameIn(allPlates, shared[0].to), a: nameIn(allDiners, shared[0].from), a2: nameIn(allDiners, shared[0].from2) }),
    }))
    .otherwise(() => ({ ok: report.bijective, text: u.disjointLine }));

  return (
    <div className={equ.panel()}>
      <div className={equ.row()}>
        <button type="button" onClick={bench.toggleSharedDiner} className={lab.toggle({ active: sharedDiner, outlined: true })}>
          <UserRoundPlus className="mr-1 inline h-3.5 w-3.5" /><RichMathText text={u.sharedDinerLabel} />
        </button>
        <button type="button" onClick={bench.toggleSharedPlate} className={lab.toggle({ active: sharedPlate, outlined: true })}>
          <CopyPlus className="mr-1 inline h-3.5 w-3.5" /><RichMathText text={u.sharedPlateLabel} />
        </button>
      </div>
      <EquTrayDiagram
        columns={[
          { caption: u.captions.left, kind: "diner", items: map(left, item(allDiners)) },
          { caption: u.captions.right, kind: "bowl", items: map(right, item(allPlates)) },
        ]}
        arrows={[{ from: 0, to: 1, links, report }]}
      />
      <p className={equ.verdict({ ok: verdict.ok })}><RichMathText text={verdict.text} /></p>
    </div>
  );
}
