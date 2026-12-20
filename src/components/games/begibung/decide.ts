import { constant, every, some } from "lodash-es";
import { match } from "ts-pattern";
import type { Flow } from "./flow";
import { wordsOf } from "./words";
import type { Linking } from "./linking";
import { serveFlaw } from "./rules";
import { type Spot } from "./links";
import type { Scene } from "./scene";
import type { SessionState } from "./state";
import { fill } from "./text";
import type { Labels, PasangStep, RantaiStep, Item, Row } from "./types";
import { createUnevenClaim } from "./uneven-claim";
import { createChainClaim } from "./chain-claim";

interface WhenServeAndPasangInput {
  step: PasangStep;
}

interface WhenChainAndRantaiInput {
  step: RantaiStep;
}

const isLengthOfZero = ({ items }: Row) => items.length === 0;

type PressId = "serve" | "uneven" | "flip" | "chain";

/**
 * The buttons of the finite steps: Sajikan (the board is a bijection),
 * Tak sama (one row is used up, the other has something left), Balik (read
 * every rope the other way: the inverse) and Sambung (join two boards).
 * Each verdict is checked on the ropes alone; a wrong claim costs patience
 * and the message names the member that breaks it.
 */
export function createDecide(labels: Labels, state: SessionState, flow: Flow, scene: Scene, linking: Linking) {
  const { spotName, name } = linking;
  const {
    flipFirst,
    serveDouble,
    serveLoose,
    askCall,
    serveEmpty,
    serveOk,
    unevenOk,
    unevenGanda,
    unevenBelum,
    unevenLengkap,
    flipBack,
    flipDouble,
    flipLoose,
    flipOk,
    chainBoardFlaw,
    chainOk,
  } = labels;
  const { toast, mistake, finish, idle, synchronize } = flow;
  const spotKey = ({ row, member }: Spot, step: PasangStep | RantaiStep) => {
    const isItemOfMember = ({ of, id }: Item) => (of ?? id) === member;
    const item = step.rows[row].items.find(isItemOfMember);
    return `${row}:${item?.id ?? member}`;
  };
  const centre = () => scene.layer.panel?.button("serve")?.group.position.clone() ?? null;

  const serve = (step: PasangStep) => {
    const { flip, asks, done } = step;
    const [firstWord, secondWord] = wordsOf(labels, step);
    if (flip && !state.isFlipped) return toast(fill(flipFirst, { wb: secondWord }), "info");
    const flaw = serveFlaw(step, state.links, 0, 1);
    if (flaw) {
      const text = flaw.kind === "ganda" ? serveDouble : serveLoose;
      return mistake(
        fill(text, { x: spotName(flaw.spot) }),
        { keys: [spotKey(flaw.spot, step)], tone: "bad" },
        centre()
      );
    }
    const isEmptyCase = every(step.rows, isLengthOfZero);
    if ((asks ?? []).length > 0) {
      state.asking = 0;
      const ask = (asks ?? [])[0];
      const row = some(step.rows[1].items, { id: ask }) ? 1 : 0;
      toast(fill(askCall, { x: name({ row, id: ask }) }), "info");
      return synchronize();
    }
    void finish(done ?? (isEmptyCase ? serveEmpty : fill(serveOk, { wa: firstWord, wb: secondWord })), null, centre());
  };
  const { uneven } = createUnevenClaim({
    labels,
    state,
    unevenOk,
    spotName,
    finish,
    spotKey,
    centre,
    mistake,
    unevenGanda,
    unevenBelum,
    unevenLengkap,
  });
  const { flip, chain } = createChainClaim({
    labels,
    state,
    toast,
    flipBack,
    synchronize,
    flipDouble,
    spotName,
    flipLoose,
    flipOk,
    spotKey,
    serveDouble,
    serveLoose,
    mistake,
    chainBoardFlaw,
    centre,
    chainOk,
  });

  /** Buttons of finite steps (the endless steps handle Sajikan themselves). */
  const press = (id: PressId) => {
    if (!idle() || state.asking !== null) return;
    const step = flow.step();
    const whenServeAndPasang = ({ step }: WhenServeAndPasangInput) => serve(step);
    const whenUnevenAndPasang = ({ step }: WhenServeAndPasangInput) => uneven(step);
    const whenFlipAndPasang = ({ step }: WhenServeAndPasangInput) => flip(step);
    const whenChainAndRantai = ({ step }: WhenChainAndRantaiInput) => (state.chained ? undefined : chain(step));
    match({ id, step })
      .with({ id: "serve", step: { kind: "pasang" } }, whenServeAndPasang)
      .with({ id: "uneven", step: { kind: "pasang" } }, whenUnevenAndPasang)
      .with({ id: "flip", step: { kind: "pasang" } }, whenFlipAndPasang)
      .with({ id: "chain", step: { kind: "rantai" } }, whenChainAndRantai)
      .otherwise(constant(undefined));
  };

  return { press };
}

export type Decide = ReturnType<typeof createDecide>;
