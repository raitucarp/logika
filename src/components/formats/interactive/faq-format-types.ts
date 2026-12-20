import type { TopicContent } from "@/data/topic-schema";

export interface FaqHeaderProps {
  readonly topic: TopicContent;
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
  readonly topic: TopicContent;
}
