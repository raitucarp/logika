import { every, filter, flatMap, some } from "lodash-es";
import { match } from "ts-pattern";
import type { Flow } from "./flow";
import { wordsOf } from "./words";
import type { Linking } from "./linking";
import { flawsOf, serveFlaw, unevenOf, type Spot } from "./rules";
import type { Scene } from "./scene";
import type { SessionState } from "./state";
import { fill } from "./text";
import type { Labels, PasangStep, RantaiStep } from "./types";

/**
 * The buttons of the finite steps: Sajikan (the board is a bijection),
 * Tak sama (one row is used up, the other has something left), Balik (read
 * every rope the other way: the inverse) and Sambung (join two boards).
 * Each verdict is checked on the ropes alone; a wrong claim costs patience
 * and the message names the member that breaks it.
 */
export function createDecide(labels: Labels, state: SessionState, flow: Flow, scene: Scene, linking: Linking) {
  const { spotName, name } = linking;
  const { flipFirst, serveDouble, serveLoose, askCall, serveEmpty, serveOk, unevenOk, unevenGanda, unevenBelum, unevenLengkap, flipBack, flipDouble, flipLoose, flipOk, chainBoardFlaw, chainOk } = labels;
  const { toast, mistake, finish, idle, sync } = flow;
  const spotKey = ({ row, member }: Spot, step: PasangStep | RantaiStep) => {
    const item = step.rows[row].items.find(({ of, id }) => (of ?? id) === member);
    return `${row}:${item?.id ?? member}`;
  };
  const centre = () => scene.layer.panel?.button("serve")?.group.position.clone() ?? null;

  const serve = (step: PasangStep) => {
    const { flip, asks, done } = step;
    const [wa, wb] = wordsOf(labels, step);
    if (flip && !state.isFlipped) return toast(fill(flipFirst, { wb }), "info");
    const flaw = serveFlaw(step, state.links, 0, 1);
    if (flaw) {
      const text = flaw.kind === "ganda" ? serveDouble : serveLoose;
      return mistake(fill(text, { x: spotName(flaw.spot) }), { keys: [spotKey(flaw.spot, step)], tone: "bad" }, centre());
    }
    const isEmptyCase = every(step.rows, ({ items }) => items.length === 0);
    if ((asks ?? []).length > 0) {
      state.asking = 0;
      const ask = (asks ?? [])[0];
      const row = some(step.rows[1].items, { id: ask }) ? 1 : 0;
      toast(fill(askCall, { x: name({ row, id: ask }) }), "info");
      return sync();
    }
    void finish(done ?? (isEmptyCase ? serveEmpty : fill(serveOk, { wa, wb })), null, centre());
  };

  const uneven = (step: PasangStep) => {
    const [wa, wb] = wordsOf(labels, step);
    const uneven = unevenOf(step, state.links);
    match(uneven)
      .with({ kind: "ok" }, ({ full, left }) => {
        const text = step.done ?? fill(unevenOk, { wfull: wordsOf(labels, step)[full], x: spotName(left) });
        void finish(text, { keys: [spotKey(left, step)], tone: "good" }, centre());
      })
      .with({ kind: "ganda" }, ({ spot }) => mistake(fill(unevenGanda, { x: spotName(spot) }), { keys: [spotKey(spot, step)], tone: "bad" }, centre()))
      .with({ kind: "belum" }, () => mistake(fill(unevenBelum, { wa, wb }), null, centre()))
      .with({ kind: "lengkap" }, () => mistake(unevenLengkap, null, centre()))
      .exhaustive();
  };

  const flip = (step: PasangStep) => {
    const [wa, wb] = wordsOf(labels, step);
    state.isFlipped = !state.isFlipped;
    state.selected = null;
    if (!state.isFlipped) return void (toast(fill(flipBack, { wa, wb }), "info"), sync());
    const flaws = flawsOf(step, state.links, 0, 1);
    const double = filter(flaws.ganda, { row: 1 })[0];
    const loose = filter(flaws.lepas, { row: 1 })[0];
    const text = match(double)
      .when(() => double, () => fill(flipDouble, { x: spotName(double), wa }))
      .when(() => loose, () => fill(flipLoose, { x: spotName(loose) }))
      .otherwise(() => fill(flipOk, { wa, wb }));
    state.flash = double || loose ? { keys: [spotKey(double ?? loose, step)], tone: "bad" } : null;
    toast(text, double || loose ? "bad" : "good");
    sync();
  };

  const chain = (step: RantaiStep) => {
    const words = wordsOf(labels, step);
    const flaws = flatMap([0, 1], (up) => {
      const f = serveFlaw(step, state.links, up, up + 1);
      return f ? [{ up, f }] : [];
    });
    if (flaws.length > 0) {
      const { up, f } = flaws[0];
      const why = fill(f.kind === "ganda" ? serveDouble : serveLoose, { x: spotName(f.spot) });
      return mistake(fill(chainBoardFlaw, { wa: words[up], wb: words[up + 1], why }), { keys: [spotKey(f.spot, step)], tone: "bad" }, centre());
    }
    state.chained = true;
    state.selected = null;
    toast(fill(chainOk, { wa: words[0], wb: words[1], wc: words[2] }), "good");
    sync();
  };

  /** Buttons of finite steps (the endless steps handle Sajikan themselves). */
  const press = (id: "serve" | "uneven" | "flip" | "chain") => {
    if (!idle() || state.asking !== null) return;
    const step = flow.step();
    match({ id, step })
      .with({ id: "serve", step: { kind: "pasang" } }, ({ step: s }) => serve(s))
      .with({ id: "uneven", step: { kind: "pasang" } }, ({ step: s }) => uneven(s))
      .with({ id: "flip", step: { kind: "pasang" } }, ({ step: s }) => flip(s))
      .with({ id: "chain", step: { kind: "rantai" } }, ({ step: s }) => (state.chained ? undefined : chain(s)))
      .otherwise(() => undefined);
  };

  return { press };
}

export type Decide = ReturnType<typeof createDecide>;
