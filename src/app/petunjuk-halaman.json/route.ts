import { buildPageHints } from "@/lib/page-hints";

export const dynamic = "force-static";

/**
 * The topics the "not found" page suggests from, in a file of their own: that page is built into every other page's
 * data, so the list is fetched only when a reader really lands on a missing address.
 */
export function GET() {
  return Response.json(buildPageHints());
}
