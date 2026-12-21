import React from "react";
import { match, P } from "ts-pattern";
import type { CssVariableStyle } from "@/lib/css-variables";
import { heroLabel as heroLabelStyles } from "./HeroLabels.styles";
import { familyColor, heroLabels, type HeroLabel } from "./heroLayers";
import { indexOf, filter, map } from "lodash-es";

type LabelState = "idle" | "on" | "off";

/** The drawing is a single point that its lines spill out of. */
const LEADER_CANVAS = { width: "1", height: "1", overflow: "visible" } as const;
const LEADER_START = { x1: "0", y1: "0" } as const;
const PHONE_LINE_CLASS_NAME = heroLabelStyles.line({ at: "phone" });
const LAPTOP_LINE_CLASS_NAME = heroLabelStyles.line({ at: "laptop" });

type ScreenChoice = "p" | "l";

/** Offsets as CSS variables for one screen size: `p` for phones, `l` for laptops (the styles switch at lg). */
const offsetVariables = (screen: ScreenChoice, [deltaX, deltaY]: number[]): CssVariableStyle => ({
  [`--${screen}x`]: `${deltaX}px`,
  [`--${screen}y`]: `${deltaY}px`,
  [`--${screen}t`]: deltaX < 0 ? "-100%" : "0%",
});

/** The phone set, then the laptop set; a label with no phone offset uses its laptop one on phones too. */
const offsets = (to: number[], phoneTo?: number[]): CssVariableStyle => ({
  ...offsetVariables("p", phoneTo ?? to),
  ...offsetVariables("l", to),
});

/** Each label its own slow sway (see .hero-label in globals.css), so the set never moves in step. */
const sway = (labelIndex: number): CssVariableStyle => ({
  "--sway-t": `${3.4 + (labelIndex % 5) * 0.55}s`,
  "--sway-d": `-${((labelIndex * 1.37) % 4).toFixed(2)}s`,
});

const whenNothingHovered = () => "idle" as const;
const whenHovered = () => "on" as const;
const whenOtherHovered = () => "off" as const;

/** Idle while nothing is hovered; otherwise lit if it is the hovered label, dimmed if not. */
const stateOf = (id: string, active: HeroLabel | null): LabelState =>
  match(active)
    .with(null, whenNothingHovered)
    .with({ id }, whenHovered)
    .with(P.nonNullable, whenOtherHovered)
    .exhaustive();

interface Props {
  readonly layer: string;
  readonly active: HeroLabel | null;
  readonly onHover: (label: HeroLabel | null) => void;
}

interface LabelTagProps extends Omit<Props, "layer"> {
  readonly label: HeroLabel;
}

type LeaderLinesProps = Pick<HeroLabel, "to" | "phoneTo"> & { readonly state: LabelState };

/** The faint line from the element to its tag, one for each screen size. */
function LeaderLines({ to, phoneTo, state }: LeaderLinesProps) {
  const [phoneX, phoneY] = phoneTo ?? to;
  const [laptopX, laptopY] = to;
  return (
    <svg className={heroLabelStyles.leader({ state })} {...LEADER_CANVAS}>
      <line className={PHONE_LINE_CLASS_NAME} {...LEADER_START} x2={phoneX} y2={phoneY} />
      <line className={LAPTOP_LINE_CLASS_NAME} {...LEADER_START} x2={laptopX} y2={laptopY} />
    </svg>
  );
}

function LabelTag({ label, active, onHover }: LabelTagProps) {
  const {
    id,
    at: [x, y],
    to,
    phoneTo,
    family,
    text,
  } = label;
  const state = stateOf(id, active);
  const hasPhoneSpot = Boolean(phoneTo);
  const tagStyle: CssVariableStyle = {
    left: `${x}%`,
    top: `${y}%`,
    "--family": familyColor(family),
    ...offsets(to, phoneTo),
    ...sway(indexOf(heroLabels, label)),
  };
  const handlePointerEnter = () => onHover(label);
  const handlePointerLeave = () => onHover(null);
  return (
    <span
      className={heroLabelStyles.root({ phone: hasPhoneSpot, state })}
      style={tagStyle}
      onPointerEnter={handlePointerEnter}
      onPointerLeave={handlePointerLeave}
    >
      <LeaderLines to={to} phoneTo={phoneTo} state={state} />
      <span className={heroLabelStyles.dot({ state })} />
      <span className={heroLabelStyles.text({ state })}>{text}</span>
    </span>
  );
}

/** The concept each element of one panorama layer stands for, with a faint leader line to it.
 * Hovering a tag spotlights its element (see HeroSpotlight). */
export function HeroLabels({ layer, active, onHover }: Props) {
  const isLabelLayerOfLayer = ({ layer: labelLayer }: HeroLabel) => labelLayer === layer;
  const layerLabels = filter(heroLabels, isLabelLayerOfLayer);
  const renderLabel = (label: HeroLabel) => <LabelTag key={label.id} label={label} active={active} onHover={onHover} />;
  const labelTags = map(layerLabels, renderLabel);
  return <>{labelTags}</>;
}
