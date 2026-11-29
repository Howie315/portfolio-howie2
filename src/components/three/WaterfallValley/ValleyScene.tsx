import { useFrame, useThree } from "@react-three/fiber";
import { Suspense, useEffect, useLayoutEffect, useMemo } from "react";
import { Color } from "three";
import {
  valleyPalettes,
  type ValleyMood,
  type ValleyMotion,
} from "../../../quarks/valley";
import { ValleyWater } from "./ValleyWater";

export interface ValleySceneProps {
  motion: ValleyMotion;
  mood: ValleyMood;
  onReady?: () => void;
}

export function ValleyScene({
  motion,
  mood,
  onReady,
}: ValleySceneProps): React.JSX.Element {
  const { invalidate, camera, pointer, size } = useThree();
  const aspect = size.width / Math.max(1, size.height);
  useLayoutEffect(() => {
    camera.position.set(
      0,
      2.05,
      Math.max(8, Math.min(19, 2.8 / (Math.tan(Math.PI / 9) * aspect))),
    );
    camera.lookAt(0, 1.65, -4.08);
    invalidate();
  }, [aspect, camera, invalidate]);
  const finePointer = useMemo(
    () => window.matchMedia("(hover: hover) and (pointer: fine)").matches,
    [],
  );
  useFrame((_, delta) => {
    if (motion === "running" && finePointer) {
      const blend = 1 - Math.exp(-Math.min(delta, 0.05) * 2);
      camera.position.x += (pointer.x * 0.25 - camera.position.x) * blend;
      camera.position.y +=
        (2.05 + pointer.y * 0.13 - camera.position.y) * blend;
      camera.lookAt(0, 1.65, -4.08);
    }
  });
  useEffect(() => {
    invalidate();
  }, [invalidate, mood, motion]);
  const mist = useMemo(() => new Color(valleyPalettes[mood].mist), [mood]);
  const dusk = mood === "dusk";
  return (
    <>
      <color attach="background" args={[valleyPalettes[mood].sky]} />
      <fog attach="fog" args={[mist, 15, 50]} />
      <ambientLight
        intensity={dusk ? 0.8 : 1.05}
        color={dusk ? "#b2b7f0" : "#dcecff"}
      />
      <directionalLight
        position={[-4, 9, 8]}
        intensity={dusk ? 2.0 : 2.5}
        color={dusk ? "#f3cebb" : "#fff6e5"}
        castShadow
        shadow-mapSize-width={1024}
        shadow-mapSize-height={1024}
        shadow-camera-left={-10}
        shadow-camera-right={10}
        shadow-camera-top={10}
        shadow-camera-bottom={-6}
        shadow-bias={-0.0003}
      />
      <directionalLight
        position={[4, 2, -5]}
        intensity={0.65}
        color="#71d9dc"
      />
      <Suspense fallback={null}>
        <ValleyWater
          mood={mood}
          animate={motion === "running"}
          onReady={onReady}
        />
      </Suspense>
    </>
  );
}
