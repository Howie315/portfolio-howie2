import type { JSX } from "react";
import type { ValleyMood, ValleyWeather } from "../../quarks/valley";
import "./ValleyControls.css";

export interface ValleyControlsProps {
  mood: ValleyMood;
  onMoodChange: (mood: ValleyMood) => void;
  weather: ValleyWeather;
  onWeatherChange: (weather: ValleyWeather) => void;
  paused: boolean;
  onPausedChange: (paused: boolean) => void;
  reducedMotion: boolean;
}

const ValleyControls = ({
  mood,
  onMoodChange,
  weather,
  onWeatherChange,
  paused,
  onPausedChange,
  reducedMotion,
}: ValleyControlsProps): JSX.Element => {
  return (
    <div className="valley-controls" role="group" aria-label="Scene controls">
      <div
        className="valley-controls__moods"
        role="group"
        aria-label="Scene lighting"
      >
        <button
          aria-pressed={mood === "day"}
          className="valley-controls__mood"
          onClick={() => onMoodChange("day")}
          type="button"
        >
          Daylight
        </button>
        <button
          aria-pressed={mood === "dusk"}
          className="valley-controls__mood"
          onClick={() => onMoodChange("dusk")}
          type="button"
        >
          Dusk
        </button>
      </div>
      <button
        className="valley-controls__weather"
        type="button"
        aria-pressed={weather === "rain"}
        onClick={() => onWeatherChange(weather === "rain" ? "clear" : "rain")}
        disabled={reducedMotion}
      >
        Rain
      </button>
      <span aria-hidden="true" className="valley-controls__divider" />
      <button
        className="valley-controls__motion"
        disabled={reducedMotion}
        onClick={() => onPausedChange(!paused)}
        type="button"
      >
        <span aria-hidden="true">{paused || reducedMotion ? "▶" : "Ⅱ"}</span>
        {paused || reducedMotion ? "Play animation" : "Pause animation"}
      </button>
    </div>
  );
};

export default ValleyControls;
