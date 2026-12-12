import React from "react";

export function normalizeAppHref(href: string): string {
  if (
    !href ||
    href.startsWith("http://") ||
    href.startsWith("https://") ||
    href.startsWith("mailto:") ||
    href.startsWith("tel:") ||
    href.startsWith("#")
  ) {
    return href;
  }
  const match = href.match(/^([^?#]*)(\?[^#]*)?(#.*)?$/);
  if (!match) return href;
  const [, path, query = "", hash = ""] = match;
  if (!path || path === "/") return `/${query}${hash}`;
  const normalizedPath = path.endsWith("/") ? path : `${path}/`;
  return `${normalizedPath}${query}${hash}`;
}

export interface AppLinkProps extends React.AnchorHTMLAttributes<HTMLAnchorElement> {
  href: string;
  prefetch?: boolean;
}

export function AppLink({ href, prefetch: _prefetch, children, ...props }: AppLinkProps) {
  void _prefetch;
  return (
    <a href={normalizeAppHref(href)} {...props}>
      {children}
    </a>
  );
}
