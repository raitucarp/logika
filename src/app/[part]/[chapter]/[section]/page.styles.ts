import { cva } from "class-variance-authority";
import { responsiveGrid } from "@/components/ui/recipes";

export const sectionTableOfContents = {
  hero: cva(responsiveGrid({ layout: "split" })),
};
