import { cva } from "class-variance-authority";

/**
 * Lettering laid over the harbour: crisp page text, never drawn into the scene, so the ink pass cannot smear it. It
 * follows the site's theme, so the coloured formulas keep their contrast by day and by night.
 */
/** A small sheet of daluang pinned over the scene, the faintest tier of the HUD until pointed at or chosen. */
const TAG =
  "hud-paper hud-tier-3 pointer-events-none flex select-none whitespace-nowrap rounded-[0.5em] border px-[0.5em] py-[0.3em] leading-tight text-ink transition-[border-color,box-shadow,opacity,background-color] duration-150 motion-reduce:transition-none";

export const harbourLabels = {
  /** The set written on a warehouse's signboard, with the number key that sends a crate there. */
  sign: cva(`${TAG} flex-col items-start gap-[0.2em]`, {
    variants: {
      state: {
        open: "border-line-strong",
        hovered: "hud-raised border-gold ring-[0.18em] ring-gold/45",
        picked: "hud-raised border-secondary ring-[0.2em] ring-secondary/40",
        closed: "border-line opacity-60",
      },
    },
    defaultVariants: { state: "open" },
  }),
  signLines: cva("flex flex-col gap-[0.2em]"),
  /** One warehouse's set on a sign: its number and its members. Joined warehouses add a line each. */
  signLine: cva("flex items-center gap-[0.4em]", {
    variants: { rank: { own: "", joined: "border-t border-line pt-[0.2em] text-[0.9em]" } },
    defaultVariants: { rank: "own" },
  }),
  badge: cva(
    "hud-solid inline-flex h-[1.45em] min-w-[1.45em] shrink-0 items-center justify-center rounded-full font-mono-code text-[0.82em] font-bold tabular-nums",
    {
      variants: { state: { open: "bg-ink text-canvas", closed: "bg-ink-muted text-canvas" } },
      defaultVariants: { state: "open" },
    }
  ),
  /** A crate's contents exactly as written: the order and the repeats the player must see through. */
  tag: cva(TAG, {
    variants: {
      state: {
        idle: "border-line-strong",
        hovered: "hud-raised border-gold ring-[0.18em] ring-gold/45",
        chosen: "hud-raised border-primary ring-[0.22em] ring-primary/40",
      },
    },
    defaultVariants: { state: "idle" },
  }),
  /** What a pointed-at or chosen thing holds and what a click on it will do: the popover under the tag. */
  detail: cva(
    "mt-[0.3em] flex max-w-[19rem] flex-col gap-[0.15em] whitespace-normal border-t border-line pt-[0.3em] font-sans text-[max(12px,0.85em)] leading-snug text-ink-soft tabular-nums"
  ),
  detailLead: cva("font-bold text-ink"),
  boatTitle: cva("inline-flex items-center gap-[0.35em] [&>svg]:size-[1.25em] [&>svg]:text-primary"),
  boat: cva(`${TAG} flex-col items-start font-semibold`, {
    variants: {
      state: { idle: "border-secondary/60", hovered: "hud-raised border-secondary ring-[0.18em] ring-secondary/40" },
    },
    defaultVariants: { state: "idle" },
  }),
  /** A cross for a mistake, +1 for a crate home: it rises and fades where it happened. */
  mark: cva(
    "pointer-events-none select-none font-display text-[1.7em] font-black drop-shadow-[0_0.08em_0_rgba(246,240,228,0.9)] motion-safe:animate-[harbour-mark_1.4s_ease-out_forwards]",
    {
      variants: { kind: { miss: "text-[#b43a29]", gain: "text-[#2c6b3f]", join: "text-[#b58124]" } },
      defaultVariants: { kind: "gain" },
    }
  ),
};
