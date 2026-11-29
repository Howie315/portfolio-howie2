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
import type { JSX, ReactNode } from "react";
import type {
  ValleyMood,
  ValleyMotion,
  ValleyWeather,
} from "../../../quarks/valley";
import { usePrefersReducedMotion } from "../../../hooks/usePrefersReducedMotion";
import { isWebGLSupported } from "../../../utils/webgl";
import ContactAction from "../../molecules/ContactAction";
import ValleyFallback from "../../molecules/ValleyFallback";
import ValleyControls from "../../molecules/ValleyControls";
import "./PortfolioHero.css";

const WaterfallValley = lazy(
  () => import("../../three/WaterfallValley/WaterfallValley"),
);

interface SceneBoundaryProps {
  children: ReactNode;
  fallback: ReactNode;
}
interface SceneBoundaryState {
  hasError: boolean;
}
class SceneErrorBoundary extends Component<
  SceneBoundaryProps,
  SceneBoundaryState
> {
  state: SceneBoundaryState = { hasError: false };
  static getDerivedStateFromError(): SceneBoundaryState {
    return { hasError: true };
  }
  render(): ReactNode {
    return this.state.hasError ? this.props.fallback : this.props.children;
  }
}

export default function PortfolioHero(): JSX.Element {
  const heroRef = useRef<HTMLElement>(null);
  const visualRef = useRef<HTMLDivElement>(null);
  const [mood, setMood] = useState<ValleyMood>("day");
  const [weather, setWeather] = useState<ValleyWeather>("clear");
  const [paused, setPaused] = useState(false);
  const [isActive, setIsActive] = useState(false);
  const [sceneRequested, setSceneRequested] = useState(false);
  const [sceneReady, setSceneReady] = useState(false);
  const webGLSupported = useRef<boolean | null>(null);
  const prefersReducedMotion = usePrefersReducedMotion();
  const handleSceneReady = useCallback(() => setSceneReady(true), []);
  const motion: ValleyMotion =
    isActive && !paused && !prefersReducedMotion ? "running" : "still";

  useEffect(() => {
    const visual = visualRef.current;
    if (!visual) return;
    let visible = false;
    const update = (): void => {
      const active = visible && document.visibilityState === "visible";
      setIsActive(active);
      if (active && !prefersReducedMotion) {
        webGLSupported.current ??= isWebGLSupported();
        if (webGLSupported.current) setSceneRequested(true);
      }
    };
    const observer = new IntersectionObserver(
      ([entry]) => {
        visible = Boolean(entry?.isIntersecting);
        update();
      },
      { threshold: 0.05 },
    );
    observer.observe(visual);
    document.addEventListener("visibilitychange", update);
    return () => {
      observer.disconnect();
      document.removeEventListener("visibilitychange", update);
    };
  }, [prefersReducedMotion]);

  useEffect(() => {
    if (!heroRef.current || prefersReducedMotion) return;
    const scope = createScope({ root: heroRef.current }).add(() => {
      createTimeline({ defaults: { duration: 800, ease: "outCubic" } }).add(
        "[data-hero-enter]",
        { opacity: [0, 1], translateY: [22, 0], delay: stagger(85) },
      );
    });
    return () => scope.revert();
  }, [prefersReducedMotion]);

  const fallback = <ValleyFallback mood={mood} />;

  return (
    <section
      className="portfolio-hero"
      id="top"
      ref={heroRef}
      aria-labelledby="portfolio-hero-title"
    >
      <div className="portfolio-hero__masthead" data-hero-enter>
        <h1 id="portfolio-hero-title">
          Howie <span>Nguyen</span>
          <span className="portfolio-hero__period">.</span>
        </h1>
        <p>
          Frontend engineer
          <br />
          React, TypeScript & AI tools
        </p>
      </div>
      <div
        className={`portfolio-hero__landscape portfolio-hero__landscape--${mood}`}
        ref={visualRef}
        data-scene-ready={sceneReady}
        data-scene-motion={motion}
      >
        <div className="portfolio-hero__scene" aria-hidden="true">
          {sceneRequested && !prefersReducedMotion ? (
            <SceneErrorBoundary fallback={fallback}>
              <Suspense fallback={null}>
                <WaterfallValley
                  motion={motion}
                  mood={mood}
                  weather={weather}
                  onReady={handleSceneReady}
                />
              </Suspense>
              {!sceneReady && (
                <div className="portfolio-hero__loading">{fallback}</div>
              )}
            </SceneErrorBoundary>
          ) : (
            fallback
          )}
        </div>
        <div className="portfolio-hero__shade" aria-hidden="true" />
        <ValleyControls
          mood={mood}
          onMoodChange={setMood}
          weather={weather}
          onWeatherChange={setWeather}
          paused={paused}
          onPausedChange={setPaused}
          reducedMotion={prefersReducedMotion || !sceneReady}
        />
        <div className="portfolio-hero__copy">
          <p className="portfolio-hero__eyebrow" data-hero-enter>
            <span /> Currently at Synchrony
          </p>
          <h2 data-hero-enter>
            Interfaces with purpose.
            <br />
            <em>A mind that explores.</em>
          </h2>
          <p className="portfolio-hero__intro" data-hero-enter>
            I build product interfaces with React and TypeScript, and internal
            AI tools that help developers implement and review code.
          </p>
          <div className="portfolio-hero__actions" data-hero-enter>
            <a
              className="portfolio-hero__button portfolio-hero__button--primary"
              href="#work"
            >
              View my work <span aria-hidden="true">↗</span>
            </a>
            <ContactAction className="portfolio-hero__button portfolio-hero__button--text" />
          </div>
        </div>
        <div className="portfolio-hero__scene-caption">
          <span>An animated landscape</span>
          <p>Valley of the End.</p>
          <span className="portfolio-hero__scene-hint">
            {prefersReducedMotion
              ? "Still view · reduced motion"
              : paused
                ? "Animation paused"
                : "Move your pointer to look around"}
          </span>
        </div>
      </div>
      <div className="portfolio-hero__footnote">
        <span>Product interfaces & developer tools</span>
        <a href="#work">
          Scroll to selected work <span aria-hidden="true">↓</span>
        </a>
      </div>
      <p className="portfolio-hero__credit">
        Adapted model by{" "}
        <a
          href="https://sketchfab.com/3d-models/valley-of-the-end-cba6fe75daf641a3810ec8b95544327c"
          target="_blank"
          rel="noreferrer"
        >
          jmartinez20592 / JMARTZ504
        </a>{" "}
        ·{" "}
        <a
          href="https://creativecommons.org/licenses/by/4.0/"
          target="_blank"
          rel="noreferrer"
        >
          CC BY 4.0
        </a>
      </p>
    </section>
  );
}
