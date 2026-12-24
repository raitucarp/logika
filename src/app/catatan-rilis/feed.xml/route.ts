import { releaseFeedResponse } from "@/lib/feed/release-feed";

export const dynamic = "force-static";

export function GET() {
  return releaseFeedResponse();
}
