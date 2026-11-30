import {
  lazy,
  Suspense,
  useCallback,
  useEffect,
  useId,
  useRef,
  useState,
} from "react";
import type { JSX } from "react";
import { usePrefersReducedMotion } from "../../hooks/usePrefersReducedMotion";
import { isWebGLSupported } from "../../utils/webgl";
import VisualBoundary from "./VisualBoundary";
import type { ShowcasePointer } from "../three/showcase.types";
import "./ConnectedGlobe.css";

const ParticleGlobe = lazy(
  () => import("../three/ParticleGlobe/ParticleGlobe"),
);

interface StaticGlobeProps {
  id: string;
}

function StaticGlobe({ id }: StaticGlobeProps): JSX.Element {
  return (
    <svg
      aria-hidden="true"
      className="connected-globe__poster"
      preserveAspectRatio="xMidYMid meet"
      viewBox="0 0 360 300"
    >
      <defs>
        <radialGradient id={`${id}-core`}>
          <stop offset="0" stopColor="#f8ffff" />
          <stop offset="0.58" stopColor="#d8f6f1" />
          <stop offset="0.88" stopColor="#a6e2dc" />
          <stop offset="1" stopColor="#76c8c5" stopOpacity="0.3" />
        </radialGradient>
        <radialGradient id={`${id}-halo`}>
          <stop stopColor="#b8e5dc" stopOpacity="0.22" />
          <stop offset="1" stopColor="#b8e5dc" stopOpacity="0" />
        </radialGradient>
      </defs>
      <circle cx="180" cy="146" fill={`url(#${id}-halo)`} r="138" />
      <ellipse
        cx="180"
        cy="146"
        fill="none"
        rx="123"
        ry="43"
        stroke="#b8e5dc"
        strokeOpacity="0.62"
        strokeWidth="1.4"
        transform="rotate(-23 180 146)"
      />
      <ellipse
        cx="180"
        cy="146"
        fill="none"
        rx="118"
        ry="39"
        stroke="#b8e5dc"
        strokeOpacity="0.2"
        strokeWidth="5"
        transform="rotate(-23 180 146)"
      />
      <circle
        cx="180"
        cy="146"
        fill={`url(#${id}-core)`}
        r="76"
        opacity="0.92"
      />
      <g fill="#efffff">
        <circle cx="146" cy="93" r="2.2" />
        <circle cx="166" cy="78" r="1.6" />
        <circle cx="195" cy="86" r="2.1" />
        <circle cx="216" cy="104" r="1.5" />
        <circle cx="228" cy="134" r="2" />
        <circle cx="221" cy="165" r="1.5" />
        <circle cx="206" cy="195" r="2" />
        <circle cx="174" cy="219" r="1.6" />
        <circle cx="147" cy="200" r="1.8" />
        <circle cx="131" cy="170" r="1.5" />
        <circle cx="129" cy="136" r="1.9" />
        <circle cx="154" cy="150" r="1.1" />
        <circle cx="184" cy="125" r="1.4" />
        <circle cx="194" cy="171" r="1.3" />
        <circle cx="165" cy="183" r="1.1" />
      </g>
      <circle cx="267" cy="110" fill="#e3edac" r="2.5" />
      <circle cx="267" cy="110" fill="#e3edac" opacity="0.22" r="7" />
    </svg>
  );
}

export default function ConnectedGlobe(): JSX.Element {
  const stageRef = useRef<HTMLDivElement>(null);
  const webGLStatus = useRef<boolean | null>(null);
  const [isVisible, setIsVisible] = useState(false);
  const [isPageVisible, setIsPageVisible] = useState(true);
  const [sceneRequested, setSceneRequested] = useState(false);
  const [hasError, setHasError] = useState(false);
  const [ready, setReady] = useState(false);
  const pointer = useRef<ShowcasePointer>({ x: 0, y: 0 });
  const onReady = useCallback(() => setReady(true), []);
  const onFailure = useCallback(() => {
    setHasError(true);
    setReady(false);
  }, []);
  const [paused, setPaused] = useState(false);
  const prefersReducedMotion = usePrefersReducedMotion();
  const id = useId().replaceAll(":", "");

  useEffect(() => {
    const stage = stageRef.current;
    if (!stage) return;
    let intersects = false;
    const updateVisibility = (): void => {
      const pageIsVisible = document.visibilityState === "visible";
      setIsPageVisible(pageIsVisible);
      setIsVisible(intersects && pageIsVisible);
      if (!intersects || !pageIsVisible || prefersReducedMotion) return;

      if (webGLStatus.current === null) {
        webGLStatus.current = isWebGLSupported();
      }
      if (webGLStatus.current) setSceneRequested(true);
      else setHasError(true);
    };

    const observer = new IntersectionObserver(
      ([entry]) => {
        intersects = Boolean(entry?.isIntersecting);
        updateVisibility();
      },
      { rootMargin: "80px 0px", threshold: 0.04 },
    );
    observer.observe(stage);
    document.addEventListener("visibilitychange", updateVisibility);

    return () => {
      observer.disconnect();
      document.removeEventListener("visibilitychange", updateVisibility);
    };
  }, [prefersReducedMotion]);

  const staticVisual = <StaticGlobe id={id} />;
  const showScene =
    sceneRequested && !hasError && !prefersReducedMotion && webGLStatus.current;
  const motion =
    isVisible && isPageVisible && !paused && !prefersReducedMotion
      ? "running"
      : "still";

  return (
    <figure
      className={`connected-globe${showScene && ready && !hasError ? " is-ready" : ""}`}
      data-globe-motion={motion}
    >
      <div
        className="connected-globe__stage"
        ref={stageRef}
        onPointerMove={(event) => {
          if (event.pointerType !== "mouse" || prefersReducedMotion) return;
          const bounds = event.currentTarget.getBoundingClientRect();
          pointer.current.x =
            ((event.clientX - bounds.left) / bounds.width) * 2 - 1;
          pointer.current.y = -(
            ((event.clientY - bounds.top) / bounds.height) * 2 -
            1
          );
        }}
        onPointerLeave={() => {
          pointer.current.x = 0;
          pointer.current.y = 0;
        }}
      >
        <div aria-hidden="true" className="connected-globe__atmosphere" />
        <div aria-hidden="true" className="connected-globe__grid" />
        {staticVisual}
        {showScene ? (
          <VisualBoundary onFailure={onFailure}>
            <Suspense fallback={null}>
              <ParticleGlobe
                motion={motion}
                pointer={pointer}
                onReady={onReady}
                onFailure={onFailure}
              />
            </Suspense>
          </VisualBoundary>
        ) : null}
        {!prefersReducedMotion && !hasError && (
          <button
            aria-label={
              paused ? "Resume globe rotation" : "Pause globe rotation"
            }
            aria-pressed={paused}
            className="connected-globe__motion-toggle"
            onClick={() => setPaused((wasPaused) => !wasPaused)}
            type="button"
          >
            <span aria-hidden="true">{paused ? "▶" : "Ⅱ"}</span>
            {paused ? "Play" : "Pause"}
          </button>
        )}
      </div>
    </figure>
  );
}
