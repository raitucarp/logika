import { cva } from "class-variance-authority";
import { PAPER_HALO } from "./stamp.styles";

/** Pieces that belong to one zoom level only: far clusters and the tags of the parts a part feeds. */
export const viewLooks = {
  clusterWash: cva("transition-[fill,stroke] duration-300", {
    variants: {
      sample: {
        true: "fill-[color-mix(in_oklab,var(--tree-rubric)_10%,transparent)] stroke-none",
        false: "fill-[color-mix(in_oklab,var(--tree-ink)_5%,transparent)] stroke-none",
      },
    },
    defaultVariants: { sample: false },
  }),
  clusterButton: cva(
    "relative block aspect-square w-full rounded-full ring-[var(--tree-rubric)] transition focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--tree-rubric)]",
    {
      variants: { rubric: { chosen: "ring-[3px]", path: "ring-2 ring-offset-0 opacity-100", none: "ring-0" } },
      defaultVariants: { rubric: "none" },
    }
  ),
  clusterWords: cva(
    `pointer-events-none absolute left-full top-1/2 ml-2.5 w-[calc(var(--words-width,128px)/var(--field-scale,1))] -translate-y-1/2 text-left font-display text-[calc(13px/var(--field-scale,1))] font-semibold leading-tight ${PAPER_HALO}`
  ),
  clusterCount: cva(
    "tree-secondary mt-0.5 block font-sans text-[calc(11px/var(--field-scale,1))] font-bold uppercase tracking-[0.1em] not-italic"
  ),
  /** The brush ring drawn round a cluster in one breath, inked as far as its furthest chapter. */
  clusterRing: cva("transition-[fill] duration-300", {
    variants: {
      ink: {
        "pensil-samar": "fill-[var(--tree-pencil)] opacity-90",
        pensil: "fill-[var(--tree-pencil)]",
        "tinta-encer": "fill-[color-mix(in_oklab,var(--tree-ink)_70%,transparent)]",
        "tinta-penuh": "fill-[var(--tree-ink)]",
        prada: "fill-[var(--tree-prada)]",
      },
    },
    defaultVariants: { ink: "pensil-samar" },
  }),
  exitTag: cva(
    `block w-max max-w-[calc(112px/var(--field-scale,1))] px-1 py-0.5 text-center font-display text-[calc(12.5px/var(--field-scale,1))] font-semibold leading-tight text-[color-mix(in_oklab,var(--tree-ink)_86%,var(--tree-paper))] ${PAPER_HALO}`
  ),
  exitList: cva("px-4 pb-1 pt-1"),
  exitHeading: cva("block pb-1.5 text-[11px] font-bold uppercase tracking-[0.16em] text-[var(--tree-pencil)]"),
  exitItems: cva("flex flex-wrap gap-x-3 gap-y-1"),
  exitItem: cva(
    "font-display text-[12px] font-semibold leading-snug transition-colors [&>span]:ml-1 [&>span]:inline [&>span]:text-[11px]",
    {
      variants: {
        lit: {
          true: "text-[var(--tree-rubric)]",
          false: "text-[color-mix(in_oklab,var(--tree-ink)_86%,var(--tree-paper))]",
        },
      },
      defaultVariants: { lit: false },
    }
  ),
  exitCount: cva(
    "tree-secondary mt-0.5 block text-[calc(11px/var(--field-scale,1))] font-bold tracking-wider text-[var(--tree-pencil)]"
  ),
};

/** The note under the drawing that tells what the chosen node is and offers to go closer. */
export const captionLooks = {
  box: cva(
    "flex min-h-[92px] flex-wrap items-center justify-between gap-4 border-t border-[color-mix(in_oklab,var(--tree-ink)_18%,transparent)] px-5 py-4"
  ),
  text: cva("max-w-2xl space-y-1"),
  eyebrow: cva("block text-[10px] font-bold uppercase tracking-[0.16em] text-[var(--tree-pencil)]"),
  heading: cva("block font-display text-lg font-semibold leading-snug"),
  body: cva("block text-sm text-[color-mix(in_oklab,var(--tree-ink)_78%,transparent)]"),
  action: cva(
    "rounded-full border-2 border-[var(--tree-ink)] px-4 py-2 text-sm font-semibold transition hover:bg-[var(--tree-ink)] hover:text-[var(--tree-paper)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--tree-rubric)]"
  ),
};
