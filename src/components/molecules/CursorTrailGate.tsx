import { Component, lazy, Suspense, useEffect, useRef, useState } from "react";
import type { ReactNode } from "react";

interface TrailBoundaryProps {
  children: ReactNode;
}
interface TrailBoundaryState {
  failed: boolean;
}
class TrailBoundary extends Component<TrailBoundaryProps, TrailBoundaryState> {
  state: TrailBoundaryState = { failed: false };
  static getDerivedStateFromError(): TrailBoundaryState {
    return { failed: true };
  }
  render(): ReactNode {
    return this.state.failed ? null : this.props.children;
  }
}

const CursorTrailShader = lazy(() => import("./CursorTrailShader"));

export default function CursorTrailGate() {
  const mountRef = useRef<HTMLSpanElement>(null);
  const [enabled, setEnabled] = useState(false);

  useEffect(() => {
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const reducedTransparency = window.matchMedia(
      "(prefers-reduced-transparency: reduce)",
    );
    const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)");
    const forcedColors = window.matchMedia("(forced-colors: active)");
    const region = mountRef.current?.closest(".cursor-trail-region");
    let regionIsVisible = false;
    let windowIsFocused = document.hasFocus();

    const updateRegionVisibility = () => {
      const rect = region?.getBoundingClientRect();
      regionIsVisible = rect
        ? rect.bottom >= -120 && rect.top <= window.innerHeight + 120
        : false;
    };

    const updateAvailability = () => {
      const webGpuAvailable = Boolean(
        (navigator as Navigator & { gpu?: unknown }).gpu,
      );
      setEnabled(
        webGpuAvailable &&
          finePointer.matches &&
          !reducedMotion.matches &&
          !reducedTransparency.matches &&
          !forcedColors.matches &&
          regionIsVisible &&
          windowIsFocused &&
          document.visibilityState === "visible",
      );
    };

    const onWindowBlur = () => {
      windowIsFocused = false;
      updateAvailability();
    };
    const onWindowFocus = () => {
      windowIsFocused = true;
      updateAvailability();
    };
    const onRegionChange = () => {
      updateRegionVisibility();
      updateAvailability();
    };

    const visibilityObserver =
      "IntersectionObserver" in window && region
        ? new IntersectionObserver(
            ([entry]) => {
              regionIsVisible = entry?.isIntersecting ?? false;
              updateAvailability();
            },
            { rootMargin: "120px 0px" },
          )
        : null;

    updateRegionVisibility();
    updateAvailability();
    reducedMotion.addEventListener("change", updateAvailability);
    reducedTransparency.addEventListener("change", updateAvailability);
    finePointer.addEventListener("change", updateAvailability);
    forcedColors.addEventListener("change", updateAvailability);
    document.addEventListener("visibilitychange", updateAvailability);
    window.addEventListener("blur", onWindowBlur);
    window.addEventListener("focus", onWindowFocus);
    if (region) visibilityObserver?.observe(region);
    if (!visibilityObserver) {
      window.addEventListener("scroll", onRegionChange, { passive: true });
      window.addEventListener("resize", onRegionChange);
    }

    return () => {
      reducedMotion.removeEventListener("change", updateAvailability);
      reducedTransparency.removeEventListener("change", updateAvailability);
      finePointer.removeEventListener("change", updateAvailability);
      forcedColors.removeEventListener("change", updateAvailability);
      document.removeEventListener("visibilitychange", updateAvailability);
      window.removeEventListener("blur", onWindowBlur);
      window.removeEventListener("focus", onWindowFocus);
      window.removeEventListener("scroll", onRegionChange);
      window.removeEventListener("resize", onRegionChange);
      visibilityObserver?.disconnect();
    };
  }, []);

  return (
    <span className="cursor-trail-mount" ref={mountRef}>
      {enabled ? (
        <TrailBoundary>
          <Suspense fallback={null}>
            <CursorTrailShader />
          </Suspense>
        </TrailBoundary>
      ) : null}
    </span>
  );
}
