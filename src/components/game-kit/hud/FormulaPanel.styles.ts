import { cva } from "class-variance-authority";

/** A sheet of daluang laid over the board: see-through enough to keep the harbour in view, firm enough to read. */
export const formulaPanel = {
  chosenNote: cva("px-1 text-xs font-semibold leading-snug text-ink-soft sm:hidden"),
  sheet: cva(
    "pointer-events-auto absolute bottom-14 left-3 z-10 sm:bottom-3 w-[min(21rem,calc(100%-1.5rem))] hud-paper hud-tier-1 hud-torn rounded-2xl border border-line-strong p-3 text-ink sm:w-[min(21rem,46%)]"
  ),
  header: cva("flex flex-wrap items-center gap-2 [&>button:first-child]:mr-auto"),
  title: cva(
    "relative font-display text-[clamp(0.95rem,1.3vw,1.1rem)] font-semibold before:absolute before:inset-x-0 before:-inset-y-3 before:content-[''] after:ml-1.5 after:text-xs after:text-ink-muted after:content-['▾'] aria-[expanded=false]:after:content-['▸']"
  ),
  /**
   * Header switches keep their small look so the header stays one row on a phone, but each reaches 44 px for a
   * finger: an invisible layer reaches past the switch (the title, the switch and the speaker all do this).
   */
  toggle: cva(
    "relative rounded-full border px-2.5 py-1 text-xs font-semibold transition-colors before:absolute before:inset-x-0 before:-inset-y-2.5 before:content-['']",
    {
      variants: {
        state: {
          on: "hud-solid border-primary bg-primary text-on-accent",
          off: "border-line-strong bg-transparent text-ink-soft hover:text-ink",
        },
      },
    }
  ),
  /** A round switch with only a speaker on it, so the header keeps to one row. */
  soundToggle: cva(
    "relative grid size-7 place-items-center rounded-full border text-sm transition-colors before:absolute before:-inset-2 before:content-['']",
    {
      variants: {
        state: {
          on: "hud-solid border-primary bg-primary text-on-accent",
          off: "border-line-strong bg-transparent text-ink-soft hover:text-ink",
        },
      },
    }
  ),
  /** The folded board's one line: each place's number and its set in pictures. */
  summary: cva("flex flex-wrap items-center gap-x-3 gap-y-1 px-1 text-sm"),
  /**
   * A closed place is struck through in a quieter ink rather than faded: fading the whole item dropped it to
   * 2.7:1 over a dark scene. By night the softer ink is the one that stays readable on the night sheet.
   */
  summaryItem: cva("inline-flex items-center gap-1", {
    variants: { state: { open: "", closed: "text-ink-muted line-through dark:text-ink-soft" } },
  }),
  chosen: cva(
    "mt-2 flex flex-wrap items-center gap-x-1.5 rounded-xl border border-line bg-surface/55 px-2.5 py-1.5 text-[clamp(0.8rem,1.1vw,0.9rem)]"
  ),
  chosenName: cva("mr-1.5 text-xs font-semibold uppercase tracking-wide text-ink-muted dark:text-ink-soft"),
  rows: cva("mt-2 grid max-h-[38vh] gap-1.5 overflow-y-auto py-0.5 pr-1"),
  row: cva("flex items-center gap-2 text-[clamp(0.8rem,1.1vw,0.92rem)] tabular-nums", {
    /** Quieter ink instead of fading (which fell to 3.6:1); the row's own "closed" note says why. */
    variants: { state: { open: "", closed: "text-ink-muted dark:text-ink-soft" } },
  }),
  number: cva(
    "hud-solid inline-flex size-5 shrink-0 items-center justify-center rounded-full bg-ink text-[0.7rem] font-bold text-canvas tabular-nums"
  ),
  formula: cva("font-mono-code"),
  builder: cva("inline-flex flex-wrap items-center gap-[0.3em]"),
  note: cva("text-xs italic text-ink-muted dark:text-ink-soft"),
};
