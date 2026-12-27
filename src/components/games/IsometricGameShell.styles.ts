import { cva } from "class-variance-authority";

export const viewport = {
  /** Wide on desktop, taller on phones so the board stays readable. */
  frame: cva(
    "relative w-full overflow-hidden rounded-[28px] border-[1.5px] border-line-strong bg-canvas shadow-[0_24px_60px_-30px_rgba(24,28,38,0.45)] max-h-[calc(100dvh-6rem)] aspect-[2/3] sm:aspect-[4/5] sm:landscape:aspect-[16/10] xl:landscape:aspect-[16/9]"
  ),
  /**
   * Keyboard focus on the board: a solid accent ring inside the frame (the frame clips anything outside) with a
   * paper line just within it, so the ring reads on light paper and on a dark scene alike. A 40% ring was 1.8:1.
   */
  host: cva(
    "absolute inset-0 cursor-crosshair outline-none focus-visible:ring-4 focus-visible:ring-inset focus-visible:ring-primary focus-visible:outline-2 focus-visible:outline-offset-[-6px] focus-visible:outline-canvas"
  ),
  /** A scene game sets its own pointer over what can be clicked; focus looks the same as on `host`. */
  sceneHost: cva(
    "absolute inset-0 outline-none focus-visible:ring-4 focus-visible:ring-inset focus-visible:ring-primary focus-visible:outline-2 focus-visible:outline-offset-[-6px] focus-visible:outline-canvas"
  ),
  notice: cva("absolute inset-0 flex items-center justify-center p-8 text-center text-sm font-semibold text-ink-muted"),
};

export const hud = {
  bar: cva(
    "pointer-events-none absolute inset-x-0 top-0 flex flex-wrap items-start justify-between gap-1.5 p-2 sm:gap-2 sm:p-4"
  ),
  objective: cva(
    "hud-paper hud-tier-2 pointer-events-auto max-w-full rounded-2xl border border-line px-3 py-1.5 text-xs sm:max-w-[62%] sm:px-3.5 sm:py-2 font-semibold leading-snug text-ink sm:text-sm"
  ),
  /** By night the accent is lightened: plain accent on the night sheet was 4.0:1 even with the paper halo. */
  objectiveLabel: cva(
    "mr-1.5 font-mono-code text-[10px] font-bold uppercase tracking-[0.16em] text-primary dark:text-[#ff9b84]"
  ),
  chips: cva("pointer-events-auto flex flex-wrap justify-end gap-1 sm:gap-1.5"),
  chip: cva(
    "hud-paper hud-tier-2 inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[10px] font-bold sm:px-3 sm:py-1 sm:text-xs",
    {
      variants: {
        tone: {
          default: "border-line text-ink",
          good: "border-secondary/60 text-secondary",
          warn: "border-gold/60 text-gold",
          bad: "border-primary/60 text-primary dark:text-[#ff9b84]",
        },
      },
      defaultVariants: { tone: "default" },
    }
  ),
  chipLabel: cva("font-semibold text-ink-soft"),
  /** A counter's picture; for lives, phones keep the single lamp and wider screens the whole row. */
  chipIcon: cva("size-[1.2em] shrink-0", {
    variants: { lamps: { always: "", phoneOnly: "sm:hidden" } },
    defaultVariants: { lamps: "always" },
  }),
  lamps: cva("hidden items-center sm:inline-flex"),
  lamp: cva("size-[1.15em] transition-opacity duration-300 motion-reduce:transition-none", {
    variants: {
      state: {
        /** Deep turmeric by day; two paper halos keep the icon at 3:1 over a dark scene, the warm glow stays on top. */
        lit: "text-[#8f3f06] [filter:drop-shadow(0_0_2px_var(--hud-paper))_drop-shadow(0_0_2px_var(--hud-paper))_drop-shadow(0_0_3px_rgb(255_170_70/0.55))] dark:text-[#ffb24a]",
        out: "text-ink-muted opacity-40",
      },
    },
    defaultVariants: { state: "lit" },
  }),
  chipValue: cva("font-mono-code tabular-nums"),
  actions: cva("pointer-events-auto absolute bottom-3 right-3 flex gap-2 sm:bottom-4 sm:right-4"),
  /** Menu and Restart: at least 44 px tall, the touch floor on phones. */
  action: cva(
    "hud-paper hud-tier-2 inline-flex min-h-11 cursor-pointer items-center rounded-full border border-line-strong px-3.5 py-1.5 text-xs font-semibold text-ink hover:[--hud-alpha:0.86]"
  ),
  toast: cva(
    "pointer-events-none absolute top-28 left-1/2 z-10 max-w-[90%] -translate-x-1/2 rounded-2xl px-4 py-2 sm:top-16 sm:max-w-[80%] sm:rounded-full text-center text-xs font-bold shadow-lg sm:text-sm",
    {
      variants: {
        tone: { good: "bg-secondary text-on-accent", bad: "bg-primary text-on-accent", info: "bg-ink text-canvas" },
      },
      defaultVariants: { tone: "info" },
    }
  ),
};

export const overlay = {
  scrim: cva("absolute inset-0 z-10 flex items-center justify-center bg-ink/35 p-3 backdrop-blur-[2px] sm:p-6"),
  card: cva(
    "max-h-full w-full max-w-xl overflow-y-auto rounded-3xl border border-line-strong bg-surface p-5 text-ink shadow-2xl sm:p-7"
  ),
  kicker: cva("font-mono-code text-[11px] font-bold uppercase tracking-[0.18em] text-primary"),
  title: cva("mt-1.5 font-display text-2xl font-black leading-tight sm:text-3xl"),
  body: cva("mt-3 text-sm leading-relaxed text-ink-muted sm:text-base"),
  insight: cva("mt-4 rounded-2xl border border-secondary/40 bg-secondary/10 p-4 text-sm leading-relaxed"),
  insightHeading: cva("mb-1 text-xs font-bold uppercase tracking-[0.14em] text-secondary"),
  row: cva("mt-5 flex flex-wrap items-center gap-2"),
  primary: cva(
    "cursor-pointer rounded-full bg-primary px-5 py-2.5 text-sm font-bold text-on-accent transition hover:brightness-110 disabled:cursor-progress"
  ),
  secondary: cva(
    "cursor-pointer rounded-full border border-line-strong px-4 py-2.5 text-sm font-semibold text-ink transition hover:bg-canvas disabled:cursor-progress"
  ),
  stars: cva("mt-3 flex gap-1 text-2xl text-gold"),
};

export const shell = {
  header: cva("grid gap-6 lg:grid-cols-[1.4fr_1fr]"),
  list: cva("mt-2 space-y-1.5 text-sm leading-relaxed text-ink-muted"),
  listHeading: cva("text-xs font-bold uppercase tracking-[0.14em] text-ink"),
  levels: cva("mt-6 flex flex-wrap gap-2"),
  level: cva(
    "flex min-h-11 cursor-pointer items-center gap-2 rounded-full border px-3.5 py-1.5 text-xs font-semibold transition",
    {
      variants: {
        state: {
          current: "border-primary bg-primary text-on-accent",
          cleared: "border-secondary/60 bg-secondary/10 text-ink hover:bg-secondary/20",
          open: "border-line-strong text-ink hover:bg-canvas",
          locked: "cursor-not-allowed border-line text-ink-muted opacity-60",
        },
      },
      defaultVariants: { state: "open" },
    }
  ),
  levelStars: cva("font-mono-code text-[10px] text-gold"),
  meta: cva("flex flex-wrap gap-2 text-xs"),
};
