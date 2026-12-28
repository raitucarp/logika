import { map } from "lodash-es";
import React, { type ReactNode } from "react";
import { GiHearts } from "react-icons/gi";
import { IS_HIDDEN_FROM_READERS, NEW_TAB_LINK } from "@/components/ui/attributes";
import { AppLink } from "@/components/ui/primitives";
import { flexBox, heading, iconStyle, text } from "@/components/ui/recipes";
import { RouteIcon } from "@/components/navigation/RouteIcon";
import navigationCopy from "@/data/copy/navigation.json";
import { SITE_ROUTES } from "@/data/routes";
import { SupportQr } from "../SupportQr";
import { siteFooter as siteFooterStyles } from "../SiteFooter.styles";

const { footer } = navigationCopy;
const PAGE_ICON_SIZE = "small";
const CLASS_NAMES = {
  brandName: heading({ level: "xl" }),
  description: text({ className: "mt-2" }),
  creator: text({ size: "sm", className: "mt-3" }),
  creatorLink: siteFooterStyles.accentLink({ kind: "inline" }),
  pageLink: "inline-flex items-center gap-2 hover:text-primary hover:underline",
  supportColumn: "sm:col-span-2 lg:col-span-1",
  supportText: "space-y-2",
  supportCaption: text({ size: "sm" }),
  supportLink: siteFooterStyles.accentLink({ className: flexBox({ display: "inlineFlex", gap: "1.5" }) }),
  supportIcon: iconStyle({ size: "3.5", shrink: true }),
} as const;

interface ColumnShellProps {
  readonly heading?: string;
  readonly className?: string;
  readonly children: ReactNode;
}

/** One footer column, under a small heading when it has one. */
function ColumnShell({ heading, className, children }: ColumnShellProps) {
  const columnHeading = heading ? <div className={siteFooterStyles.columnHeading()}>{heading}</div> : null;
  return (
    <div className={className}>
      {columnHeading}
      {children}
    </div>
  );
}

const BrandName = () => <div className={CLASS_NAMES.brandName}>{footer.brandName}</div>;

const BrandDescription = () => <p className={CLASS_NAMES.description}>{footer.brandDescription}</p>;

const CreatorLine = () => (
  <p className={CLASS_NAMES.creator}>
    {footer.creatorPrefix} {footer.creatorName} (
    <AppLink href={SITE_ROUTES.about} className={CLASS_NAMES.creatorLink}>
      {footer.creatorHandle}
    </AppLink>
    ) {footer.creatorRole}
  </p>
);

/** What the site is and who made it. */
export const FooterBrandColumn = () => (
  <ColumnShell>
    <BrandName />
    <BrandDescription />
    <CreatorLine />
  </ColumnShell>
);

const pageLinkItemOf = ({ href, label }: (typeof footer.pageLinks)[number]) => (
  <li key={href}>
    <AppLink href={href} className={CLASS_NAMES.pageLink}>
      <RouteIcon href={href} size={PAGE_ICON_SIZE} />
      {label}
    </AppLink>
  </li>
);

interface PageLinkListProps {
  readonly children: ReactNode;
}

const PageLinkList = ({ children }: PageLinkListProps) => <ul className={siteFooterStyles.links()}>{children}</ul>;

/** The site's main pages, each with the icon it carries everywhere. */
export function FooterPagesColumn() {
  const pageLinkItems = map(footer.pageLinks, pageLinkItemOf);
  return (
    <ColumnShell heading={footer.pagesHeading}>
      <PageLinkList>{pageLinkItems}</PageLinkList>
    </ColumnShell>
  );
}

const SupportText = () => (
  <div className={CLASS_NAMES.supportText}>
    <p className={CLASS_NAMES.supportCaption}>{footer.supportCaption}</p>
    <a href={footer.supportUrl} {...NEW_TAB_LINK} className={CLASS_NAMES.supportLink}>
      <GiHearts className={CLASS_NAMES.supportIcon} aria-hidden={IS_HIDDEN_FROM_READERS} />
      {footer.supportLinkLabel}
    </a>
  </div>
);

const SupportRow = () => (
  <div className={siteFooterStyles.support()}>
    <SupportQr />
    <SupportText />
  </div>
);

/** How to support the site, by QR code or link. */
export const FooterSupportColumn = () => (
  <ColumnShell heading={footer.supportHeading} className={CLASS_NAMES.supportColumn}>
    <SupportRow />
  </ColumnShell>
);
