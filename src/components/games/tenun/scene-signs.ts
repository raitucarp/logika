import type { IsometricStage } from "../engine";
import type { SceneLayer } from "./scene-layer";
import { label, retext } from "./sprites";

export interface SceneSignsContext {
  palette: IsometricStage["palette"];
  layer: SceneLayer;
}

export const createSceneSigns = ({ palette, layer }: SceneSignsContext) => {
  const signOptions = { color: palette.paper, background: palette.ink, border: palette.gold, size: 0.32 };

  const markedSignOptions = { color: palette.paper, background: palette.nila, border: palette.ink, size: 0.28 };

  const benchSign = label(" ", signOptions);

  const markedSign = label(" ", markedSignOptions);

  const shown = { bench: "", marked: "" };

  /** The bench and A signs: stacked over the bench on wide screens, side by side on phones. */
  const setSigns = (bench: string, markedText: string | null) => {
    if (bench !== shown.bench) retext(benchSign, bench, signOptions);
    markedSign.visible = markedText !== null;
    if (markedText !== null && markedText !== shown.marked) retext(markedSign, markedText, markedSignOptions);
    Object.assign(shown, { bench, marked: markedText ?? shown.marked });
    const isPair = !!layer.plan && markedText !== null;
    const total = benchSign.scale.x + 0.2 + markedSign.scale.x;
    benchSign.position.x = isPair ? -total / 2 + benchSign.scale.x / 2 : 0;
    markedSign.position.x = isPair ? total / 2 - markedSign.scale.x / 2 : 0;
  };

  return { benchSign, markedSign, shown, setSigns };
};
