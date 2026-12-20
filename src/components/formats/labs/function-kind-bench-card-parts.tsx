import { difference, filter, find, includes, map } from "lodash-es";
import type { FunctionKindBenchConfiguration, FunctionKindMember } from "@/data/schema/function-kinds-lab";
import { BUTTON_TYPE } from "@/components/ui/attributes";
import { LabelledRow } from "./LabelledRow";
import { FunctionKindArrowDiagram } from "./FunctionKindArrowDiagram";
import { fill, nameOf, type KindVerdict } from "./function-kind-kind-math";
import { useFunctionKindBench, type BenchState } from "./use-function-kind-bench";
import { prop } from "./PropertiesLabs.styles";
import { functionKind } from "./FunctionKindsLabs.styles";

interface MaterialBoardProps {
  readonly state: BenchState;
  readonly range: string[];
  readonly rugs: FunctionKindMember[];
  readonly configuration: FunctionKindBenchConfiguration;
  readonly dancers: FunctionKindMember[];
  readonly bench: ReturnType<typeof useFunctionKindBench>;
  readonly shown: string[];
  readonly verdict: KindVerdict;
}

/** The number of dancers, and the arrows from dancers to mats. */
export function MaterialBoard({
  state,
  range,
  rugs,
  configuration,
  dancers,
  bench,
  shown,
  verdict,
}: MaterialBoardProps) {
  const pick = (ids: string[], pool: FunctionKindMember[]) => {
    const isInIds = ({ id }: FunctionKindMember) => includes(ids, id);
    return filter(pool, isInIds);
  };
  const order = (ids: string[], pool: FunctionKindMember[]) => {
    const findMember = (id: string) => find(pool, { id }) ?? { id, name: id };
    return map(ids, findMember);
  };
  const stepper = (label: string, onClick: VoidFunction, isDisabled: boolean) => (
    <button type={BUTTON_TYPE} onClick={onClick} disabled={isDisabled} className={functionKind.stepper()}>
      {label}
    </button>
  );
  const rolledWovenMaterials = state.isRolled ? pick(difference(state.places, range), rugs) : [];
  const graphHint = state.selected
    ? fill(configuration.selectedTemplate, { name: nameOf(dancers, state.selected) })
    : configuration.pickHint;
  return (
    <div className={prop.panel()}>
      <LabelledRow className={functionKind.sizeRow()} label={configuration.sizeLabel}>
        {stepper(configuration.removeDancerLabel, bench.removeDancer, state.dancers.length <= 1)}
        {stepper(configuration.addDancerLabel, bench.addDancer, !bench.canAddDancer)}
        {stepper(configuration.removeRugLabel, bench.removeMaterial, state.isRolled || state.places.length <= 1)}
        {stepper(configuration.addRugLabel, bench.addMaterial, !bench.canAddMaterial)}
      </LabelledRow>
      <div className={prop.graphFrame()}>
        <FunctionKindArrowDiagram
          dancers={order(state.dancers, dancers)}
          rugs={order(shown, rugs)}
          rolled={rolledWovenMaterials}
          assignment={state.assignment}
          verdict={verdict}
          domainLabel={configuration.domainLabel}
          codomainLabel={configuration.codomainLabel}
          selected={state.selected}
          onDancer={bench.clickDancer}
          onRug={bench.clickMaterial}
        />
        <p className={prop.graphHint()}>{graphHint}</p>
      </div>
    </div>
  );
}
