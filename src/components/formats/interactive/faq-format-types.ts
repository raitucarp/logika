import type { TopicFor } from "@/data/topic-schema";

export interface FaqHeaderProps {
  readonly topic: TopicFor<"faq">;
  readonly itemCount: number;
}

export interface SearchFieldProps {
  readonly query: string;
  readonly onQuery: (query: string) => void;
}

export interface ShownCountProps {
  readonly shownCount: number;
  readonly itemCount: number;
}

export interface FaqFormatProps {
  readonly topic: TopicFor<"faq">;
}
