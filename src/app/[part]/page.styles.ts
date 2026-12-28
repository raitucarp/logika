import { cva } from "class-variance-authority";
import { responsiveGrid } from "@/components/ui/recipes";

export const partHub = {
  hero: cva(responsiveGrid({ layout: "split" })),
  heroImage: cva("art-adaptive h-52 w-full rounded-2xl object-cover shadow-md"),
  chapterHead: cva("flex flex-wrap items-center justify-between gap-2"),
  chapterLabel: cva("font-mono-code text-xs font-bold uppercase text-secondary"),
  sectionGrid: cva(responsiveGrid()),
};
