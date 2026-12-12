import { getLiveSections } from "@/data/catalog";
import { topicMarkdownResponse } from "@/lib/llm/llms-index";

export const dynamic = "force-static";

export function generateStaticParams() {
  return getLiveSections().map((s) => ({ part: s.partSlug, chapter: s.chapterSlug, section: s.slug }));
}

/** Markdown twin of the topic page, linked from llms.txt and <link rel="alternate">. */
export async function GET(_req: Request, { params }: { params: Promise<{ section: string }> }) {
  return topicMarkdownResponse((await params).section);
}
