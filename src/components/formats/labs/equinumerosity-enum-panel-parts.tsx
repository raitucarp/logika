import React from "react";
import { map, range } from "lodash-es";
import type { EquinumerosityTraysConfiguration } from "@/data/schema/equinumerosity-lab";
import { RichMathText } from "@/components/RichMathText";
import { nameIn, pushList } from "./equinumerosity-tray-math";
import { equinumerosity } from "./EquinumerosityLabs.styles";

export const EQUINUMEROSITY_ENUM_PANEL = {
  plainCell: { className: equinumerosity.td({ tone: "plain" }) },
  hotCell: { className: equinumerosity.td({ tone: "hot" }) },
  okVerdict: { className: equinumerosity.verdict({ ok: true }) },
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
      <th className={equinumerosity.th()}>
        <RichMathText text={head} />
      </th>
      {children}
      <td {...EQUINUMEROSITY_ENUM_PANEL.plainCell}>{moreMark}</td>
    </tr>
  );
}

interface EnumTableProps {
  readonly configuration: EquinumerosityTraysConfiguration;
  readonly values: string[];
  readonly pushed: ReturnType<typeof pushList>;
}

const renderIndexCell = (index: number) => (
  <td key={index} {...EQUINUMEROSITY_ENUM_PANEL.plainCell}>
    {index}
  </td>
);

/** The positions n, the list e(n) of the diners, and the list f(e(n)) of the plates below it. */
export function EnumTable({ configuration, values, pushed }: EnumTableProps) {
  const { enumHeads, moreMark, diners, plates } = configuration;
  const indexCells = map(range(1, values.length + 1), renderIndexCell);
  const renderValueCell = (value: string, index: number) => (
    <td key={index} {...EQUINUMEROSITY_ENUM_PANEL.hotCell}>
      {nameIn(diners, value)}
    </td>
  );
  const valueCells = map(values, renderValueCell);
  const renderPushedCell = (plateId: string, index: number) => {
    const pushedClassName = equinumerosity.td({ tone: plateId === null ? "miss" : "new" });
    const pushedText = plateId === null ? moreMark : nameIn(plates, plateId);
    return (
      <td key={index} className={pushedClassName}>
        {pushedText}
      </td>
    );
  };
  const pushedCells = map(pushed, renderPushedCell);
  return (
    <div className={equinumerosity.scroll()}>
      <table className={equinumerosity.table()}>
        <tbody>
          <EnumRow head={enumHeads.number} moreMark={moreMark}>
            {indexCells}
          </EnumRow>
          <EnumRow head={enumHeads.firstSet} moreMark={moreMark}>
            {valueCells}
          </EnumRow>
          <EnumRow head={enumHeads.secondSet} moreMark={moreMark}>
            {pushedCells}
          </EnumRow>
        </tbody>
      </table>
    </div>
  );
}
