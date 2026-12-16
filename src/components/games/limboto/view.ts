import { clamp, filter, findIndex, map, some } from "lodash-es";
import { match } from "ts-pattern";
import { windowFor } from "./focus";
import { has } from "./marks";
import type { Post } from "./post";
import { eqQ, numQ, parseQ, showQ, type Q } from "./q";
import type { Scene } from "./scene";
import type { SessionState } from "./state";
import { below, numSurd, showSurd, type Surd } from "./surd";
import { fill } from "./text";
import type { Labels, Spec, Step } from "./types";

/**
 * Keeps the lake in step with the session state: every post's nine marks
 * (wet, dry, asked, lit, hovered), its water column and tag, the mud band,
 * the flood rope and the stains, the plaques' looks and the hover ring.
 */
export function createView(spec: Spec, labels: Labels, scene: Scene) {
  const step = (state: SessionState): Step => spec.steps[state.step] ?? spec.steps[0];

  /** The mark Om Ilyas points at on this post, if any. */
  const askOn = (s: Step, post: string): Q | null =>
    match(s)
      .with({ kind: "higher" }, (h) => (h.basin === post ? parseQ(h.ask) : null))
      .with({ kind: "sum" }, (h) => (h.c === post ? parseQ(h.ask) : null))
      .otherwise(() => null);

  const syncPost = (post: Post, state: SessionState) => {
    const plan = scene.layer.plan;
    if (!plan) return;
    const s = step(state);
    const win = windowFor(spec, state, post.id);
    const [lo, hi] = [numQ(win[0]), numQ(win[win.length - 1])];
    const yOf = (v: number) => plan.markY(0) + ((v - lo) / (hi - lo)) * (win.length - 1) * plan.g;
    const fit = (v: number) => clamp(yOf(v), 0.16, plan.yTop + 0.3);
    const sketch = s.kind === "judge" && s.basin === post.id ? s.show : null;
    const level = state.levels[post.id];
    const ask = askOn(s, post.id);
    win.forEach((m, i) => {
      const wet = sketch ? has(sketch, m) : below(m, level);
      const lit = state.flash && some(state.flash.marks, (f) => eqQ(f, m)) ? state.flash.tone : null;
      const asked = ask !== null && eqQ(ask, m);
      const hot = state.hover?.mark?.post === post.id && state.hover.mark.i === i && !state.done;
      const text = `${showQ(m)}${lit === "good" ? labels.goodMark : lit === "bad" ? labels.badMark : ""}`;
      post.setMark(i, text, lit ?? (asked ? "ask" : hot ? "hot" : wet ? "wet" : "dry"), wet);
    });
    const askAt = ask === null ? -1 : findIndex(win, (m) => eqQ(m, ask));
    post.setAsk(askAt >= 0 ? askAt : null);
    const v = numSurd(level);
    const tag = fill(v > hi ? labels.waterUp : v < lo ? labels.waterDown : labels.waterTag, { v: showSurd(level) });
    post.setWater(sketch ? null : fit(v), tag);
    post.setMud(lo >= 0 ? null : fit(0));
    const rope = s.kind === "rope" && s.basin === post.id;
    post.setRope(rope && state.rope ? fit(numSurd(state.rope)) : null, state.rope ? fill(labels.ropeTag, { v: showSurd(state.rope) }) : null);
    const seen = rope ? filter(state.stains, (x: Surd) => numSurd(x) >= lo && numSurd(x) <= hi) : [];
    post.setStains(map(seen, (x) => fit(numSurd(x))));
  };

  const syncMarkers = (state: SessionState) => {
    const h = state.done ? null : state.hover;
    const s = step(state);
    const plaques = scene.layer.plaques?.plaques ?? [];
    const pos = h?.plaque ? plaques.find((p) => p.id === h.plaque)?.group.position ?? null : null;
    scene.hover.visible = !!pos;
    if (pos) scene.hover.position.set(pos.x, 0.05, pos.z);
    plaques.forEach((p) => {
      const used = match(p.id)
        .with("zoom:in", () => state.zoom >= spec.grid.length - 1)
        .with("zoom:out", () => state.zoom <= 0)
        .otherwise((id) => s.kind === "compare" && state.phase === "witness" && id.startsWith("cmp"));
      p.setLook(used ? "used" : h?.plaque === p.id ? "hot" : "plain");
    });
    scene.layer.posts.forEach((post) => syncPost(post, state));
  };

  const sync = (state: SessionState) => {
    if (scene.layer.step !== state.step) scene.showStep(state.step);
    syncMarkers(state);
  };

  return { sync, syncMarkers };
}

export type View = ReturnType<typeof createView>;
