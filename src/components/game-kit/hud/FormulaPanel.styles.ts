import { cva } from "class-variance-authority";

/** A sheet of daluang laid over the board: see-through enough to keep the harbour in view, firm enough to read. */
export const formulaPanel = {
  chosenNote: cva("px-1 text-xs font-semibold leading-snug text-ink-soft sm:hidden"),
  sheet: cva(
    "pointer-events-auto absolute bottom-14 left-3 z-10 sm:bottom-3 w-[min(21rem,calc(100%-1.5rem))] rounded-2xl border border-line-strong bg-elevated/88 p-3 text-ink shadow-[0_6px_20px_rgb(24_28_38/0.18)] backdrop-blur-md sm:w-[min(21rem,46%)]"
  ),
  header: cva("flex flex-wrap items-center gap-2 [&>button:first-child]:mr-auto"),
  title: cva(
    "font-display text-[clamp(0.95rem,1.3vw,1.1rem)] font-semibold after:ml-1.5 after:text-xs after:text-ink-muted after:content-['▾'] aria-[expanded=false]:after:content-['▸']"
  ),
  toggle: cva("rounded-full border px-2.5 py-1 text-xs font-semibold transition-colors", {
    variants: {
      state: {
        on: "border-primary bg-primary text-on-accent",
        off: "border-line-strong bg-surface text-ink-soft hover:text-ink",
      },
    },
  }),
  /** A round switch with only a speaker on it, so the header keeps to one row. */
  soundToggle: cva("grid size-7 place-items-center rounded-full border text-sm transition-colors", {
    variants: {
      state: {
        on: "border-primary bg-primary text-on-accent",
        off: "border-line-strong bg-surface text-ink-soft hover:text-ink",
      },
    },
  }),
  /** The folded board's one line: each place's number and its set in pictures. */
  summary: cva("flex flex-wrap items-center gap-x-3 gap-y-1 px-1 text-sm"),
  summaryItem: cva("inline-flex items-center gap-1", {
    variants: { state: { open: "", closed: "opacity-45 line-through" } },
  }),
  chosen: cva(
    "mt-2 flex flex-wrap items-center gap-x-1.5 rounded-xl border border-line bg-surface/80 px-2.5 py-1.5 text-[clamp(0.8rem,1.1vw,0.9rem)]"
  ),
  chosenName: cva("mr-1.5 text-xs font-semibold uppercase tracking-wide text-ink-muted"),
  rows: cva("mt-2 grid max-h-[38vh] gap-1.5 overflow-y-auto py-0.5 pr-1"),
  row: cva("flex items-center gap-2 text-[clamp(0.8rem,1.1vw,0.92rem)] tabular-nums", {
    variants: { state: { open: "", closed: "opacity-55" } },
  }),
  number: cva(
    "inline-flex size-5 shrink-0 items-center justify-center rounded-full bg-ink text-[0.7rem] font-bold text-canvas tabular-nums"
  ),
  formula: cva("font-mono-code"),
  builder: cva("inline-flex flex-wrap items-center gap-[0.3em]"),
  note: cva("text-xs italic text-ink-muted"),
};
