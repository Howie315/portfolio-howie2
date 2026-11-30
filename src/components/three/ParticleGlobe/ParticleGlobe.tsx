import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { useEffect, useMemo, useRef, type RefObject } from "react";
import { AdditiveBlending, Color, Group, ShaderMaterial } from "three";
import type { ShowcasePointer } from "../showcase.types";
import ContextLossFallback from "../ContextLossFallback";
export type GlobeMotion = "running" | "still";

export interface ParticleGlobeProps {
  motion: GlobeMotion;
  pointer: RefObject<ShowcasePointer>;
  onReady: () => void;
  onFailure: () => void;
}

const SPHERE_COUNT = 3_600;
const ORBIT_COUNT = 1_300;
const SPHERE_RADIUS = 0.94;
const ORBIT_RADIUS = 1.47;
const MAX_PIXEL_RATIO = 1.5;

const vertexShader = /* glsl */ `
  attribute float aSize;
  attribute float aLayer;
  attribute float aSeed;
  uniform float uTime;
  uniform float uPointScale;
  varying float vLayer;
  varying float vNear;
  varying float vSeed;
  varying float vTracer;

  void main() {
    vec3 point = position;
    float pulse = 1.0 + sin(uTime * 0.6 + aSeed * 6.28318) * 0.004;
    point *= pulse;

    vec4 viewPosition = modelViewMatrix * vec4(point, 1.0);
    gl_Position = projectionMatrix * viewPosition;
    gl_PointSize = clamp(uPointScale * aSize / max(0.1, -viewPosition.z), 1.0, 12.0);
    vLayer = aLayer;
    vNear = 1.0 - smoothstep(4.0, 6.0, -viewPosition.z);
    vSeed = aSeed;
    float angle = atan(position.z, position.x);
    vTracer = pow(max(0.0, cos(angle - uTime * 0.28)), 32.0) * step(0.5, aLayer);
    gl_PointSize *= 1.0 + vTracer * 0.25;
  }
`;

const fragmentShader = /* glsl */ `
  precision highp float;
  uniform vec3 uCoreColor;
  uniform vec3 uOrbitColor;
  uniform float uOpacity;
  varying float vLayer;
  varying float vNear;
  varying float vSeed;
  varying float vTracer;

  void main() {
    float radius = length(gl_PointCoord - vec2(0.5));
    float softDisc = 1.0 - smoothstep(0.08, 0.5, radius);
    float sparkle = 0.92 + 0.08 * sin(vSeed * 73.0);
    vec3 color = mix(uCoreColor, uOrbitColor, smoothstep(0.35, 0.9, vLayer));
    color = mix(color * 0.5, color, 0.48 + vNear * 0.52);
    color += vec3(1.0) * vNear * (1.0 - vLayer) * 0.12;
    // Back-facing core points recede; one slow highlight follows the existing orbit.
    float depth = mix(0.38, 1.0, vNear);
    color += uOrbitColor * vTracer * 0.18;
    float alpha = softDisc * softDisc * sparkle * uOpacity * depth;
    gl_FragColor = vec4(color, alpha);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }
`;

interface ParticleData {
  positions: Float32Array;
  sizes: Float32Array;
  layers: Float32Array;
  seeds: Float32Array;
}

const createParticleData = (): ParticleData => {
  const total = SPHERE_COUNT + ORBIT_COUNT;
  const positions = new Float32Array(total * 3);
  const sizes = new Float32Array(total);
  const layers = new Float32Array(total);
  const seeds = new Float32Array(total);
  let seed = 0x5eed1234;
  const random = (): number => {
    seed = (Math.imul(seed, 1_664_525) + 1_013_904_223) >>> 0;
    return seed / 0x1_0000_0000;
  };
  const goldenAngle = Math.PI * (3 - Math.sqrt(5));

  for (let i = 0; i < SPHERE_COUNT; i += 1) {
    const z = 1 - (2 * (i + 0.5)) / SPHERE_COUNT;
    const radial = Math.sqrt(1 - z * z);
    const theta = i * goldenAngle;
    const r = SPHERE_RADIUS * (0.6 + Math.pow(random(), 0.42) * 0.4);
    const index = i * 3;
    positions[index] = Math.cos(theta) * radial * r;
    positions[index + 1] = z * r;
    positions[index + 2] = Math.sin(theta) * radial * r;
    sizes[i] = 0.62 + random() * 0.68;
    layers[i] = 0.08 + random() * 0.28;
    seeds[i] = random();
  }

  for (let i = 0; i < ORBIT_COUNT; i += 1) {
    const pointIndex = SPHERE_COUNT + i;
    const index = pointIndex * 3;
    const angle = (i / ORBIT_COUNT) * Math.PI * 2 + (random() - 0.5) * 0.018;
    const radius = ORBIT_RADIUS + (random() - 0.5) * 0.055;
    positions[index] = Math.cos(angle) * radius;
    positions[index + 1] = (random() - 0.5) * 0.055;
    positions[index + 2] = Math.sin(angle) * radius;
    sizes[pointIndex] = 0.48 + random() * 0.55;
    layers[pointIndex] = 0.72 + random() * 0.28;
    seeds[pointIndex] = random();
  }

  return { positions, sizes, layers, seeds };
};

function GlobeParticles({ motion, pointer, onReady }: ParticleGlobeProps) {
  const group = useRef<Group>(null);
  const material = useRef<ShaderMaterial>(null);
  const { gl, size } = useThree();
  const ready = useRef(false);
  const data = useMemo(createParticleData, []);
  const uniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uPointScale: {
        value: 16.8 * Math.min(gl.getPixelRatio(), MAX_PIXEL_RATIO),
      },
      uOpacity: { value: 0.88 },
      uCoreColor: { value: new Color("#f3ffff") },
      uOrbitColor: {
        value: new Color(
          getComputedStyle(
            gl.domElement.closest(".connected-globe") ?? gl.domElement,
          )
            .getPropertyValue("--globe-accent")
            .trim() || "#b8e5dc",
        ),
      },
    }),
    [gl],
  );

  useEffect(() => {
    if (material.current)
      material.current.uniforms.uPointScale.value =
        16.8 * Math.min(gl.getPixelRatio(), MAX_PIXEL_RATIO);
  }, [gl, size.width, size.height]);

  useFrame((_, delta) => {
    if (motion !== "running") return;
    const step = Math.min(delta, 0.05);
    if (group.current) {
      group.current.rotation.y += step * 0.075;
      const blend = 1 - Math.exp(-step * 4);
      group.current.rotation.x +=
        (-0.64 + pointer.current.y * 0.06 - group.current.rotation.x) * blend;
      group.current.rotation.z +=
        (0.22 + pointer.current.x * 0.05 - group.current.rotation.z) * blend;
    }
    if (material.current) material.current.uniforms.uTime.value += step;
  });

  return (
    <group ref={group} rotation={[-0.64, 0, 0.22]}>
      <points
        frustumCulled={false}
        onAfterRender={() => {
          if (!ready.current) {
            ready.current = true;
            queueMicrotask(onReady);
          }
        }}
      >
        <bufferGeometry>
          <bufferAttribute
            attach="attributes-position"
            args={[data.positions, 3]}
          />
          <bufferAttribute attach="attributes-aSize" args={[data.sizes, 1]} />
          <bufferAttribute attach="attributes-aLayer" args={[data.layers, 1]} />
          <bufferAttribute attach="attributes-aSeed" args={[data.seeds, 1]} />
        </bufferGeometry>
        <shaderMaterial
          ref={material}
          blending={AdditiveBlending}
          depthWrite={false}
          fragmentShader={fragmentShader}
          transparent
          uniforms={uniforms}
          vertexShader={vertexShader}
        />
      </points>
    </group>
  );
}

export default function ParticleGlobe(props: ParticleGlobeProps) {
  return (
    <Canvas
      aria-hidden="true"
      camera={{ fov: 38, position: [0, 0, 5.05], near: 0.1, far: 30 }}
      dpr={
        typeof window === "undefined"
          ? 1
          : Math.min(
              window.devicePixelRatio || 1,
              window.innerWidth <= 600 ? 1 : MAX_PIXEL_RATIO,
            )
      }
      frameloop={props.motion === "running" ? "always" : "demand"}
      gl={{ alpha: true, antialias: true, powerPreference: "low-power" }}
      style={{ height: "100%", pointerEvents: "none", width: "100%" }}
    >
      <GlobeParticles {...props} />
      <ContextLossFallback onFailure={props.onFailure} />
    </Canvas>
  );
}
