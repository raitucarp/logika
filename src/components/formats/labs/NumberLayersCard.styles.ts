import { cva } from "class-variance-authority";

export const numberLayers = {
  layout: cva("grid grid-cols-1 items-center gap-6 lg:grid-cols-12"),
  ringTile: cva("rounded-xl border p-3 text-center text-sm font-semibold", {
    variants: {
      ok: {
        true: "border-secondary surface-tint-secondary/16 text-secondary",
        false: "border-line bg-canvas text-ink-muted",
      },
    },
    defaultVariants: { ok: false },
  }),
  note: cva("rounded-2xl bg-elevated p-4 text-sm leading-relaxed text-ink-soft"),
};
