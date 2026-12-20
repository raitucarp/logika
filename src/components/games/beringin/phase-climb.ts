import { constant, map } from "lodash-es";
import { P, match } from "ts-pattern";
import { climbNote, climbPanel } from "./climb-text";
import { addressLabel } from "./rules-address";
import { forced, kidOf, type Kid } from "./rules-climb";
import { kept, type Context, type Phase, type Target } from "./state";
import type { ClimbSpecification } from "./types";
import { createClimbSteps, type ClimbProgress } from "./climb-steps";
import { createClimbRounds } from "./climb-rounds";

interface WhenWithKidInput {
  kid: number;
}

interface WhenWithRevealInput {
  reveal: number;
}
const isKidDigit = (x: string) => /^[1-9]$/.test(x);

/**
 * Climb phase: Bonar climbs the hariara knot by knot. Every knot he stands
 * on has infinitely many knots above it but only finitely many children, so
 * one child must carry infinitely many (Kőnig); fog hides the sizes until a
 * lantern lights them or the other children are known to be finite. A finite
 * child is a dead end. Wide and finite trees have no infinite branch at all:
 * Bonar should say so instead of climbing.
 */
export function climbPhase(context: Context, specification: ClimbSpecification): Phase {
  const { rounds } = specification;
  const { labels, scene, state, tween, changed, toast, finish, stage, penalize, alive } = context;
  const view = scene.climb;
  const createInitialClimb = () => ({
    roundIndex: 0,
    stepIndex: 0,
    lit: [],
    dead: [],
    lanterns: specification.lanterns,
    route: "",
    isBusy: false,
  });
  const otherState = kept<ClimbProgress>(state, "climb", createInitialClimb);
  const round = () => rounds[otherState.roundIndex];
  const kids = (): Kid[] => map(round()?.steps[otherState.stepIndex]?.kids ?? [], kidOf);
  const lab = (address: string) => addressLabel(round().base, address);
  const { showStep, openRound } = createClimbRounds({ otherState, kids, lab, labels, view, round, changed, toast });
  const { climbKid, reveal, declare } = createClimbSteps({
    otherState,
    changed,
    rounds,
    finish,
    alive,
    state,
    openRound,
    tween,
    view,
    stage,
    scene,
    labels,
    round,
    penalize,
    lab,
    showStep,
    kids,
    toast,
  });

  return {
    enter: () => {
      scene.showClimb();
      openRound(0);
    },
    resume: () => {
      scene.showClimb();
      view?.reset(lab(otherState.route));
      showStep();
    },
    busy: () => otherState.isBusy,
    tap: (target: Target | null) => {
      if (state.isDone) return;
      const whenWithKid = ({ kid }: WhenWithKidInput) => void climbKid(kid);
      const whenWithReveal = ({ reveal: index }: WhenWithRevealInput) => reveal(index);
      match(target ?? {})
        .with({ kid: P.number }, whenWithKid)
        .with({ reveal: P.number }, whenWithReveal)
        .with({ button: "declare" }, declare)
        .otherwise(constant(undefined));
    },
    note: (target) =>
      climbNote(labels, target, kids(), forced(kids(), otherState.lit), otherState.lit, otherState.lanterns),
    key: (pressedKey) => {
      const whenKidDigit = (x: string) => (void climbKid(Number(x) - 1), true);
      const whenDeclareKey = () => (declare(), true);
      return match(pressedKey).when(isKidDigit, whenKidDigit).with("g", "G", whenDeclareKey).otherwise(constant(false));
    },
    hud: () => [
      ...(rounds.length > 1
        ? [{ label: labels.hudRound, value: `${otherState.roundIndex + 1}/${rounds.length}` }]
        : []),
      ...(round().kind === "konig"
        ? [{ label: labels.hudHeight, value: `${otherState.stepIndex}/${round().steps.length}` }]
        : []),
      {
        label: labels.hudLight,
        value: String(otherState.lanterns),
        tone: otherState.lanterns === 0 ? ("warn" as const) : ("default" as const),
      },
    ],
    panel: () => climbPanel(labels, round(), lab(otherState.route), otherState.lanterns),
    synchronize: () => undefined,
    ring: ({ kid, reveal }) => {
      const ringedKid = kid ?? reveal;
      return ringedKid !== undefined && view ? { at: view.kidPoint(ringedKid), size: 1.1 } : null;
    },
  };
}
