import { useFrame, useThree } from "@react-three/fiber";
import { Suspense, useEffect, useLayoutEffect, useMemo } from "react";
import { Color, ExtrudeGeometry, Shape, MeshToonMaterial } from "three";
import { ValleyWater } from "./ValleyWater";
import { ValleyRocks } from "./ValleyRocks";

import {
  valleyPalettes,
  type ValleyMood,
  type ValleyMotion,
} from "../../../quarks/valley";
interface GuardianProps {
  side: -1 | 1;
  dusk: boolean;
  offset: number;
}
interface RockSurfaceProps {
  color: string;
}
interface CloudBandProps {
  position: [number, number, number];
  scale: number;
}

function cliffShape(variant: number): ExtrudeGeometry {
  const s = new Shape();
  const points =
    variant === 0
      ? [
          [0, -4.8],
          [0.15, -2.8],
          [0.9, -1.7],
          [0.65, -0.6],
          [1.35, 0.25],
          [0.85, 0.9],
          [1.1, 2.1],
          [0.45, 3.2],
          [0.15, 4.9],
          [-1.7, 4.9],
          [-1.45, 2.8],
          [-2.1, 1.7],
          [-1.7, 0.3],
          [-2.25, -1.1],
          [-1.25, -2.5],
          [-1.15, -4.8],
        ]
      : [
          [0, -4.8],
          [0.1, -2.5],
          [0.9, -1.6],
          [0.55, -0.4],
          [1.1, 0.7],
          [0.45, 1.6],
          [0.95, 3.2],
          [0.05, 4.8],
          [-1.55, 4.8],
          [-1.35, 2.7],
          [-2.1, 1.4],
          [-1.65, 0.1],
          [-2.3, -1.4],
          [-1.25, -2.6],
          [-1.1, -4.8],
        ];
  s.moveTo(points[0][0], points[0][1]);
  for (let i = 1; i < points.length; i++) s.lineTo(points[i][0], points[i][1]);
  s.closePath();
  return new ExtrudeGeometry(s, {
    depth: 2.1,
    bevelEnabled: true,
    bevelSegments: 2,
    steps: 1,
    bevelSize: 0.13,
    bevelThickness: 0.15,
  });
}

function Guardian({ side, dusk, offset }: GuardianProps): React.JSX.Element {
  const geometry = useMemo(() => cliffShape(side < 0 ? 0 : 1), [side]);
  useEffect(() => () => geometry.dispose(), [geometry]);
  const palette = valleyPalettes[dusk ? "dusk" : "day"];
  return (
    <group position={[side * offset, -0.55, 0]} scale={[side, 1, 1]}>
      <mesh position={[0, 0, -1.6]} castShadow receiveShadow>
        <primitive object={geometry} attach="geometry" />
        <RockSurface color={palette.stone} />
      </mesh>
      {/* Original weathered sentinels are carved in relief above the river. */}
      <group rotation={[0, -0.3, 0]} position={[0, 0, 0.1]}>
        <mesh
          position={[0.1, 0.1, 0.78]}
          scale={[1.25, 1.9, 0.78]}
          castShadow
          receiveShadow
        >
          <icosahedronGeometry args={[1, 1]} />
          <RockSurface color={palette.stone} />
        </mesh>
        <mesh
          position={[-0.08, 2.45, 1]}
          scale={[0.8, 1.12, 0.65]}
          rotation={[0, -0.18, 0]}
          castShadow
        >
          <icosahedronGeometry args={[1, 2]} />
          <RockSurface color={palette.stoneLight} />
        </mesh>
        <mesh position={[-0.03, 3.2, 0.94]} scale={[0.9, 0.8, 0.73]} castShadow>
          <icosahedronGeometry args={[1, 1]} />
          <RockSurface color={palette.stone} />
        </mesh>
        <mesh
          position={[-0.14, 2.36, 1.61]}
          rotation={[Math.PI / 2, 0, 0]}
          castShadow
        >
          <coneGeometry args={[0.21, 0.58, 4]} />
          <RockSurface color={palette.stoneLight} />
        </mesh>
        <mesh position={[-0.43, 2.66, 1.58]} rotation={[0, 0, -0.09]}>
          <boxGeometry args={[0.35, 0.075, 0.04]} />
          <meshBasicMaterial color="#1a3031" />
        </mesh>
        <mesh position={[0.22, 2.66, 1.58]} rotation={[0, 0, 0.09]}>
          <boxGeometry args={[0.3, 0.075, 0.04]} />
          <meshBasicMaterial color="#1a3031" />
        </mesh>
        <mesh position={[-0.13, 1.98, 1.57]}>
          <boxGeometry args={[0.39, 0.055, 0.025]} />
          <meshBasicMaterial color="#2e4544" />
        </mesh>
        <mesh position={[-0.94, 0.55, 1]} rotation={[0, 0, -0.5]} castShadow>
          <cylinderGeometry args={[0.51, 0.42, 2.2, 8]} />
          <RockSurface color={palette.stone} />
        </mesh>
        <mesh
          position={[-1.03, -0.02, 1.56]}
          rotation={[0, 0, 0.86]}
          castShadow
        >
          <cylinderGeometry args={[0.38, 0.46, 1.55, 8]} />
          <RockSurface color={palette.stoneLight} />
        </mesh>
        <mesh
          position={[-1.55, 0.68, 1.58]}
          scale={[0.3, 0.73, 0.3]}
          castShadow
        >
          <icosahedronGeometry args={[1, 1]} />
          <RockSurface color={palette.stoneLight} />
        </mesh>
        {[-0.12, 0, 0.12].map((x) => (
          <mesh key={x} position={[-1.55 + x, 0.9, 1.86]}>
            <boxGeometry args={[0.018, 0.5, 0.018]} />
            <meshBasicMaterial color="#344d4b" />
          </mesh>
        ))}
      </group>
    </group>
  );
}
function RockSurface({ color }: RockSurfaceProps): React.JSX.Element {
  const material = useMemo(() => {
    const mat = new MeshToonMaterial({ color });
    mat.onBeforeCompile = (shader) => {
      shader.vertexShader = shader.vertexShader.replace(
        "#include <common>",
        "#include <common>\nvarying vec3 vCarvePosition;",
      );
      shader.vertexShader = shader.vertexShader.replace(
        "#include <begin_vertex>",
        "#include <begin_vertex>\nvCarvePosition = position;",
      );
      shader.fragmentShader = shader.fragmentShader.replace(
        "#include <common>",
        "#include <common>\nvarying vec3 vCarvePosition;\nfloat carveHash(vec3 p){return fract(sin(dot(p,vec3(127.1,311.7,74.7)))*43758.5453);}\nfloat carveNoise(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.0-2.0*f);return mix(mix(mix(carveHash(i),carveHash(i+vec3(1.,0.,0.)),f.x),mix(carveHash(i+vec3(0.,1.,0.)),carveHash(i+vec3(1.,1.,0.)),f.x),f.y),mix(mix(carveHash(i+vec3(0.,0.,1.)),carveHash(i+vec3(1.,0.,1.)),f.x),mix(carveHash(i+vec3(0.,1.,1.)),carveHash(i+vec3(1.,1.,1.)),f.x),f.y),f.z);}",
      );
      shader.fragmentShader = shader.fragmentShader.replace(
        "#include <color_fragment>",
        "#include <color_fragment>\nfloat grain=carveNoise(vCarvePosition*5.0);float strata=sin(vCarvePosition.y*31.0+carveNoise(vCarvePosition*2.2)*4.0);diffuseColor.rgb*=0.86+grain*0.22+smoothstep(0.84,0.99,strata)*0.09;",
      );
    };
    mat.customProgramCacheKey = () => "waterfall-rock-strata-v1";
    return mat;
  }, [color]);
  useEffect(() => () => material.dispose(), [material]);
  return <primitive object={material} attach="material" />;
}

function CloudBand({ position, scale }: CloudBandProps): React.JSX.Element {
  return (
    <group position={position} scale={scale}>
      <mesh position={[-0.48, 0, 0]}>
        <sphereGeometry args={[0.56, 20, 14]} />
        <meshBasicMaterial
          color="#d7e6ff"
          transparent
          opacity={0.64}
          depthWrite={false}
        />
      </mesh>
      <mesh position={[0, 0.12, -0.02]}>
        <sphereGeometry args={[0.78, 20, 14]} />
        <meshBasicMaterial
          color="#f5f5ff"
          transparent
          opacity={0.68}
          depthWrite={false}
        />
      </mesh>
      <mesh position={[0.54, 0, 0]}>
        <sphereGeometry args={[0.5, 20, 14]} />
        <meshBasicMaterial
          color="#c9dcf5"
          transparent
          opacity={0.6}
          depthWrite={false}
        />
      </mesh>
    </group>
  );
}

export interface ValleySceneProps {
  motion: ValleyMotion;
  mood: ValleyMood;
}

export function ValleyScene({
  motion,
  mood,
}: ValleySceneProps): React.JSX.Element {
  const { invalidate, camera, pointer, size } = useThree();
  const aspect = size.width / Math.max(1, size.height);
  const portrait = aspect < 0.8;
  useLayoutEffect(() => {
    camera.position.z = Math.max(
      8.5,
      Math.min(16, 2.7 / (Math.tan(Math.PI / 9) * aspect)),
    );
    camera.lookAt(0, 0.3, -3.1);
    invalidate();
  }, [aspect, camera, invalidate]);
  const dusk = mood === "dusk";
  const finePointer = useMemo(
    () => window.matchMedia("(hover: hover) and (pointer: fine)").matches,
    [],
  );
  useFrame((_, delta) => {
    if (motion === "running" && finePointer) {
      const blend = 1 - Math.exp(-Math.min(delta, 0.05) * 2);
      camera.position.x += (pointer.x * 0.28 - camera.position.x) * blend;
      camera.position.y += (1.1 + pointer.y * 0.13 - camera.position.y) * blend;
      camera.lookAt(0, 0.3, -3.1);
    }
  });
  useEffect(() => {
    invalidate();
  }, [invalidate, mood, motion]);
  const mist = useMemo(() => new Color(valleyPalettes[mood].mist), [mood]);
  return (
    <>
      <color attach="background" args={[valleyPalettes[mood].sky]} />
      <fog attach="fog" args={[mist, 8, 25]} />
      <ambientLight
        intensity={dusk ? 0.72 : 0.95}
        color={dusk ? "#b2b7f0" : "#dcecff"}
      />
      <directionalLight
        position={[-4, 7, 7]}
        intensity={dusk ? 2.1 : 2.8}
        color={dusk ? "#f3cebb" : "#fff6e5"}
        castShadow
        shadow-mapSize-width={1024}
        shadow-mapSize-height={1024}
        shadow-camera-left={-8}
        shadow-camera-right={8}
        shadow-camera-top={8}
        shadow-camera-bottom={-7}
        shadow-bias={-0.0003}
      />
      <directionalLight position={[4, 1, -4]} intensity={1.3} color="#71d9dc" />
      <group>
        <Guardian side={-1} dusk={dusk} offset={portrait ? 3.3 : 4.25} />
        <Guardian side={1} dusk={dusk} offset={portrait ? 3.3 : 4.25} />
        {/* Distant blue ridges stack behind the falls for a deep, misty cleft. */}
        <mesh position={[-4.9, 0.5, -7.2]} rotation={[0, 0, 0.08]}>
          <coneGeometry args={[2.7, 6.4, 5]} />
          <meshToonMaterial color={dusk ? "#58658c" : "#7589a5"} />
        </mesh>
        <mesh position={[4.8, 0.7, -7.8]} rotation={[0, 0, -0.08]}>
          <coneGeometry args={[2.8, 6.8, 5]} />
          <meshToonMaterial color={dusk ? "#505d85" : "#6f829f"} />
        </mesh>
        <mesh position={[0, 0.4, -8.5]}>
          <coneGeometry args={[2.2, 5.6, 6]} />
          <meshToonMaterial color={dusk ? "#7187a8" : "#8ba7bd"} />
        </mesh>
        <CloudBand position={[-2.15, 2.5, -6.2]} scale={1.3} />
        <CloudBand position={[2.1, 3.3, -7]} scale={1.55} />
        <mesh position={[0, 0.8, -4.55]}>
          <boxGeometry args={[4.5, 5.6, 0.3]} />
          <RockSurface color={valleyPalettes[mood].stone} />
        </mesh>
        <mesh position={[0, 3.63, -4.38]}>
          <boxGeometry args={[4.6, 0.22, 0.52]} />
          <RockSurface color={valleyPalettes[mood].stone} />
        </mesh>
        <ValleyWater mood={mood} animate={motion === "running"} />
        <Suspense fallback={null}>
          <ValleyRocks mood={mood} />
        </Suspense>
        <mesh position={[0, -1.48, -2.8]} scale={[0.38, 0.58, 0.42]}>
          <icosahedronGeometry args={[1, 1]} />
          <RockSurface color={valleyPalettes[mood].stone} />
        </mesh>
        {/* Blue white shafts connect the open sky to the water surface. */}
        <mesh position={[-0.33, 1.1, -4.3]} rotation={[0, 0, -0.13]}>
          <planeGeometry args={[0.54, 5.9]} />
          <meshBasicMaterial
            color="#d7f7ff"
            transparent
            opacity={0.105}
            depthWrite={false}
          />
        </mesh>
        <mesh position={[0.39, 0.7, -4.15]} rotation={[0, 0, 0.1]}>
          <planeGeometry args={[0.42, 5.4]} />
          <meshBasicMaterial
            color="#eaffff"
            transparent
            opacity={0.12}
            depthWrite={false}
          />
        </mesh>
        <mesh position={[0, -2.25, -3.58]} rotation={[-Math.PI / 2, 0, 0]}>
          <circleGeometry args={[0.88, 32]} />
          <meshBasicMaterial
            color="#e9ffff"
            transparent
            opacity={0.18}
            depthWrite={false}
          />
        </mesh>
        {/* Broken cliff ledges converge over the pool, making the channel feel carved through rock. */}
        <mesh position={[-1.72, -1.95, -1.4]} rotation={[0.08, 0.08, -0.12]}>
          <boxGeometry args={[2.5, 0.48, 2.2]} />
          <meshToonMaterial color="#393b59" />
        </mesh>
        <mesh position={[1.7, -1.98, -1.55]} rotation={[-0.06, -0.1, 0.13]}>
          <boxGeometry args={[2.4, 0.43, 2.1]} />
          <meshToonMaterial color="#414360" />
        </mesh>
      </group>
    </>
  );
}
