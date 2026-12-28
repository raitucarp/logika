import React from "react";
import { isEmpty, map, startsWith } from "lodash-es";
import { PageFrame } from "@/components/PageFrame";
import { NEW_TAB_LINK } from "@/components/ui/attributes";
import { AppLink } from "@/components/ui/primitives";
import { container, text } from "@/components/ui/recipes";
import { documentPage as documentPageStyles } from "./document.styles";

const CLASS_NAMES = {
  main: container({
    width: "3xl",
    pad: "page",
    className: "flex-1 space-y-10",
  }),
  lead: text({ className: "sm:text-base" }),
  updated: text({ tone: "muted", size: "sm" }),
  body: text({ className: "sm:text-base" }),
  list: documentPageStyles.list({ className: text({ className: "sm:text-base" }) }),
} as const;
const SITE_PATH_START = "/";

interface DocumentLink {
  readonly label: string;
  readonly url: string;
}

interface DocumentSection {
  readonly id: string;
  readonly heading: string;
  readonly body: string;
  /** Points under the body, for things that are easier to read one by one. */
  readonly items?: readonly string[];
  readonly links: readonly DocumentLink[];
}

interface DocumentOpening {
  readonly heading: string;
  readonly lead: string;
  readonly updated?: string;
}

/** The copy of a plain reading page: help, privacy, terms, licences. */
export interface DocumentCopy {
  readonly hero: DocumentOpening;
  readonly sections: readonly DocumentSection[];
}

function DocumentHero({ heading, lead, updated }: DocumentOpening) {
  const updatedLine = updated ? <p className={CLASS_NAMES.updated}>{updated}</p> : null;
  return (
    <header className={documentPageStyles.header()}>
      <h1 className={documentPageStyles.title()}>{heading}</h1>
      <p className={CLASS_NAMES.lead}>{lead}</p>
      {updatedLine}
    </header>
  );
}

/** Pages of this site open in place, other sites in a new tab. */
const linkOf = ({ label, url }: DocumentLink) =>
  startsWith(url, SITE_PATH_START) ? (
    <AppLink key={url} href={url} className={documentPageStyles.link()}>
      {label}
    </AppLink>
  ) : (
    <a key={url} href={url} {...NEW_TAB_LINK} className={documentPageStyles.link()}>
      {label}
    </a>
  );

type SectionItemsProps = Pick<DocumentSection, "items">;
type SectionLinksProps = Pick<DocumentSection, "links">;

const itemOf = (item: string) => <li key={item}>{item}</li>;

const SectionItems = ({ items = [] }: SectionItemsProps) => {
  if (items.length === 0) return null;
  const listItems = map(items, itemOf);
  return <ul className={CLASS_NAMES.list}>{listItems}</ul>;
};

const SectionLinks = ({ links }: SectionLinksProps) => {
  if (links.length === 0) return null;
  const sectionLinks = map(links, linkOf);
  return <p className={documentPageStyles.links()}>{sectionLinks}</p>;
};

const sectionOf = ({ id, heading, body, items, links }: DocumentSection) => (
  <section key={id} id={id} className={documentPageStyles.section()}>
    <h2 className={documentPageStyles.heading()}>{heading}</h2>
    <p className={CLASS_NAMES.body}>{body}</p>
    <SectionItems items={items} />
    <SectionLinks links={links} />
  </section>
);

interface DocumentPageProps {
  readonly copy: DocumentCopy;
  /** Something to use on the page, between its opening and its sections. */
  readonly children?: React.ReactNode;
}

interface DocumentMainProps {
  readonly children: React.ReactNode;
}

const DocumentMain = ({ children }: DocumentMainProps) => <main className={CLASS_NAMES.main}>{children}</main>;

interface DocumentSectionsProps {
  readonly children: React.ReactNode;
}

const DocumentSections = ({ children }: DocumentSectionsProps) => (
  <div className={documentPageStyles.sections()}>{children}</div>
);

/** A page of plain reading: a title, an opening line, and headed sections, or its own content in their place. */
export function DocumentPage({ copy: { hero, sections }, children }: DocumentPageProps) {
  const pageSections = map(sections, sectionOf);
  const sectionList = isEmpty(sections) ? null : <DocumentSections>{pageSections}</DocumentSections>;
  return (
    <PageFrame>
      <DocumentMain>
        <DocumentHero {...hero} />
        {children}
        {sectionList}
      </DocumentMain>
    </PageFrame>
  );
}
