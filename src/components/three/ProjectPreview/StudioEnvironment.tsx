import { useThree } from "@react-three/fiber";
import { useLayoutEffect } from "react";
import { PMREMGenerator } from "three";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";
import { withDisposable } from "../../../utils/withDisposable";

/** Bake reflected studio lights once; keep the gallery's CSS background visible. */
const StudioEnvironment = () => {
  const { gl, scene, invalidate } = useThree();
  useLayoutEffect(() => {
    const environment = withDisposable(
      () => new RoomEnvironment(),
      (room) =>
        withDisposable(
          () => new PMREMGenerator(gl),
          (generator) =>
            generator.fromScene(room, 0.04, 0.1, 100, { size: 256 }),
        ),
    );
    const previous = scene.environment;
    const intensity = scene.environmentIntensity;
    scene.environment = environment.texture;
    scene.environmentIntensity = 0.7;
    invalidate();
    return () => {
      if (scene.environment === environment.texture) {
        scene.environment = previous;
        scene.environmentIntensity = intensity;
      }
      environment.dispose();
    };
  }, [gl, scene, invalidate]);
  return null;
};

export default StudioEnvironment;
