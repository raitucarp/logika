"use client";

import React from "react";
import { CircleOff } from "lucide-react";
import { difference, find, map, range } from "lodash-es";
import type { EquTraysConfig } from "@/data/schema/equinumerosity-lab";
import { match, P } from "ts-pattern";
import { RichMathText } from "@/components/RichMathText";
import { fill } from "./inv-math";
import { ids, missedBy, nameIn, pushList } from "./equ-tray-math";
import { targets } from "./equ-math";
import type { EquTraysBench } from "./use-equ-trays";
import { Verdicts } from "./EquRelationPanels";
import { lab } from "./lab.styles";
import { equ } from "./EquinumerosityLabs.styles";

/**
 * Enumerability carries over: a list e(1), e(2), … of the diners, pushed through f, is the list f(e(1)),
 * f(e(2)), … of the plates; every plate shows up because f is surjective. And an empty tray forces an empty one.
 */
export function EquEnumPanel({ config: c, bench }: { config: EquTraysConfig; bench: EquTraysBench }) {
  const { f, enumId, empty } = bench.state;
  const preset = find(c.enumPresets, { id: enumId }) ?? c.enumPresets[0];
  const values = preset?.values ?? [];
  const pushed = pushList(values, f);
  const missed = missedBy(pushed, c.plates);
  const fe = `$${c.tex.fe}$`;
  const gaps: { forgot?: string; miss?: string } = { forgot: difference(ids(c.diners), values)[0], miss: missed[0] };
  const verdict = match(gaps)
    .with({ forgot: P.string }, ({ forgot: a }) => ({ ok: false, text: fill(c.enumNotOntoLine, { a: nameIn(c.diners, a), b: nameIn(c.plates, targets(f, a)[0]) }) }))
    .with({ miss: P.string }, ({ miss }) => ({ ok: false, text: fill(c.enumMissLine, { fe, b: nameIn(c.plates, miss) }) }))
    .otherwise(() => ({ ok: true, text: fill(c.enumCoversLine, { fe }) }));

  return (
    <div className={equ.panel()}>
      <div className={equ.row()}>
        {map(c.enumPresets, (p) => (
          <button key={p.id} type="button" onClick={() => bench.pickEnum(p.id)} className={lab.toggle({ active: !empty && p.id === preset?.id, outlined: true })}>
            <RichMathText text={p.label} />
          </button>
        ))}
        <button type="button" onClick={bench.toggleEmpty} className={lab.toggle({ active: empty, outlined: true })}>
          <CircleOff className="mr-1 inline h-3.5 w-3.5" />{c.emptyLabel}
        </button>
      </div>
      {empty ? (
        <p className={equ.verdict({ ok: true })}><RichMathText text={c.emptyLine} /></p>
      ) : (
        <>
          <p className={equ.note()}><RichMathText text={preset?.note ?? ""} /></p>
          <div className={equ.scroll()}>
            <table className={equ.table()}>
              <tbody>
                <tr>
                  <th className={equ.th()}><RichMathText text={c.enumHeads.n} /></th>
                  {map(range(1, values.length + 1), (n) => <td key={n} className={equ.td({ tone: "plain" })}>{n}</td>)}
                  <td className={equ.td({ tone: "plain" })}>{c.moreMark}</td>
                </tr>
                <tr>
                  <th className={equ.th()}><RichMathText text={c.enumHeads.a} /></th>
                  {map(values, (a, i) => <td key={i} className={equ.td({ tone: "hot" })}>{nameIn(c.diners, a)}</td>)}
                  <td className={equ.td({ tone: "plain" })}>{c.moreMark}</td>
                </tr>
                <tr>
                  <th className={equ.th()}><RichMathText text={c.enumHeads.b} /></th>
                  {map(pushed, (b, i) => <td key={i} className={equ.td({ tone: b === null ? "miss" : "new" })}>{b === null ? c.moreMark : nameIn(c.plates, b)}</td>)}
                  <td className={equ.td({ tone: "plain" })}>{c.moreMark}</td>
                </tr>
              </tbody>
            </table>
          </div>
          <Verdicts items={[verdict]} />
        </>
      )}
      <p className={equ.note()}><RichMathText text={c.reverseLine} /></p>
    </div>
  );
}
