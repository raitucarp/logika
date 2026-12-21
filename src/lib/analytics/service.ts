/**
 * The visit-statistics service in use. Switching services means a new adapter beside google-analytics.ts, this one
 * line, and the settings in src/data/analytics-service.json; no component changes.
 */
export { googleAnalytics as analyticsService } from "./google-analytics";
