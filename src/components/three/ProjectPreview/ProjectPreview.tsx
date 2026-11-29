import { Canvas, useFrame, useLoader, useThree } from "@react-three/fiber";
import { Suspense, useEffect, useMemo, useRef } from "react";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
import {
  OrthographicCamera,
  ShaderMaterial,
  SRGBColorSpace,
  TextureLoader,
  type Group,
  type Texture,
} from "three";
import type { ProjectImage } from "../../../data/projects";

interface PreviewPointer {
  x: number;
  y: number;
}

interface PreviewPointerRef {
  current: PreviewPointer;
}

interface TextureDimensions {
  width?: number;
  height?: number;
}

export interface ProjectPreviewProps {
  images: ReadonlyArray<ProjectImage>;
  selectedIndex: number;
  onReady: () => void;
  pointer: PreviewPointerRef;
  onInvalidate?: (invalidate: () => void) => void;
}

const screenVertex = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;
const screenFragment = /* glsl */ `
  uniform sampler2D uFrom;
  uniform sampler2D uTo;
  uniform vec2 uFromFit;
  uniform vec2 uToFit;
  uniform float uBurn;
  uniform float uProgress;
  varying vec2 vUv;

  float hash(vec2 p) {
    return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453);
  }

  float noise(vec2 p) {
    vec2 i = floor(p), f = fract(p);
    f = f * f * (3.0 - 2.0 * f);
    return mix(
      mix(hash(i), hash(i + vec2(1.0, 0.0)), f.x),
      mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), f.x), f.y
    );
  }

  // Fit the entire source image inside the screen without cropping.
  vec4 contain(sampler2D tex, vec2 fit, vec2 uv) {
    vec2 p = (uv - (1.0 - fit) * 0.5) / fit;
    float inside = step(0.0, p.x) * step(0.0, p.y) * step(p.x, 1.0) * step(p.y, 1.0);
    vec4 color = texture2D(tex, clamp(p, 0.0, 1.0));
    return vec4(mix(vec3(0.89, 0.91, 0.97), color.rgb, color.a * inside), 1.0);
  }

  void main() {
    vec2 uv = vUv;
    vec4 outgoing = contain(uFrom, uFromFit, uv);
    vec4 incoming = contain(uTo, uToFit, uv);
    float n = noise(vec2(uv.x * 6.0 + uv.y * 1.4, uv.y * 2.0));
    float d = uv.x - uProgress + (n - 0.5) * 0.11
      + sin(uv.y * 11.0 + uProgress * 6.0) * 0.012;
    float edge = clamp(0.5 - d / max(fwidth(d), 0.0001), 0.0, 1.0);
    vec4 image = mix(outgoing, incoming, step(0.5, edge));
    float charBand = (1.0 - smoothstep(0.018, 0.07, d))
      * (1.0 - smoothstep(-0.025, 0.012, d));
    float pores = smoothstep(0.28, 0.72, noise(uv * vec2(21.0, 31.0) + uProgress * 2.0));
    image.rgb = mix(image.rgb, vec3(0.025, 0.022, 0.035), charBand * pores * uBurn);
    float fire = exp(-abs(d) * 125.0) * uBurn;
    vec3 ember = mix(vec3(0.3, 0.025, 0.004), vec3(1.0, 0.36, 0.045), smoothstep(-0.025, 0.012, d));
    image.rgb += ember * fire * 0.72;
    gl_FragColor = image;
    #include <colorspace_fragment>
  }
`;

function fitFor(texture: Texture, panelAspect: number): [number, number] {
  const image = texture.image as TextureDimensions | undefined;
  const aspect =
    (image?.width ?? panelAspect) / Math.max(1, image?.height ?? 1);
  return aspect >= panelAspect
    ? [1, panelAspect / aspect]
    : [aspect / panelAspect, 1];
}

function ScreenScene({
  images,
  selectedIndex,
  onReady,
  pointer,
  onInvalidate,
}: ProjectPreviewProps): React.JSX.Element {
  const textures = useLoader(
    TextureLoader,
    images.map((image) => image.src),
  );
  textures.forEach((texture) => {
    texture.colorSpace = SRGBColorSpace;
    texture.anisotropy = 4;
  });
  const { invalidate, camera, size } = useThree();
  const frame = useRef<Group>(null);

  const current = useRef(selectedIndex);
  const previous = useRef(selectedIndex);
  const burn = useRef(0);
  const from = textures[previous.current] ?? textures[0];
  const to = textures[selectedIndex] ?? textures[0];
  const image = to.image as TextureDimensions;
  const portrait = (image.width ?? 1) / Math.max(1, image.height ?? 1) < 0.8;
  const panelWidth = portrait ? 1.02 : 2.7;
  const panelHeight = portrait ? 2.22 : 1.78;
  const panelAspect = panelWidth / panelHeight;
  const geometry = useMemo(
    () =>
      new RoundedBoxGeometry(
        panelWidth + 0.22,
        panelHeight + 0.22,
        0.16,
        5,
        0.075,
      ),
    [panelWidth, panelHeight],
  );
  useEffect(() => () => geometry.dispose(), [geometry]);
  const material = useMemo(
    () =>
      new ShaderMaterial({
        uniforms: {
          uFrom: { value: from },
          uTo: { value: to },
          uFromFit: { value: fitFor(from, panelAspect) },
          uToFit: { value: fitFor(to, panelAspect) },
          uBurn: { value: 0 },
          uProgress: { value: 0 },
        },
        vertexShader: screenVertex,
        fragmentShader: screenFragment,
        toneMapped: false,
      }),
    [],
  );

  useEffect(() => {
    onReady();
  }, [onReady]);
  useEffect(() => {
    onInvalidate?.(invalidate);
  }, [onInvalidate, invalidate]);
  useEffect(() => {
    if (camera instanceof OrthographicCamera) {
      camera.zoom = Math.min(
        size.width / (panelWidth + 0.5),
        size.height / (panelHeight + 0.6),
      );
      camera.updateProjectionMatrix();
      invalidate();
    }
  }, [camera, size.width, size.height, invalidate, panelWidth, panelHeight]);
  useEffect(() => {
    const safeIndex = Math.max(0, Math.min(selectedIndex, textures.length - 1));
    if (safeIndex === current.current) return;
    previous.current = current.current;
    current.current = safeIndex;
    burn.current = 1;
    material.uniforms.uFrom.value = textures[previous.current];
    material.uniforms.uTo.value = textures[safeIndex];
    material.uniforms.uFromFit.value = fitFor(
      textures[previous.current],
      panelAspect,
    );
    material.uniforms.uToFit.value = fitFor(textures[safeIndex], panelAspect);
    material.uniforms.uProgress.value = 0;
    material.uniforms.uBurn.value = 1;
    invalidate();
  }, [selectedIndex, textures, material, panelAspect, invalidate]);
  useEffect(
    () => () => {
      material.dispose();
    },
    [material],
  );

  useFrame((_, delta) => {
    const group = frame.current;
    if (!group) return;
    const targetX = pointer.current.y * 0.045;
    const targetY = pointer.current.x * 0.055;
    const blend = 1 - Math.exp(-Math.min(delta, 0.05) * 8);
    group.rotation.x += (targetX - group.rotation.x) * blend;
    group.rotation.y += (targetY - group.rotation.y) * blend;
    const rotating =
      Math.abs(targetX - group.rotation.x) > 0.0008 ||
      Math.abs(targetY - group.rotation.y) > 0.0008;
    if (burn.current > 0) {
      const next = Math.min(
        1,
        material.uniforms.uProgress.value + Math.min(delta, 0.05) / 1.05,
      );
      material.uniforms.uProgress.value = next;
      if (next >= 1) {
        burn.current = 0;
        material.uniforms.uBurn.value = 0;
        material.uniforms.uFrom.value = material.uniforms.uTo.value;
        material.uniforms.uFromFit.value = material.uniforms.uToFit.value;
      }
    }
    if (rotating || burn.current > 0) invalidate();
  });

  return (
    <group ref={frame}>
      <mesh geometry={geometry} position={[0, 0, -0.04]}>
        <meshStandardMaterial
          color="#24336f"
          metalness={0.42}
          roughness={0.3}
        />
      </mesh>
      <mesh position={[0, 0, 0.046]}>
        <planeGeometry args={[panelWidth + 0.02, panelHeight + 0.02]} />
        <meshStandardMaterial
          color="#e9edfb"
          roughness={0.26}
          metalness={0.18}
        />
      </mesh>
      <mesh position={[0, 0, 0.058]}>
        <planeGeometry args={[panelWidth, panelHeight]} />
        <primitive object={material} attach="material" />
      </mesh>
      <mesh position={[panelWidth / 2 - 0.14, -panelHeight / 2 + 0.1, 0.04]}>
        <sphereGeometry args={[0.025, 16, 10]} />
        <meshStandardMaterial
          color="#e3edac"
          emissive="#cbd88b"
          emissiveIntensity={0.18}
        />
      </mesh>
    </group>
  );
}

export default function ProjectPreview({
  images,
  selectedIndex,
  onReady,
  pointer,
  onInvalidate,
}: ProjectPreviewProps): React.JSX.Element {
  return (
    <Canvas
      orthographic
      camera={{ position: [0, 0, 7], zoom: 100, near: 0.1, far: 25 }}
      dpr={
        typeof window === "undefined"
          ? 1
          : Math.min(
              window.devicePixelRatio || 1,
              window.innerWidth <= 600 ? 1 : 1.25,
            )
      }
      frameloop="demand"
      gl={{ antialias: true, alpha: true, powerPreference: "low-power" }}
      onCreated={({ gl, invalidate }) => {
        gl.outputColorSpace = SRGBColorSpace;
        invalidate();
      }}
      style={{
        position: "absolute",
        inset: 0,
        width: "100%",
        height: "100%",
        pointerEvents: "none",
      }}
      aria-hidden="true"
    >
      <ambientLight intensity={0.8} color="#dce5f7" />
      <directionalLight position={[-3, 4, 5]} intensity={2.1} color="#fff7e8" />
      <directionalLight position={[3, 0, -2]} intensity={0.8} color="#a69cde" />
      <Suspense fallback={null}>
        <ScreenScene
          images={images}
          selectedIndex={selectedIndex}
          onReady={onReady}
          pointer={pointer}
          onInvalidate={onInvalidate}
        />
      </Suspense>
    </Canvas>
  );
}
