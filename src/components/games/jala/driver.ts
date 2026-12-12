/**
 * A tween target whose `t` runs a callback on every write, so the engine's
 * tweener can drive any custom animation (arcs, stretching ropes) without an
 * extra frame subscription that could outlive the level.
 */
export function driver(update: (t: number) => void, start = 0) {
  const state = { value: start };
  return {
    get t() {
      return state.value;
    },
    set t(v: number) {
      state.value = v;
      update(v);
    },
  };
}
