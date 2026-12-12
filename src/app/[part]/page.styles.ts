import { cva } from "class-variance-authority";

export const partHub = {
  hero: cva("grid grid-cols-1 items-center gap-8 lg:grid-cols-12"),
  heroImage: cva("art-adaptive h-52 w-full rounded-2xl object-cover shadow-md"),
  chapterHead: cva("flex flex-wrap items-center justify-between gap-2"),
  chapterLabel: cva("font-mono-code text-xs font-bold uppercase text-secondary"),
  sectionGrid: cva("grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3"),
};
