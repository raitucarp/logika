import type { EventParams } from "./track";

/** What the site needs from any visit-statistics service. Components and hooks only ever see this. */
export interface AnalyticsService {
  /** The script to load once the visitor agrees. */
  readonly tagSource: string;
  /** Runs in the page's head before anything else; it may only queue, never send. */
  readonly startScript: string;
  readonly sendEvent: (name: string, params: EventParams) => void;
  /** Describes the learner on every later event (their rank, say), so reports can be split by it. */
  readonly describeLearner: (properties: EventParams) => void;
  /** Stops sending on this page and deletes what the service stored in the browser. */
  readonly stop: () => void;
}
