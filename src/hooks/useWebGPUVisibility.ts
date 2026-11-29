import { useEffect, useState } from "react";
import type { RefObject } from "react";

/** Eligibility only: heavy renderers remain behind their caller's dynamic import. */
export function useWebGPUVisibility(
  ref: RefObject<HTMLElement | null>,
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
    const sync = (): void =>
      setEnabled(
        "gpu" in navigator &&
          queries[0].matches &&
          !queries.slice(1).some((query) => query.matches) &&
          visible &&
          document.visibilityState === "visible" &&
          document.hasFocus(),
      );
    const observer = new IntersectionObserver(
      ([entry]) => {
        visible = Boolean(entry?.isIntersecting);
        sync();
      },
      { rootMargin: "60px 0px" },
    );
    observer.observe(element);
    queries.forEach((query) => query.addEventListener("change", sync));
    document.addEventListener("visibilitychange", sync);
    window.addEventListener("focus", sync);
    window.addEventListener("blur", sync);
    sync();
    return () => {
      observer.disconnect();
      queries.forEach((query) => query.removeEventListener("change", sync));
      document.removeEventListener("visibilitychange", sync);
      window.removeEventListener("focus", sync);
      window.removeEventListener("blur", sync);
    };
  }, [ref]);
  return enabled;
}
