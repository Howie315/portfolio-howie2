import { useFrame, useThree } from "@react-three/fiber";
import { useEffect, useLayoutEffect, useMemo, useRef } from "react";
import type {
  ValleyMood,
  ValleyMotion,
  ValleyWeather,
} from "../../../quarks/valley";
import {
  ClampToEdgeWrapping,
  DataTexture,
  LinearFilter,
  NoColorSpace,
  NoToneMapping,
  OrthographicCamera,
  RGBAFormat,
  RepeatWrapping,
  ShaderMaterial,
  Mesh,
  PlaneGeometry,
  Scene,
  UnsignedByteType,
  Vector2,
  WebGLRenderTarget,
} from "three";

export interface ValleyPostProcessingProps {
  mood: ValleyMood;
  weather: ValleyWeather;
  motion: ValleyMotion;
}

const fullscreenVertex = `varying vec2 vUv; void main(){vUv=uv;gl_Position=vec4(position.xy,0.0,1.0);}`;
const copyFragment = `uniform sampler2D uImage; varying vec2 vUv; void main(){gl_FragColor=texture2D(uImage,vUv);}`;

const fieldFragment = `uniform vec2 uFieldSize; uniform float uAspect; uniform float uPhase; uniform float uIntensity; varying vec2 vUv;
float hashCell(vec2 id){vec3 h=fract(vec3(id.xyx)*vec3(.1031,.1030,.0973));h+=dot(h,h.yzx+33.33);return fract((h.x+h.y)*h.z);}
float layer(vec2 p,float density,float travel,float wet,bool moving){vec2 grid=p*density;float col=floor(grid.x);grid.y+=hashCell(vec2(col,1.))*8.+travel*mix(.65,1.35,hashCell(vec2(col,3.)));vec2 cell=floor(grid);float seed=hashCell(cell+7.3);float cov=smoothstep(seed,seed+.12,wet*(moving?.74:.94));float radius=mix(.065,.17,hashCell(cell+19.));vec2 local=fract(grid)-vec2(mix(.24,.76,hashCell(cell+2.6)),moving?.28:.52);if(moving)local.x+=.024*sin(8.*local.y+seed*6.283);vec2 head=local/vec2(radius,radius*(moving?1.23:1.));float h=pow(max(0.,1.-dot(head,head)),1.45);if(moving){float along=clamp(local.y/.54,0.,1.);float width=radius*mix(.34,.06,along);h=max(h,.24*(1.-smoothstep(0.,width,abs(local.x)))*smoothstep(0.,.08,local.y)*(1.-along));}return cov*h;}
float heightAt(vec2 p){return max(.65*layer(p,38.,0.,uIntensity,false),layer(p+vec2(.13,.21),12.,uPhase*.52,uIntensity,true));}
void main(){vec2 p=vUv*vec2(uAspect,1.);float stepSize=1./max(1.,uFieldSize.y);float h=heightAt(p);vec2 slope=vec2(heightAt(p+vec2(stepSize,0.))-heightAt(p-vec2(stepSize,0.)),heightAt(p+vec2(0.,stepSize))-heightAt(p-vec2(0.,stepSize)))/(2.*stepSize);vec2 encoded=vec2(128./255.)+(127./255.)*clamp(slope/125.,-1.,1.);gl_FragColor=vec4(encoded,h,1.);}`;

const refractFragment = `uniform sampler2D uScene; uniform sampler2D uField; uniform float uAspect; uniform float uAmount; uniform float uBend; varying vec2 vUv;
void main(){vec3 data=texture2D(uField,vUv).rgb;vec2 slope=(data.rg*255.-128.)/127.;vec2 bend=slope*vec2(1./uAspect,1.)*uBend*clamp(uAmount,0.,1.);vec4 scene=texture2D(uScene,clamp(vUv+bend,0.,1.));float glint=max(0.,dot(slope,vec2(-.6,.8)))*data.b*uAmount*.12;gl_FragColor=vec4(scene.rgb*(1.+glint),scene.a);
#include <tonemapping_fragment>
#include <colorspace_fragment>
}`;

const burnFragment = `uniform sampler2D uFrom;uniform sampler2D uTo;uniform sampler2D uNoise;uniform vec2 uResolution;uniform float uProgress;uniform float uDirection;uniform float uSeed;varying vec2 vUv;
float n(vec2 p){return texture2D(uNoise,fract(p)).r;}float broad(vec2 p){return .55*n(p*.52)+.3*n(p*1.17+3.1)+.15*n(p*2.44+7.2);}float aa(float x,float w){return clamp(.5+x/max(w,1e-4),0.,1.);}
float frontField(vec2 uv){float hx=uDirection>0.?uv.x:1.-uv.x;vec2 q=(uv-.5)*vec2(uResolution.x/uResolution.y,1.);float bay=broad(q*vec2(1.2,2.1)+vec2(uSeed,4.));float fine=n(q*vec2(5.,13.)+uSeed*2.);return hx-(-.26+1.62*clamp((uProgress-.01)/.97,0.,1.))+(bay-.5)*.095+(fine-.5)*.032;}
void main(){vec2 uv=vUv;float aspect=uResolution.x/uResolution.y;float hx=uDirection>0.?uv.x:1.-uv.x;float rc=clamp((uProgress-.01)/.97,0.,1.);float front=-.26+1.62*rc;vec2 q=(uv-.5)*vec2(aspect,1.);float bay=broad(q*vec2(1.2,2.1)+vec2(uSeed,4.));float fine=n(q*vec2(5.,13.)+uSeed*2.);float f=frontField(uv);vec2 stepUv=vec2(4./uResolution.x,4./uResolution.y);vec2 gradient=vec2(frontField(uv+vec2(stepUv.x,0.))-frontField(uv-vec2(stepUv.x,0.)),frontField(uv+vec2(0.,stepUv.y))-frontField(uv-vec2(0.,stepUv.y)))/(2.*stepUv);float grad=clamp(length(gradient),.35/aspect,3./aspect);float xc=f/grad*uResolution.x;float aaPx=1.;vec4 old=texture2D(uFrom,uv),live=texture2D(uTo,uv);if(xc>65.){float scorch=clamp(1.-(xc-65.)/(35.+20.*bay),0.,1.);old.rgb*=mix(1.,.43,scorch*scorch);gl_FragColor=old;return;}if(xc < -130.){gl_FragColor=live;return;}float reveal=clamp(.5-xc/aaPx,0.,1.);vec3 col=mix(old.rgb,live.rgb,reveal);float along=uv.y*uResolution.y;float pulse=.5+.5*sin(along*.018-uProgress*5.)*.5+.5*sin(along*.027+uProgress*7.);float flick=n(vec2(along*.11,uProgress*5.)+uSeed);float heat=clamp(.34+.55*pulse+.24*(flick-.5),0.,1.);float w=(.9+2.6*heat)*(.5+fine);float zone=18.+20.*heat;float dist=max(-xc,0.);float k=clamp(1.-dist/zone,0.,1.);vec3 ember=mix(vec3(.34,.022,.003),vec3(.86,.2,.024),smoothstep(.05,.42,k));ember=mix(ember,vec3(1.02,.38,.055),smoothstep(.42,.76,k));ember=mix(ember,vec3(1.10,.64,.17),smoothstep(.86,1.,k)*(.3+.7*heat));float behind=clamp(.5-xc/aaPx,0.,1.);float core=behind*exp(-dist/max(w,.7));float glow=exp(-abs(xc+.5*w)/(2.+2.8*heat))*heat*.6;float flame=exp(-abs(xc)/zone);vec3 fire=ember*k*flame*.75+vec3(1.4,.56,.09)*core+vec3(.95,.2,.022)*glow;
float charEdge=zone+9.+(broad(q*8.+uSeed)-.5)*18.;float bed=behind*aa(charEdge+min(xc,0.),1.);float pores=n(q*vec2(5.,9.)+uSeed*3.);float poreMask=smoothstep(.35,.65,pores-(dist/45.)*.32);float charCov=bed*poreMask;vec3 charcoal=vec3(.0085,.0062,.0048)*(.6+.8*n(q*20.+uSeed));col=mix(col,charcoal,charCov)+fire;gl_FragColor=vec4(col,1.);}`;

function bakedNoise(seed = 5489): DataTexture {
  const size = 128,
    bytes = new Uint8Array(size * size * 4);
  const lattice = (x: number, y: number) => {
    const h =
      Math.sin(
        (((x % 16) + 16) % 16) * 127.1 + (((y % 16) + 16) % 16) * 311.7 + seed,
      ) * 43758.5453;
    return h - Math.floor(h);
  };
  const sample = (x: number, y: number) => {
    const ix = Math.floor(x),
      iy = Math.floor(y);
    const fx = x - ix,
      fy = y - iy;
    const sx = fx * fx * (3 - 2 * fx),
      sy = fy * fy * (3 - 2 * fy);
    const a = lattice(ix, iy) * (1 - sx) + lattice(ix + 1, iy) * sx;
    const b = lattice(ix, iy + 1) * (1 - sx) + lattice(ix + 1, iy + 1) * sx;
    return a * (1 - sy) + b * sy;
  };
  for (let i = 0; i < size * size; i++) {
    const x = ((i % size) / size) * 16,
      y = (Math.floor(i / size) / size) * 16;
    const value = Math.round(
      (sample(x, y) * 0.57 +
        sample(x * 2, y * 2) * 0.28 +
        sample(x * 4, y * 4) * 0.15) *
        255,
    );
    bytes[i * 4] = value;
    bytes[i * 4 + 1] = (value * 73) & 255;
    bytes[i * 4 + 2] = (value * 151) & 255;
    bytes[i * 4 + 3] = 255;
  }
  const tex = new DataTexture(bytes, size, size, RGBAFormat, UnsignedByteType);
  tex.wrapS = tex.wrapT = RepeatWrapping;
  tex.minFilter = tex.magFilter = LinearFilter;
  tex.generateMipmaps = false;
  tex.colorSpace = NoColorSpace;
  tex.needsUpdate = true;
  return tex;
}

function target(
  width: number,
  height: number,
  depthBuffer = false,
): WebGLRenderTarget {
  const rt = new WebGLRenderTarget(Math.max(1, width), Math.max(1, height), {
    format: RGBAFormat,
    type: UnsignedByteType,
    minFilter: LinearFilter,
    magFilter: LinearFilter,
    depthBuffer,
    stencilBuffer: false,
    generateMipmaps: false,
  });
  rt.texture.wrapS = rt.texture.wrapT = ClampToEdgeWrapping;
  rt.texture.colorSpace = NoColorSpace;
  return rt;
}

export function ValleyPostProcessing({
  mood,
  weather,
  motion,
}: ValleyPostProcessingProps): null {
  const { gl, scene, camera, size, invalidate } = useThree();
  const ortho = useMemo(() => new OrthographicCamera(-1, 1, 1, -1, 0, 1), []);
  const quad = useMemo(() => {
    return new PlaneGeometry(2, 2);
  }, []);
  const noise = useMemo(() => bakedNoise(), []);
  const sceneTarget = useMemo(() => target(1, 1, true), []);
  const frozenTarget = useMemo(() => target(1, 1), []);
  const burnedTarget = useMemo(() => target(1, 1), []);
  const fieldTarget = useMemo(() => target(1, 1), []);
  const aspect = useRef(1);
  const phase = useRef(0);
  const burn = useRef({
    active: false,
    pending: false,
    progress: 0,
    lastMood: mood,
    rendered: false,
    seed: 0,
  });
  const fieldMaterial = useMemo(
    () =>
      new ShaderMaterial({
        uniforms: {
          uFieldSize: { value: new Vector2(1, 1) },
          uAspect: { value: 1 },
          uPhase: { value: 0 },
          uIntensity: { value: 0 },
        },
        vertexShader: fullscreenVertex,
        fragmentShader: fieldFragment,
        depthTest: false,
        depthWrite: false,
        toneMapped: false,
      }),
    [],
  );
  const refractMaterial = useMemo(
    () =>
      new ShaderMaterial({
        uniforms: {
          uScene: { value: null },
          uField: { value: null },
          uAspect: { value: 1 },
          uAmount: { value: 0 },
          uBend: { value: 0.005 },
        },
        vertexShader: fullscreenVertex,
        fragmentShader: refractFragment,
        depthTest: false,
        depthWrite: false,
        toneMapped: true,
      }),
    [],
  );
  const copyMaterial = useMemo(
    () =>
      new ShaderMaterial({
        uniforms: { uImage: { value: null } },
        vertexShader: fullscreenVertex,
        fragmentShader: copyFragment,
        depthTest: false,
        depthWrite: false,
        toneMapped: false,
      }),
    [],
  );
  const burnMaterial = useMemo(
    () =>
      new ShaderMaterial({
        uniforms: {
          uFrom: { value: null },
          uTo: { value: null },
          uNoise: { value: noise },
          uResolution: { value: new Vector2(1, 1) },
          uProgress: { value: 0 },
          uDirection: { value: 1 },
          uSeed: { value: 17.3 },
        },
        vertexShader: fullscreenVertex,
        fragmentShader: burnFragment,
        depthTest: false,
        depthWrite: false,
        toneMapped: false,
      }),
    [noise],
  );
  const renderQuad = useMemo(() => {
    const s = new Scene();
    const mesh = new Mesh(quad, copyMaterial);
    s.add(mesh);
    return { scene: s, mesh };
  }, [quad, copyMaterial]);
  const pingQuad = useMemo(() => {
    const s = new Scene();
    const mesh = new Mesh(quad, fieldMaterial);
    s.add(mesh);
    return { scene: s, mesh };
  }, [quad, fieldMaterial]);
  const burnQuad = useMemo(() => {
    const s = new Scene();
    const mesh = new Mesh(quad, burnMaterial);
    s.add(mesh);
    return { scene: s, mesh };
  }, [quad, burnMaterial]);
  const refractQuad = useMemo(() => {
    const s = new Scene();
    const mesh = new Mesh(quad, refractMaterial);
    s.add(mesh);
    return { scene: s, mesh };
  }, [quad, refractMaterial]);
  const dpr = gl.getPixelRatio();
  useEffect(() => {
    const width = Math.max(1, Math.round(size.width * dpr)),
      height = Math.max(1, Math.round(size.height * dpr));
    aspect.current = width / height;
    sceneTarget.setSize(width, height);
    frozenTarget.setSize(width, height);
    burnedTarget.setSize(width, height);
    fieldTarget.setSize(
      Math.max(1, Math.ceil(width / 2)),
      Math.max(1, Math.ceil(height / 2)),
    );
    fieldMaterial.uniforms.uFieldSize.value.set(
      fieldTarget.width,
      fieldTarget.height,
    );
    fieldMaterial.uniforms.uAspect.value = aspect.current;
    burnMaterial.uniforms.uResolution.value.set(width, height);
  }, [
    size.width,
    size.height,
    dpr,
    sceneTarget,
    frozenTarget,
    burnedTarget,
    fieldTarget,
    fieldMaterial,
    burnMaterial,
  ]);
  useLayoutEffect(() => {
    const state = burn.current;
    if (state.lastMood !== mood) {
      state.lastMood = mood;
      if (motion === "running" && state.rendered) {
        state.pending = true;
        state.active = false;
        state.progress = 0;
      }
    }
    if (motion === "still") {
      state.pending = false;
      state.active = false;
      state.progress = 0;
    }
    invalidate();
  }, [mood, motion, weather, invalidate]);
  useEffect(
    () => () => {
      sceneTarget.dispose();
      frozenTarget.dispose();
      burnedTarget.dispose();
      fieldTarget.dispose();
      noise.dispose();
      quad.dispose();
      fieldMaterial.dispose();
      refractMaterial.dispose();
      copyMaterial.dispose();
      burnMaterial.dispose();
    },
    [
      sceneTarget,
      frozenTarget,
      burnedTarget,
      fieldTarget,
      noise,
      quad,
      fieldMaterial,
      refractMaterial,
      copyMaterial,
      burnMaterial,
    ],
  );

  useFrame((_, delta) => {
    const savedTarget = gl.getRenderTarget();
    const savedTone = gl.toneMapping;
    const savedAutoClear = gl.autoClear;
    const dt = Math.min(delta, 1 / 30);
    const burning = burn.current;
    try {
      if (burning.pending && burning.rendered) {
        copyMaterial.uniforms.uImage.value = sceneTarget.texture;
        gl.setRenderTarget(frozenTarget);
        gl.clear();
        gl.render(renderQuad.scene, ortho);
        burning.active = true;
        burning.pending = false;
        burning.progress = 0;
        burning.seed = mood === "day" ? 31.7 : 83.2;
      }
      gl.toneMapping = NoToneMapping;
      gl.autoClear = true;
      gl.setRenderTarget(sceneTarget);
      gl.clear();
      gl.render(scene, camera);
      burning.rendered = true;

      let current = sceneTarget.texture;
      if (burning.active) {
        if (motion === "running")
          burning.progress = Math.min(1, burning.progress + dt / 1.5);
        burnMaterial.uniforms.uFrom.value = frozenTarget.texture;
        burnMaterial.uniforms.uTo.value = sceneTarget.texture;
        burnMaterial.uniforms.uProgress.value = burning.progress;
        burnMaterial.uniforms.uDirection.value = mood === "day" ? 1 : -1;
        burnMaterial.uniforms.uSeed.value = burning.seed;
        gl.setRenderTarget(burnedTarget);
        gl.clear();
        gl.render(burnQuad.scene, ortho);
        current = burnedTarget.texture;
        if (burning.progress >= 1) burning.active = false;
      }

      if (weather === "rain") {
        if (motion === "running") phase.current += dt;
        fieldMaterial.uniforms.uPhase.value = phase.current;
        fieldMaterial.uniforms.uIntensity.value = 0.58;
        gl.setRenderTarget(fieldTarget);
        gl.clear();
        gl.render(pingQuad.scene, ortho);
        refractMaterial.uniforms.uScene.value = current;
        refractMaterial.uniforms.uField.value = fieldTarget.texture;
        refractMaterial.uniforms.uAspect.value = aspect.current;
        refractMaterial.uniforms.uAmount.value = 0.72;
        gl.toneMapping = savedTone;
        gl.setRenderTarget(null);
        gl.clear();
        gl.render(refractQuad.scene, ortho);
      } else {
        copyMaterial.uniforms.uImage.value = current;
        gl.toneMapping = savedTone;
        gl.setRenderTarget(null);
        gl.clear();
        // Match the final display path used by the host renderer exactly once.
        refractMaterial.uniforms.uScene.value = current;
        refractMaterial.uniforms.uField.value = current;
        refractMaterial.uniforms.uAspect.value = aspect.current;
        refractMaterial.uniforms.uAmount.value = 0;
        gl.render(refractQuad.scene, ortho);
      }
    } finally {
      gl.setRenderTarget(savedTarget);
      gl.toneMapping = savedTone;
      gl.autoClear = savedAutoClear;
    }
  }, 1);
  return null;
}

// Kept local so this module can be integrated without Drei or postprocessing.
