import { getLiveSections } from "@/data/catalog";
import { topicMarkdownResponse } from "@/lib/llm/llms-index";

export const dynamic = "force-static";

export function generateStaticParams() {
  return getLiveSections().map(({ partSlug: part, chapterSlug: chapter, slug: section }) => ({ part, chapter, section }));
}

/** Markdown twin of the topic page, linked from llms.txt and <link rel="alternate">. */
export async function GET(_request: Request, { params }: { readonly params: Promise<{ section: string }> }) {
  const { section } = await params;
  return topicMarkdownResponse(section);
}
