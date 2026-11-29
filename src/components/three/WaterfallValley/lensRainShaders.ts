// Camera-space lens field adapted from the build-lens-raindrops skill.
// Intermediate RGBA data stays linear; the final pass applies display conversion.
export const lensFieldFragment = /* glsl */ `
  uniform vec2 uFieldSize;
  uniform float uAspect;
  uniform float uPhase;
  uniform float uIntensity;
  varying vec2 vUv;

  float hashCell(vec2 id) {
    vec3 h = fract(vec3(id.xyx) * vec3(0.1031, 0.1030, 0.0973));
    h += dot(h, h.yzx + 33.33);
    return fract((h.x + h.y) * h.z);
  }

  float layer(vec2 p, float density, float travel, float wet, bool moving) {
    vec2 grid = p * density;
    float column = floor(grid.x);
    grid.y += hashCell(vec2(column, 1.0)) * 8.0;
    grid.y += travel * mix(0.65, 1.35, hashCell(vec2(column, 3.0)));
    vec2 cell = floor(grid);
    float seed = hashCell(cell + 7.3);
    float coverage = smoothstep(seed, seed + 0.12, wet * (moving ? 0.74 : 0.94));
    float radius = mix(0.08, 0.19, hashCell(cell + 19.0));
    vec2 local = fract(grid) - vec2(mix(0.24, 0.76, hashCell(cell + 2.6)), moving ? 0.28 : 0.52);
    if (moving) local.x += 0.024 * sin(8.0 * local.y + seed * 6.283);
    vec2 head = local / vec2(radius, radius * (moving ? 1.23 : 1.0));
    float height = pow(max(0.0, 1.0 - dot(head, head)), 1.45);
    if (moving) {
      float along = clamp(local.y / 0.54, 0.0, 1.0);
      float width = radius * mix(0.34, 0.06, along);
      height = max(height, 0.24 * (1.0 - smoothstep(0.0, width, abs(local.x)))
        * smoothstep(0.0, 0.08, local.y) * (1.0 - along));
    }
    return coverage * height;
  }

  float heightAt(vec2 p) {
    return max(
      0.35 * layer(p, 42.0, 0.0, uIntensity * 0.65, false),
      layer(p + vec2(0.13, 0.21), 6.5, uPhase * 0.44, uIntensity * 0.8, true)
    );
  }

  void main() {
    vec2 p = vUv * vec2(uAspect, 1.0);
    float stepSize = 1.0 / max(1.0, uFieldSize.y);
    float height = heightAt(p);
    vec2 slope = vec2(
      heightAt(p + vec2(stepSize, 0.0)) - heightAt(p - vec2(stepSize, 0.0)),
      heightAt(p + vec2(0.0, stepSize)) - heightAt(p - vec2(0.0, stepSize))
    ) / (2.0 * stepSize);
    vec2 encoded = vec2(128.0 / 255.0) + (127.0 / 255.0) * clamp(slope / 125.0, -1.0, 1.0);
    gl_FragColor = vec4(encoded, height, 1.0);
  }
`;

export const lensRefractFragment = /* glsl */ `
  uniform sampler2D uScene;
  uniform sampler2D uField;
  uniform float uAspect;
  uniform float uAmount;
  uniform float uBend;
  varying vec2 vUv;
  void main() {
    vec3 data = texture2D(uField, vUv).rgb;
    vec2 slope = (data.rg * 255.0 - 128.0) / 127.0;
    float wet = clamp(uAmount, 0.0, 1.0);
    vec2 bend = slope * vec2(1.0 / uAspect, 1.0) * uBend * wet;
    vec4 scene = texture2D(uScene, clamp(vUv + bend, 0.0, 1.0));
    float glint = max(0.0, dot(slope, vec2(-0.6, 0.8))) * data.b * wet * 0.1;
    float rim = length(slope) * smoothstep(0.02, 0.2, data.b) * 0.012 * wet;
    gl_FragColor = vec4(scene.rgb * (1.0 + glint) + vec3(0.45, 0.62, 0.68) * rim, scene.a);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }
`;
