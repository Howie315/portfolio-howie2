import { useFrame, useLoader } from "@react-three/fiber";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { useEffect, useMemo } from "react";
import {
  BufferAttribute,
  BufferGeometry,
  Color,
  DoubleSide,
  ShaderMaterial,
} from "three";
import { valleyPalettes, type ValleyMood } from "../../../quarks/valley";
import { ValleyModel } from "./ValleyModel";
import { rainImpactFunctions } from "./rainParticleShaders";
import type { ValleyRainClock } from "./ValleyRain";

interface ValleyWaterProps {
  mood: ValleyMood;
  animate: boolean;
  raining: boolean;
  rainClock: ValleyRainClock;
  onReady?: () => void;
}
const vertex = /* glsl */ `
  varying vec2 vUv;
  varying vec3 vWorld;
  void main() {
    vUv = uv;
    vec4 world = modelMatrix * vec4(position, 1.0);
    vWorld = world.xyz;
    gl_Position = projectionMatrix * viewMatrix * world;
  }
`;
const noise = /* glsl */ `
  float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
  float noise(vec2 p) {
    vec2 i = floor(p), f = fract(p); f = f*f*(3.0-2.0*f);
    return mix(mix(hash(i),hash(i+vec2(1.0,0.0)),f.x),mix(hash(i+vec2(0.0,1.0)),hash(i+vec2(1.0)),f.x),f.y);
  }
`;
const waterFragment = /* glsl */ `
  uniform float uTime;
  uniform float uRain;
  uniform float uRainTime;
  uniform vec3 uDeep, uShallow;
  varying vec2 vUv;
  varying vec3 vWorld;
  ${noise}
  ${rainImpactFunctions}
  void main() {
    // World-anchored F1 minus smooth-F1 cells: the technique documented by
    // Cortiz's WaterFloor, evaluated together in one neighbourhood here.
    vec2 p = vWorld.xz * 0.8 + vec2(0.0, uTime * 0.18);
    p += (noise(p*1.5+uTime*0.1)-0.5)*0.3;
    vec2 tile = floor(p), cell = fract(p);
    float distanceToCell = 8.0, smoothCell = 8.0;
    for (int y=-1; y<=1; y++) {
      for (int x=-1; x<=1; x++) {
        vec2 neighbour = vec2(float(x),float(y));
        vec2 point = vec2(hash(tile+neighbour),hash(tile+neighbour+19.0));
        point = 0.5 + 0.3*sin(uTime*0.32+6.2831*point);
        float d = length(neighbour+point-cell);
        distanceToCell=min(distanceToCell,d);
        float h=max(0.55-abs(smoothCell-d),0.0)/0.55;
        smoothCell=min(smoothCell,d)-h*h*h*0.55/6.0;
      }
    }
    float crest = smoothstep(0.045,0.065,distanceToCell-smoothCell);
    float stream = sin(vWorld.z*8.0+sin(vWorld.x*4.0)*2.0+uTime*1.6);
    vec3 color = mix(uDeep,uShallow,0.45+0.25*noise(p*0.5));
    color = mix(color,vec3(0.51,0.88,0.86),crest*0.52);
    color += smoothstep(0.96,1.0,stream)*0.07;
    float radius = length((vWorld.xz-vec2(0.0,-4.2))*vec2(1.0,0.8));
    float ripple = abs(sin(radius*11.0-uTime*3.6));
    float foam = (1.0-smoothstep(0.025,0.1,ripple))*exp(-radius*0.9);
    color = mix(color,vec3(0.84,1.0,0.96),foam*0.8);
    if (uRain > 0.0) {
      vec2 rainUv = vWorld.xz * RAIN_IMPACT_DENSITY;
      vec2 tile = floor(rainUv), local = fract(rainUv);
      float impacts = 0.0;
      for (int y=-1; y<=1; y++) {
        for (int x=-1; x<=1; x++) {
          vec2 neighbour = vec2(float(x), float(y));
          vec2 center = rainImpactCenter(tile + neighbour);
          float age = rainImpactAge(tile + neighbour, uRainTime);
          float d = length(local - neighbour - center);
          float ring = 1.0 - smoothstep(0.008, 0.025, abs(d - (0.015 + age * 0.32)));
          impacts += ring * (1.0 - age) * (1.0 - age);
        }
      }
      color = mix(color, vec3(0.77, 0.95, 1.0), min(0.65, impacts * 0.46) * uRain);
    }
    gl_FragColor = vec4(color,1.0);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }
`;
const waterfallFragment = /* glsl */ `
  uniform float uTime;
  uniform vec3 uTone;
  varying vec2 vUv;
  varying vec3 vWorld;
  ${noise}
  void main() {
    vec2 flowUv=clamp((vWorld.xy-vec2(-2.59,-1.87))/vec2(5.17,6.25),0.0,1.0);
    float lane = noise(vec2(flowUv.x*23.0, flowUv.y*2.0+uTime*1.2));
    float ribbon = noise(vec2(flowUv.x*33.0 + noise(vec2(flowUv.y*2.0+uTime*.4,1.0))*1.3,0.4));
    float tears = noise(vec2(flowUv.x*35.0,flowUv.y*14.0+uTime*5.0));
    float white = smoothstep(0.45,0.6,ribbon*0.72+lane*0.28);
    white = max(white,smoothstep(0.94,1.0,flowUv.y));
    white = max(white,(1.0-smoothstep(0.0,0.08,flowUv.y))*tears);
    float edge = smoothstep(0.0,0.025,flowUv.x)*smoothstep(0.0,0.025,1.0-flowUv.x);
    vec3 color = mix(uTone,vec3(0.92,1.0,0.97),white);
    color += tears*0.08;
    gl_FragColor = vec4(color,edge*0.97);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }
`;
const sprayVertex = /* glsl */ `
  uniform float uTime;
  attribute float aSeed;
  varying float vFade;
  void main() {
    float life=fract(aSeed+uTime*0.25);
    vec3 p=position;
    p.x*=0.35+life*2.5;
    p.z*=0.3+life*2.3;
    p.y=sin(life*3.14159)*(0.4+aSeed*0.8);
    vFade=sin(life*3.14159)*0.5;
    vec4 view=modelViewMatrix*vec4(p,1.0);
    gl_Position=projectionMatrix*view;
    gl_PointSize=min(32.0,(14.0+aSeed*32.0)/max(1.0,-view.z)*4.0);
  }
`;
const sprayFragment = /* glsl */ `
  varying float vFade;
  void main() {
    float radius=length(gl_PointCoord-0.5);
    float alpha=(1.0-smoothstep(0.08,0.5,radius))*vFade;
    gl_FragColor=vec4(0.85,1.0,0.98,alpha);
    #include <colorspace_fragment>
  }
`;
const mistFragment = /* glsl */ `
  uniform float uTime;
  varying vec2 vUv;
  ${noise}
  void main() {
    vec2 p=(vUv-0.5)*vec2(1.5,2.0);
    float cloud=noise(vUv*5.0+vec2(uTime*0.06,-uTime*0.04));
    float alpha=(1.0-smoothstep(0.12,0.7,length(p)))*(0.25+cloud*0.25);
    gl_FragColor=vec4(0.8,0.96,0.93,alpha);
    #include <colorspace_fragment>
  }
`;

export const ValleyWater = ({
  mood,
  animate,
  raining,
  rainClock,
  onReady,
}: ValleyWaterProps): React.JSX.Element => {
  const asset = useLoader(GLTFLoader, "/models/valley/valley-of-the-end.glb");
  const time = useMemo(() => ({ value: 0 }), []);
  const materials = useMemo(
    () => ({
      pool: new ShaderMaterial({
        uniforms: {
          uTime: time,
          uRain: { value: 0 },
          uRainTime: rainClock,
          uDeep: { value: new Color() },
          uShallow: { value: new Color() },
        },
        vertexShader: vertex,
        fragmentShader: waterFragment,
        side: DoubleSide,
      }),
      fall: new ShaderMaterial({
        uniforms: { uTime: time, uTone: { value: new Color() } },
        vertexShader: vertex,
        fragmentShader: waterfallFragment,
        transparent: true,
        depthWrite: false,
        side: DoubleSide,
      }),
      spray: new ShaderMaterial({
        uniforms: { uTime: time },
        vertexShader: sprayVertex,
        fragmentShader: sprayFragment,
        transparent: true,
        depthWrite: false,
      }),
      mist: new ShaderMaterial({
        uniforms: { uTime: time },
        vertexShader: vertex,
        fragmentShader: mistFragment,
        transparent: true,
        depthWrite: false,
      }),
    }),
    [rainClock, time],
  );
  const sprayGeometry = useMemo(() => {
    const geometry = new BufferGeometry();
    const count = 90;
    const positions = new Float32Array(count * 3),
      seeds = new Float32Array(count);
    for (let i = 0; i < count; i++) {
      const seed = (i * 0.61803398875) % 1;
      positions[i * 3] = Math.sin(i * 2.39996) * (0.3 + seed * 0.5);
      positions[i * 3 + 2] = Math.cos(i * 2.39996) * (0.3 + seed * 0.4);
      seeds[i] = seed;
    }
    geometry.setAttribute("position", new BufferAttribute(positions, 3));
    geometry.setAttribute("aSeed", new BufferAttribute(seeds, 1));
    return geometry;
  }, []);
  useEffect(
    () => () => {
      Object.values(materials).forEach((material) => material.dispose());
      sprayGeometry.dispose();
    },
    [materials, sprayGeometry],
  );
  useEffect(() => {
    materials.pool.uniforms.uRain.value = raining ? 1 : 0;
    materials.pool.uniforms.uDeep.value.set(valleyPalettes[mood].deepWater);
    materials.pool.uniforms.uShallow.value.set(
      valleyPalettes[mood].shallowWater,
    );
    materials.fall.uniforms.uTone.value.set(valleyPalettes[mood].waterfall);
  }, [materials, mood, raining]);
  useFrame((_, delta) => {
    if (animate) time.value += Math.min(delta, 0.05);
  });
  return (
    <>
      <ValleyModel
        asset={asset}
        mood={mood}
        pool={materials.pool}
        waterfall={materials.fall}
        onReady={onReady}
      />
      <points
        position={[0, -1.83, -4.2]}
        geometry={sprayGeometry}
        material={materials.spray}
        frustumCulled={false}
      />
      <mesh position={[0, -1.35, -3.6]} material={materials.mist}>
        <planeGeometry args={[6, 1.5]} />
      </mesh>
    </>
  );
};
