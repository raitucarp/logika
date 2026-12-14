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
  title: string;
  from: EquItem[];
  to: EquItem[];
  links: EquLink[];
  /** Slot `{{a}}`: the member whose image is picked. */
  label: string;
  onPick: (from: string, to: string) => void;
}

/** One picker per member of the left tray: which member of the right tray its cord goes to. */
export function EquMapPickers({ title, from, to, links, label, onPick }: EquMapPickersProps) {
  return (
    <div className="space-y-1.5">
      <p className="text-xs font-bold text-ink-muted"><RichMathText text={title} /></p>
      <div className={equ.pickers()}>
        {map(from, (a) => (
          <label key={a.id} className={equ.picker()}>
            <span>{fill(label, { a: a.name })}</span>
            <select value={targets(links, a.id)[0] ?? ""} onChange={(e) => onPick(a.id, e.target.value)} className={equ.select()}>
              {map(to, (b) => <option key={b.id} value={b.id}>{b.name}</option>)}
            </select>
          </label>
        ))}
      </div>
    </div>
  );
}
