"use client";

import React from "react";
import { CircleOff } from "lucide-react";
import { difference, find, map, range } from "lodash-es";
import type { EquTraysConfig } from "@/data/schema/equinumerosity-lab";
import { match, P } from "ts-pattern";
import { RichMathText } from "@/components/RichMathText";
import { BUTTON_TYPE } from "@/components/ui/attributes";
import { LabAction } from "./LabAction";
import { RichLine } from "./RichLine";
import { fill } from "./inv-math";
import { ids, missedBy, nameIn, pushList } from "./equ-tray-math";
import { targets } from "./equ-math";
import type { EquTraysBench } from "./use-equ-trays";
import { Verdicts } from "./EquRelationPanels";
import { lab } from "./lab.styles";
import { equ } from "./EquinumerosityLabs.styles";

const EQU_ENUM_PANEL = {
  plainTd: { className: equ.td({ tone: "plain" }) },
  hotTd: { className: equ.td({ tone: "hot" }) },
  okVerdict: { className: equ.verdict({ ok: true }) },
} as const;

interface EnumRowProps {
  readonly head: string;
  readonly moreMark: string;
  readonly children: React.ReactNode;
}

/** One row of the list, which goes on past what is drawn. */
function EnumRow({ head, moreMark, children }: EnumRowProps) {
  return (
    <tr>
      <th className={equ.th()}>
        <RichMathText text={head} />
      </th>
      {children}
      <td {...EQU_ENUM_PANEL.plainTd}>{moreMark}</td>
    </tr>
  );
}

interface EnumTableProps {
  readonly config: EquTraysConfig;
  readonly values: string[];
  readonly pushed: ReturnType<typeof pushList>;
}

/** The positions n, the list e(n) of the diners, and the list f(e(n)) of the plates below it. */
function EnumTable({ config, values, pushed }: EnumTableProps) {
  const { enumHeads, moreMark, diners, plates } = config;
  const indexCells = map(range(1, values.length + 1), (n) => (
    <td key={n} {...EQU_ENUM_PANEL.plainTd}>
      {n}
    </td>
  ));
  const valueCells = map(values, (a, i) => (
    <td key={i} {...EQU_ENUM_PANEL.hotTd}>
      {nameIn(diners, a)}
    </td>
  ));
  const pushedCells = map(pushed, (b, i) => {
    const pushedClassName = equ.td({ tone: b === null ? "miss" : "new" });
    const pushedText = b === null ? moreMark : nameIn(plates, b);
    return (
      <td key={i} className={pushedClassName}>
        {pushedText}
      </td>
    );
  });
  return (
    <div className={equ.scroll()}>
      <table className={equ.table()}>
        <tbody>
          <EnumRow head={enumHeads.n} moreMark={moreMark}>
            {indexCells}
          </EnumRow>
          <EnumRow head={enumHeads.a} moreMark={moreMark}>
            {valueCells}
          </EnumRow>
          <EnumRow head={enumHeads.b} moreMark={moreMark}>
            {pushedCells}
          </EnumRow>
        </tbody>
      </table>
    </div>
  );
}

/**
 * Enumerability carries over: a list e(1), e(2), … of the diners, pushed through f, is the list f(e(1)),
 * f(e(2)), … of the plates; every plate shows up because f is surjective. And an empty tray forces an empty one.
 */
export function EquEnumPanel({ config: c, bench }: { readonly config: EquTraysConfig; readonly bench: EquTraysBench }) {
  const { f, enumId, isEmptyCase } = bench.state;
  const preset = find(c.enumPresets, { id: enumId }) ?? c.enumPresets[0];
  const values = preset?.values ?? [];
  const pushed = pushList(values, f);
  const missed = missedBy(pushed, c.plates);
  const fe = `$${c.tex.fe}$`;
  const gaps: { forgot?: string; miss?: string } = { forgot: difference(ids(c.diners), values)[0], miss: missed[0] };
  const verdict = match(gaps)
    .with({ forgot: P.string }, ({ forgot: a }) => ({
      isOk: false,
      text: fill(c.enumNotOntoLine, { a: nameIn(c.diners, a), b: nameIn(c.plates, targets(f, a)[0]) }),
    }))
    .with({ miss: P.string }, ({ miss }) => ({ isOk: false, text: fill(c.enumMissLine, { fe, b: nameIn(c.plates, miss) }) }))
    .otherwise(() => ({ isOk: true, text: fill(c.enumCoversLine, { fe }) }));

  const presetButtons = map(c.enumPresets, ({ id, label }) => {
    const pickPreset = () => bench.pickEnum(id);
    const presetButtonClassName = lab.toggle({ active: !isEmptyCase && id === preset?.id, outlined: true });
    return (
      <button key={id} type={BUTTON_TYPE} onClick={pickPreset} className={presetButtonClassName}>
        <RichMathText text={label} />
      </button>
    );
  });
  const presetNoteText = preset?.note ?? "";
  const enumBody = isEmptyCase ? (
    <RichLine className={EQU_ENUM_PANEL.okVerdict.className} text={c.emptyLine} />
  ) : (
    <>
      <RichLine className={equ.note()} text={presetNoteText} />
      <EnumTable config={c} values={values} pushed={pushed} />
      <Verdicts items={[verdict]} />
    </>
  );
  const emptyButtonClassName = lab.toggle({ active: isEmptyCase, outlined: true });
  return (
    <div className={equ.panel()}>
      <div className={equ.row()}>
        {presetButtons}
        <LabAction icon={CircleOff} label={c.emptyLabel} onClick={bench.toggleEmpty} className={emptyButtonClassName} />
      </div>
      {enumBody}
      <RichLine className={equ.note()} text={c.reverseLine} />
    </div>
  );
}
