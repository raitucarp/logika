"use client";

import React from "react";
import { map } from "lodash-es";
import type { EquItem, EquLink } from "@/data/schema/equinumerosity-lab";
import { RichLine } from "./RichLine";
import { targets } from "./equ-math";
import { fill } from "./inv-math";
import { LAB_STACKS } from "./lab-looks";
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

const EQU_MAP_PICKERS_MAP_TITLE = { className: "text-xs font-bold text-ink-muted" } as const;

/** One picker per member of the left tray: which member of the right tray its cord goes to. */
export function EquMapPickers({ title, from, to, links, label, onPick }: EquMapPickersProps) {
  const pickerRows = map(from, ({ id, name }) => {
    const pickTarget = ({ target }: React.ChangeEvent<HTMLSelectElement, HTMLSelectElement>) => onPick(id, target.value);
    const targetOptions = map(to, ({ id, name }) => (
      <option key={id} value={id}>
        {name}
      </option>
    ));
    const pickedTargetValue = targets(links, id)[0] ?? "";
    return (
      <label key={id} className={equ.picker()}>
        <span>{fill(label, { a: name })}</span>
        <select value={pickedTargetValue} onChange={pickTarget} className={equ.select()}>
          {targetOptions}
        </select>
      </label>
    );
  });
  return (
    <div className={LAB_STACKS.close}>
      <RichLine className={EQU_MAP_PICKERS_MAP_TITLE.className} text={title} />
      <div className={equ.pickers()}>{pickerRows}</div>
    </div>
  );
}
