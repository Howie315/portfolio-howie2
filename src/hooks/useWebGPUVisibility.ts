import { useEffect, useState } from "react";
import type { RefObject } from "react";
import { useDocumentVisibility } from "./useDocumentVisibility";
import { useInViewport } from "./useInViewport";

/** Eligibility only: heavy renderers remain behind their caller's dynamic import. */
export const useWebGPUVisibility = (
  ref: RefObject<HTMLElement | null>,
  margin = 60,
): boolean => {
  const [permitted, setPermitted] = useState(false);
  const inViewport = useInViewport(ref, margin);
  const pageVisible = useDocumentVisibility();
  useEffect(() => {
    const queries = [
      window.matchMedia("(hover: hover) and (pointer: fine)"),
      window.matchMedia("(prefers-reduced-motion: reduce)"),
      window.matchMedia("(prefers-reduced-transparency: reduce)"),
      window.matchMedia("(forced-colors: active)"),
    ];
    let focused = document.hasFocus();
    const sync = (): void =>
      setPermitted(
        Boolean((navigator as Navigator & { gpu?: unknown }).gpu) &&
          queries[0].matches &&
          !queries.slice(1).some((query) => query.matches) &&
          focused,
      );
    const onFocus = (): void => {
      focused = true;
      sync();
    };
    const onBlur = (): void => {
      focused = false;
      sync();
    };
    queries.forEach((query) => query.addEventListener("change", sync));
    window.addEventListener("focus", onFocus);
    window.addEventListener("blur", onBlur);
    sync();
    return () => {
      queries.forEach((query) => query.removeEventListener("change", sync));
      window.removeEventListener("focus", onFocus);
      window.removeEventListener("blur", onBlur);
    };
  }, []);
  return permitted && inViewport && pageVisible;
};
