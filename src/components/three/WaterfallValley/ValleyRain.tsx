import { useFrame, useThree } from "@react-three/fiber";
import { useEffect, useMemo } from "react";
import { Color, PerspectiveCamera, Vector2 } from "three";
import {
  valleyRainPalettes,
  type ValleyMood,
  type ValleyMotion,
  type ValleyWeather,
} from "../../../quarks/valley";

interface ValleyRainProps {
  mood: ValleyMood;
  motion: ValleyMotion;
  weather: ValleyWeather;
}

const MAX_DROPS = 760;

const vertexShader = /* glsl */ `
  attribute vec4 aRain;
  uniform float uTime;
  uniform vec2 uViewport;
  uniform float uTanHalfFov;
  varying vec2 vUv;
  varying float vOpacity;

  void main() {
    vUv = uv;
    // View-space volume: follows the camera and always fills its frustum.
    // Different negative Z values give real depth testing against the valley.
    float depth = mix(2.8, 22.0, aRain.z * aRain.z);
    float height = 2.0 * depth * uTanHalfFov;
    float span = height * 1.25;
    float speed = mix(5.0, 9.0, aRain.w);
    float life = fract(aRain.y - uTime * speed / span);
    float y = (life - 0.5) * span;
    float x = (aRain.x - 0.5) * span * uViewport.x / uViewport.y;
    x -= y * 0.12;
    float streak = mix(0.055, 0.11, aRain.w) + depth * 0.004;
    float width = mix(0.85, 1.35, aRain.w) * height / uViewport.y;
    vec3 viewPosition = vec3(x, y, -depth);
    viewPosition.xy += vec2(position.x * width - position.y * streak * 0.12, position.y * streak);
    vOpacity = mix(0.28, 0.66, aRain.w) * (1.0 - smoothstep(16.0, 24.0, depth) * 0.45);
    gl_Position = projectionMatrix * vec4(viewPosition, 1.0);
  }
`;

const fragmentShader = /* glsl */ `
  uniform vec3 uColor;
  varying vec2 vUv;
  varying float vOpacity;
  void main() {
    float width = 1.0 - smoothstep(0.08, 0.5, abs(vUv.x - 0.5));
    float tail = smoothstep(0.0, 0.08, vUv.y) * (1.0 - smoothstep(0.2, 1.0, vUv.y));
    float alpha = width * tail * vOpacity;
    if (alpha < 0.015) discard;
    gl_FragColor = vec4(uColor, alpha);
    #include <colorspace_fragment>
  }
`;

export function ValleyRain({ mood, motion, weather }: ValleyRainProps) {
  const { camera, size, invalidate } = useThree();
  const seeds = useMemo(() => {
    const data = new Float32Array(MAX_DROPS * 4);
    let state = 0x7261696e;
    for (let i = 0; i < data.length; i++) {
      state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
      data[i] = state / 0x100000000;
    }
    return data;
  }, []);
  const uniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uViewport: { value: new Vector2(1, 1) },
      uTanHalfFov: { value: Math.tan(Math.PI / 9) },
      uColor: { value: new Color() },
    }),
    [],
  );

  useEffect(() => {
    uniforms.uViewport.value.set(
      Math.max(1, size.width),
      Math.max(1, size.height),
    );
    if (camera instanceof PerspectiveCamera) {
      uniforms.uTanHalfFov.value = Math.tan((camera.fov * Math.PI) / 360);
    }
    uniforms.uColor.value.set(valleyRainPalettes[mood].streak);
    invalidate();
  }, [camera, size.width, size.height, mood, uniforms, invalidate]);

  useFrame((_, delta) => {
    if (weather === "rain" && motion === "running") {
      uniforms.uTime.value += Math.min(delta, 0.05);
    }
  });

  // One draw call; no per-frame buffers or React updates. R3F owns disposal.
  return (
    <instancedMesh
      args={[undefined, undefined, MAX_DROPS]}
      count={size.width <= 600 ? 360 : MAX_DROPS}
      visible={weather === "rain"}
      frustumCulled={false}
      renderOrder={2}
    >
      <planeGeometry args={[1, 1]}>
        <instancedBufferAttribute attach="attributes-aRain" args={[seeds, 4]} />
      </planeGeometry>
      <shaderMaterial
        vertexShader={vertexShader}
        fragmentShader={fragmentShader}
        uniforms={uniforms}
        transparent
        depthTest
        depthWrite={false}
        toneMapped={false}
      />
    </instancedMesh>
  );
}
