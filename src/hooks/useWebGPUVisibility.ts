import { useEffect, useState } from "react";
import type { RefObject } from "react";

/** Eligibility only: heavy renderers remain behind their caller's dynamic import. */
export function useWebGPUVisibility(
  ref: RefObject<HTMLElement | null>,
  margin = 60,
): boolean {
  const [enabled, setEnabled] = useState(false);
  useEffect(() => {
    const element = ref.current;
    if (!element) return;
    const queries = [
      window.matchMedia("(hover: hover) and (pointer: fine)"),
      window.matchMedia("(prefers-reduced-motion: reduce)"),
      window.matchMedia("(prefers-reduced-transparency: reduce)"),
      window.matchMedia("(forced-colors: active)"),
    ];
    let visible = false;
    let focused = document.hasFocus();
    const sync = (): void =>
      setEnabled(
        Boolean((navigator as Navigator & { gpu?: unknown }).gpu) &&
          queries[0].matches &&
          !queries.slice(1).some((query) => query.matches) &&
          visible &&
          document.visibilityState === "visible" &&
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
    const updateBounds = (): void => {
      const rect = element.getBoundingClientRect();
      visible =
        rect.bottom >= -margin && rect.top <= window.innerHeight + margin;
      sync();
    };
    const visibilityObserver =
      "IntersectionObserver" in window
        ? new IntersectionObserver(
            ([entry]) => {
              visible = Boolean(entry?.isIntersecting);
              sync();
            },
            { rootMargin: `${margin}px 0px` },
          )
        : null;
    if (visibilityObserver) visibilityObserver.observe(element);
    else {
      updateBounds();
      window.addEventListener("scroll", updateBounds, { passive: true });
      window.addEventListener("resize", updateBounds);
    }
    queries.forEach((query) => query.addEventListener("change", sync));
    document.addEventListener("visibilitychange", sync);
    window.addEventListener("focus", onFocus);
    window.addEventListener("blur", onBlur);
    sync();
    return () => {
      visibilityObserver?.disconnect();
      queries.forEach((query) => query.removeEventListener("change", sync));
      document.removeEventListener("visibilitychange", sync);
      window.removeEventListener("focus", onFocus);
      window.removeEventListener("blur", onBlur);
      window.removeEventListener("scroll", updateBounds);
      window.removeEventListener("resize", updateBounds);
    };
  }, [ref, margin]);
  return enabled;
}
