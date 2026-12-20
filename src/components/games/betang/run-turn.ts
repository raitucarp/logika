import { clamp, constant, includes, reduce, uniq } from "lodash-es";
import { match } from "ts-pattern";
import { floatText } from "../engine";
import type { Flow } from "./flow";
import { type Call } from "./machine";
import { doorText } from "./rules";

type Step = () => Promise<void>;

export interface RunTurnContext {
  alive: Flow["alive"];
  stage: Flow["stage"];
  scene: Flow["scene"];
  state: Flow["state"];
  labels: Flow["labels"];
  palette: Flow["stage"]["palette"];
  glide: Flow["glide"];
  changed: Flow["changed"];
  tween: Flow["tween"];
}

export const createRunTurn = ({
  alive,
  stage,
  scene,
  state,
  labels,
  palette,
  glide,
  changed,
  tween,
}: RunTurnContext) => {
  const sequence = (steps: Step[]) => {
    const chainStep = (previousSteps: Promise<void>, step: Step) => {
      const runStepWhileAlive = () => (alive() ? step() : undefined);
      return previousSteps.then(runStepWhileAlive);
    };
    return reduce(steps, chainStep, Promise.resolve());
  };

  /** One turn: walk to the door and knock (or stand while the gong sounds over an empty turn). */
  const turn = async (door: Call, isBad: boolean) => {
    if (door === null) {
      floatText(stage, scene.doorWorld(state.focus), labels.floatEmpty, palette.soga);
      state.chips = [...state.chips, { door: null, mark: isBad ? "bad" : "plain" }];
    } else {
      await glide(door, clamp(0.2 + Math.abs(door - state.focus) * 0.04, 0.25, 0.7));
      scene.body.knock();
      const isRepeat = includes(state.called, door);
      state.called = uniq([...state.called, door]);
      state.chips = [
        ...state.chips,
        {
          door,
          mark: match(isBad)
            .returnType<"bad" | "repeat" | "plain">()
            .when(constant(isBad), constant("bad"))
            .when(constant(isRepeat), constant("repeat"))
            .otherwise(constant("plain")),
        },
      ];
      const otherwiseWord = () => doorText(door);
      const word = match(isBad)
        .when(constant(isBad), constant(labels.floatOut))
        .when(constant(isRepeat), constant(labels.floatRepeat))
        .otherwise(otherwiseWord);
      floatText(
        stage,
        scene.doorWorld(door),
        word,
        match(isBad)
          .returnType<string>()
          .when(constant(isBad), constant(palette.soga))
          .when(constant(isRepeat), constant(palette.gold))
          .otherwise(constant(palette.ink))
      );
    }
    changed();
    await tween.wait(0.14);
  };

  return { sequence, turn };
};
