import { cva } from "class-variance-authority";
import { documentPage } from "@/components/document/document.styles";
import { richMath } from "@/components/RichMathText.styles";
import { text } from "@/components/ui/recipes";

/** The release notes read like the site's other reading pages; only the commit list is their own. */
export const releaseNotes = {
  article: cva("space-y-10"),
  header: cva(documentPage.header()),
  day: cva(text({ tone: "muted", size: "sm", weight: "medium" })),
  title: cva(documentPage.title()),
  section: cva(documentPage.section()),
  heading: cva(documentPage.heading()),
  note: cva(text({ tone: "muted", size: "sm" })),
  points: cva(documentPage.list({ className: text({ className: "sm:text-base" }) })),
  links: cva(documentPage.links()),
  link: cva(documentPage.link()),
  entries: cva(documentPage.sections()),
  entryTitle: cva(documentPage.heading({ className: "hover:text-primary" })),
  commits: cva("space-y-2"),
  commit: cva(text({ className: "flex items-baseline gap-2.5" })),
  commitHash: cva(richMath.code({ kind: "literal", wrap: "nowrap" })),
  commitLink: cva("break-words underline-offset-4 hover:text-primary hover:underline"),
};
