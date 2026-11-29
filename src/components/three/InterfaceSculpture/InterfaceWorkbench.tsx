import { useFrame, useLoader, useThree } from "@react-three/fiber";
import { useEffect, useLayoutEffect, useMemo, useRef } from "react";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
import {
  CatmullRomCurve3,
  Group,
  OrthographicCamera,
  SRGBColorSpace,
  Texture,
  TextureLoader,
  TubeGeometry,
  Vector3,
} from "three";
import type { ThreeEvent } from "@react-three/fiber";

const sizzleHomeUrl = new URL(
  "../../../imgs/SizzleMessenging/home-page.png",
  import.meta.url,
).href;
const gymHomeUrl = new URL(
  "../../../imgs/GymBois/home-screen.png",
  import.meta.url,
).href;
const gymTimerUrl = new URL("../../../imgs/GymBois/timer.png", import.meta.url)
  .href;

interface InterfaceWorkbenchProps {
  active: boolean;
  reducedMotion: boolean;
  onReady?: () => void;
}

interface DeviceProps {
  texture: Texture;
  width: number;
  height: number;
  depth: number;
  phone?: boolean;
  position: [number, number, number];
  rotation: [number, number, number];
}

interface ContactShadowProps {
  position: [number, number, number];
  width: number;
  height: number;
}

function InterfaceDevice({
  texture,
  width,
  height,
  depth,
  phone = false,
  position,
  rotation,
}: DeviceProps): React.JSX.Element {
  const bezel = phone ? 0.045 : 0.055;
  const shellWidth = width + bezel * 2;
  const shellHeight = height + bezel * 2;
  const shellGeometry = useMemo(
    () =>
      new RoundedBoxGeometry(
        shellWidth,
        shellHeight,
        depth,
        3,
        phone ? 0.055 : 0.035,
      ),
    [depth, phone, shellHeight, shellWidth],
  );
  useEffect(() => () => shellGeometry.dispose(), [shellGeometry]);

  return (
    <group position={position} rotation={rotation}>
      {/* A satin aluminum body and inset dark glass make the display feel built. */}
      <mesh castShadow receiveShadow position={[0, 0, 0]}>
        <primitive object={shellGeometry} attach="geometry" />
        <meshStandardMaterial
          color="#c6c1b7"
          metalness={0.48}
          roughness={0.36}
        />
      </mesh>
      <mesh position={[0, 0, depth * 0.37]}>
        <boxGeometry args={[width + 0.018, height + 0.018, depth * 0.28]} />
        <meshStandardMaterial
          color="#272b2c"
          metalness={0.25}
          roughness={0.32}
        />
      </mesh>
      <mesh position={[0, 0, depth * 0.53 + 0.006]}>
        <planeGeometry args={[width, height]} />
        <meshBasicMaterial map={texture} toneMapped={false} />
      </mesh>
      {phone ? (
        <mesh position={[0, height / 2 - 0.065, depth * 0.54 + 0.01]}>
          <boxGeometry args={[width * 0.2, 0.018, 0.012]} />
          <meshStandardMaterial color="#202324" roughness={0.4} />
        </mesh>
      ) : (
        <mesh
          position={[0, -shellHeight / 2 - 0.035, -depth * 0.18]}
          castShadow
        >
          <boxGeometry args={[shellWidth + 0.12, 0.065, depth * 0.62]} />
          <meshStandardMaterial
            color="#aaa69d"
            metalness={0.42}
            roughness={0.42}
          />
        </mesh>
      )}
      {phone && (
        <mesh position={[shellWidth / 2 + 0.008, 0.12, 0]}>
          <boxGeometry args={[0.018, 0.2, 0.045]} />
          <meshStandardMaterial
            color="#aaa69d"
            metalness={0.45}
            roughness={0.4}
          />
        </mesh>
      )}
    </group>
  );
}

function ContactShadow({
  position,
  width,
  height,
}: ContactShadowProps): React.JSX.Element {
  return (
    <mesh position={position} scale={[width, height, 1]}>
      <circleGeometry args={[0.5, 40]} />
      <meshBasicMaterial
        color="#363735"
        transparent
        opacity={0.105}
        depthWrite={false}
      />
    </mesh>
  );
}

export function InterfaceWorkbench({
  active,
  reducedMotion,
  onReady,
}: InterfaceWorkbenchProps): React.JSX.Element {
  const [sizzleHome, gymHome, gymTimer] = useLoader(TextureLoader, [
    sizzleHomeUrl,
    gymHomeUrl,
    gymTimerUrl,
  ]);
  useEffect(() => {
    onReady?.();
  }, [onReady]);
  [sizzleHome, gymHome, gymTimer].forEach((texture) => {
    texture.colorSpace = SRGBColorSpace;
    texture.anisotropy = 2;
  });
  const { camera, invalidate, size } = useThree();

  const sculpture = useRef<Group>(null);
  const pointerTarget = useRef({ x: 0, y: 0 });
  const connectorCurve = useMemo(
    () =>
      new CatmullRomCurve3([
        new Vector3(-2.1, -0.97, -0.61),
        new Vector3(-1.45, -1.22, -0.66),
        new Vector3(-0.65, -1.04, -0.67),
        new Vector3(0.3, -1.16, -0.67),
        new Vector3(1.6, -0.94, -0.62),
      ]),
    [],
  );
  const connectorGeometry = useMemo(
    () => new TubeGeometry(connectorCurve, 40, 0.027, 6, false),
    [connectorCurve],
  );
  useEffect(() => () => connectorGeometry.dispose(), [connectorGeometry]);

  useLayoutEffect(() => {
    if (!(camera instanceof OrthographicCamera)) return;
    // Fit the full composition into narrow hero columns as well as wide ones.
    camera.zoom = Math.min(125, size.width / 5.05, size.height / 3.55);
    camera.updateProjectionMatrix();
    invalidate();
  }, [camera, invalidate, size.height, size.width]);

  useFrame((state, delta) => {
    const root = sculpture.current;
    if (!root) return;
    if (reducedMotion || !active) {
      root.rotation.set(0.14, -0.2, -0.018);
      root.position.y = 0;
      pointerTarget.current = { x: 0, y: 0 };
      return;
    }
    const time = state.clock.elapsedTime;
    root.rotation.x +=
      (0.14 + pointerTarget.current.y * 0.035 - root.rotation.x) *
      Math.min(delta * 2.5, 1);
    root.rotation.y +=
      (-0.2 +
        pointerTarget.current.x * 0.05 +
        Math.sin(time * 0.42) * 0.018 -
        root.rotation.y) *
      Math.min(delta * 2.1, 1);
    root.position.y = Math.sin(time * 0.55) * 0.035;
  });

  const handlePointerMove = (event: ThreeEvent<PointerEvent>): void => {
    if (
      event.pointerType !== "mouse" ||
      !window.matchMedia("(hover: hover) and (pointer: fine)").matches
    )
      return;
    pointerTarget.current = { x: event.pointer.x, y: event.pointer.y };
  };
  const handlePointerLeave = (): void => {
    pointerTarget.current = { x: 0, y: 0 };
  };

  return (
    <>
      <ambientLight intensity={1.05} color="#fff6e9" />
      <directionalLight
        position={[-3.5, 5, 5]}
        intensity={2.35}
        color="#fff9f0"
        castShadow
        shadow-mapSize-width={512}
        shadow-mapSize-height={512}
        shadow-bias={-0.0003}
      />
      <directionalLight
        position={[4, 1, -2]}
        intensity={0.72}
        color="#eac2ad"
      />

      <group
        ref={sculpture}
        rotation={[0.14, -0.2, -0.018]}
        onPointerMove={handlePointerMove}
        onPointerLeave={handlePointerLeave}
      >
        {/* The coral path sits behind the devices, quietly tying the work together. */}
        <ContactShadow
          position={[-0.12, -0.09, -0.84]}
          width={3.0}
          height={2.08}
        />
        <ContactShadow
          position={[-1.53, -0.22, 0.22]}
          width={1.06}
          height={1.92}
        />
        <ContactShadow
          position={[1.56, -0.2, 0.27]}
          width={1.02}
          height={1.9}
        />
        <mesh geometry={connectorGeometry}>
          <meshStandardMaterial
            color="#d97861"
            metalness={0.25}
            roughness={0.4}
          />
        </mesh>
        <InterfaceDevice
          texture={sizzleHome}
          width={2.64}
          height={2.64 * (787 / 1196)}
          depth={0.19}
          position={[-0.12, 0.21, -0.58]}
          rotation={[-0.035, -0.105, -0.012]}
        />
        <InterfaceDevice
          texture={gymHome}
          width={0.83}
          height={0.83 * (2559 / 1179)}
          depth={0.15}
          phone
          position={[-1.53, -0.19, 0.55]}
          rotation={[0.055, 0.2, -0.065]}
        />
        <InterfaceDevice
          texture={gymTimer}
          width={0.79}
          height={0.79 * (2556 / 1179)}
          depth={0.15}
          phone
          position={[1.56, -0.18, 0.64]}
          rotation={[-0.045, -0.18, 0.055]}
        />
      </group>
    </>
  );
}
