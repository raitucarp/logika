import React from "react";
import { Box, List, ListItem as BlockListItem, Paragraph, PlainButton, Span } from "@/components/ui/Blocks";
import { chapterDetail as chapterDetailStyles } from "./ChapterDetail.styles";

type WrapperProps = React.PropsWithChildren;
type ClassWrapperProps = WrapperProps & { readonly className: string };

const HINT_CLASS_NAME = chapterDetailStyles.hint();
const SECTION_HEADING_CLASS_NAME = chapterDetailStyles.sectionHeading();

/** A quiet line in the detail panel: still loading, nothing needed first, and the like. */
export const HintLine = ({ children }: WrapperProps) => <Paragraph className={HINT_CLASS_NAME}>{children}</Paragraph>;

export const SectionHeading = ({ children }: WrapperProps) => (
  <Box className={SECTION_HEADING_CLASS_NAME}>{children}</Box>
);

export const ClassBox = ({ className, children }: ClassWrapperProps) => <Box className={className}>{children}</Box>;

export const ClassList = ({ className, children }: ClassWrapperProps) => <List className={className}>{children}</List>;

/** A block with no style of its own, only to group what is inside. */
export const PlainBox = ({ children }: WrapperProps) => <Box>{children}</Box>;

export const ListItem = ({ children }: WrapperProps) => <BlockListItem>{children}</BlockListItem>;

export const ClassSpan = ({ className, children }: ClassWrapperProps) => <Span className={className}>{children}</Span>;

interface ChipButtonProps extends ClassWrapperProps {
  readonly title?: string;
  readonly onPress: () => void;
}

/** A small button that moves the tree to a skill or chapter. */
export const ChipButton = ({ className, title, onPress, children }: ChipButtonProps) => (
  <PlainButton title={title} className={className} onPress={onPress}>
    {children}
  </PlainButton>
);
