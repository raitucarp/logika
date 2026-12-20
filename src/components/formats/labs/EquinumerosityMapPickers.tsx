"use client";

import React from "react";
import { map } from "lodash-es";
import type { EquinumerosityItem, EquinumerosityLink } from "@/data/schema/equinumerosity-lab";
import { RichLine } from "./RichLine";
import { targets } from "./equinumerosity-links";
import { fill } from "./inverse-math-text";
import { LAB_STACKS } from "./lab-looks";
import { equinumerosity } from "./EquinumerosityLabs.styles";

interface EquinumerosityMapPickersProps {
  /** Inline name of the map, e.g. `$f$`. */
  readonly title: string;
  readonly from: EquinumerosityItem[];
  readonly to: EquinumerosityItem[];
  readonly links: EquinumerosityLink[];
  /** Slot `{{a}}`: the member whose image is picked. */
  readonly label: string;
  readonly onPick: (from: string, to: string) => void;
}

const EQUINUMEROSITY_MAP_PICKERS_MAP_TITLE = { className: "text-xs font-bold text-ink-muted" } as const;

/** One picker per member of the left tray: which member of the right tray its cord goes to. */
export function EquinumerosityMapPickers({ title, from, to, links, label, onPick }: EquinumerosityMapPickersProps) {
  const renderPickerRow = ({ id, name }: EquinumerosityItem) => {
    const pickTarget = ({ target }: React.ChangeEvent<HTMLSelectElement, HTMLSelectElement>) =>
      onPick(id, target.value);
    const renderTargetOption = ({ id, name }: EquinumerosityItem) => (
      <option key={id} value={id}>
        {name}
      </option>
    );
    const targetOptions = map(to, renderTargetOption);
    const pickedTargetValue = targets(links, id)[0] ?? "";
    return (
      <label key={id} className={equinumerosity.picker()}>
        <span>{fill(label, { a: name })}</span>
        <select value={pickedTargetValue} onChange={pickTarget} className={equinumerosity.select()}>
          {targetOptions}
        </select>
      </label>
    );
  };
  const pickerRows = map(from, renderPickerRow);
  return (
    <div className={LAB_STACKS.close}>
      <RichLine className={EQUINUMEROSITY_MAP_PICKERS_MAP_TITLE.className} text={title} />
      <div className={equinumerosity.pickers()}>{pickerRows}</div>
    </div>
  );
}
