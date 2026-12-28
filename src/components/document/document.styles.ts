import { cva } from "class-variance-authority";
import { heading } from "@/components/ui/recipes";

export const documentPage = {
  header: cva("space-y-4"),
  title: cva(heading({ level: "display", className: "leading-[1.1]" })),
  sections: cva("space-y-8"),
  section: cva("scroll-mt-24 space-y-2"),
  heading: cva(heading({ level: "2xl" })),
  list: cva("list-disc space-y-1 pl-5 marker:text-ink-muted"),
  links: cva("flex flex-wrap gap-x-5 gap-y-1 text-sm"),
  link: cva("font-medium underline underline-offset-4 hover:text-primary"),
};
