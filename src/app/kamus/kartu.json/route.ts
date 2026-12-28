import { deckCardsBySlugOf, deckGroupsOf } from "@/components/glossary/glossary-deck-data";
import { buildGlossaryGroups } from "@/components/glossary/glossaryData";

export const dynamic = "force-static";

/**
 * Every deck's cards, in a file of their own: the glossary page draws its decks closed from a short summary, and the
 * browser fetches the cards only when the reader first searches, filters or opens a deck.
 */
export function GET() {
  return Response.json(deckCardsBySlugOf(deckGroupsOf(buildGlossaryGroups())));
}
