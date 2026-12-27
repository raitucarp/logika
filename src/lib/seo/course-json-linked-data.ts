import { learningResourceJsonLinkedData, PUBLISHER, type LearningResourceInput } from "./json-linked-data";

/**
 * schema.org Course for a part page: the same fields a topic's LearningResource carries, plus the provider every
 * Course needs. `offers` and `hasCourseInstance` stay out until the site aims for the course rich result, which
 * requires both.
 */
export function courseJsonLinkedData(courseInput: LearningResourceInput) {
  const learningResource = learningResourceJsonLinkedData(courseInput);
  const provider = PUBLISHER;
  return { ...learningResource, "@type": "Course", provider };
}
