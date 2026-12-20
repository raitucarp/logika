import React from "react";

type UntouchedPrefix = "http://" | "https://" | "mailto:" | "tel:" | "#";

/** Links that leave the site or stay on the page are used as written. */
const UNTOUCHED_HREF_PREFIXES = ["http://", "https://", "mailto:", "tel:", "#"] as const;
const HREF_PARTS = /^([^?#]*)(\?[^#]*)?(#.*)?$/;

const isUntouchedHref = (href: string) => {
  const hasUntouchedPrefix = (untouchedPrefix: UntouchedPrefix) => href.startsWith(untouchedPrefix);
  return !href || UNTOUCHED_HREF_PREFIXES.some(hasUntouchedPrefix);
};

/** Gives every in-site path its trailing slash, as the static export serves folders. */
export function normalizeAppHref(href: string): string {
  if (isUntouchedHref(href)) return href;
  const hrefParts = href.match(HREF_PARTS);
  if (!hrefParts) return href;
  const [, path, query = "", hash = ""] = hrefParts;
  const isSiteRoot = !path || path === "/";
  if (isSiteRoot) return `/${query}${hash}`;
  const hasTrailingSlash = path.endsWith("/");
  const normalizedPath = hasTrailingSlash ? path : `${path}/`;
  return `${normalizedPath}${query}${hash}`;
}

export interface AppLinkProps extends React.AnchorHTMLAttributes<HTMLAnchorElement> {
  readonly href: string;
  /** Accepted for parity with next/link; a plain anchor never prefetches. */
  readonly prefetch?: boolean;
}

export function AppLink({ href, prefetch: ignoredPrefetch, children, ...anchorProps }: AppLinkProps) {
  void ignoredPrefetch;
  const normalizedHref = normalizeAppHref(href);
  return (
    <a href={normalizedHref} {...anchorProps}>
      {children}
    </a>
  );
}
