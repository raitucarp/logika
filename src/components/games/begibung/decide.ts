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
  const { toast, mistake, finish, idle, sync } = flow;
  const spotKey = (s: Spot, step: PasangStep | RantaiStep) => {
    const item = step.rows[s.row].items.find((i) => (i.of ?? i.id) === s.member);
    return `${s.row}:${item?.id ?? s.member}`;
  };
  const centre = () => scene.layer.panel?.button("serve")?.group.position.clone() ?? null;

  const serve = (step: PasangStep) => {
    const [wa, wb] = wordsOf(labels, step);
    if (step.flip && !state.flipped) return toast(fill(labels.flipFirst, { wb }), "info");
    const flaw = serveFlaw(step, state.links, 0, 1);
    if (flaw) {
      const text = flaw.kind === "ganda" ? labels.serveDouble : labels.serveLoose;
      return mistake(fill(text, { x: linking.spotName(flaw.spot) }), { keys: [spotKey(flaw.spot, step)], tone: "bad" }, centre());
    }
    const empty = every(step.rows, (r) => r.items.length === 0);
    if ((step.asks ?? []).length > 0) {
      state.asking = 0;
      const ask = (step.asks ?? [])[0];
      const row = some(step.rows[1].items, { id: ask }) ? 1 : 0;
      toast(fill(labels.askCall, { x: linking.name({ row, id: ask }) }), "info");
      return sync();
    }
    void finish(step.done ?? (empty ? labels.serveEmpty : fill(labels.serveOk, { wa, wb })), null, centre());
  };

  const uneven = (step: PasangStep) => {
    const [wa, wb] = wordsOf(labels, step);
    const u = unevenOf(step, state.links);
    match(u)
      .with({ kind: "ok" }, (o) => {
        const text = step.done ?? fill(labels.unevenOk, { wfull: wordsOf(labels, step)[o.full], x: linking.spotName(o.left) });
        void finish(text, { keys: [spotKey(o.left, step)], tone: "good" }, centre());
      })
      .with({ kind: "ganda" }, (o) => mistake(fill(labels.unevenGanda, { x: linking.spotName(o.spot) }), { keys: [spotKey(o.spot, step)], tone: "bad" }, centre()))
      .with({ kind: "belum" }, () => mistake(fill(labels.unevenBelum, { wa, wb }), null, centre()))
      .with({ kind: "lengkap" }, () => mistake(labels.unevenLengkap, null, centre()))
      .exhaustive();
  };

  const flip = (step: PasangStep) => {
    const [wa, wb] = wordsOf(labels, step);
    state.flipped = !state.flipped;
    state.selected = null;
    if (!state.flipped) return void (toast(fill(labels.flipBack, { wa, wb }), "info"), sync());
    const f = flawsOf(step, state.links, 0, 1);
    const double = filter(f.ganda, { row: 1 })[0];
    const loose = filter(f.lepas, { row: 1 })[0];
    const text = double
      ? fill(labels.flipDouble, { x: linking.spotName(double), wa })
      : loose
        ? fill(labels.flipLoose, { x: linking.spotName(loose) })
        : fill(labels.flipOk, { wa, wb });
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
      const why = fill(f.kind === "ganda" ? labels.serveDouble : labels.serveLoose, { x: linking.spotName(f.spot) });
      return mistake(fill(labels.chainBoardFlaw, { wa: words[up], wb: words[up + 1], why }), { keys: [spotKey(f.spot, step)], tone: "bad" }, centre());
    }
    state.chained = true;
    state.selected = null;
    toast(fill(labels.chainOk, { wa: words[0], wb: words[1], wc: words[2] }), "good");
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
