import { createScope, createTimeline, stagger } from "animejs";
import {
  Component,
  lazy,
  Suspense,
  useCallback,
  useEffect,
  useRef,
  useState,
} from "react";
import type { ErrorInfo, JSX, ReactNode } from "react";
import { usePrefersReducedMotion } from "../../../hooks/usePrefersReducedMotion";
import { isWebGLSupported } from "../../../utils/webgl";
import "./PortfolioHero.css";

interface PointerPosition {
  x: number;
  y: number;
}

const InterfaceSculpture = lazy(
  () => import("../../three/InterfaceSculpture/InterfaceSculpture"),
);

interface ErrorBoundaryProps {
  children: ReactNode;
  fallback: ReactNode;
}

interface ErrorBoundaryState {
  hasError: boolean;
}

class SceneErrorBoundary extends Component<
  ErrorBoundaryProps,
  ErrorBoundaryState
> {
  state: ErrorBoundaryState = { hasError: false };

  static getDerivedStateFromError(): ErrorBoundaryState {
    return { hasError: true };
  }

  componentDidCatch(error: Error, info: ErrorInfo): void {
    console.error("Portfolio hero scene failed to render", error, info);
  }

  render(): ReactNode {
    return this.state.hasError ? this.props.fallback : this.props.children;
  }
}

const PortfolioHero = (): JSX.Element => {
  const heroRef = useRef<HTMLElement | null>(null);
  const visualRef = useRef<HTMLDivElement | null>(null);
  const [isActive, setIsActive] = useState(false);
  const [sceneRequested, setSceneRequested] = useState(false);
  const [sceneReady, setSceneReady] = useState(false);
  const handleSceneReady = useCallback(() => setSceneReady(true), []);
  const prefersReducedMotion = usePrefersReducedMotion();
  const webGLSupported = useRef<boolean | null>(null);

  useEffect(() => {
    const visual = visualRef.current;
    if (!visual) return undefined;

    let isInView = false;
    const updateActivity = (): void => {
      const active = isInView && document.visibilityState === "visible";
      setIsActive(active);
      if (active && !prefersReducedMotion) {
        webGLSupported.current ??= isWebGLSupported();
      }
      if (active && !prefersReducedMotion && webGLSupported.current) {
        setSceneRequested(true);
      }
    };
    const observer = new IntersectionObserver(
      ([entry]) => {
        isInView = Boolean(entry?.isIntersecting);
        updateActivity();
      },
      { threshold: 0.1 },
    );
    observer.observe(visual);
    document.addEventListener("visibilitychange", updateActivity);

    return () => {
      observer.disconnect();
      document.removeEventListener("visibilitychange", updateActivity);
    };
  }, [prefersReducedMotion]);

  useEffect(() => {
    const hero = heroRef.current;
    const visual = visualRef.current;
    if (!hero || !visual || !isActive || prefersReducedMotion) {
      return undefined;
    }

    const scope = createScope({ root: hero }).add(() => {
      const targets = hero.querySelectorAll<HTMLElement>("[data-hero-enter]");
      createTimeline({ defaults: { duration: 720, ease: "outCubic" } }).add(
        targets,
        {
          opacity: [0, 1],
          translateY: [14, 0],
          delay: stagger(75),
        },
      );
    });

    return () => scope.revert();
  }, [isActive, prefersReducedMotion]);

  useEffect(() => {
    const hero = heroRef.current;
    const visual = visualRef.current;
    if (!hero || !visual || !isActive || prefersReducedMotion) {
      return undefined;
    }

    const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)");
    if (!finePointer.matches) return undefined;

    const tiltLayer = visual.querySelector<HTMLElement>(
      ".portfolio-hero__tilt",
    );
    if (!tiltLayer) return undefined;

    let frame = 0;
    let pointer: PointerPosition | null = null;
    let currentX = 0;
    let currentY = 0;

    const update = (): void => {
      frame = 0;
      if (!pointer || !isActive || document.visibilityState !== "visible")
        return;
      const bounds = visual.getBoundingClientRect();
      const targetX = ((pointer.y - bounds.top) / bounds.height - 0.5) * -3.5;
      const targetY = ((pointer.x - bounds.left) / bounds.width - 0.5) * 5;
      currentX += (targetX - currentX) * 0.12;
      currentY += (targetY - currentY) * 0.12;
      tiltLayer.style.setProperty("--hero-tilt-x", `${currentX.toFixed(2)}deg`);
      tiltLayer.style.setProperty("--hero-tilt-y", `${currentY.toFixed(2)}deg`);
      if (
        Math.abs(targetX - currentX) > 0.03 ||
        Math.abs(targetY - currentY) > 0.03
      ) {
        frame = window.requestAnimationFrame(update);
      }
    };
    const handlePointerMove = (event: PointerEvent): void => {
      pointer = { x: event.clientX, y: event.clientY };
      if (!frame) frame = window.requestAnimationFrame(update);
    };
    const handlePointerLeave = (): void => {
      pointer = null;
      currentX = 0;
      currentY = 0;
      tiltLayer.style.setProperty("--hero-tilt-x", "0deg");
      tiltLayer.style.setProperty("--hero-tilt-y", "0deg");
      if (frame) window.cancelAnimationFrame(frame);
      frame = 0;
    };

    visual.addEventListener("pointermove", handlePointerMove, {
      passive: true,
    });
    visual.addEventListener("pointerleave", handlePointerLeave, {
      passive: true,
    });
    return () => {
      visual.removeEventListener("pointermove", handlePointerMove);
      visual.removeEventListener("pointerleave", handlePointerLeave);
      if (frame) window.cancelAnimationFrame(frame);
      tiltLayer.style.setProperty("--hero-tilt-x", "0deg");
      tiltLayer.style.setProperty("--hero-tilt-y", "0deg");
    };
  }, [isActive, prefersReducedMotion]);

  useEffect(() => {
    const hero = heroRef.current;
    const visual = visualRef.current;
    if (!hero || !visual || !isActive || prefersReducedMotion) {
      return undefined;
    }

    const layers = Array.from(
      visual.querySelectorAll<HTMLElement>("[data-hero-depth]"),
    );
    if (!layers.length) return undefined;

    let frame = 0;
    const renderParallax = (): void => {
      frame = 0;
      if (!isActive || document.visibilityState !== "visible") return;
      const bounds = hero.getBoundingClientRect();
      const progress = Math.max(
        -1,
        Math.min(1, -bounds.top / Math.max(bounds.height, 1)),
      );
      layers.forEach((layer) => {
        const depth = Number(layer.dataset.heroDepth ?? 0);
        layer.style.setProperty("--hero-depth-shift", `${progress * depth}px`);
      });
    };
    const handleScroll = (): void => {
      if (!frame) frame = window.requestAnimationFrame(renderParallax);
    };
    renderParallax();
    window.addEventListener("scroll", handleScroll, { passive: true });

    return () => {
      window.removeEventListener("scroll", handleScroll);
      if (frame) window.cancelAnimationFrame(frame);
      layers.forEach((layer) =>
        layer.style.removeProperty("--hero-depth-shift"),
      );
    };
  }, [isActive, prefersReducedMotion]);

  const fallback = <StaticInterface />;

  return (
    <section
      ref={heroRef}
      className="portfolio-hero"
      id="top"
      aria-labelledby="portfolio-hero-title"
    >
      <div className="portfolio-hero__layout">
        <div className="portfolio-hero__copy">
          <p className="portfolio-hero__eyebrow" data-hero-enter>
            <span className="portfolio-hero__status" aria-hidden="true" />
            Frontend engineer <span aria-hidden="true">·</span> Synchrony
          </p>
          <h1
            id="portfolio-hero-title"
            className="portfolio-hero__title"
            data-hero-enter
          >
            Howie <span>Nguyen</span>
          </h1>
          <p className="portfolio-hero__intro" data-hero-enter>
            I build thoughtful product interfaces with <strong>React</strong>{" "}
            and <strong>TypeScript</strong>, and bring useful{" "}
            <strong>AI integrations</strong> into everyday workflows.
          </p>
          <div className="portfolio-hero__actions" data-hero-enter>
            <a
              className="portfolio-hero__button portfolio-hero__button--primary"
              href="#work"
            >
              View selected work <span aria-hidden="true">↘</span>
            </a>
            <a
              className="portfolio-hero__button portfolio-hero__button--text"
              href="#contact"
            >
              Get in touch <span aria-hidden="true">↗</span>
            </a>
          </div>
          <div className="portfolio-hero__meta" data-hero-enter>
            <span className="portfolio-hero__meta-mark" aria-hidden="true">
              HN
            </span>
            <span>Interfaces with clarity, craft, and care.</span>
          </div>
        </div>

        <div
          ref={visualRef}
          className={`portfolio-hero__visual${isActive ? " is-active" : ""}`}
          aria-hidden="true"
        >
          <div className="portfolio-hero__tilt">
            <div
              className="portfolio-hero__depth portfolio-hero__depth--back"
              data-hero-depth="-11"
            />
            <div className="portfolio-hero__visual-stage">
              {sceneRequested && !prefersReducedMotion ? (
                <SceneErrorBoundary fallback={fallback}>
                  <>
                    <Suspense fallback={fallback}>
                      <div className="portfolio-hero__canvas">
                        <InterfaceSculpture
                          active={isActive}
                          reducedMotion={prefersReducedMotion}
                          onReady={handleSceneReady}
                        />
                      </div>
                    </Suspense>
                    {!sceneReady && (
                      <div className="portfolio-hero__loading-fallback">
                        {fallback}
                      </div>
                    )}
                  </>
                </SceneErrorBoundary>
              ) : (
                fallback
              )}
              <span
                className="portfolio-hero__depth-label portfolio-hero__depth-label--interfaces"
                data-hero-depth="8"
              >
                <span data-hero-enter>
                  <i aria-hidden="true" /> Interfaces
                </span>
              </span>
              <span
                className="portfolio-hero__depth-label portfolio-hero__depth-label--systems"
                data-hero-depth="15"
              >
                <span data-hero-enter>Systems</span>
              </span>
              <span
                className="portfolio-hero__depth-label portfolio-hero__depth-label--ai"
                data-hero-depth="21"
              >
                <span data-hero-enter>AI integrations</span>
              </span>
            </div>
          </div>
          <p className="portfolio-hero__visual-caption">
            Designing the structure behind the screen.
          </p>
        </div>
      </div>
    </section>
  );
};

const StaticInterface = (): JSX.Element => (
  <div className="portfolio-hero__fallback" data-hero-enter>
    <div className="portfolio-hero__paper-sheet" data-hero-depth="-5">
      <div className="portfolio-hero__paper-rule" />
      <span>product / interface</span>
      <div className="portfolio-hero__paper-title">
        Ideas, shaped
        <br />
        for people.
      </div>
      <div className="portfolio-hero__paper-copy">
        <i />
        <i />
        <i />
      </div>
      <div className="portfolio-hero__paper-swatch" />
      <div className="portfolio-hero__paper-chip">
        clear by design <b>↗</b>
      </div>
    </div>
    <div className="portfolio-hero__phone" data-hero-depth="12">
      <div className="portfolio-hero__phone-camera" />
      <div className="portfolio-hero__phone-card" />
      <div className="portfolio-hero__phone-lines">
        <i />
        <i />
        <i />
      </div>
      <div className="portfolio-hero__phone-action" />
    </div>
    <div className="portfolio-hero__depth-stamp" data-hero-depth="19">
      H / 26
    </div>
  </div>
);

export default PortfolioHero;
