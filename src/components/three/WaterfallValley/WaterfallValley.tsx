import { Canvas } from "@react-three/fiber";
import { ACESFilmicToneMapping, PCFShadowMap, SRGBColorSpace } from "three";
import type {
  ValleyMood,
  ValleyMotion,
  ValleyWeather,
} from "../../../quarks/valley";
import { ValleyScene } from "./ValleyScene";
import { ValleyPostProcessing } from "./ValleyPostProcessing";

export interface WaterfallValleyProps {
  motion: ValleyMotion;
  mood: ValleyMood;
  weather: ValleyWeather;
  onReady?: () => void;
}

export default function WaterfallValley({
  motion,
  mood,
  weather,
  onReady,
}: WaterfallValleyProps): React.JSX.Element {
  return (
    <Canvas
      camera={{ position: [0, 1.1, 8.5], fov: 40, near: 0.1, far: 50 }}
      dpr={
        typeof window === "undefined"
          ? 1
          : Math.min(
              window.devicePixelRatio || 1,
              window.innerWidth <= 600 ? 1 : 1.25,
            )
      }
      frameloop={motion === "running" ? "always" : "demand"}
      gl={{ antialias: true, alpha: false, powerPreference: "low-power" }}
      shadows={{ type: PCFShadowMap }}
      onCreated={({ gl, camera }) => {
        gl.outputColorSpace = SRGBColorSpace;
        gl.toneMapping = ACESFilmicToneMapping;
        gl.toneMappingExposure = 1.08;
        camera.lookAt(0, 0.3, -3.1);
      }}
      style={{ width: "100%", height: "100%", touchAction: "pan-y" }}
    >
      <ValleyScene
        motion={motion}
        mood={mood}
        weather={weather}
        onReady={onReady}
      />
      <ValleyPostProcessing mood={mood} motion={motion} weather={weather} />
    </Canvas>
  );
}
