import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

/** Joins class names, letting a later Tailwind utility win over an earlier one of the same kind. */
export function joinClassNames(...classValues: ClassValue[]) {
  const joinedClassNames = clsx(classValues);
  return twMerge(joinedClassNames);
}
