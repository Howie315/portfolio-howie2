import type { RefObject } from "react";
import { useDocumentFocus } from "./useDocumentFocus";
import { useDocumentVisibility } from "./useDocumentVisibility";
import { useInViewport } from "./useInViewport";
import { useMediaQuery } from "./useMediaQuery";
import { usePrefersReducedMotion } from "./usePrefersReducedMotion";

/** Eligibility only: heavy renderers remain behind their caller's dynamic import. */
export const useWebGPUVisibility = (
  ref: RefObject<HTMLElement | null>,
  margin = 60,
): boolean => {
  const inViewport = useInViewport(ref, margin);
  const pageVisible = useDocumentVisibility();
  const focused = useDocumentFocus();
  const finePointer = useMediaQuery("(hover: hover) and (pointer: fine)");
  const reducedMotion = usePrefersReducedMotion();
  const reducedTransparency = useMediaQuery(
    "(prefers-reduced-transparency: reduce)",
  );
  const forcedColors = useMediaQuery("(forced-colors: active)");
  const supported =
    typeof navigator !== "undefined" &&
    Boolean((navigator as Navigator & { gpu?: unknown }).gpu);

  return (
    supported &&
    finePointer &&
    !reducedMotion &&
    !reducedTransparency &&
    !forcedColors &&
    focused &&
    inViewport &&
    pageVisible
  );
};
