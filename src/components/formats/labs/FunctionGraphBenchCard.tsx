"use client";

import { useMemo, useState } from "react";
import { find, includes, map, size } from "lodash-es";
import type { FunctionGraphMember, FunctionGraphFunctionPreset } from "@/data/schema/function-graphs-lab";
import { RichMathText } from "@/components/RichMathText";
import { BUTTON_TYPE } from "@/components/ui/attributes";
import { LabelledRow } from "./LabelledRow";
import { RichLine } from "./RichLine";
import { FunctionGraphBenchReadout } from "./FunctionGraphBenchReadout";
import { imageOf, inOrder, mergedRows, restrictTo, toggleMember } from "./function-graph-graph-math";
import { toDots } from "./function-graph-dots";
import { LabCard } from "./LabCard";
import { LAB_BUTTONS, LAB_TONES } from "./lab-looks";
import { lab } from "./lab.styles";
import { functionGraph } from "./FunctionGraphsLabs.styles";
import { BenchViews } from "./FunctionGraphBenchCard-parts";
import type { FunctionGraphBenchCardProps, MemberPickerProps } from "./function-graph-bench-card-types";

/** Choose the members of the subset A. */
function MemberPicker({ domain, setPicked, chosen, isWhole, configuration, pickAll, pickNone }: MemberPickerProps) {
  const renderMemberButton = ({ id, name }: FunctionGraphMember) => {
    const toggleThisMember = () => {
      const togglePickedMember = (current: string[]) => toggleMember(current, id);
      return setPicked(togglePickedMember);
    };
    const memberButtonClassName = lab.memberToggle({
      active: includes(chosen, id),
      fill: "secondary",
      shape: "letter",
    });
    return (
      <button key={id} type={BUTTON_TYPE} title={name} onClick={toggleThisMember} className={memberButtonClassName}>
        {id}
      </button>
    );
  };
  const memberButtons = map(domain, renderMemberButton);
  const allButtonClassName = lab.toggle({ outlined: true, active: isWhole });
  return (
    <div className={functionGraph.row()}>
      <span className={lab.label()}>
        <RichMathText text={configuration.subsetLabel} />
      </span>
      {memberButtons}
      <button type={BUTTON_TYPE} onClick={pickAll} className={allButtonClassName}>
        {configuration.allLabel}
      </button>
      <button type={BUTTON_TYPE} onClick={pickNone} className={LAB_BUTTONS.outlined}>
        {configuration.noneLabel}
      </button>
    </div>
  );
}

/** Lab 2 · choose C ⊆ A by its columns: the restriction keeps the dots of C, the image lights the rows they reach. */
export function FunctionGraphBenchCard({ configuration, domain, codomain, names, copy }: FunctionGraphBenchCardProps) {
  const [mappingId, setMappingId] = useState(configuration.functions[0]?.id ?? "");
  const [picked, setPicked] = useState<string[]>(configuration.startSubset);

  const domainIds = useMemo(() => map(domain, "id"), [domain]);
  const rowIds = useMemo(() => map(codomain, "id"), [codomain]);
  const preset = find(configuration.functions, { id: mappingId }) ?? configuration.functions[0];
  const dots = useMemo(() => toDots(preset.dots), [preset]);
  const chosen = inOrder(domainIds, picked);
  const kept = restrictTo(dots, chosen);
  const image = imageOf(rowIds, dots, chosen);
  const isWhole = size(chosen) === size(domainIds);
  const renderFunctionButton = ({ id, label }: FunctionGraphFunctionPreset) => {
    const chooseFunction = () => setMappingId(id);
    return (
      <button key={id} type={BUTTON_TYPE} onClick={chooseFunction} className={lab.toggle({ active: id === preset.id })}>
        <RichMathText text={label} />
      </button>
    );
  };

  const functionButtons = map(configuration.functions, renderFunctionButton);

  const pickAll = () => setPicked(domainIds);
  const pickNone = () => setPicked([]);

  const toggleColumn = (x: string) => {
    const togglePickedColumn = (current: string[]) => toggleMember(current, x);
    return setPicked(togglePickedColumn);
  };

  return (
    <LabCard tone={LAB_TONES.secondary} heading={configuration}>
      <LabelledRow className={functionGraph.row()} label={configuration.functionsLabel}>
        {functionButtons}
      </LabelledRow>
      <RichLine className={functionGraph.note()} text={preset.note} />

      <MemberPicker
        domain={domain}
        setPicked={setPicked}
        chosen={chosen}
        isWhole={isWhole}
        configuration={configuration}
        pickAll={pickAll}
        pickNone={pickNone}
      />

      <div className={functionGraph.layout()}>
        <BenchViews
          dots={dots}
          chosen={chosen}
          image={image}
          domain={domain}
          codomain={codomain}
          copy={copy}
          toggleColumn={toggleColumn}
          configuration={configuration}
          kept={kept}
          names={names}
        />
        <FunctionGraphBenchReadout
          configuration={configuration}
          names={names}
          chosen={chosen}
          kept={kept}
          image={image}
          merged={mergedRows(rowIds, dots, chosen)}
          isWhole={isWhole}
        />
      </div>
    </LabCard>
  );
}
