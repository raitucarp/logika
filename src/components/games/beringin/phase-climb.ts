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
export function climbPhase(context: Ctx, spec: ClimbSpec): Phase {
  const { rounds } = spec;
  const { labels, scene, state, tween, changed, toast, finish, stage, penalize, alive } = context;
  const view = scene.climb;
  const st = kept(state, "climb", () => ({ r: 0, s: 0, lit: [], dead: [], lanterns: spec.lanterns, route: "", isBusy: false }));
  const round = () => rounds[st.r];
  const kids = (): Kid[] => map(round()?.steps[st.s]?.kids ?? [], kidOf);
  const lab = (addr: string) => addrLabel(round().base, addr);

  const stateOf = ({ count, isFog }: Kid, index: number): KidState =>
    match({ isCut: count === "cut", isDead: includes(st.dead, index), isFog: isFog && !includes(st.lit, index) })
      .with({ isCut: true }, () => "cut" as const)
      .with({ isDead: true }, () => "dead" as const)
      .with({ isFog: true }, () => "fog" as const)
      .otherwise(() => "open" as const);

  const showStep = () => {
    const ks = kids();
    view?.showKids(
      map(ks, (kid, index) => ({ label: lab(st.route + kid.sym), chip: climbChip(labels, kid, stateOf(kid, index)), state: stateOf(kid, index) })),
      round().kind === "wide"
    );
    changed();
  };

  const openRound = (r: number) => {
    Object.assign(st, { r, s: 0, lit: [], dead: [], route: "" });
    view?.reset(lab(""));
    showStep();
    toast(match(round().kind).with("konig", () => labels.introKonig).with("wide", () => labels.introWide).otherwise(() => labels.introFinite), "info");
  };

  const roundDone = () => {
    st.isBusy = true;
    changed();
    if (st.r + 1 >= rounds.length) return finish();
    void tween.wait(1.6).then(() => {
      if (!alive() || state.isDone) return;
      st.isBusy = false;
      openRound(st.r + 1);
    });
  };

  const deadEnd = async (index: number, { sym, count }: Kid) => {
    st.isBusy = true;
    await view?.deadEnd(index);
    if (!alive()) return;
    Object.assign(st, { isBusy: false, dead: [...st.dead, index], lit: [...st.lit, index] });
    if (view) floatText(stage, scene.site.localToWorld(view.kidPoint(index).setY(view.kidPoint(index).y + 1)), labels.floatDead, stage.palette.soga);
    const why = match(round().kind)
      .with("konig", () => labels.whyDeadEnd)
      .with("wide", () => labels.whyWideDead)
      .otherwise(() => labels.whyFiniteDead);
    penalize(fill(why, { s: lab(st.route + sym), n: typeof count === "number" ? count : 0 }));
    showStep();
  };

  const climbKid = async (index: number) => {
    const kid = kids()[index];
    if (!kid || st.isBusy || state.isBusy) return;
    if (kid.count === "cut") return toast(labels.noteCut, "info");
    if (includes(st.dead, index)) return toast(fill(labels.noteDead, { s: lab(st.route + kid.sym) }), "info");
    if (kid.count !== "inf") return deadEnd(index, kid);
    st.isBusy = true;
    await view?.climbTo(index, lab(st.route + kid.sym));
    if (!alive()) return;
    Object.assign(st, { isBusy: false, route: st.route + kid.sym, s: st.s + 1, lit: [], dead: [] });
    if (view) burst(stage, scene.site.localToWorld(view.cur()), stage.palette.gold, 10);
    if (st.s < round().steps.length) return showStep();
    toast(fill(labels.climbTop, { h: st.s, s: lab(st.route) }), "good");
    roundDone();
  };

  const reveal = (index: number) => {
    const kid = kids()[index];
    if (!kid || st.isBusy || !kid.isFog || includes(st.lit, index)) return;
    if (st.lanterns <= 0) return toast(labels.noLanterns, "info");
    Object.assign(st, { lanterns: st.lanterns - 1, lit: [...st.lit, index] });
    toast(kid.count === "inf" ? labels.revealInf : fill(labels.revealFinite, { n: typeof kid.count === "number" ? kid.count : 0 }), "info");
    showStep();
  };

  const declare = () => {
    if (st.isBusy || state.isBusy) return;
    if (round().kind === "konig") return penalize(labels.whyDeclareKonig);
    toast(round().kind === "wide" ? labels.declareWide : labels.declareFinite, "good");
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
    busy: () => st.isBusy,
    tap: (target: Target | null) => {
      if (state.isDone) return;
      match(target ?? {})
        .with({ kid: P.number }, ({ kid }) => void climbKid(kid))
        .with({ reveal: P.number }, ({ reveal: i }) => reveal(i))
        .with({ button: "declare" }, declare)
        .otherwise(() => undefined);
    },
    note: (target) => climbNote(labels, target, kids(), forced(kids(), st.lit), st.lit, st.lanterns),
    key: (k) =>
      match(k)
        .when((x) => /^[1-9]$/.test(x), (x) => (void climbKid(Number(x) - 1), true))
        .with("g", "G", () => (declare(), true))
        .otherwise(() => false),
    hud: () => [
      ...(rounds.length > 1 ? [{ label: labels.hudRound, value: `${st.r + 1}/${rounds.length}` }] : []),
      ...(round().kind === "konig" ? [{ label: labels.hudHeight, value: `${st.s}/${round().steps.length}` }] : []),
      { label: labels.hudLight, value: String(st.lanterns), tone: st.lanterns === 0 ? ("warn" as const) : ("default" as const) },
    ],
    panel: () => climbPanel(labels, round(), lab(st.route), st.lanterns),
    sync: () => undefined,
    ring: ({ kid, reveal }) => {
      const ringedKid = kid ?? reveal;
      return ringedKid !== undefined && view ? { at: view.kidPoint(ringedKid), size: 1.1 } : null;
    },
  };
}
