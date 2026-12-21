"use client";

import React from "react";
import "./globals.css";
import { ServerErrorScene } from "@/components/errors/ServerErrorScene";
import errorsCopy from "@/data/copy/errors.json";
import site from "@/data/copy/site.json";
import { replace } from "lodash-es";

// Replaces the root layout when it fails, so it brings its own document, styles and saved light/dark mode.
const THEME = `(function(){try{var t=JSON.parse(localStorage.getItem('logika-theme-settings-v1')||'{}');var r=document.documentElement;if(t.mode){r.setAttribute('data-mode',t.mode);if(t.mode==='dark')r.classList.add('dark');}if(t.palette)r.setAttribute('data-palette',t.palette);}catch(e){}})();`;

interface GlobalErrorProps {
  readonly error: unknown;
  readonly retry: () => void;
}

const pageTitle = replace(site.titleTemplate, "%s", errorsCopy.serverError.metaTitle);
const themeScript = { __html: THEME };
const DOCUMENT_LANGUAGE = "id";
/** The theme script sets attributes on <html> before React starts, so React must accept the difference. */
const ACCEPTS_EARLY_THEME = true;
const BODY_CLASS_NAME = "antialiased";
const CONTENT_CLASS_NAME = "flex min-h-screen flex-col justify-center";

interface ErrorDocumentProps {
  readonly children: React.ReactNode;
}

/** The whole document the failed root layout would have written: title, saved theme and a centred body. */
const ErrorDocument = ({ children }: ErrorDocumentProps) => (
  <html lang={DOCUMENT_LANGUAGE} suppressHydrationWarning={ACCEPTS_EARLY_THEME}>
    <head>
      <title>{pageTitle}</title>
      <script dangerouslySetInnerHTML={themeScript} />
    </head>
    <body className={BODY_CLASS_NAME}>
      <div className={CONTENT_CLASS_NAME}>{children}</div>
    </body>
  </html>
);

export default function GlobalError({ error, retry }: GlobalErrorProps) {
  return (
    <ErrorDocument>
      <ServerErrorScene error={error} retry={retry} />
    </ErrorDocument>
  );
}
