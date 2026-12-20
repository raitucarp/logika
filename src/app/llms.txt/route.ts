import { buildLlmsText, markdownResponse } from "@/lib/llm/llms-index";

export const dynamic = "force-static";

export function GET() {
  return markdownResponse(buildLlmsText(), "text/plain");
}
