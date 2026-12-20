"use client";

import { map } from "lodash-es";
import type { EquinumerosityTraysConfiguration } from "@/data/schema/equinumerosity-lab";
import { RichLine } from "./RichLine";
import { type TrayColumn, type TrayKind } from "./equinumerosity-tray-types";
import { type TrayVerdict } from "./equinumerosity-tray-verdict";
import type { EquinumerosityTraysBench } from "./use-equinumerosity-trays";
import { equinumerosity } from "./EquinumerosityLabs.styles";
import type { EquinumerosityItem } from "@/data/schema/equinumerosity-lab-match";

export interface PanelProps {
  readonly configuration: EquinumerosityTraysConfiguration;
  readonly bench: EquinumerosityTraysBench;
}

const createItem = ({ id, name }: EquinumerosityItem) => ({ id, text: name });

export const column = (
  caption: string,
  kind: TrayKind,
  items: EquinumerosityTraysConfiguration["diners"]
): TrayColumn => ({
  caption,
  kind,
  items: map(items, createItem),
});

interface VerdictsProps {
  readonly items: TrayVerdict[];
}

export const Verdicts = ({ items }: VerdictsProps) => {
  const renderVerdictLine = ({ isOk, text }: TrayVerdict, index: number) => (
    <RichLine key={index} className={equinumerosity.verdict({ ok: isOk })} text={text} />
  );
  const verdictLines = map(items, renderVerdictLine);
  return <div className={equinumerosity.panel()}>{verdictLines}</div>;
};
