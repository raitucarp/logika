import React, { useEffect } from "react";
import { Environment, Lightformer } from "@react-three/drei";
import { DALUANG_COLORS, DALUANG_LIGHT } from "./palette";
import { PAPER_EDGE_UNIFORM } from "./paper-edge";
import { useStyleTrial } from "./style-trial";
import { ThreeSetup } from "./three-setup";

type LightPanel = React.ComponentProps<typeof Lightformer>;
type Turn = [number, number, number];

interface DaluangAtmosphereProps {
  /** How far the camera stands from the centre of the scene; the fog starts there. */
  readonly viewDistance: number;
}

const BACKGROUND_ATTACH = "background";
const FOG_ATTACH = "fog";
const BACKGROUND_ARGUMENTS = [DALUANG_COLORS.paper] as const;
/** Far things fade into the paper, the way an ink drawing thins toward its edge: from just past the scene's centre to
 * this far behind it. */
const FOG_FRONT = 1;
const FOG_DEPTH = 24;
/** Reflections come from the scene's own mood, drawn here, so no picture of a sky has to be downloaded. */
const REFLECTION_RESOLUTION = 256;
/** Reflections tint metal and glass; they must not fill every shadow and flatten the scene. */
const REFLECTION_STRENGTH = 0.45;
const SUN_PANEL: LightPanel = {
  form: "rect",
  intensity: 3,
  color: DALUANG_LIGHT.sun,
  position: [5, 6, 3],
  scale: [6, 3, 1],
};
const SKY_PANEL: LightPanel = {
  form: "rect",
  intensity: 1.2,
  color: DALUANG_LIGHT.sky,
  position: [0, 8, 0],
  scale: [12, 12, 1],
};
const SHADE_PANEL: LightPanel = {
  form: "rect",
  intensity: 0.8,
  color: DALUANG_COLORS.nila,
  position: [-6, 2, -4],
  scale: [8, 4, 1],
};
const SKY_PANEL_ROTATION: Turn = [Math.PI / 2, 0, 0];
/** Warm light bounced up from sunlit ground, so the underside of metal never turns black. */
const GROUND_PANEL: LightPanel = {
  form: "rect",
  intensity: 1.4,
  color: DALUANG_LIGHT.bounce,
  position: [0, -4, 0],
  scale: [16, 16, 1],
};
const GROUND_PANEL_ROTATION: Turn = [-Math.PI / 2, 0, 0];

const PaperSky = () => <color attach={BACKGROUND_ATTACH} args={BACKGROUND_ARGUMENTS} />;

const PaperFog = ({ viewDistance }: DaluangAtmosphereProps) => {
  const fogArguments: [string, number, number] = [
    DALUANG_COLORS.paper,
    viewDistance + FOG_FRONT,
    viewDistance + FOG_DEPTH,
  ];
  return <fog attach={FOG_ATTACH} args={fogArguments} />;
};

/** Soft panels of sun, sky and indigo that metal, glass and water reflect. */
const MoodReflections = () => (
  <Environment resolution={REFLECTION_RESOLUTION} environmentIntensity={REFLECTION_STRENGTH}>
    <Lightformer {...SUN_PANEL} />
    <Lightformer {...SKY_PANEL} rotation={SKY_PANEL_ROTATION} />
    <Lightformer {...SHADE_PANEL} />
    <Lightformer {...GROUND_PANEL} rotation={GROUND_PANEL_ROTATION} />
  </Environment>
);

const tearNoPaper = () => ThreeSetup.setUniform(PAPER_EDGE_UNIFORM, 0);

/** The air of every Realisme Daluang scene: paper sky, paper fog and reflections drawn from the scene's light. With
 * the paper edge on, there is no sky and no fog: the page itself shows around a world that dissolves into it. */
export function DaluangAtmosphere({ viewDistance }: DaluangAtmosphereProps) {
  const { hasPaperEdge } = useStyleTrial();
  const switchPaperEdge = () => {
    ThreeSetup.setUniform(PAPER_EDGE_UNIFORM, Number(hasPaperEdge));
    return tearNoPaper;
  };
  useEffect(switchPaperEdge, [hasPaperEdge]);
  const sky = hasPaperEdge ? null : <PaperSky />;
  const fog = hasPaperEdge ? null : <PaperFog viewDistance={viewDistance} />;
  return (
    <>
      {sky}
      {fog}
      <MoodReflections />
    </>
  );
}
