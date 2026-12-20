import React from "react";
import { includes, map } from "lodash-es";
import type { GraphHarbor, GraphViewsConfiguration } from "@/data/schema/graphs-lab";
import { BUTTON_TYPE } from "@/components/ui/attributes";
import { LabelledRow } from "./LabelledRow";
import { LAB_BUTTONS } from "./lab-looks";
import { graph } from "./GraphsLabs.styles";

interface GraphHarborPickerProps {
  readonly configuration: GraphViewsConfiguration;
  readonly mapHarbors: GraphHarbor[];
  readonly vertices: string[];
  readonly flipHarbor: (vertex: string) => void;
  readonly clearLabel: string;
  readonly onClear: () => void;
}

/** Puts harbors into the graph or takes them out, and wipes its edges. */
export function GraphHarborPicker({
  configuration,
  mapHarbors,
  vertices,
  flipHarbor,
  clearLabel,
  onClear,
}: GraphHarborPickerProps) {
  const renderHarborButton = ({ id, name }: GraphHarbor) => {
    const flipThisHarbor = () => flipHarbor(id);
    return (
      <button
        key={id}
        type={BUTTON_TYPE}
        onClick={flipThisHarbor}
        className={graph.harborToggle({ on: includes(vertices, id) })}
      >
        {id} · {name}
      </button>
    );
  };

  const harborButtons = map(mapHarbors, renderHarborButton);
  return (
    <LabelledRow className={graph.row()} label={configuration.harborsLabel}>
      {harborButtons}
      <button type={BUTTON_TYPE} onClick={onClear} className={LAB_BUTTONS.outlined}>
        {clearLabel}
      </button>
    </LabelledRow>
  );
}
