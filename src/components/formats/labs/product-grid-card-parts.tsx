import React from "react";
import { map } from "lodash-es";
import { surface } from "@/components/ui/recipes";
import { BUTTON_TYPE } from "@/components/ui/attributes";
import { pairTex, toggleMember } from "./pairs-math";
import { LAB_LOOKS } from "./lab-looks";
import { lab } from "./lab.styles";

export const PRODUCT_GRID_CARD = {
  memberBox: { className: surface({ variant: "canvas", radius: "2xl", padding: "sm", className: "space-y-2.5" }) },
  listingBox: { className: surface({ variant: "elevated", radius: "2xl", padding: "sm" }) },
} as const;

interface SetPickerProps {
  readonly label: string;
  readonly axis: "setA" | "setB";
  readonly universe: string[];
  readonly list: string[];
  readonly set: React.Dispatch<React.SetStateAction<string[]>>;
}

/** One factor of the product, its members to switch on and off. */
function SetPicker({ label, axis, universe, list, set }: SetPickerProps) {
  const renderMemberToggle = (item: string) => {
    const toggleItem = () => {
      const toggleFactorMember = (previous: string[]) => toggleMember(previous, item);
      return set(toggleFactorMember);
    };
    const memberButtonClassName = lab.memberToggle({ active: list.includes(item), shape: "mono", fill: axis });
    return (
      <button key={item} type={BUTTON_TYPE} onClick={toggleItem} className={memberButtonClassName}>
        {item}
      </button>
    );
  };
  const memberToggles = universe.map(renderMemberToggle);
  return (
    <div {...PRODUCT_GRID_CARD.memberBox}>
      <div className={lab.setLabel({ set: axis })}>{label}</div>
      <div className={LAB_LOOKS.wrappingRow}>{memberToggles}</div>
    </div>
  );
}

const writePairTex = ([x, y]: readonly [string, string]) => pairTex(x, y);

export const createPair = (row: (readonly [string, string])[]) => map(row, writePairTex);

export const toggleSwappedForToggleSwapped = (wasSwapped: boolean) => !wasSwapped;

export const renderPicker = (picker: SetPickerProps) => <SetPicker key={picker.axis} {...picker} />;
