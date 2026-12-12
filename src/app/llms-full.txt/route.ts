import { buildLlmsFullTxt, markdownResponse } from "@/lib/llm/llms-index";

export const dynamic = "force-static";

export function GET() {
  return markdownResponse(buildLlmsFullTxt(), "text/plain");
}
