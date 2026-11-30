import {
  DataTexture,
  LinearFilter,
  NoColorSpace,
  RepeatWrapping,
  RGBAFormat,
} from "three";

export const createCinderNoise = (): DataTexture => {
  const size = 128;
  const pixels = new Uint8Array(size * size * 4);
  const hash = (x: number, y: number): number => {
    const value =
      Math.sin((x & 15) * 127.1 + (y & 15) * 311.7 + 17.3) * 43758.5453;
    return value - Math.floor(value);
  };
  for (let y = 0; y < size; y++)
    for (let x = 0; x < size; x++) {
      const px = x / 8,
        py = y / 8,
        ix = Math.floor(px),
        iy = Math.floor(py);
      const fx = px - ix,
        fy = py - iy;
      const sx = fx * fx * (3 - 2 * fx),
        sy = fy * fy * (3 - 2 * fy);
      const a = hash(ix, iy) * (1 - sx) + hash(ix + 1, iy) * sx;
      const b = hash(ix, iy + 1) * (1 - sx) + hash(ix + 1, iy + 1) * sx;
      const value = Math.round((a * (1 - sy) + b * sy) * 255);
      const offset = (y * size + x) * 4;
      pixels[offset] = pixels[offset + 1] = pixels[offset + 2] = value;
      pixels[offset + 3] = 255;
    }
  const texture = new DataTexture(pixels, size, size, RGBAFormat);
  texture.wrapS = texture.wrapT = RepeatWrapping;
  texture.minFilter = texture.magFilter = LinearFilter;
  texture.generateMipmaps = false;
  texture.colorSpace = NoColorSpace;
  texture.needsUpdate = true;
  return texture;
};

export const screenVertex = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

export const screenFragment = /* glsl */ `
  uniform sampler2D uFrom, uTo, uNoise;
  uniform vec2 uFromFit, uToFit, uResolution;
  uniform vec2 uSheen;
  uniform float uProgress, uBurn, uDirection, uSeed;
  varying vec2 vUv;

  float noise(vec2 p) { return texture2D(uNoise, fract(p)).r; }
  float broad(vec2 p) {
    return noise(p * 0.52) * 0.58 + noise(p * 1.17 + 3.1) * 0.29 + noise(p * 2.44 + 7.2) * 0.13;
  }
  float frontAt(vec2 uv) {
    float x = uDirection > 0.0 ? uv.x : 1.0 - uv.x;
    vec2 q = (uv - 0.5) * vec2(uResolution.x / uResolution.y, 1.0);
    return x - (-0.26 + 1.62 * uProgress)
      + (broad(q * vec2(1.2, 2.1) + uSeed) - 0.5) * 0.10
      + (noise(q * vec2(5.0, 13.0) + uSeed) - 0.5) * 0.025;
  }
  vec4 contain(sampler2D image, vec2 fit, vec2 uv) {
    vec2 p = (uv - (1.0 - fit) * 0.5) / fit;
    float inside = step(0.0, p.x) * step(0.0, p.y) * step(p.x, 1.0) * step(p.y, 1.0);
    vec4 color = texture2D(image, clamp(p, 0.0, 1.0));
    return vec4(mix(vec3(0.82, 0.88, 0.91), color.rgb, inside * color.a), 1.0);
  }
  void main() {
    vec4 outgoing = contain(uFrom, uFromFit, vUv);
    vec4 incoming = contain(uTo, uToFit, vUv);
    vec4 image = incoming;
    if (uBurn > 0.5 && uProgress < 1.0) {
      float hx = uDirection > 0.0 ? vUv.x : 1.0 - vUv.x;
      float coarse = hx - (-0.26 + 1.62 * uProgress);
      // Bound the noise displacement and maximum gradient before sampling it.
      if (coarse > 0.065 + 108.0 / uResolution.x) image = outgoing;
      else if (coarse < -(0.065 + 204.0 / uResolution.x)) image = incoming;
      else {
      vec2 stepUv = 4.0 / max(uResolution, vec2(1.0));
      float field = frontAt(vUv);
      // Field change per CSS pixel: keeps the ember width stable on each screen.
      vec2 slope = vec2(
        frontAt(vUv + vec2(stepUv.x, 0.0)) - frontAt(vUv - vec2(stepUv.x, 0.0)),
        frontAt(vUv + vec2(0.0, stepUv.y)) - frontAt(vUv - vec2(0.0, stepUv.y))
      ) / 8.0;
      float gradient = clamp(length(slope), 0.35 / uResolution.x, 3.0 / uResolution.x);
      float distance = field / max(gradient, 0.00001);
      image = mix(outgoing, incoming, clamp(0.5 - distance, 0.0, 1.0));
      if (distance > 0.0) {
        float scorch = 1.0 - smoothstep(0.0, 28.0, distance);
        image.rgb *= mix(1.0, 0.45, scorch * scorch);
      }
      if (distance > -68.0 && distance < 36.0) {
        float t = uProgress * 1.5;
        float along = vUv.y * uResolution.y;
        float heat = clamp(0.5 + sin(along * 0.07 - t * 1.3) * 0.2
          + sin(along * 0.12 + t * 1.7) * 0.18, 0.0, 1.0);
        float width = (0.9 + 2.6 * heat) * (0.5 + noise(vec2(along * 0.02 - t * 0.8, uSeed)));
        float zone = 12.0 + 13.0 * heat;
        float behind = max(-distance, 0.0);
        float k = clamp(1.0 - behind / zone, 0.0, 1.0);
        float torn = 20.0 + noise(vec2(along * 0.025, uSeed)) * 14.0;
        float bed = step(distance, 0.0) * (1.0 - smoothstep(torn - 2.0, torn + 2.0, behind));
        float pores = smoothstep(0.25, 0.65, noise(vUv * vec2(7.0, 11.0) + uSeed) - behind * 0.008);
        image.rgb = mix(image.rgb, vec3(0.0085, 0.0062, 0.0048), bed * pores);
        vec3 ember = mix(vec3(0.34, 0.022, 0.003), vec3(0.86, 0.20, 0.024), smoothstep(0.05, 0.42, k));
        ember = mix(ember, vec3(1.02, 0.38, 0.055), smoothstep(0.42, 0.76, k));
        ember = mix(ember, vec3(1.10, 0.64, 0.17), smoothstep(0.86, 1.0, k) * (0.3 + heat * 0.7));
        float thread = exp(-abs(distance) / max(width, 0.7));
        float glow = exp(-abs(distance + width * 0.5) / (2.0 + heat * 2.8));
        // Give the ember a dark base even over white UI, keeping it gold.
        image.rgb *= 1.0 - clamp(thread * 0.95 + glow * heat * 0.5, 0.0, 0.97);
        image.rgb += ember * k * step(distance, 0.0) * 0.65
          + vec3(1.4, 0.56, 0.09) * thread * 0.8 + vec3(0.95, 0.20, 0.022) * glow * heat * 0.35;
      }
      }
    }
    // A narrow, low-opacity glass reflection stays clear of the active ember.
    if (uBurn < 0.5) {
      float line = 0.83 + uSheen.x * 0.45 + (vUv.y - 0.5) * 0.22;
      float glint = exp(-pow((vUv.x - line) / 0.035, 2.0));
      float edge = smoothstep(0.65, 1.0, vUv.x);
      image.rgb = mix(image.rgb, vec3(0.88, 0.98, 1.0), glint * edge * 0.045);
    }
    gl_FragColor = image;
    #include <colorspace_fragment>
  }
`;

export const shadowFragment = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vec2 p = (vUv - 0.5) * vec2(2.8, 3.2);
    float alpha = exp(-dot(p, p) * 3.0) * 0.24;
    gl_FragColor = vec4(0.04, 0.11, 0.15, alpha);
    #include <colorspace_fragment>
  }
`;
