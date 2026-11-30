import { useFrame, useLoader, useThree } from "@react-three/fiber";
import { useEffect, useMemo, useRef } from "react";
import {
  Color,
  DoubleSide,
  Matrix4,
  Mesh,
  MeshBasicMaterial,
  PerspectiveCamera,
  Raycaster,
  Vector2,
  Vector3,
  type Object3D,
  type ShaderMaterial,
} from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import {
  valleyRainPalettes,
  valleyModelPosition,
  type ValleyMood,
  type ValleyWeather,
} from "../../../quarks/valley";
import {
  rainVertex,
  rainFragment,
  splashVertex,
  splashFragment,
} from "./rainParticleShaders";

interface ValleyRainProps {
  mood: ValleyMood;
  weather: ValleyWeather;
  clock: ValleyRainClock;
}

export interface ValleyRainClock {
  value: number;
}

const MAX_DROPS = 1800;
const DROPLETS_PER_IMPACT = 3;

const createDropSeeds = (): Float32Array => {
  const data = new Float32Array(MAX_DROPS * 4);
  let state = 0x7261696e;
  for (let i = 0; i < data.length; i++) {
    state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
    data[i] = state / 0x100000000;
  }
  return data;
};

interface ImpactCell {
  x: number;
  z: number;
  height: number;
  order: number;
}

interface SplashData {
  seeds: Float32Array;
  heights: Float32Array;
  count: number;
}

const createSplashSeeds = (source: Object3D): SplashData => {
  // Sample the supplied water mesh once. Never alter or dispose loader resources.
  const model = source.clone(true);
  model.updateMatrixWorld(true);
  const pools: Mesh[] = [];
  model.traverse((object) => {
    if (
      object instanceof Mesh &&
      (Array.isArray(object.material)
        ? object.material
        : [object.material]
      ).some((material) => material.name === "Material.010")
    )
      pools.push(object);
  });
  const pool = pools[0];
  if (!pool)
    return { seeds: new Float32Array(), heights: new Float32Array(), count: 0 };
  const rayMaterial = new MeshBasicMaterial({ side: DoubleSide });
  pool.material = rayMaterial;
  pool.matrixWorld.premultiply(
    new Matrix4().makeTranslation(...valleyModelPosition),
  );
  const ray = new Raycaster(new Vector3(), new Vector3(0, -1, 0));
  const cells: ImpactCell[] = [];
  try {
    for (let z = -5; z <= 8; z++) {
      for (let x = -7; x <= 7; x++) {
        ray.ray.origin.set((x + 0.5) / 1.6, 12, (z + 0.5) / 1.6);
        const hit = ray.intersectObject(pool, false)[0];
        if (!hit) continue;
        const hash = Math.sin(x * 127.1 + z * 311.7) * 43758.5453;
        cells.push({
          x,
          z,
          height: hit.point.y + 0.008,
          order: hash - Math.floor(hash),
        });
      }
    }
  } finally {
    rayMaterial.dispose();
  }
  // A reduced draw count still covers the pool rather than one strip of it.
  cells.sort((a, b) => a.order - b.order);
  const data = new Float32Array(cells.length * DROPLETS_PER_IMPACT * 4);
  const heights = new Float32Array(cells.length * DROPLETS_PER_IMPACT);
  cells.forEach((cell, index) => {
    for (let droplet = 0; droplet < DROPLETS_PER_IMPACT; droplet++) {
      const offset = (index * DROPLETS_PER_IMPACT + droplet) * 4;
      data[offset] = cell.x;
      data[offset + 1] = cell.z;
      data[offset + 2] = (cell.order + droplet / DROPLETS_PER_IMPACT) % 1;
      data[offset + 3] = (cell.order * 7.31 + droplet * 0.37) % 1;
      heights[index * DROPLETS_PER_IMPACT + droplet] = cell.height;
    }
  });
  return { seeds: data, heights, count: heights.length };
};

export const ValleyRain = ({ mood, weather, clock }: ValleyRainProps) => {
  const { camera, size, invalidate } = useThree();
  const rainMaterial = useRef<ShaderMaterial>(null);
  const splashMaterial = useRef<ShaderMaterial>(null);
  const asset = useLoader(GLTFLoader, "/models/valley/valley-of-the-end.glb");
  const seeds = useMemo(createDropSeeds, []);
  const splashes = useMemo(() => createSplashSeeds(asset.scene), [asset.scene]);
  const anchor = useMemo(() => ({ dirty: true, position: new Vector3() }), []);
  const uniforms = useMemo(
    () => ({
      uTime: clock,
      uViewport: { value: new Vector2(1, 1) },
      uTanHalfFov: { value: Math.tan(Math.PI / 9) },
      uColor: { value: new Color() },
      uOrigin: { value: new Vector3() },
      uForward: { value: new Vector3(0, 0, -1) },
      uRight: { value: new Vector3(1, 0, 0) },
    }),
    [clock],
  );
  const splashUniforms = useMemo(
    () => ({
      uTime: uniforms.uTime,
      uViewport: uniforms.uViewport,
      uColor: uniforms.uColor,
    }),
    [uniforms],
  );

  useEffect(() => {
    uniforms.uViewport.value.set(
      Math.max(1, size.width),
      Math.max(1, size.height),
    );
    if (camera instanceof PerspectiveCamera) {
      uniforms.uTanHalfFov.value = Math.tan((camera.fov * Math.PI) / 360);
    }
    anchor.dirty = true;
    invalidate();
  }, [camera, size.width, size.height, uniforms, anchor, invalidate]);

  useEffect(() => {
    uniforms.uColor.value.set(valleyRainPalettes[mood].streak);
    invalidate();
  }, [mood, uniforms, invalidate]);

  useFrame(() => {
    // Refit on resize or a large move, not on every subtle camera drift.
    if (
      anchor.dirty ||
      camera.position.distanceToSquared(anchor.position) > 16
    ) {
      anchor.dirty = false;
      anchor.position.copy(camera.position);
      uniforms.uOrigin.value.copy(camera.position).setY(0);
      camera.getWorldDirection(uniforms.uForward.value).setY(0).normalize();
      const forward = uniforms.uForward.value;
      uniforms.uRight.value.set(-forward.z, 0, forward.x);
    }
    // R3F may copy declarative uniforms. Update the actual material, rather
    // than relying on the identity of a nested shared clock object.
    const live = rainMaterial.current?.uniforms;
    if (live) {
      live.uTime.value = clock.value;
      live.uOrigin.value.copy(uniforms.uOrigin.value);
      live.uForward.value.copy(uniforms.uForward.value);
      live.uRight.value.copy(uniforms.uRight.value);
      live.uViewport.value.copy(uniforms.uViewport.value);
      live.uTanHalfFov.value = uniforms.uTanHalfFov.value;
      live.uColor.value.copy(uniforms.uColor.value);
    }
    const splash = splashMaterial.current?.uniforms;
    if (splash) {
      splash.uTime.value = clock.value;
      splash.uViewport.value.copy(uniforms.uViewport.value);
      splash.uColor.value.copy(uniforms.uColor.value);
    }
  });

  const mobile = size.width <= 600;
  // Two bounded draw calls. Seed buffers are fixed; R3F owns GPU disposal.
  return (
    <group visible={weather === "rain"}>
      <instancedMesh
        args={[undefined, undefined, MAX_DROPS]}
        count={mobile ? 800 : MAX_DROPS}
        frustumCulled={false}
        renderOrder={2}
      >
        <planeGeometry args={[1, 1]}>
          <instancedBufferAttribute
            attach="attributes-aRain"
            args={[seeds, 4]}
          />
        </planeGeometry>
        <shaderMaterial
          ref={rainMaterial}
          vertexShader={rainVertex}
          fragmentShader={rainFragment}
          uniforms={uniforms}
          transparent
          depthTest
          depthWrite={false}
          toneMapped={false}
        />
      </instancedMesh>
      <instancedMesh
        args={[undefined, undefined, splashes.count]}
        count={mobile ? Math.min(270, splashes.count) : splashes.count}
        frustumCulled={false}
        renderOrder={3}
      >
        <planeGeometry args={[1, 1]}>
          <instancedBufferAttribute
            attach="attributes-aSplash"
            args={[splashes.seeds, 4]}
          />
          <instancedBufferAttribute
            attach="attributes-aSurface"
            args={[splashes.heights, 1]}
          />
        </planeGeometry>
        <shaderMaterial
          ref={splashMaterial}
          vertexShader={splashVertex}
          fragmentShader={splashFragment}
          uniforms={splashUniforms}
          transparent
          depthTest
          depthWrite={false}
          toneMapped={false}
        />
      </instancedMesh>
    </group>
  );
};
