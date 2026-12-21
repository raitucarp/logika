import { cloneDeepWith, get, isString, replace } from "lodash-es";
import serviceSettings from "@/data/analytics-service.json";

const PLACEHOLDER = /\{(\w+)\}/g;

/** A placeholder the settings do not know stays as it is, so a typo shows on the page instead of vanishing. */
const settingFor = (placeholder: string, settingName: string) => String(get(serviceSettings, settingName, placeholder));

const fillText = (value: unknown) => (isString(value) ? replace(value, PLACEHOLDER, settingFor) : undefined);

/**
 * Copy that names the visit-statistics service, with `{serviceName}`, `{providerName}`, `{policyUrl}` and the like
 * filled in from src/data/analytics-service.json, so switching services never means rewriting the privacy page.
 */
export const withServiceNames = <Copy>(copy: Copy): Copy => cloneDeepWith(copy, fillText);
