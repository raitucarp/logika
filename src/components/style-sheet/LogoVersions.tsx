import React from "react";
import { map } from "lodash-es";
import { Box, Paragraph, Picture, SectionHeading, Span, SubHeading } from "@/components/ui/Blocks";
import styleSheetCopy from "@/data/copy/style-sheet.json";

type LogoTheme = keyof typeof styleSheetCopy.logoThemes;

interface LogoDirection {
  readonly key: string;
  readonly name: string;
  readonly idea: string;
}

interface DirectionCardProps {
  readonly direction: LogoDirection;
}

interface ThemeRowProps {
  readonly direction: LogoDirection;
  readonly theme: LogoTheme;
}

const { logoHeading, logoLead, logoThemes, logoDirections } = styleSheetCopy;
const THEMES: readonly LogoTheme[] = ["terang", "gelap"];
const SIZE_CLASSES: readonly string[] = ["size-24", "size-16", "size-8", "size-4"];
const WORDMARK = "Logika";
const CLASS_NAMES = {
  section: "space-y-6",
  heading: "font-display text-2xl font-bold",
  lead: "max-w-3xl text-ink-muted",
  directions: "grid gap-6 lg:grid-cols-3",
  direction: "space-y-3 rounded-2xl border border-ink/10 p-4",
  name: "font-display text-lg font-bold",
  idea: "text-sm text-ink-muted",
  themeRow: "flex flex-wrap items-end gap-3",
  themeLabel: "w-12 text-xs font-semibold text-ink-muted",
  lockupTerang: "flex items-center gap-2 rounded-xl bg-[#f6f0e4] px-3 py-2 text-[#1f5c6e]",
  lockupGelap: "flex items-center gap-2 rounded-xl bg-[#12303a] px-3 py-2 text-[#f6f0e4]",
  lockupMark: "size-8",
  wordmark: "font-display text-xl font-bold",
} as const;
const LOCKUP_CLASSES: Record<LogoTheme, string> = { terang: CLASS_NAMES.lockupTerang, gelap: CLASS_NAMES.lockupGelap };

const markPathOf = (key: string, theme: LogoTheme) => `/images/logo/${key}-${theme}.svg`;

/** One direction in one theme, from a large mark down to a favicon, then beside the wordmark. */
function ThemeRow({ direction, theme }: ThemeRowProps) {
  const { key, name } = direction;
  const source = markPathOf(key, theme);
  const description = `${name}, ${logoThemes[theme]}`;
  const renderSize = (sizeClass: string) => (
    <Picture key={sizeClass} source={source} description={description} className={sizeClass} />
  );
  const sizes = map(SIZE_CLASSES, renderSize);
  return (
    <Box className={CLASS_NAMES.direction}>
      <Box className={CLASS_NAMES.themeRow}>
        <Span className={CLASS_NAMES.themeLabel}>{logoThemes[theme]}</Span>
        {sizes}
      </Box>
      <Box className={LOCKUP_CLASSES[theme]}>
        <Picture source={source} description={description} className={CLASS_NAMES.lockupMark} />
        <Span className={CLASS_NAMES.wordmark}>{WORDMARK}</Span>
      </Box>
    </Box>
  );
}

/** One drawing of the mark: its name, what it is for, and the mark in both themes. */
function DirectionCard({ direction }: DirectionCardProps) {
  const { name, idea } = direction;
  const renderTheme = (theme: LogoTheme) => <ThemeRow key={theme} direction={direction} theme={theme} />;
  const themeRows = map(THEMES, renderTheme);
  return (
    <Box className={CLASS_NAMES.section}>
      <SubHeading className={CLASS_NAMES.name}>{name}</SubHeading>
      <Paragraph className={CLASS_NAMES.idea}>{idea}</Paragraph>
      {themeRows}
    </Box>
  );
}

const renderDirection = (direction: LogoDirection) => <DirectionCard key={direction.key} direction={direction} />;
const DIRECTION_CARDS = map(logoDirections, renderDirection);

/** The chosen mark, ∴ in three drops of ink, in its main, one-ink and favicon drawings, for the owner to approve. */
export function LogoVersions() {
  return (
    <Box className={CLASS_NAMES.section}>
      <SectionHeading className={CLASS_NAMES.heading}>{logoHeading}</SectionHeading>
      <Paragraph className={CLASS_NAMES.lead}>{logoLead}</Paragraph>
      <Box className={CLASS_NAMES.directions}>{DIRECTION_CARDS}</Box>
    </Box>
  );
}
