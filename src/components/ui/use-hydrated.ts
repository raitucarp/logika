"use client";

import { useSyncExternalStore } from "react";

const subscribeNever = () => () => {};
const isInBrowser = () => true;
const isOnServer = () => false;

/**
 * False in the HTML the server sends and while React takes it over, true once the page answers clicks. A button that
 * looks ready before then swallows the click without a word, so such buttons stay disabled until this turns true.
 */
export const useHydrated = () => useSyncExternalStore(subscribeNever, isInBrowser, isOnServer);
