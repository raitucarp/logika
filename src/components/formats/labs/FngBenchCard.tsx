"use client";

import React, { useMemo, useState } from "react";
import { find, includes, map, size } from "lodash-es";
import type { FngBenchConfig, FngGridCopy, FngMember, FngNames } from "@/data/schema/function-graphs-lab";
import { RichMathText } from "@/components/RichMathText";
import { BUTTON_TYPE } from "@/components/ui/attributes";
import { LabelledRow } from "./LabelledRow";
import { RichLine } from "./RichLine";
import { FngBenchReadout } from "./FngBenchReadout";
import { imageOf, inOrder, mergedRows, restrictTo, toDots, toggleMember } from "./fng-graph-math";
import { LabCard } from "./LabCard";
import { LAB_BUTTONS, LAB_TONES } from "./lab-looks";
import { lab } from "./lab.styles";
import { fng } from "./FunctionGraphsLabs.styles";
import { BenchViews } from "./FngBenchCard-parts";

interface FngBenchCardProps {
  readonly config: FngBenchConfig;
  readonly domain: FngMember[];
  readonly codomain: FngMember[];
  readonly names: FngNames;
  readonly copy: FngGridCopy;
}

interface MemberPickerProps {
  readonly domain: FngMember[];
  readonly setPicked: React.Dispatch<React.SetStateAction<string[]>>;
  readonly chosen: string[];
  readonly isWhole: boolean;
  readonly config: FngBenchConfig;
  readonly pickAll: () => void;
  readonly pickNone: () => void;
}

/** Choose the members of the subset A. */
function MemberPicker({ domain, setPicked, chosen, isWhole, config, pickAll, pickNone }: MemberPickerProps) {
  const memberButtons = map(domain, ({ id, name }) => {
    const toggleThisMember = () => setPicked((p) => toggleMember(p, id));
    const memberButtonClassName = lab.memberToggle({ active: includes(chosen, id), fill: "secondary", shape: "letter" });
    return (
      <button key={id} type={BUTTON_TYPE} title={name} onClick={toggleThisMember} className={memberButtonClassName}>
        {id}
      </button>
    );
  });
  const allButtonClassName = lab.toggle({ outlined: true, active: isWhole });
  return (
    <div className={fng.row()}>
      <span className={lab.label()}>
        <RichMathText text={config.subsetLabel} />
      </span>
      {memberButtons}
      <button type={BUTTON_TYPE} onClick={pickAll} className={allButtonClassName}>
        {config.allLabel}
      </button>
      <button type={BUTTON_TYPE} onClick={pickNone} className={LAB_BUTTONS.outlined}>
        {config.noneLabel}
      </button>
    </div>
  );
}

/** Lab 2 · choose C ⊆ A by its columns: the restriction keeps the dots of C, the image lights the rows they reach. */
export function FngBenchCard({ config, domain, codomain, names, copy }: FngBenchCardProps) {
  const [fnId, setFnId] = useState(config.functions[0]?.id ?? "");
  const [picked, setPicked] = useState<string[]>(config.startC);

  const domainIds = useMemo(() => map(domain, "id"), [domain]);
  const rowIds = useMemo(() => map(codomain, "id"), [codomain]);
  const fn = find(config.functions, { id: fnId }) ?? config.functions[0];
  const dots = useMemo(() => toDots(fn.dots), [fn]);
  const chosen = inOrder(domainIds, picked);
  const kept = restrictTo(dots, chosen);
  const image = imageOf(rowIds, dots, chosen);
  const isWhole = size(chosen) === size(domainIds);

  const functionButtons = map(config.functions, ({ id, label }) => {
    const chooseFunction = () => setFnId(id);
    return (
      <button key={id} type={BUTTON_TYPE} onClick={chooseFunction} className={lab.toggle({ active: id === fn.id })}>
        <RichMathText text={label} />
      </button>
    );
  });

  const pickAll = () => setPicked(domainIds);
  const pickNone = () => setPicked([]);

  const toggleColumn = (x: string) => setPicked((p) => toggleMember(p, x));

  return (
    <LabCard tone={LAB_TONES.secondary} heading={config}>
      <LabelledRow className={fng.row()} label={config.functionsLabel}>
        {functionButtons}
      </LabelledRow>
      <RichLine className={fng.note()} text={fn.note} />

      <MemberPicker
        domain={domain}
        setPicked={setPicked}
        chosen={chosen}
        isWhole={isWhole}
        config={config}
        pickAll={pickAll}
        pickNone={pickNone}
      />

      <div className={fng.layout()}>
        <BenchViews
          dots={dots}
          chosen={chosen}
          image={image}
          domain={domain}
          codomain={codomain}
          copy={copy}
          toggleColumn={toggleColumn}
          config={config}
          kept={kept}
          names={names}
        />
        <FngBenchReadout
          config={config}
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
