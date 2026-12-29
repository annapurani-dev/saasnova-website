"use client";

import { useCallback } from "react";
import { useSolutionHashNavigation } from "@/lib/scrollNavigation";

const HOME_HASH_IDS = [
  "hero",
  "trust",
  "how-we-execute",
  "solutions",
  "testimonials",
  "storefront",
  "contact",
] as const;

/** Scrolls the homepage to the section named in the URL hash. */
export function HomeHashDeepLink() {
  const noop = useCallback(() => {}, []);
  useSolutionHashNavigation(HOME_HASH_IDS, noop);
  return null;
}
