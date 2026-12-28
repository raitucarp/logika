import React from "react";
import { BUTTON_TYPE } from "./attributes";

/**
 * Plain building blocks with a class of their own: places outside src/components/ui compose these instead of writing
 * raw markup in an exported component.
 */
type BlockProps = React.PropsWithChildren<{ readonly className?: string }>;

type BoxProps = BlockProps & { readonly style?: React.CSSProperties };

export const Box = ({ className, style, children }: BoxProps) => (
  <div className={className} style={style}>
    {children}
  </div>
);

export const Article = ({ className, children }: BlockProps) => <article className={className}>{children}</article>;

export const Section = ({ className, children }: BlockProps) => <section className={className}>{children}</section>;

export const Header = ({ className, children }: BlockProps) => <header className={className}>{children}</header>;

export const Footer = ({ className, children }: BlockProps) => <footer className={className}>{children}</footer>;

export const Aside = ({ className, children }: BlockProps) => <aside className={className}>{children}</aside>;

export const Heading = ({ className, children }: BlockProps) => <h1 className={className}>{children}</h1>;

export const SectionHeading = ({ className, children }: BlockProps) => <h2 className={className}>{children}</h2>;

export const OrderedList = ({ className, children }: BlockProps) => <ol className={className}>{children}</ol>;

export const Paragraph = ({ className, children }: BlockProps) => <p className={className}>{children}</p>;

export const SubHeading = ({ className, children }: BlockProps) => <h3 className={className}>{children}</h3>;

export const List = ({ className, children }: BlockProps) => <ul className={className}>{children}</ul>;

export const ListItem = ({ className, children }: BlockProps) => <li className={className}>{children}</li>;

export const Span = ({ className, children }: BlockProps) => <span className={className}>{children}</span>;

export const DefinitionList = ({ className, children }: BlockProps) => <dl className={className}>{children}</dl>;

interface PictureProps {
  readonly source: string;
  readonly description: string;
  readonly className?: string;
  readonly loading?: "eager" | "lazy";
}

export const Picture = ({ source, description, className, loading }: PictureProps) => (
  <img src={source} alt={description} title={description} className={className} loading={loading} />
);

interface PlainButtonProps extends BlockProps {
  readonly title?: string;
  readonly label?: string;
  readonly onPress: () => void;
  /** Set only on toggles: whether it is on, read out as "pressed", since colour alone does not say so. */
  readonly isPressed?: boolean;
}

/** A button that only runs its handler: never submits a form. */
export const PlainButton = ({ className, title, label, onPress, isPressed, children }: PlainButtonProps) => (
  <button
    type={BUTTON_TYPE}
    title={title}
    aria-label={label}
    aria-pressed={isPressed}
    className={className}
    onClick={onPress}
  >
    {children}
  </button>
);
