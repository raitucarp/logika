import { includes, map } from "lodash-es";
import { P, match } from "ts-pattern";
import { burst, floatText } from "../engine";
import { climbChip, climbNote, climbPanel } from "./climb-text";
import type { KidState } from "./climb-kids";
import { addrLabel } from "./rules-address";
import { forced, kidOf, type Kid } from "./rules-climb";
import { kept, type Ctx, type Phase, type Target } from "./state";
import { fill } from "./text";
import type { ClimbSpec } from "./types";

/**
 * Climb phase: Bonar climbs the hariara knot by knot. Every knot he stands
 * on has infinitely many knots above it but only finitely many children, so
 * one child must carry infinitely many (Kőnig); fog hides the sizes until a
 * lantern lights them or the other children are known to be finite. A finite
 * child is a dead end. Wide and finite trees have no infinite branch at all:
 * Bonar should say so instead of climbing.
 */
export function climbPhase(ctx: Ctx, spec: ClimbSpec): Phase {
  const { labels, scene, state, tween } = ctx;
  const view = scene.climb;
  const st = kept(state, "climb", () => ({ r: 0, s: 0, lit: [] as number[], dead: [] as number[], lanterns: spec.lanterns, route: "", busy: false }));
  const round = () => spec.rounds[st.r];
  const kids = (): Kid[] => map(round()?.steps[st.s]?.kids ?? [], kidOf);
  const lab = (addr: string) => addrLabel(round().base, addr);

  const stateOf = (k: Kid, i: number): KidState =>
    match({ cut: k.count === "cut", dead: includes(st.dead, i), fog: k.fog && !includes(st.lit, i) })
      .with({ cut: true }, () => "cut" as const)
      .with({ dead: true }, () => "dead" as const)
      .with({ fog: true }, () => "fog" as const)
      .otherwise(() => "open" as const);

  const showStep = () => {
    const ks = kids();
    view?.showKids(
      map(ks, (k, i) => ({ label: lab(st.route + k.sym), chip: climbChip(labels, k, stateOf(k, i)), state: stateOf(k, i) })),
      round().kind === "wide"
    );
    ctx.changed();
  };

  const openRound = (r: number) => {
    Object.assign(st, { r, s: 0, lit: [], dead: [], route: "" });
    view?.reset(lab(""));
    showStep();
    ctx.toast(match(round().kind).with("konig", () => labels.introKonig).with("wide", () => labels.introWide).otherwise(() => labels.introFinite), "info");
  };

  const roundDone = () => {
    st.busy = true;
    ctx.changed();
    if (st.r + 1 >= spec.rounds.length) return ctx.finish();
    void tween.wait(1.6).then(() => {
      if (!ctx.alive() || state.done) return;
      st.busy = false;
      openRound(st.r + 1);
    });
  };

  const deadEnd = async (i: number, k: Kid) => {
    st.busy = true;
    await view?.deadEnd(i);
    if (!ctx.alive()) return;
    Object.assign(st, { busy: false, dead: [...st.dead, i], lit: [...st.lit, i] });
    if (view) floatText(ctx.stage, scene.site.localToWorld(view.kidPoint(i).setY(view.kidPoint(i).y + 1)), labels.floatDead, ctx.stage.palette.soga);
    const why = match(round().kind)
      .with("konig", () => labels.whyDeadEnd)
      .with("wide", () => labels.whyWideDead)
      .otherwise(() => labels.whyFiniteDead);
    ctx.penalize(fill(why, { s: lab(st.route + k.sym), n: typeof k.count === "number" ? k.count : 0 }));
    showStep();
  };

  const climbKid = async (i: number) => {
    const k = kids()[i];
    if (!k || st.busy || state.busy) return;
    if (k.count === "cut") return ctx.toast(labels.noteCut, "info");
    if (includes(st.dead, i)) return ctx.toast(fill(labels.noteDead, { s: lab(st.route + k.sym) }), "info");
    if (k.count !== "inf") return deadEnd(i, k);
    st.busy = true;
    await view?.climbTo(i, lab(st.route + k.sym));
    if (!ctx.alive()) return;
    Object.assign(st, { busy: false, route: st.route + k.sym, s: st.s + 1, lit: [], dead: [] });
    if (view) burst(ctx.stage, scene.site.localToWorld(view.cur()), ctx.stage.palette.gold, 10);
    if (st.s < round().steps.length) return showStep();
    ctx.toast(fill(labels.climbTop, { h: st.s, s: lab(st.route) }), "good");
    roundDone();
  };

  const reveal = (i: number) => {
    const k = kids()[i];
    if (!k || st.busy || !k.fog || includes(st.lit, i)) return;
    if (st.lanterns <= 0) return ctx.toast(labels.noLanterns, "info");
    Object.assign(st, { lanterns: st.lanterns - 1, lit: [...st.lit, i] });
    ctx.toast(k.count === "inf" ? labels.revealInf : fill(labels.revealFinite, { n: typeof k.count === "number" ? k.count : 0 }), "info");
    showStep();
  };

  const declare = () => {
    if (st.busy || state.busy) return;
    if (round().kind === "konig") return ctx.penalize(labels.whyDeclareKonig);
    ctx.toast(round().kind === "wide" ? labels.declareWide : labels.declareFinite, "good");
    roundDone();
  };

  return {
    enter: () => {
      scene.showClimb();
      openRound(0);
    },
    resume: () => {
      scene.showClimb();
      view?.reset(lab(st.route));
      showStep();
    },
    busy: () => st.busy,
    tap: (t: Target | null) => {
      if (state.done) return;
      match(t ?? {})
        .with({ kid: P.number }, ({ kid }) => void climbKid(kid))
        .with({ reveal: P.number }, ({ reveal: i }) => reveal(i))
        .with({ button: "declare" }, declare)
        .otherwise(() => undefined);
    },
    note: (t) => climbNote(labels, t, kids(), forced(kids(), st.lit), st.lit, st.lanterns),
    key: (k) =>
      match(k)
        .when((x) => /^[1-9]$/.test(x), (x) => (void climbKid(Number(x) - 1), true))
        .with("g", "G", () => (declare(), true))
        .otherwise(() => false),
    hud: () => [
      ...(spec.rounds.length > 1 ? [{ label: labels.hudRound, value: `${st.r + 1}/${spec.rounds.length}` }] : []),
      ...(round().kind === "konig" ? [{ label: labels.hudHeight, value: `${st.s}/${round().steps.length}` }] : []),
      { label: labels.hudLight, value: String(st.lanterns), tone: st.lanterns === 0 ? ("warn" as const) : ("default" as const) },
    ],
    panel: () => climbPanel(labels, round(), lab(st.route), st.lanterns),
    sync: () => undefined,
    ring: (t) => (t.kid !== undefined && view ? { at: view.kidPoint(t.kid), size: 1.1 } : t.reveal !== undefined && view ? { at: view.kidPoint(t.reveal), size: 1.1 } : null),
  };
}
