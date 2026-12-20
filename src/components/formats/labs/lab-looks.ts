import { surface, text } from "@/components/ui/recipes";
import { lab } from "./lab.styles";

/** The tones an eyebrow comes in; neighbouring cards of a chapter take turns. */
export const LAB_TONES = { primary: "primary", secondary: "secondary", gold: "gold" } as const;

/** A slider's input type. */
export const RANGE_TYPE = "range";

/** A drawing read out as one picture, by its label. */
export const PICTURE_ROLE = "img";

/** A drawn shape that reacts like a button. */
export const BUTTON_ROLE = "button";

/** Vertical rhythm inside a card, from closest to widest. */
export const LAB_STACKS = {
  closest: "space-y-1",
  close: "space-y-1.5",
  regular: "space-y-2",
  wide: "space-y-3",
  widest: "space-y-4",
} as const;

/** Buttons that always look the same, whatever the state of the lab. */
export const LAB_BUTTONS = {
  main: lab.toggle({ active: true }),
  plain: lab.toggle({ shape: "pill" }),
  outlined: lab.toggle({ outlined: true }),
  step: lab.toggle({ shape: "circle", outlined: true }),
} as const;

export const LAB_BADGES = {
  solid: lab.badge({ tone: "solid" }),
  hint: lab.badge({ tone: "hint" }),
  selection: lab.badge({ tone: "selection" }),
} as const;

export const LAB_EYEBROWS = {
  primary: lab.eyebrow({ tone: "primary" }),
  secondary: lab.eyebrow({ tone: "secondary" }),
  gold: lab.eyebrow({ tone: "gold" }),
} as const;

/** Looks that many cards share and that never change with the state of the lab. */
export const LAB_LOOKS = {
  card: surface({ padding: "lg", className: "space-y-5" }),
  ambientCard: surface({ padding: "lg", ambient: true, className: "space-y-5" }),
  intro: text({ size: "md" }),
  hint: text({ leading: "none", className: "mt-1" }),
  smallLabel: lab.label({ size: "xs" }),
  capsLabel: lab.label({ caps: true }),
  smallCapsLabel: lab.label({ size: "xs", caps: true }),
  centredLabel: lab.label({ className: "text-center" }),
  segment: lab.segment({ className: "w-fit" }),
  wrappingSegment: lab.segment({ className: "w-fit flex-wrap" }),
  stageTag: lab.stageCaption({ tone: "amber" }),
  leadingIcon: "mr-1 inline h-3.5 w-3.5",
  stepIcon: "mx-auto h-4 w-4",
  spreadRow: "flex flex-wrap items-center justify-between gap-2",
  wrappingRow: "flex flex-wrap gap-2",
  twoColumns: "grid grid-cols-1 gap-4 sm:grid-cols-2",
  subtitle: "block text-xs text-ink-soft",
  name: "block font-semibold text-ink",
  drawing: "h-auto w-full select-none",
} as const;
