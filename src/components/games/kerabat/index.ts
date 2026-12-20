import type { GameModule, GameSession, IsometricStage } from "../engine";
import { PORTRAIT } from "./frame";
import { createSession } from "./session";
import { createState } from "./state";
import type { Labels, Specification } from "./types";

/**
 * "Kampung Sekerabat": a merge-and-cluster deduction puzzle in a Ngada
 * village on Gunung Inerie. Villagers climb the stone stair with kinship testimonies; every
 * house is one equivalence class. Kinship is reflexive (a newcomer with
 * no kin gets a house of their own), symmetric (a rope binds both ways) and
 * transitive (a chain of testimonies puts its ends under one roof, so news
 * that links two houses merges whole families: [x] = [y] iff Rxy). Roofs and
 * labour are scarce, the elder's council costs a betel offering when it
 * finds kin apart or strangers together, lies must be struck when a "not
 * kin" testimony clashes with a chain, the number of classes |A/R| must
 * sometimes be named before building, festival lanterns are housed by
 * remainder (a ≡ b mod n), and clerks' proposals must be checked for being
 * a true partition: covering everyone, never overlapping, no empty house.
 *
 * Portrait phones get their own arrangement of the village; when the canvas
 * turns between landscape and portrait the village is rebuilt around the
 * same session state.
 */

const isPortrait = ({ canvas }: IsometricStage) => {
  const { clientWidth: width, clientHeight: height } = canvas;
  return width > 0 && height > 0 && width / height < PORTRAIT;
};

interface KerabatGameNow {
  isPortrait: boolean;
  session: GameSession | null;
}

export const kerabatGame: GameModule<Specification, Labels> = (context) => {
  const { stage, level } = context;
  const state = createState(level.specification);
  const now: KerabatGameNow = { isPortrait: isPortrait(stage), session: null };
  now.session = createSession(context, state, now.isPortrait, true);
  const rebuildOnTurn = () => {
    const isCurrentlyPortrait = isPortrait(stage);
    // Wait out a council in progress, and leave a finished level as it is (its result is on its way).
    if (isCurrentlyPortrait === now.isPortrait || !stage.canvas.clientHeight || state.isBusy || state.isDone) return;
    now.isPortrait = isCurrentlyPortrait;
    now.session?.dispose();
    stage.clearRoot();
    Object.assign(state, { hover: null, hoverKey: "" });
    now.session = createSession(context, state, isCurrentlyPortrait, false);
  };

  const stopWatch = stage.onFrame(rebuildOnTurn);

  return {
    dispose: () => {
      stopWatch();
      now.session?.dispose();
    },
    onPointer: (pointer) => now.session?.onPointer?.(pointer),
    onKey: (key) => now.session?.onKey?.(key) ?? false,
  };
};
