import { Canvas } from "@react-three/fiber";
import { SRGBColorSpace, ACESFilmicToneMapping } from "three";
import { InterfaceWorkbench } from "./InterfaceWorkbench";

export interface InterfaceSculptureProps {
  active: boolean;
  reducedMotion: boolean;
  onReady?: () => void;
}

/** A quiet, dimensional arrangement of real interface work from the portfolio. */
export default function InterfaceSculpture({
  active,
  reducedMotion,
  onReady,
}: InterfaceSculptureProps): React.JSX.Element {
  return (
    <Canvas
      orthographic
      camera={{ position: [0, 0, 8], zoom: 100, near: 0.1, far: 30 }}
      dpr={
        typeof window === "undefined"
          ? 1
          : [
              1,
              Math.min(
                window.devicePixelRatio || 1,
                window.innerWidth <= 600 ? 1 : 1.5,
              ),
            ]
      }
      frameloop={active && !reducedMotion ? "always" : "demand"}
      gl={{ antialias: true, alpha: true, powerPreference: "low-power" }}
      shadows
      onCreated={({ gl }) => {
        gl.outputColorSpace = SRGBColorSpace;
        gl.toneMapping = ACESFilmicToneMapping;
        gl.toneMappingExposure = 1.04;
      }}
      style={{ width: "100%", height: "100%", touchAction: "pan-y" }}
    >
      <InterfaceWorkbench
        active={active}
        reducedMotion={reducedMotion}
        onReady={onReady}
      />
    </Canvas>
  );
}
