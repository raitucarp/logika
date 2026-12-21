import React, { type ReactNode } from "react";

/** Base parts of the hero at the top of a book page: part, chapter or topic. Each page adds its own classes. */

interface HeroBoxProps {
  readonly className?: string;
  readonly children: ReactNode;
}

/** The hero itself, the page's header landmark. */
export const HeroFrame = ({ className, children }: HeroBoxProps) => <header className={className}>{children}</header>;

/** A column inside the hero: its words, or its picture. */
export const HeroColumn = ({ className, children }: HeroBoxProps) => <div className={className}>{children}</div>;

interface HeroLineProps {
  readonly className?: string;
  readonly line: string;
}

interface HeroEyebrowProps extends HeroLineProps {
  /** A small mark before the words, such as the icon of the place the page belongs to. */
  readonly icon?: ReactNode;
}

/** The small line above the title: stage, chapter or quest. */
export const HeroEyebrow = ({ className, line, icon }: HeroEyebrowProps) => (
  <span className={className}>
    {icon} {line}
  </span>
);

/** The page's one top-level heading. */
export const HeroTitle = ({ className, line }: HeroLineProps) => <h1 className={className}>{line}</h1>;

/** A paragraph under the title. */
export const HeroText = ({ className, line }: HeroLineProps) => <p className={className}>{line}</p>;
