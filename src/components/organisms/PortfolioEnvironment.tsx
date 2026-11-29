import {
  lazy,
  Suspense,
  useCallback,
  useEffect,
  useRef,
  useState,
} from "react";
import { usePrefersReducedMotion } from "../../hooks/usePrefersReducedMotion";
import type {
  ValleyMood,
  ValleyMotion,
  ValleyWeather,
} from "../../quarks/valley";
import { isWebGLSupported } from "../../utils/webgl";
import ValleyControls from "../molecules/ValleyControls";
import ValleyFallback from "../molecules/ValleyFallback";
import VisualBoundary from "../molecules/VisualBoundary";
import "./PortfolioEnvironment.css";

const WaterfallValley = lazy(
  () => import("../three/WaterfallValley/WaterfallValley"),
);

export default function PortfolioEnvironment() {
  const [mood, setMood] = useState<ValleyMood>("day");
  const [weather, setWeather] = useState<ValleyWeather>("rain");
  const [paused, setPaused] = useState(false);
  const [visible, setVisible] = useState(true);
  const [requested, setRequested] = useState(false);
  const [ready, setReady] = useState(false);
  const supported = useRef<boolean | null>(null);
  const reducedMotion = usePrefersReducedMotion();
  const onReady = useCallback(() => setReady(true), []);
  const onFailure = useCallback(() => setReady(false), []);
  const motion: ValleyMotion =
    visible && !paused && !reducedMotion ? "running" : "still";
  useEffect(() => {
    const sync = (): void => {
      const isVisible = document.visibilityState === "visible";
      setVisible(isVisible);
      if (isVisible && !reducedMotion) {
        supported.current ??= isWebGLSupported();
        if (supported.current) setRequested(true);
      }
    };
    sync();
    document.addEventListener("visibilitychange", sync);
    return () => document.removeEventListener("visibilitychange", sync);
  }, [reducedMotion]);
  const fallback = <ValleyFallback mood={mood} />;
  return (
    <>
      <div
        className="portfolio-environment"
        aria-hidden="true"
        data-scene-ready={ready}
        data-scene-motion={motion}
        data-scene-weather={weather}
      >
        {requested && !reducedMotion ? (
          <VisualBoundary fallback={fallback} onFailure={onFailure}>
            <Suspense fallback={null}>
              <WaterfallValley
                motion={motion}
                mood={mood}
                weather={weather}
                onReady={onReady}
              />
            </Suspense>
            {!ready && (
              <div className="portfolio-environment__poster">{fallback}</div>
            )}
          </VisualBoundary>
        ) : (
          fallback
        )}
        <div className="portfolio-environment__shade" />
      </div>
      <details className="portfolio-environment-controls">
        <summary>
          Scene controls{" "}
          <span>
            {reducedMotion || !ready
              ? "Still view"
              : paused
                ? "Paused"
                : weather === "rain"
                  ? "Rain · Live"
                  : "Clear · Live"}
          </span>
          <i aria-hidden="true">⌃</i>
        </summary>
        <ValleyControls
          mood={mood}
          onMoodChange={setMood}
          weather={weather}
          onWeatherChange={setWeather}
          paused={paused}
          onPausedChange={setPaused}
          reducedMotion={reducedMotion || !ready}
        />
      </details>
    </>
  );
}
