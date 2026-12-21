import { map } from "lodash-es";
import { getLiveSections } from "@/data/catalog";
import { topicMarkdownResponse } from "@/lib/llm/llms-index";
import type { SectionNode } from "@/data/catalog/types";

export const dynamic = "force-static";

const createSectionParameters = ({ partSlug: part, chapterSlug: chapter, slug: section }: SectionNode) => ({
  part,
  chapter,
  section,
});

export function generateStaticParams() {
  return map(getLiveSections(), createSectionParameters);
}

interface GETProps {
  readonly params: Promise<{ section: string }>;
}

/** Markdown twin of the topic page, linked from llms.txt and <link rel="alternate">. */
export async function GET(_request: Request, { params }: GETProps) {
  const { section } = await params;
  return topicMarkdownResponse(section);
}
