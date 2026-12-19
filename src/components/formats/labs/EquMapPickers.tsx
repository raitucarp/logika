"use client";

import React from "react";
import { map } from "lodash-es";
import type { EquItem, EquLink } from "@/data/schema/equinumerosity-lab";
import { RichMathText } from "@/components/RichMathText";
import { targets } from "./equ-math";
import { fill } from "./inv-math";
import { equ } from "./EquinumerosityLabs.styles";

interface EquMapPickersProps {
  /** Inline name of the map, e.g. `$f$`. */
  readonly title: string;
  readonly from: EquItem[];
  readonly to: EquItem[];
  readonly links: EquLink[];
  /** Slot `{{a}}`: the member whose image is picked. */
  readonly label: string;
  readonly onPick: (from: string, to: string) => void;
}

/** One picker per member of the left tray: which member of the right tray its cord goes to. */
export function EquMapPickers({ title, from, to, links, label, onPick }: EquMapPickersProps) {
  const pickerRows = map(from, ({ id, name }) => {
    const pickTarget = ({ target }: React.ChangeEvent<HTMLSelectElement, HTMLSelectElement>) => onPick(id, target.value);
    const targetOptions = map(to, ({ id, name }) => <option key={id} value={id}>{name}</option>);
    return (
      <label key={id} className={equ.picker()}>
        <span>{fill(label, { a: name })}</span>
        <select value={targets(links, id)[0] ?? ""} onChange={pickTarget} className={equ.select()}>
          {targetOptions}
        </select>
      </label>
    );
  });
  return (
    <div className="space-y-1.5">
      <p className="text-xs font-bold text-ink-muted"><RichMathText text={title} /></p>
      <div className={equ.pickers()}>
        {pickerRows}
      </div>
    </div>
  );
}
