import { Canvas, useFrame, useLoader, useThree } from "@react-three/fiber";
import {
  Suspense,
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  type RefObject,
} from "react";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
import {
  PerspectiveCamera,
  ShaderMaterial,
  SRGBColorSpace,
  TextureLoader,
  Vector2,
  type Group,
  type Texture,
} from "three";
import type { ProjectImage } from "../../../data/projects";
import { showcaseMotion, showcasePalette } from "../../../quarks/showcase";
import type { ShowcasePointer } from "../showcase.types";
import ContextLossFallback from "../ContextLossFallback";
import StudioEnvironment from "./StudioEnvironment";
import { getScenePixelRatio } from "../../../utils/pixelRatio";
import {
  createCinderNoise,
  screenVertex,
  screenFragment,
  shadowFragment,
} from "./projectScreenShaders";

export interface ProjectPreviewProps {
  images: ReadonlyArray<ProjectImage>;
  selectedIndex: number;
  onReady: () => void;
  onFailure: () => void;
  pointer: RefObject<ShowcasePointer>;
  onInvalidate?: (invalidate: () => void) => void;
}

interface TextureDimensions {
  width?: number;
  height?: number;
}

const previewDotColors = [
  showcasePalette.accent,
  showcasePalette.edge,
  showcasePalette.edge,
] as const;

interface TransitionState {
  shown: number;
  incoming: number;
  queued: number | null;
  active: boolean;
  progress: number;
}

const fitFor = (texture: Texture, panelAspect: number): [number, number] => {
  const image = texture.image as TextureDimensions | undefined;
  const aspect =
    (image?.width ?? panelAspect) / Math.max(1, image?.height ?? 1);
  return aspect >= panelAspect
    ? [1, panelAspect / aspect]
    : [aspect / panelAspect, 1];
};

interface PreviewCardProps {
  texture: Texture;
  geometry: RoundedBoxGeometry;
  width: number;
  height: number;
  side: -1 | 1;
  portrait: boolean;
}

const PreviewCard = ({
  texture,
  geometry,
  width,
  height,
  side,
  portrait,
}: PreviewCardProps) => {
  const fit = fitFor(texture, width / height);
  return (
    <group
      position={[
        side * (portrait ? 0.78 : 0.3),
        portrait ? -0.015 : 0.12,
        -0.48,
      ]}
      rotation={[0, side * -0.15, side * -0.065]}
      scale={portrait ? 0.72 : 0.93}
    >
      <mesh geometry={geometry}>
        <meshStandardMaterial
          color={showcasePalette.edge}
          metalness={0.35}
          roughness={0.4}
        />
      </mesh>
      <mesh position={[0, portrait ? 0 : -0.035, 0.105]}>
        <planeGeometry args={[width, height]} />
        <meshBasicMaterial color={showcasePalette.paper} toneMapped={false} />
      </mesh>
      <mesh position={[0, portrait ? 0 : -0.035, 0.108]}>
        <planeGeometry args={[width * fit[0], height * fit[1]]} />
        <meshBasicMaterial
          map={texture}
          toneMapped={false}
          transparent
          opacity={0.72}
        />
      </mesh>
    </group>
  );
};

const ScreenScene = ({
  images,
  selectedIndex,
  onReady,
  pointer,
  onInvalidate,
}: ProjectPreviewProps) => {
  const textures = useLoader(
    TextureLoader,
    images.map((image) => image.src),
  );
  const { invalidate, camera, size, gl } = useThree();
  const frame = useRef<Group>(null);
  const entrance = useRef(0);
  const presented = useRef(false);
  const state = useRef<TransitionState>({
    shown: selectedIndex,
    incoming: selectedIndex,
    queued: null,
    active: false,
    progress: 1,
  });
  const image = textures[0].image as TextureDimensions;
  const portrait = (image.width ?? 1) / Math.max(1, image.height ?? 1) < 0.8;
  const panelWidth = portrait ? 1.02 : 2.75;
  const panelHeight = portrait ? 2.22 : 1.81;
  const panelAspect = panelWidth / panelHeight;
  const bodyWidth = panelWidth + 0.18;
  const bodyHeight = panelHeight + (portrait ? 0.18 : 0.27);
  const geometry = useMemo(
    () =>
      new RoundedBoxGeometry(
        bodyWidth,
        bodyHeight,
        0.16,
        4,
        portrait ? 0.075 : 0.055,
      ),
    [bodyWidth, bodyHeight, portrait],
  );
  const bezel = useMemo(
    () =>
      new RoundedBoxGeometry(
        panelWidth + 0.06,
        panelHeight + 0.06,
        0.025,
        3,
        0.025,
      ),
    [panelWidth, panelHeight],
  );
  const noise = useMemo(createCinderNoise, []);
  const material = useMemo(
    () =>
      new ShaderMaterial({
        uniforms: {
          uFrom: { value: textures[selectedIndex] },
          uTo: { value: textures[selectedIndex] },
          uFromFit: { value: fitFor(textures[selectedIndex], panelAspect) },
          uToFit: { value: fitFor(textures[selectedIndex], panelAspect) },
          uNoise: { value: noise },
          uProgress: { value: 1 },
          uBurn: { value: 0 },
          uDirection: { value: 1 },
          uSeed: { value: 17.3 },
          uResolution: { value: new Vector2(300, 400) },
          uSheen: { value: new Vector2(0.1, -0.02) },
        },
        vertexShader: screenVertex,
        fragmentShader: screenFragment,
        toneMapped: false,
      }),
    [noise],
  );

  useLayoutEffect(() => {
    for (const texture of textures) {
      texture.colorSpace = SRGBColorSpace;
      texture.anisotropy = Math.min(4, gl.capabilities.getMaxAnisotropy());
    }
    if (camera instanceof PerspectiveCamera) {
      const neededHeight = Math.max(
        portrait ? 2.95 : 2.7,
        3.6 / (size.width / Math.max(1, size.height)),
      );
      const distance =
        neededHeight / (2 * Math.tan((camera.fov * Math.PI) / 360));
      camera.position.set(0, 0.28, distance);
      camera.lookAt(0, -0.05, 0);
      camera.updateProjectionMatrix();
      material.uniforms.uResolution.value.set(
        (panelWidth / neededHeight) * size.height,
        (panelHeight / neededHeight) * size.height,
      );
    }
    invalidate();
  }, [
    camera,
    size.width,
    size.height,
    gl,
    textures,
    material,
    panelWidth,
    panelHeight,
    portrait,
    invalidate,
  ]);

  const begin = useCallback(
    (target: number) => {
      const transition = state.current;
      transition.incoming = target;
      transition.queued = null;
      transition.progress = 0;
      transition.active = true;
      material.uniforms.uFrom.value = textures[transition.shown];
      material.uniforms.uTo.value = textures[target];
      material.uniforms.uFromFit.value = fitFor(
        textures[transition.shown],
        panelAspect,
      );
      material.uniforms.uToFit.value = fitFor(textures[target], panelAspect);
      material.uniforms.uDirection.value = target > transition.shown ? 1 : -1;
      material.uniforms.uSeed.value =
        (target + 1) * 17.3 + transition.shown * 4.7;
      material.uniforms.uProgress.value = 0;
      material.uniforms.uBurn.value = 1;
      invalidate();
    },
    [material, textures, panelAspect, invalidate],
  );

  useEffect(() => {
    const target = Math.max(0, Math.min(selectedIndex, textures.length - 1));
    const transition = state.current;
    if (transition.active)
      transition.queued = target === transition.incoming ? null : target;
    else if (target !== transition.shown) begin(target);
  }, [selectedIndex, textures.length, begin]);

  useEffect(() => {
    onInvalidate?.(invalidate);
    return () => onInvalidate?.(() => {});
  }, [invalidate, onInvalidate]);
  useEffect(
    () => () => {
      geometry.dispose();
      bezel.dispose();
      material.dispose();
      noise.dispose();
    },
    [geometry, bezel, material, noise],
  );

  useFrame((_, delta) => {
    const group = frame.current;
    if (!group) return;
    const dt = Math.min(delta, 1 / 30);
    const blend = 1 - Math.exp(-dt * showcaseMotion.damping);
    const targetX = pointer.current.y * 0.07 - 0.02;
    const targetY = pointer.current.x * 0.14 + 0.1;
    group.rotation.x += (targetX - group.rotation.x) * blend;
    group.rotation.y += (targetY - group.rotation.y) * blend;
    material.uniforms.uSheen.value.set(group.rotation.y, group.rotation.x);
    const moving =
      Math.abs(group.rotation.x - targetX) +
        Math.abs(group.rotation.y - targetY) >
      0.0005;
    entrance.current = Math.min(
      1,
      entrance.current + dt / showcaseMotion.entranceDuration,
    );
    const lift = Math.pow(1 - entrance.current, 3);
    group.position.y = lift * 0.12;
    group.scale.setScalar(1 - lift * 0.035);
    const transition = state.current;
    if (transition.active) {
      transition.progress = Math.min(
        1,
        transition.progress + dt / showcaseMotion.burnDuration,
      );
      material.uniforms.uProgress.value = transition.progress;
      if (transition.progress === 1) {
        transition.shown = transition.incoming;
        transition.active = false;
        material.uniforms.uBurn.value = 0;
        material.uniforms.uFrom.value = material.uniforms.uTo.value;
        material.uniforms.uFromFit.value = material.uniforms.uToFit.value;
        const queued = transition.queued;
        transition.queued = null;
        if (queued !== null && queued !== transition.shown) begin(queued);
      }
    }
    if (moving || transition.active || entrance.current < 1) invalidate();
  });

  const reportReady = (): void => {
    if (presented.current) return;
    presented.current = true;
    queueMicrotask(onReady);
  };
  const previous =
    textures[(selectedIndex + textures.length - 1) % textures.length];
  const next = textures[(selectedIndex + 1) % textures.length];
  return (
    <>
      <mesh
        rotation={[-Math.PI / 2, 0, 0]}
        position={[0, portrait ? -1.33 : -1.2, 0]}
      >
        <planeGeometry args={[4.8, 3.0]} />
        <shaderMaterial
          vertexShader={screenVertex}
          fragmentShader={shadowFragment}
          transparent
          depthWrite={false}
          toneMapped={false}
        />
      </mesh>
      <group ref={frame}>
        <PreviewCard
          texture={previous}
          geometry={geometry}
          width={panelWidth}
          height={panelHeight}
          side={-1}
          portrait={portrait}
        />
        <PreviewCard
          texture={next}
          geometry={geometry}
          width={panelWidth}
          height={panelHeight}
          side={1}
          portrait={portrait}
        />
        <mesh geometry={geometry}>
          <meshPhysicalMaterial
            color={showcasePalette.shell}
            metalness={0.65}
            roughness={0.26}
            clearcoat={0.3}
          />
        </mesh>
        <mesh geometry={bezel} position={[0, portrait ? 0 : -0.035, 0.083]}>
          <meshStandardMaterial
            color={showcasePalette.bezel}
            roughness={0.3}
            metalness={0.4}
          />
        </mesh>
        <mesh
          position={[0, portrait ? 0 : -0.035, 0.105]}
          onAfterRender={reportReady}
        >
          <planeGeometry args={[panelWidth, panelHeight]} />
          <primitive object={material} attach="material" />
        </mesh>
        {portrait ? (
          <>
            <mesh position={[0, bodyHeight / 2 - 0.043, 0.086]}>
              <boxGeometry args={[0.16, 0.012, 0.012]} />
              <meshStandardMaterial color={showcasePalette.edge} />
            </mesh>
            <mesh position={[bodyWidth / 2 + 0.009, 0.38, 0]}>
              <boxGeometry args={[0.018, 0.22, 0.06]} />
              <meshStandardMaterial
                color={showcasePalette.edge}
                metalness={0.6}
                roughness={0.25}
              />
            </mesh>
          </>
        ) : (
          [-1, 0, 1].map((dot) => (
            <mesh
              key={dot}
              position={[
                -bodyWidth / 2 + 0.12 + (dot + 1) * 0.065,
                bodyHeight / 2 - 0.067,
                0.086,
              ]}
            >
              <circleGeometry args={[0.016, 16]} />
              <meshBasicMaterial
                color={previewDotColors[dot + 1]}
                toneMapped={false}
              />
            </mesh>
          ))
        )}
      </group>
    </>
  );
};

const ProjectPreview = (props: ProjectPreviewProps) => {
  return (
    <Canvas
      camera={{ position: [0, 0.28, 5], fov: 34, near: 0.1, far: 25 }}
      dpr={getScenePixelRatio(showcaseMotion.maxDpr)}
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
      <ambientLight intensity={1.1} color="#dce9ee" />
      <ContextLossFallback onFailure={props.onFailure} />
      <StudioEnvironment />
      <directionalLight position={[-3, 4, 5]} intensity={2.8} color="#fff6e8" />
      <directionalLight
        position={[3, 1, -2]}
        intensity={1.7}
        color={showcasePalette.accent}
      />
      <Suspense fallback={null}>
        <ScreenScene {...props} />
      </Suspense>
    </Canvas>
  );
};

export default ProjectPreview;
