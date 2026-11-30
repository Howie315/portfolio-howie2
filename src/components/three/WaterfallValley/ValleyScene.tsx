import { useFrame, useThree } from "@react-three/fiber";
import { Suspense, useEffect, useLayoutEffect, useMemo, useRef } from "react";
import { Color } from "three";
import {
  valleyPalettes,
  valleyRainPalettes,
  type ValleyMood,
  type ValleyMotion,
  type ValleyWeather,
} from "../../../quarks/valley";
import { ValleyWater } from "./ValleyWater";
import { ValleyRain, type ValleyRainClock } from "./ValleyRain";

export interface ValleySceneProps {
  motion: ValleyMotion;
  mood: ValleyMood;
  weather: ValleyWeather;
  onReady?: () => void;
}

export const ValleyScene = ({
  motion,
  mood,
  weather,
  onReady,
}: ValleySceneProps): React.JSX.Element => {
  const { invalidate, camera, size } = useThree();
  const pointer = useRef({ x: 0, y: 0 });
  const scroll = useRef(0);
  const rainClock = useMemo<ValleyRainClock>(() => ({ value: 0 }), []);
  const distance = useRef(8);
  const aspect = size.width / Math.max(1, size.height);
  useLayoutEffect(() => {
    distance.current = Math.max(
      8,
      Math.min(19, 2.8 / (Math.tan(Math.PI / 9) * aspect)),
    );
    camera.position.set(0, 2.05, distance.current);
    camera.lookAt(0, 1.65, -4.08);
    invalidate();
  }, [aspect, camera, invalidate]);
  const finePointer = useMemo(
    () => window.matchMedia("(hover: hover) and (pointer: fine)").matches,
    [],
  );
  useEffect(() => {
    const onPointer = (event: PointerEvent): void => {
      if (finePointer && event.pointerType === "mouse") {
        pointer.current.x = (event.clientX / window.innerWidth) * 2 - 1;
        pointer.current.y = -((event.clientY / window.innerHeight) * 2 - 1);
      }
    };
    const onScroll = (): void => {
      scroll.current = Math.min(
        1,
        window.scrollY /
          Math.max(
            1,
            document.documentElement.scrollHeight - window.innerHeight,
          ),
      );
    };
    onScroll();
    window.addEventListener("pointermove", onPointer, { passive: true });
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("pointermove", onPointer);
      window.removeEventListener("scroll", onScroll);
    };
  }, [finePointer]);
  useFrame((_, delta) => {
    if (motion === "running") {
      if (weather === "rain") rainClock.value += Math.min(delta, 0.05);
      const blend = 1 - Math.exp(-Math.min(delta, 0.05) * 2);
      camera.position.x +=
        (pointer.current.x * 0.25 +
          Math.sin(scroll.current * Math.PI) * 0.6 -
          camera.position.x) *
        blend;
      camera.position.y +=
        (2.05 +
          pointer.current.y * 0.13 +
          scroll.current * 0.5 -
          camera.position.y) *
        blend;
      camera.position.z +=
        (distance.current + scroll.current * 0.6 - camera.position.z) * blend;
      camera.lookAt(-scroll.current * 0.3, 1.65 + scroll.current * 0.3, -4.08);
    }
  });
  useEffect(() => {
    invalidate();
  }, [invalidate, mood, motion]);
  const raining = weather === "rain";
  const atmosphere = raining ? valleyRainPalettes[mood] : valleyPalettes[mood];
  const mist = useMemo(() => new Color(atmosphere.mist), [atmosphere.mist]);
  const dusk = mood === "dusk";
  return (
    <>
      <color attach="background" args={[atmosphere.sky]} />
      <fog attach="fog" args={[mist, raining ? 12 : 15, raining ? 38 : 50]} />
      <ambientLight
        intensity={(dusk ? 0.8 : 1.05) * (raining ? 0.9 : 1)}
        color={dusk ? "#b2b7f0" : "#dcecff"}
      />
      <directionalLight
        position={[-4, 9, 8]}
        intensity={(dusk ? 2.0 : 2.5) * (raining ? 0.65 : 1)}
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
          raining={raining}
          rainClock={rainClock}
          onReady={onReady}
        />
        <ValleyRain mood={mood} weather={weather} clock={rainClock} />
      </Suspense>
    </>
  );
};
