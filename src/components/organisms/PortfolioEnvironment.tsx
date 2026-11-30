import { lazy, Suspense, useCallback, useState } from "react";
import { usePrefersReducedMotion } from "../../hooks/usePrefersReducedMotion";
import type {
  ValleyMood,
  ValleyMotion,
  ValleyWeather,
} from "../../quarks/valley";
import { useDocumentVisibility } from "../../hooks/useDocumentVisibility";
import { useWebGLSupport } from "../../hooks/useWebGLSupport";
import ValleyControls from "../molecules/ValleyControls";
import ValleyFallback from "../molecules/ValleyFallback";
import VisualBoundary from "../molecules/VisualBoundary";
import "./PortfolioEnvironment.css";

const WaterfallValley = lazy(
  () => import("../three/WaterfallValley/WaterfallValley"),
);

const getSceneStatus = (
  still: boolean,
  paused: boolean,
  weather: ValleyWeather,
): string => {
  if (still) return "Still view";
  if (paused) return "Paused";

  return weather === "rain" ? "Rain · Live" : "Clear · Live";
};

const PortfolioEnvironment = () => {
  const [mood, setMood] = useState<ValleyMood>("day");
  const [weather, setWeather] = useState<ValleyWeather>("rain");
  const [paused, setPaused] = useState(false);
  const [ready, setReady] = useState(false);
  const reducedMotion = usePrefersReducedMotion();
  const visible = useDocumentVisibility();
  const supported = useWebGLSupport(visible && !reducedMotion);
  const onReady = useCallback(() => setReady(true), []);
  const onFailure = useCallback(() => setReady(false), []);
  const motion: ValleyMotion =
    visible && !paused && !reducedMotion ? "running" : "still";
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
        {supported === "supported" && !reducedMotion ? (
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
            {getSceneStatus(reducedMotion || !ready, paused, weather)}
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
};

export default PortfolioEnvironment;
